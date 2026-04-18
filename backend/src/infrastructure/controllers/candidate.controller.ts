import { NextFunction, Request, Response } from 'express';
import { CreateCandidateUseCase } from '../../application/use-cases/create-candidate.use-case';

export class CandidateController {
  constructor(private readonly createCandidateUseCase: CreateCandidateUseCase) {}

  create = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const file = req.file
        ? {
            originalName: req.file.originalname,
            mimeType: req.file.mimetype,
            size: req.file.size,
            buffer: req.file.buffer,
          }
        : null;

      const candidate = await this.createCandidateUseCase.execute({
        candidate: {
          firstName: req.body.firstName,
          lastName: req.body.lastName,
          email: req.body.email,
          phone: req.body.phone,
          address: req.body.address,
          education: req.body.education,
          workExperience: req.body.workExperience,
        },
        file,
      });

      res.status(201).json({
        message: 'Candidate added successfully',
        data: {
          id: candidate.id,
          firstName: candidate.firstName,
          lastName: candidate.lastName,
          email: candidate.email,
          cvFilePath: candidate.cvFilePath,
          createdAt: candidate.createdAt,
        },
      });
    } catch (error) {
      next(error);
    }
  };
}
