import request from 'supertest';
import { CandidateController } from '../infrastructure/controllers/candidate.controller';
import { Candidate } from '../domain/candidate';
import { CandidateUploadFile, FileStoragePort } from '../domain/file-storage.port';
import {
  CandidateRepositoryPort,
  CreateCandidateRecord,
} from '../domain/candidate-repository.port';
import { buildCandidateRoutes } from '../routes/candidate.routes';
import { CreateCandidateUseCase } from '../application/use-cases/create-candidate.use-case';
import express from 'express';
import cors from 'cors';
import { AppError } from '../application/errors';

class InMemoryCandidateRepository implements CandidateRepositoryPort {
  private records: Candidate[] = [];
  private nextId = 1;

  async findByEmail(email: string): Promise<Candidate | null> {
    return this.records.find((record) => record.email === email) ?? null;
  }

  async create(record: CreateCandidateRecord): Promise<Candidate> {
    const now = new Date();
    const candidate: Candidate = {
      ...record,
      id: this.nextId,
      createdAt: now,
      updatedAt: now,
    };
    this.records.push(candidate);
    this.nextId += 1;
    return candidate;
  }
}

class InMemoryFileStorageService implements FileStoragePort {
  async storeCandidateCV(file: CandidateUploadFile) {
    const isPdf = file.mimeType === 'application/pdf';
    return {
      fileName: isPdf ? 'stored-cv.pdf' : 'stored-cv.docx',
      backendRelativePath: isPdf
        ? 'uploads/cvs/stored-cv.pdf'
        : 'uploads/cvs/stored-cv.docx',
      publicPath: isPdf ? '/files/stored-cv.pdf' : null,
    };
  }
}

const buildTestApp = () => {
  const app = express();
  const candidateController = new CandidateController(
    new CreateCandidateUseCase({
      candidateRepository: new InMemoryCandidateRepository(),
      fileStorage: new InMemoryFileStorageService(),
    }),
  );

  app.use(
    cors({
      origin: 'http://localhost:3000',
    }),
  );
  app.use('/api/candidates', buildCandidateRoutes(candidateController));
  app.use((err: unknown, req: express.Request, res: express.Response, next: express.NextFunction) => {
    if (err instanceof AppError) {
      res.status(err.statusCode).json({
        error: {
          code: err.code,
          message: err.message,
          details: err.details ?? [],
        },
      });
      return;
    }

    res.status(500).json({
      error: {
        code: 'INTERNAL_SERVER_ERROR',
        message: 'An unexpected error occurred',
      },
    });
  });

  return app;
};

describe('POST /api/candidates', () => {
  it('creates candidate with a PDF and returns a public file path', async () => {
    const app = buildTestApp();

    const response = await request(app)
      .post('/api/candidates')
      .field('firstName', 'Ada')
      .field('lastName', 'Lovelace')
      .field('email', 'ada@example.com')
      .field('phone', '123456')
      .field('address', 'London')
      .field('education', 'Math')
      .field('workExperience', 'Analytical Engine')
      .attach('cv', Buffer.from('pdf-content'), {
        filename: 'resume.pdf',
        contentType: 'application/pdf',
      });

    expect(response.statusCode).toBe(201);
    expect(response.body.message).toBe('Candidate added successfully');
    expect(response.body.data.email).toBe('ada@example.com');
    expect(response.body.data.cvFilePath).toBe('/files/stored-cv.pdf');
  });

  it('rejects invalid email format', async () => {
    const app = buildTestApp();

    const response = await request(app)
      .post('/api/candidates')
      .field('firstName', 'Ada')
      .field('lastName', 'Lovelace')
      .field('email', 'ada-example.com')
      .field('phone', '123456')
      .field('address', 'London')
      .field('education', 'Math')
      .field('workExperience', 'Analytical Engine')
      .attach('cv', Buffer.from('pdf-content'), {
        filename: 'resume.pdf',
        contentType: 'application/pdf',
      });

    expect(response.statusCode).toBe(400);
    expect(response.body.error.code).toBe('VALIDATION_ERROR');
  });

  it('rejects request when CV file is missing', async () => {
    const app = buildTestApp();

    const response = await request(app)
      .post('/api/candidates')
      .field('firstName', 'Ada')
      .field('lastName', 'Lovelace')
      .field('email', 'ada@example.com')
      .field('phone', '123456')
      .field('address', 'London')
      .field('education', 'Math')
      .field('workExperience', 'Analytical Engine');

    expect(response.statusCode).toBe(400);
    expect(response.body.error.code).toBe('VALIDATION_ERROR');
    expect(response.body.error.details).toContain('cv');
  });

  it('rejects unsupported file type', async () => {
    const app = buildTestApp();

    const response = await request(app)
      .post('/api/candidates')
      .field('firstName', 'Ada')
      .field('lastName', 'Lovelace')
      .field('email', 'ada@example.com')
      .field('phone', '123456')
      .field('address', 'London')
      .field('education', 'Math')
      .field('workExperience', 'Analytical Engine')
      .attach('cv', Buffer.from('image-content'), {
        filename: 'resume.png',
        contentType: 'image/png',
      });

    expect(response.statusCode).toBe(400);
    expect(response.body.error.code).toBe('VALIDATION_ERROR');
  });

  it('creates candidate with DOCX and keeps backend file path', async () => {
    const app = buildTestApp();

    const response = await request(app)
      .post('/api/candidates')
      .field('firstName', 'Grace')
      .field('lastName', 'Hopper')
      .field('email', 'grace@example.com')
      .field('phone', '123456')
      .field('address', 'New York')
      .field('education', 'Yale')
      .field('workExperience', 'Navy')
      .attach('cv', Buffer.from('docx-content'), {
        filename: 'resume.docx',
        contentType:
          'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      });

    expect(response.statusCode).toBe(201);
    expect(response.body.data.cvFilePath).toBe('uploads/cvs/stored-cv.docx');
  });

  it('rejects duplicate candidate email', async () => {
    const app = buildTestApp();
    await request(app)
      .post('/api/candidates')
      .field('firstName', 'Ada')
      .field('lastName', 'Lovelace')
      .field('email', 'ada@example.com')
      .field('phone', '123456')
      .field('address', 'London')
      .field('education', 'Math')
      .field('workExperience', 'Analytical Engine')
      .attach('cv', Buffer.from('pdf-content'), {
        filename: 'resume.pdf',
        contentType: 'application/pdf',
      });

    const duplicateResponse = await request(app)
      .post('/api/candidates')
      .field('firstName', 'Ada')
      .field('lastName', 'Lovelace')
      .field('email', 'ada@example.com')
      .field('phone', '123456')
      .field('address', 'London')
      .field('education', 'Math')
      .field('workExperience', 'Analytical Engine')
      .attach('cv', Buffer.from('pdf-content'), {
        filename: 'resume.pdf',
        contentType: 'application/pdf',
      });

    expect(duplicateResponse.statusCode).toBe(409);
    expect(duplicateResponse.body.error.code).toBe('CONFLICT');
  });
});
