import { Candidate, CandidateInput } from './candidate';

export interface CreateCandidateRecord extends CandidateInput {
  cvFileName: string;
  cvFilePath: string;
}

export interface CandidateRepositoryPort {
  findByEmail(email: string): Promise<Candidate | null>;
  create(record: CreateCandidateRecord): Promise<Candidate>;
}
