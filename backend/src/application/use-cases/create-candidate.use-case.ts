import { ConflictError, ValidationError } from '../errors';
import { Candidate, CandidateInput } from '../../domain/candidate';
import {
  CandidateUploadFile,
  FileStoragePort,
} from '../../domain/file-storage.port';
import { CandidateRepositoryPort } from '../../domain/candidate-repository.port';

interface CreateCandidateDependencies {
  candidateRepository: CandidateRepositoryPort;
  fileStorage: FileStoragePort;
}

const REQUIRED_FIELDS: Array<keyof CandidateInput> = [
  'firstName',
  'lastName',
  'email',
  'phone',
  'address',
  'education',
  'workExperience',
];

const ALLOWED_MIME_TYPES = new Set<string>([
  'application/pdf',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
]);

const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024;

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export class CreateCandidateUseCase {
  constructor(private readonly deps: CreateCandidateDependencies) {}

  async execute(input: {
    candidate: CandidateInput;
    file: CandidateUploadFile | null;
  }): Promise<Candidate> {
    const { candidate, file } = input;
    const missingFields = REQUIRED_FIELDS.filter((field) => {
      const value = candidate[field];
      return !value || value.trim().length === 0;
    });

    if (missingFields.length > 0) {
      throw new ValidationError('Missing required fields', missingFields);
    }

    if (!emailRegex.test(candidate.email)) {
      throw new ValidationError('Invalid email format', ['email']);
    }

    if (!file) {
      throw new ValidationError('CV file is required', ['cv']);
    }

    if (!ALLOWED_MIME_TYPES.has(file.mimeType)) {
      throw new ValidationError('CV file type is not supported', ['cv']);
    }

    if (file.size > MAX_FILE_SIZE_BYTES) {
      throw new ValidationError('CV file exceeds 5MB limit', ['cv']);
    }

    const existingCandidate = await this.deps.candidateRepository.findByEmail(
      candidate.email,
    );
    if (existingCandidate) {
      throw new ConflictError('A candidate with this email already exists');
    }

    const storedFile = await this.deps.fileStorage.storeCandidateCV(file);

    return this.deps.candidateRepository.create({
      ...candidate,
      cvFileName: storedFile.fileName,
      cvFilePath: storedFile.publicPath ?? storedFile.backendRelativePath,
    });
  }
}
