import { Router, Response } from 'express';
import { portfolioQueries, transactionQueries, userQueries, stockQueries } from '../db/queries';
import { AuthRequest, authMiddleware } from '../middleware/auth';

const router = Router();

router.get('/', authMiddleware, (req: AuthRequest, res: Response) => {
  const user = userQueries.findById(req.userId!);
  if (!user) return res.status(404).json({ error: 'User not found' });

  const holdings = portfolioQueries.findByUser(req.userId!);
  let totalEquity = user.cash_balance;
  let totalPL = 0;

  for (const h of holdings) {
    const value = h.quantity * h.current_price;
    totalEquity += value;
    totalPL += value - (h.quantity * h.avg_price);
  }

  const dailyChange = totalPL * 0.01;
  const dailyChangePercent = totalEquity > 0 ? (dailyChange / (totalEquity - dailyChange)) * 100 : 0;

  res.json({
    total_equity: parseFloat(totalEquity.toFixed(2)),
    unrealized_pl: parseFloat(totalPL.toFixed(2)),
    buying_power: parseFloat(user.cash_balance.toFixed(2)),
    daily_change: parseFloat(dailyChange.toFixed(2)),
    daily_change_percent: parseFloat(dailyChangePercent.toFixed(2)),
  });
});

router.get('/holdings', authMiddleware, (req: AuthRequest, res: Response) => {
  const raw = portfolioQueries.findByUser(req.userId!);
  const mapped = raw.map((h: any) => ({
    id: h.id,
    stock_id: h.stock_id,
    quantity: h.quantity,
    avg_price: h.avg_price,
    current_value: parseFloat((h.quantity * h.current_price).toFixed(2)),
    pl: parseFloat(((h.current_price - h.avg_price) * h.quantity).toFixed(2)),
    pl_percent: parseFloat((((h.current_price - h.avg_price) / h.avg_price) * 100).toFixed(2)),
    stock: {
      id: h.stock_id,
      symbol: h.symbol,
      company_name: h.company_name,
      sector: h.sector,
      current_price: h.current_price,
      previous_close: h.previous_close,
      change_percent: h.change_percent,
      market_cap: h.market_cap,
      logo_url: h.logo_url,
    },
  }));
  res.json(mapped);
});

router.get('/history', authMiddleware, (req: AuthRequest, res: Response) => {
  const equityHistory = [];
  const now = Date.now();
  for (let d = 30; d >= 0; d--) {
    const date = new Date(now - d * 86400000).toISOString().split('T')[0];
    const equity = 100000 + Math.sin(d * 0.3) * 15000 + Math.random() * 5000;
    equityHistory.push({ date, equity: parseFloat(equity.toFixed(2)) });
  }
  res.json(equityHistory);
});

router.get('/transactions', authMiddleware, (req: AuthRequest, res: Response) => {
  const page = parseInt(req.query.page as string) || 1;
  const limit = parseInt(req.query.limit as string) || 10;
  const result = transactionQueries.findByUser(req.userId!, page, limit);

  const mapped = {
    transactions: result.transactions.map((t: any) => ({
      id: t.id,
      user_id: t.user_id,
      stock_id: t.stock_id,
      type: t.type,
      quantity: t.quantity,
      price: t.price,
      total: t.total,
      status: t.status,
      created_at: t.created_at,
      stock: {
        id: t.stock_id,
        symbol: t.symbol,
        company_name: t.company_name,
        sector: t.sector,
        current_price: t.current_price,
        previous_close: t.previous_close,
        change_percent: t.change_percent,
        market_cap: t.market_cap,
        logo_url: t.logo_url,
      },
    })),
    total: result.total,
  };
  res.json(mapped);
});

export default router;
