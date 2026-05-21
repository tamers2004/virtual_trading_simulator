import { Router, Response } from 'express';
import { stockQueries, portfolioQueries, transactionQueries, userQueries } from '../db/queries';
import { AuthRequest, authMiddleware } from '../middleware/auth';

const router = Router();

router.post('/', authMiddleware, (req: AuthRequest, res: Response) => {
  const { stock_id, type, quantity } = req.body;

  if (!stock_id || !type || !quantity) {
    return res.status(400).json({ error: 'stock_id, type, and quantity are required' });
  }
  if (type !== 'BUY' && type !== 'SELL') {
    return res.status(400).json({ error: 'Type must be BUY or SELL' });
  }
  if (quantity <= 0 || !Number.isInteger(quantity)) {
    return res.status(400).json({ error: 'Quantity must be a positive integer' });
  }

  const stock = stockQueries.findById(stock_id);
  if (!stock) return res.status(404).json({ error: 'Stock not found' });

  const user = userQueries.findById(req.userId!);
  if (!user) return res.status(404).json({ error: 'User not found' });

  const price = stock.current_price;
  const total = parseFloat((price * quantity).toFixed(2));

  if (type === 'BUY') {
    if (total > user.cash_balance) {
      return res.status(400).json({ error: 'Insufficient funds' });
    }

    userQueries.updateCash(req.userId!, parseFloat((user.cash_balance - total).toFixed(2)));

    const existing = portfolioQueries.findByUserAndStock(req.userId!, stock_id);
    if (existing) {
      const newQty = existing.quantity + quantity;
      const newAvg = parseFloat(((existing.avg_price * existing.quantity + total) / newQty).toFixed(2));
      portfolioQueries.upsert(req.userId!, stock_id, newQty, newAvg);
    } else {
      portfolioQueries.upsert(req.userId!, stock_id, quantity, price);
    }
  } else {
    const existing = portfolioQueries.findByUserAndStock(req.userId!, stock_id);
    if (!existing || existing.quantity < quantity) {
      return res.status(400).json({ error: 'Insufficient shares' });
    }

    userQueries.updateCash(req.userId!, parseFloat((user.cash_balance + total).toFixed(2)));

    const newQty = existing.quantity - quantity;
    if (newQty === 0) {
      portfolioQueries.delete(req.userId!, stock_id);
    } else {
      portfolioQueries.upsert(req.userId!, stock_id, newQty, existing.avg_price);
    }
  }

  const transaction = transactionQueries.create(req.userId!, stock_id, type, quantity, price, total);

  res.status(201).json({
    message: `${type} order filled`,
    transaction: {
      ...transaction,
      stock: {
        id: stock.id,
        symbol: stock.symbol,
        company_name: stock.company_name,
        sector: stock.sector,
        current_price: stock.current_price,
        previous_close: stock.previous_close,
        change_percent: stock.change_percent,
        market_cap: stock.market_cap,
        logo_url: stock.logo_url,
      },
    },
  });
});

router.get('/positions', authMiddleware, (req: AuthRequest, res: Response) => {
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

router.get('/book/:stockId', authMiddleware, (req: AuthRequest, res: Response) => {
  const stockId = parseInt(req.params.stockId);
  const stock = stockQueries.findById(stockId);
  if (!stock) return res.status(404).json({ error: 'Stock not found' });

  const price = stock.current_price;
  const spread = price * 0.0015;

  const asks = [];
  const bids = [];

  for (let i = 1; i <= 5; i++) {
    asks.push({
      price: parseFloat((price + spread * i + Math.random() * spread * 0.5).toFixed(2)),
      amount: parseFloat((Math.random() * 2 + 0.1).toFixed(4)),
      total: 0,
    });
    const askTotal = asks[asks.length - 1].amount + (i > 1 ? asks[i - 2].total : 0);
    asks[asks.length - 1].total = parseFloat(askTotal.toFixed(4));

    bids.push({
      price: parseFloat((price - spread * i + Math.random() * spread * 0.5).toFixed(2)),
      amount: parseFloat((Math.random() * 2 + 0.1).toFixed(4)),
      total: 0,
    });
    const bidTotal = bids[bids.length - 1].amount + (i > 1 ? bids[i - 2].total : 0);
    bids[bids.length - 1].total = parseFloat(bidTotal.toFixed(4));
  }

  res.json({
    asks: asks.reverse(),
    bids,
    spread: parseFloat(spread.toFixed(2)),
    last_price: price,
  });
});

export default router;
