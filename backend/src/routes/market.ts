import { Router, Response } from 'express';
import { newsQueries } from '../db/queries';
import { authMiddleware, AuthRequest } from '../middleware/auth';

const router = Router();

router.get('/news', authMiddleware, (_req: AuthRequest, res: Response) => {
  const news = newsQueries.findAll();
  res.json(news);
});

export default router;
