import { Router } from 'express';
import multer from 'multer';
import { CandidateController } from '../infrastructure/controllers/candidate.controller';

const upload = multer({ storage: multer.memoryStorage() });

export const buildCandidateRoutes = (
  candidateController: CandidateController,
): Router => {
  const router = Router();

  router.post('/', upload.single('cv'), candidateController.create);

  return router;
};
