import { Router, Response } from 'express';
import { stockQueries, priceHistoryQueries, portfolioQueries } from '../db/queries';
import { AuthRequest, authMiddleware } from '../middleware/auth';

const router = Router();

router.get('/', authMiddleware, (req: AuthRequest, res: Response) => {
  const { search, sector, sort, order, page, limit } = req.query;

  if (search || sector || sort) {
    const result = stockQueries.findFiltered({
      search: search as string,
      sector: sector as string,
      sort: sort as string,
      order: order as string,
      page: page ? parseInt(page as string) : undefined,
      limit: limit ? parseInt(limit as string) : undefined,
    });
    return res.json(result);
  }

  const stocks = stockQueries.findAll();
  res.json(stocks);
});

router.get('/sectors', authMiddleware, (_req: AuthRequest, res: Response) => {
  const sectors = stockQueries.findAllSectors();
  res.json(sectors.map((s: any) => s.sector));
});

router.get('/:id', authMiddleware, (req: AuthRequest, res: Response) => {
  const id = parseInt(req.params.id);
  const stock = stockQueries.findById(id);
  if (!stock) return res.status(404).json({ error: 'Stock not found' });
  res.json(stock);
});

router.get('/:id/position', authMiddleware, (req: AuthRequest, res: Response) => {
  const id = parseInt(req.params.id);
  const stock = stockQueries.findById(id);
  if (!stock) return res.status(404).json({ error: 'Stock not found' });

  const holding = portfolioQueries.findByUserAndStock(req.userId!, id);
  if (!holding) return res.json(null);

  res.json({
    quantity: holding.quantity,
    avg_price: holding.avg_price,
    current_value: parseFloat((holding.quantity * stock.current_price).toFixed(2)),
    pl: parseFloat(((stock.current_price - holding.avg_price) * holding.quantity).toFixed(2)),
    pl_percent: parseFloat((((stock.current_price - holding.avg_price) / holding.avg_price) * 100).toFixed(2)),
  });
});

router.get('/:id/history', authMiddleware, (req: AuthRequest, res: Response) => {
  const id = parseInt(req.params.id);
  const range = (req.query.range as string) || '1M';
  const history = priceHistoryQueries.findByStockId(id, range);
  res.json(history);
});

export default router;
