import { CreatedCandidateResponse } from '../domain/candidate';

interface ApiSuccessPayload {
  data: CreatedCandidateResponse;
  message: string;
}

interface ApiErrorPayload {
  error?: {
    code?: string;
    message?: string;
  };
}

export interface CandidateApiService {
  createCandidate(formData: FormData): Promise<CreatedCandidateResponse>;
}

const API_URL =
  process.env.REACT_APP_API_URL?.trim() || 'http://localhost:3010';

export class HttpCandidateApiService implements CandidateApiService {
  async createCandidate(formData: FormData): Promise<CreatedCandidateResponse> {
    const response = await fetch(`${API_URL}/api/candidates`, {
      method: 'POST',
      body: formData,
    });

    if (!response.ok) {
      let message = 'Could not create candidate. Please try again.';
      try {
        const payload = (await response.json()) as ApiErrorPayload;
        if (payload.error?.message) {
          message = payload.error.message;
        }
      } catch (error) {
        // Keep fallback message when error body is unavailable.
      }
      throw new Error(message);
    }

    const payload = (await response.json()) as ApiSuccessPayload;
    return payload.data;
  }
}
