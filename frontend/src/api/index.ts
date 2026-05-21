import client from './client';
import type {
  AuthResponse,
  Stock,
  PricePoint,
  WatchlistItem,
  PortfolioItem,
  PortfolioSummary,
  Transaction,
  OrderRequest,
  OrderBook,
  LeaderboardEntry,
  UserStats,
  NewsItem,
  User,
} from '../types';

export const authApi = {
  signUp: (data: { email: string; username: string; password: string }) =>
    client.post<AuthResponse>('/auth/signup', data).then((r) => r.data),
  signIn: (data: { email: string; password: string }) =>
    client.post<AuthResponse>('/auth/signin', data).then((r) => r.data),
  me: () => client.get<User>('/auth/me').then((r) => r.data),
};

export const stocksApi = {
  list: () => client.get<Stock[]>('/stocks').then((r) => r.data),
  search: (params?: { search?: string; sector?: string; sort?: string; order?: string; page?: number; limit?: number }) =>
    client.get<{ stocks: Stock[]; total: number; page: number; limit: number }>('/stocks', { params }).then((r) => r.data),
  sectors: () => client.get<string[]>('/stocks/sectors').then((r) => r.data),
  get: (id: number) => client.get<Stock>(`/stocks/${id}`).then((r) => r.data),
  position: (id: number) => client.get<{ quantity: number; avg_price: number; current_value: number; pl: number; pl_percent: number } | null>(`/stocks/${id}/position`).then((r) => r.data),
  history: (id: number, range = '1M') =>
    client.get<PricePoint[]>(`/stocks/${id}/history`, { params: { range } }).then((r) => r.data),
};

export const watchlistApi = {
  list: () => client.get<WatchlistItem[]>('/watchlist').then((r) => r.data),
  add: (stockId: number) => client.post<WatchlistItem>(`/watchlist/${stockId}`).then((r) => r.data),
  remove: (stockId: number) => client.delete(`/watchlist/${stockId}`),
};

export const portfolioApi = {
  summary: () => client.get<PortfolioSummary>('/portfolio').then((r) => r.data),
  holdings: () => client.get<PortfolioItem[]>('/portfolio/holdings').then((r) => r.data),
  history: () => client.get<{ date: string; equity: number }[]>('/portfolio/history').then((r) => r.data),
  transactions: (params?: { page?: number; limit?: number }) =>
    client.get<{ transactions: Transaction[]; total: number }>('/portfolio/transactions', { params }).then((r) => r.data),
};

export const ordersApi = {
  place: (data: OrderRequest) => client.post('/orders', data).then((r) => r.data),
  book: (stockId: number) => client.get<OrderBook>(`/orders/book/${stockId}`).then((r) => r.data),
  positions: () => client.get<PortfolioItem[]>('/orders/positions').then((r) => r.data),
};

export const leaderboardApi = {
  list: (period = 'all') =>
    client.get<LeaderboardEntry[]>('/leaderboard', { params: { period } }).then((r) => r.data),
  myStats: () => client.get<UserStats>('/leaderboard/me').then((r) => r.data),
};

export const marketApi = {
  news: () => client.get<NewsItem[]>('/market/news').then((r) => r.data),
};
