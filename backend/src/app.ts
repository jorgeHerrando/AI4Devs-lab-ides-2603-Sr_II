import cors from 'cors';
import express, { NextFunction, Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { AppError } from './application/errors';
import { CreateCandidateUseCase } from './application/use-cases/create-candidate.use-case';
import { LocalFileStorageService } from './infrastructure/file-storage.service';
import { CandidateController } from './infrastructure/controllers/candidate.controller';
import { PrismaCandidateRepository } from './infrastructure/prisma-candidate.repository';
import { buildCandidateRoutes } from './routes/candidate.routes';

interface AppDependencies {
  prismaClient?: PrismaClient;
  candidateController?: CandidateController;
  corsOrigins?: string[];
}

const createCandidateController = (prismaClient: PrismaClient) => {
  const candidateRepository = new PrismaCandidateRepository(prismaClient);
  const fileStorageService = new LocalFileStorageService();
  const createCandidateUseCase = new CreateCandidateUseCase({
    candidateRepository,
    fileStorage: fileStorageService,
  });

  return new CandidateController(createCandidateUseCase);
};

const parseCorsOrigins = (origins: string[] | undefined): string[] => {
  if (origins && origins.length > 0) {
    return origins;
  }

  const envOrigins = process.env.CORS_ORIGIN ?? 'http://localhost:3000';
  return envOrigins
    .split(',')
    .map((origin) => origin.trim())
    .filter((origin) => origin.length > 0);
};

export const createApp = (deps: AppDependencies) => {
  const app = express();
  const allowedOrigins = parseCorsOrigins(deps.corsOrigins);
  const candidateController =
    deps.candidateController ??
    createCandidateController(
      deps.prismaClient ?? new PrismaClient(),
    );

  app.use(
    cors({
      origin: (origin, callback) => {
        if (!origin || allowedOrigins.includes(origin)) {
          callback(null, true);
          return;
        }
        callback(new Error('Origin not allowed by CORS'));
      },
      methods: ['GET', 'POST', 'OPTIONS'],
    }),
  );
  app.use(express.json());

  app.get('/', (req, res) => {
    res.send('Hola LTI!');
  });

  app.use('/api/candidates', buildCandidateRoutes(candidateController));

  app.use((req, res) => {
    res.status(404).json({
      error: {
        code: 'NOT_FOUND',
        message: 'Resource not found',
      },
    });
  });

  app.use((err: unknown, req: Request, res: Response, next: NextFunction) => {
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

    if (err instanceof Error && err.message === 'Origin not allowed by CORS') {
      res.status(403).json({
        error: {
          code: 'CORS_FORBIDDEN',
          message: 'Origin not allowed',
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
