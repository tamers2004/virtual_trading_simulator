export interface User {
  id: number;
  email: string;
  username: string;
  password_hash: string;
  cash_balance: number;
  created_at: string;
  updated_at: string;
}

export interface UserPublic {
  id: number;
  email: string;
  username: string;
  cash_balance: number;
  created_at: string;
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

export interface PriceHistory {
  id: number;
  stock_id: number;
  price: number;
  volume: number;
  timestamp: string;
}

export interface WatchlistItem {
  id: number;
  user_id: number;
  stock_id: number;
  created_at: string;
}

export interface PortfolioItem {
  id: number;
  user_id: number;
  stock_id: number;
  quantity: number;
  avg_price: number;
}

export interface Transaction {
  id: number;
  user_id: number;
  stock_id: number;
  type: 'BUY' | 'SELL';
  quantity: number;
  price: number;
  total: number;
  status: string;
  created_at: string;
}

export interface UserStats {
  id: number;
  user_id: number;
  total_return: number;
  total_profit: number;
  weekly_return: number;
  rank: number;
}

export interface NewsItem {
  id: number;
  title: string;
  summary: string;
  source: string;
  image_url: string | null;
  created_at: string;
}
