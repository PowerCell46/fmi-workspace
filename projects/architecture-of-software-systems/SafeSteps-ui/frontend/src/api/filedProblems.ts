import { ENDPOINTS } from './endpoints';
import { postForm } from './request';

export type FiledProblemType =
    | 'SURFACE_DAMAGE'
    | 'SLIPPERY_SURFACE'
    | 'FLOODED_SURFACE'
    | 'OBSTRUCTION'
    | 'DRAINAGE_ISSUE'
    | 'DAMAGED_INFRASTRUCTURE'
    | 'ACCESSIBILITY'
    | 'OTHER';

export interface FiledProblemDraft {
    image: File;
    problemType: FiledProblemType;
    latitude: number;
    longitude: number;
    occurredAt: Date;
}

interface FiledProblemResponse {
    id: string;
}

export function fileProblem(draft: FiledProblemDraft): Promise<FiledProblemResponse> {
    const formData = new FormData();

    formData.append('image', draft.image);
    formData.append('problemType', draft.problemType);
    formData.append('latitude', String(draft.latitude));
    formData.append('longitude', String(draft.longitude));
    formData.append('occurredAt', draft.occurredAt.toISOString());

    return postForm<FiledProblemResponse>(ENDPOINTS.filedProblems, formData);
}
