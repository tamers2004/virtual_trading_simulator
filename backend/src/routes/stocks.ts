import { Router, Response } from 'express';
import { stockQueries, priceHistoryQueries } from '../db/queries';
import { AuthRequest, authMiddleware } from '../middleware/auth';

const router = Router();

router.get('/', authMiddleware, (_req: AuthRequest, res: Response) => {
  const stocks = stockQueries.findAll();
  res.json(stocks);
});

router.get('/:id', authMiddleware, (req: AuthRequest, res: Response) => {
  const id = parseInt(req.params.id);
  const stock = stockQueries.findById(id);
  if (!stock) return res.status(404).json({ error: 'Stock not found' });
  res.json(stock);
});

router.get('/:id/history', authMiddleware, (req: AuthRequest, res: Response) => {
  const id = parseInt(req.params.id);
  const range = (req.query.range as string) || '1M';
  const history = priceHistoryQueries.findByStockId(id, range);
  res.json(history);
});

export default router;
