import { Router, Response } from 'express';
import { watchlistQueries, stockQueries } from '../db/queries';
import { AuthRequest, authMiddleware } from '../middleware/auth';

const router = Router();

router.get('/', authMiddleware, (req: AuthRequest, res: Response) => {
  const items = watchlistQueries.findByUser(req.userId!);
  const mapped = items.map((item: any) => ({
    id: item.id,
    stock_id: item.stock_id,
    created_at: item.created_at,
    stock: {
      id: item.stock_id,
      symbol: item.symbol,
      company_name: item.company_name,
      sector: item.sector,
      current_price: item.current_price,
      previous_close: item.previous_close,
      change_percent: item.change_percent,
      market_cap: item.market_cap,
      logo_url: item.logo_url,
    },
  }));
  res.json(mapped);
});

router.post('/:stockId', authMiddleware, (req: AuthRequest, res: Response) => {
  const stockId = parseInt(req.params.stockId);
  const stock = stockQueries.findById(stockId);
  if (!stock) return res.status(404).json({ error: 'Stock not found' });

  watchlistQueries.add(req.userId!, stockId);
  const items = watchlistQueries.findByUser(req.userId!);
  const added = items.find((i: any) => i.stock_id === stockId);
  res.status(201).json(added);
});

router.delete('/:stockId', authMiddleware, (req: AuthRequest, res: Response) => {
  const stockId = parseInt(req.params.stockId);
  watchlistQueries.remove(req.userId!, stockId);
  res.status(204).send();
});

export default router;
