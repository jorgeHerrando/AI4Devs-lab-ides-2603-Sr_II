import { useState } from 'react';
import { CreatedCandidateResponse } from '../domain/candidate';
import {
  CandidateApiService,
  HttpCandidateApiService,
} from '../services/candidate-api.service';

interface UseCreateCandidateResult {
  isLoading: boolean;
  errorMessage: string | null;
  createdCandidate: CreatedCandidateResponse | null;
  createCandidate: (formData: FormData) => Promise<void>;
  resetStatus: () => void;
}

export const useCreateCandidate = (
  candidateApiService: CandidateApiService = new HttpCandidateApiService(),
): UseCreateCandidateResult => {
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [createdCandidate, setCreatedCandidate] =
    useState<CreatedCandidateResponse | null>(null);

  const createCandidate = async (formData: FormData) => {
    setIsLoading(true);
    setErrorMessage(null);
    try {
      const candidate = await candidateApiService.createCandidate(formData);
      setCreatedCandidate(candidate);
    } catch (error) {
      const fallback = 'Server connection failed. Please try again.';
      if (error instanceof Error) {
        setErrorMessage(error.message || fallback);
      } else {
        setErrorMessage(fallback);
      }
      setCreatedCandidate(null);
    } finally {
      setIsLoading(false);
    }
  };

  const resetStatus = () => {
    setErrorMessage(null);
    setCreatedCandidate(null);
  };

  return {
    isLoading,
    errorMessage,
    createdCandidate,
    createCandidate,
    resetStatus,
  };
};
