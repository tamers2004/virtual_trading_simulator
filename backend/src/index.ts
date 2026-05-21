import express from 'express';
import cors from 'cors';
import authRoutes from './routes/auth';
import stockRoutes from './routes/stocks';
import watchlistRoutes from './routes/watchlist';
import portfolioRoutes from './routes/portfolio';
import orderRoutes from './routes/orders';
import leaderboardRoutes from './routes/leaderboard';
import marketRoutes from './routes/market';

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

app.use('/api/auth', authRoutes);
app.use('/api/stocks', stockRoutes);
app.use('/api/watchlist', watchlistRoutes);
app.use('/api/portfolio', portfolioRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/leaderboard', leaderboardRoutes);
app.use('/api/market', marketRoutes);

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.listen(PORT, () => {
  console.log(`Backend running on http://localhost:${PORT}`);
});
