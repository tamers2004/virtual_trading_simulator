export interface User {
  id: number;
  email: string;
  username: string;
  cash_balance: number;
  created_at: string;
}

export interface AuthResponse {
  token: string;
  user: User;
}

export interface Stock {
  id: number;
  symbol: string;
  company_name: string;
  sector: string;
  current_price: number;
  previous_close: number;
  change_percent: number;
  market_cap: number;
  logo_url: string | null;
}

export interface PricePoint {
  price: number;
  volume: number;
  timestamp: string;
}

export interface WatchlistItem {
  id: number;
  stock_id: number;
  stock: Stock;
  created_at: string;
}

export interface PortfolioItem {
  id: number;
  stock_id: number;
  stock: Stock;
  quantity: number;
  avg_price: number;
  current_value: number;
  pl: number;
  pl_percent: number;
}

export interface Transaction {
  id: number;
  user_id: number;
  stock_id: number;
  stock: Stock;
  type: 'BUY' | 'SELL';
  quantity: number;
  price: number;
  total: number;
  status: string;
  created_at: string;
}

export interface OrderRequest {
  stock_id: number;
  type: 'BUY' | 'SELL';
  quantity: number;
}

export interface OrderBookEntry {
  price: number;
  amount: number;
  total: number;
}

export interface OrderBook {
  bids: OrderBookEntry[];
  asks: OrderBookEntry[];
  spread: number;
  last_price: number;
}

export interface LeaderboardEntry {
  rank: number;
  user_id: number;
  username: string;
  avatar_url: string | null;
  total_return: number;
  total_profit: number;
  weekly_return: number;
}

export interface UserStats {
  total_return: number;
  total_profit: number;
  weekly_return: number;
  rank: number;
  percentile: number;
}

export interface NewsItem {
  id: number;
  title: string;
  summary: string;
  source: string;
  image_url: string | null;
  created_at: string;
}

export interface PortfolioSummary {
  total_equity: number;
  unrealized_pl: number;
  buying_power: number;
  daily_change: number;
  daily_change_percent: number;
}
