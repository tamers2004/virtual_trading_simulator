import { Router, Response } from 'express';
import { statsQueries, userQueries } from '../db/queries';
import { AuthRequest, authMiddleware } from '../middleware/auth';

const router = Router();

router.get('/', authMiddleware, (req: AuthRequest, res: Response) => {
  const period = (req.query.period as string) || 'all';
  const ranked = statsQueries.getRanked(50);

  const mapped = ranked.map((r: any) => ({
    rank: r.rank,
    user_id: r.user_id,
    username: r.username,
    avatar_url: null,
    total_return: r.total_return,
    total_profit: r.total_profit,
    weekly_return: r.weekly_return,
  }));

  res.json(mapped);
});

router.get('/me', authMiddleware, (req: AuthRequest, res: Response) => {
  const user = userQueries.findById(req.userId!);
  if (!user) return res.status(404).json({ error: 'User not found' });

  let stats = statsQueries.findByUser(req.userId!);
  if (!stats) {
    stats = { id: 0, user_id: req.userId!, total_return: 0, total_profit: 0, weekly_return: 0, rank: 0 };
  }

  const totalUsers = statsQueries.getRanked(10000).length || 1;
  const percentile = parseFloat((((totalUsers - stats.rank) / totalUsers) * 100).toFixed(1));

  res.json({
    total_return: stats.total_return,
    total_profit: stats.total_profit,
    weekly_return: stats.weekly_return,
    rank: stats.rank,
    percentile,
  });
});

export default router;
