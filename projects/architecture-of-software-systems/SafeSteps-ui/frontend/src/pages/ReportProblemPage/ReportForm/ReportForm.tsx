import { useState, type ChangeEvent, type FormEvent } from 'react';
import { fileProblem, type FiledProblemType } from '../../../api/filedProblems';
import { ApiError, hasFieldErrors, type FieldErrors, type FieldName } from '../../../api/request';
import Icon from '../../../components/Icon/Icon';
import ImagePicker from '../../../components/ImagePicker/ImagePicker';
import PrimaryButton from '../../../components/PrimaryButton/PrimaryButton';
import SecondaryButton from '../../../components/SecondaryButton/SecondaryButton';
import SelectField from '../../../components/SelectField/SelectField';
import TextField from '../../../components/TextField/TextField';
import { toDateTimeLocalValue } from '../../../utils/dateTime';
import { GeolocationError, requestDevicePosition } from '../../../utils/geolocation';
import { readPhotoMetadata, type PhotoMetadata } from '../../../utils/photoMetadata';
import { PROBLEM_TYPE_OPTIONS } from '../../../utils/problemTypes';
import {
    ACCEPTED_IMAGE_TYPES,
    IMAGE_HINT,
    validateImage,
    validateReport,
    type ReportFormValues,
} from './reportValidation';
import './ReportForm.css';

interface ReportFormProps {
    onSubmitted: () => void;
}

interface Notice {
    text: string;
    isError: boolean;
}

const COORDINATE_DECIMALS = 6;

const GENERIC_ERROR_MESSAGE = 'Something went wrong. Please try again.';

const LOCATION_MISSING_NOTICE: Notice = {
    text: 'This photo has no location. Enter it below or use your current location.',
    isError: false,
};

function createEmptyValues(): ReportFormValues {
    return {
        image: null,
        problemType: '',
        latitude: '',
        longitude: '',
        occurredAt: toDateTimeLocalValue(new Date()),
    };
}

function buildLocationErrorNotice(error: unknown): Notice {
    const isPermissionDenied = error instanceof GeolocationError && error.isPermissionDenied;
    const reason = isPermissionDenied ? 'Location access was blocked.' : 'Your location is not available.';

    return {
        text: `${reason} Enter the coordinates instead.`,
        isError: true,
    };
}

function ReportForm({ onSubmitted }: ReportFormProps) {
    const [values, setValues] = useState<ReportFormValues>(createEmptyValues);
    const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
    const [formError, setFormError] = useState<string | null>(null);
    const [locationNotice, setLocationNotice] = useState<Notice | null>(null);
    const [timeNotice, setTimeNotice] = useState('Starts at the current time.');
    const [isLocating, setIsLocating] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);

    function changeValue<Field extends keyof ReportFormValues>(field: Field, value: ReportFormValues[Field]) {
        setValues((currentValues) => ({ ...currentValues, [field]: value }));
        setFieldErrors((currentErrors) => ({ ...currentErrors, [field]: undefined }));
    }

    function changeTextValue(field: FieldName & keyof ReportFormValues) {
        return (event: ChangeEvent<HTMLInputElement>) => changeValue(field, event.target.value);
    }

    function applyPhotoMetadata(metadata: PhotoMetadata) {
        if (metadata.coordinates) {
            changeValue('latitude', metadata.coordinates.latitude.toFixed(COORDINATE_DECIMALS));
            changeValue('longitude', metadata.coordinates.longitude.toFixed(COORDINATE_DECIMALS));
            setLocationNotice({ text: 'Location read from the photo.', isError: false });

        } else {
            setLocationNotice(LOCATION_MISSING_NOTICE);
        }

        if (metadata.takenAt) {
            changeValue('occurredAt', toDateTimeLocalValue(metadata.takenAt));
            setTimeNotice('Time read from the photo. You can change it.');

        } else {
            changeValue('occurredAt', toDateTimeLocalValue(new Date()));
            setTimeNotice('This photo has no time, so it starts at the current time. You can change it.');
        }
    }

    async function handlePhotoChange(photo: File | null) {
        const imageError = validateImage(photo);

        setFieldErrors((currentErrors) => ({ ...currentErrors, image: imageError }));

        if (!photo || imageError) {
            changeValue('image', null);

            return;
        }

        changeValue('image', photo);
        applyPhotoMetadata(await readPhotoMetadata(photo));
    }

    async function handleUseMyLocation() {
        setIsLocating(true);
        setLocationNotice(null);

        try {
            const position = await requestDevicePosition();

            changeValue('latitude', position.latitude.toFixed(COORDINATE_DECIMALS));
            changeValue('longitude', position.longitude.toFixed(COORDINATE_DECIMALS));
            setLocationNotice({ text: 'Location taken from your device.', isError: false });

        } catch (error) {
            setLocationNotice(buildLocationErrorNotice(error));

        } finally {
            setIsLocating(false);
        }
    }

    function applyError(error: unknown) {
        if (error instanceof ApiError && hasFieldErrors(error.fieldErrors)) {
            setFieldErrors(error.fieldErrors);

        } else {
            setFormError(error instanceof ApiError ? error.message : GENERIC_ERROR_MESSAGE);
        }
    }

    async function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        setFormError(null);

        const { errors, draft } = validateReport(values, new Date());

        setFieldErrors(errors);

        if (!draft) {
            return;
        }

        setIsSubmitting(true);

        try {
            await fileProblem(draft);
            onSubmitted();

        } catch (error) {
            applyError(error);
            setIsSubmitting(false);
        }
    }

    return (
        <form className="report-form" noValidate onSubmit={handleSubmit}>
            <ImagePicker
                id="report-image"
                file={values.image}
                acceptedTypes={ACCEPTED_IMAGE_TYPES}
                hint={IMAGE_HINT}
                error={fieldErrors.image}
                onChange={handlePhotoChange}
            />
            <SelectField
                id="report-type"
                name="problemType"
                label="Type of problem"
                icon="tag"
                value={values.problemType}
                placeholder="Choose a type"
                options={PROBLEM_TYPE_OPTIONS}
                error={fieldErrors.problemType}
                onChange={(event) => changeValue('problemType', event.target.value as FiledProblemType | '')}
            />
            <div>
                <div className="report-form-coordinates">
                    <TextField
                        id="report-latitude"
                        name="latitude"
                        label="Latitude"
                        icon="pin"
                        inputMode="decimal"
                        value={values.latitude}
                        autoComplete="off"
                        error={fieldErrors.latitude}
                        onChange={changeTextValue('latitude')}
                    />
                    <TextField
                        id="report-longitude"
                        name="longitude"
                        label="Longitude"
                        icon="pin"
                        inputMode="decimal"
                        value={values.longitude}
                        autoComplete="off"
                        error={fieldErrors.longitude}
                        onChange={changeTextValue('longitude')}
                    />
                </div>
                <div className="report-form-locate">
                    <SecondaryButton
                        icon="crosshair"
                        isBusy={isLocating}
                        onClick={handleUseMyLocation}
                    >
                        {isLocating ? 'Locating…' : 'Use my location'}
                    </SecondaryButton>
                    {locationNotice && (
                        <p
                            className={locationNotice.isError ? 'report-form-note report-form-note-error' : 'report-form-note'}
                            role="status"
                        >
                            {locationNotice.text}
                        </p>
                    )}
                </div>
            </div>
            <div>
                <TextField
                    id="report-occurred-at"
                    name="occurredAt"
                    label="When it occurred"
                    icon="clock"
                    type="datetime-local"
                    value={values.occurredAt}
                    autoComplete="off"
                    error={fieldErrors.occurredAt}
                    onChange={changeTextValue('occurredAt')}
                />
                <p className="report-form-note" role="status">{timeNotice}</p>
            </div>
            {formError && (
                <p className="report-form-error" role="alert">
                    <Icon name="alert" className="report-form-error-icon" />
                    <span>{formError}</span>
                </p>
            )}
            <PrimaryButton isBusy={isSubmitting}>
                {isSubmitting ? 'Sending…' : 'Send report'}
            </PrimaryButton>
        </form>
    );
}

export default ReportForm;
