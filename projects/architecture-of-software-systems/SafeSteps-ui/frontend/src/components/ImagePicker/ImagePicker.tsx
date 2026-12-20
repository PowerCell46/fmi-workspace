import { useEffect, useState, type ChangeEvent, type DragEvent } from 'react';
import Icon from '../Icon/Icon';
import './ImagePicker.css';

interface ImagePickerProps {
    id: string;
    file: File | null;
    acceptedTypes: string[];
    hint: string;
    error?: string;
    onChange: (file: File | null) => void;
}

function useObjectUrl(file: File | null): string | null {
    const [objectUrl, setObjectUrl] = useState<string | null>(null);

    useEffect(() => {
        if (!file) {
            setObjectUrl(null);

            return;
        }

        const url = URL.createObjectURL(file);

        setObjectUrl(url);

        return () => URL.revokeObjectURL(url);
    }, [file]);

    return objectUrl;
}

function ImagePicker({ id, file, acceptedTypes, hint, error, onChange }: ImagePickerProps) {
    const [isDragging, setIsDragging] = useState(false);
    const previewUrl = useObjectUrl(file);
    const errorId = `${id}-error`;

    function handleInputChange(event: ChangeEvent<HTMLInputElement>) {
        onChange(event.target.files?.[0] ?? null);

        // Lets the user pick the same file again after removing it.
        event.target.value = '';
    }

    function handleDrop(event: DragEvent<HTMLLabelElement>) {
        event.preventDefault();
        setIsDragging(false);
        onChange(event.dataTransfer.files[0] ?? null);
    }

    function handleDragOver(event: DragEvent<HTMLLabelElement>) {
        event.preventDefault();
        setIsDragging(true);
    }

    const className = [
        'image-picker',
        isDragging && 'image-picker-dragging',
        error && 'image-picker-invalid',
    ]
        .filter(Boolean)
        .join(' ');

    return (
        <div>
            <label
                className={className}
                onDragOver={handleDragOver}
                onDragLeave={() => setIsDragging(false)}
                onDrop={handleDrop}
            >
                <input
                    className="visually-hidden"
                    id={id}
                    type="file"
                    accept={acceptedTypes.join(',')}
                    aria-describedby={error ? errorId : undefined}
                    onChange={handleInputChange}
                />
                {previewUrl && file ? (
                    <>
                        <img className="image-picker-preview" src={previewUrl} alt="Preview of the chosen photo" />
                        <span className="image-picker-caption">{file.name} · tap to change the photo</span>
                    </>
                ) : (
                    <>
                        <Icon name="camera" className="image-picker-icon" />
                        <span className="image-picker-title">Add a photo of the problem</span>
                        <span className="image-picker-hint">{hint}</span>
                    </>
                )}
            </label>
            {error && (
                <p className="image-picker-error" id={errorId}>
                    <Icon name="alert" className="image-picker-error-icon" />
                    <span>{error}</span>
                </p>
            )}
        </div>
    );
}

export default ImagePicker;
