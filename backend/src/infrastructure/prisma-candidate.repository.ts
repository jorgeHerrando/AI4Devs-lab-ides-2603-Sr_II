import { PrismaClient } from '@prisma/client';
import {
  CandidateRepositoryPort,
  CreateCandidateRecord,
} from '../domain/candidate-repository.port';
import { Candidate } from '../domain/candidate';

type CandidateDelegate = {
  findUnique(args: { where: { email: string } }): Promise<Candidate | null>;
  create(args: { data: CreateCandidateRecord }): Promise<Candidate>;
};

export class PrismaCandidateRepository implements CandidateRepositoryPort {
  constructor(private readonly prisma: PrismaClient) {}

  private get candidateModel(): CandidateDelegate {
    return (this.prisma as PrismaClient & { candidate: CandidateDelegate })
      .candidate;
  }

  findByEmail(email: string): Promise<Candidate | null> {
    return this.candidateModel.findUnique({
      where: { email },
    });
  }

  create(record: CreateCandidateRecord): Promise<Candidate> {
    return this.candidateModel.create({
      data: record,
    });
  }
}
