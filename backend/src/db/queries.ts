import db from './index';
import type { User, Stock, PortfolioItem, Transaction, WatchlistItem, UserStats, NewsItem, PriceHistory } from '../types';

export const userQueries = {
  findByEmail: (email: string) => db.prepare('SELECT * FROM users WHERE email = ?').get(email) as User | undefined,
  findByUsername: (username: string) => db.prepare('SELECT * FROM users WHERE username = ?').get(username) as User | undefined,
  findById: (id: number) => db.prepare('SELECT * FROM users WHERE id = ?').get(id) as User | undefined,
  create: (email: string, username: string, hash: string) => {
    const result = db.prepare('INSERT INTO users (email, username, password_hash) VALUES (?, ?, ?)').run(email, username, hash);
    return db.prepare('SELECT * FROM users WHERE id = ?').get(result.lastInsertRowid) as User;
  },
  updateCash: (userId: number, cash: number) => {
    db.prepare('UPDATE users SET cash_balance = ?, updated_at = datetime(\'now\') WHERE id = ?').run(cash, userId);
  },
};

export const stockQueries = {
  findAll: () => db.prepare('SELECT * FROM stocks ORDER BY symbol').all() as Stock[],
  findFiltered: (params: { search?: string; sector?: string; sort?: string; order?: string; page?: number; limit?: number }) => {
    let sql = 'SELECT * FROM stocks WHERE 1=1';
    const binds: any[] = [];

    if (params.search) {
      sql += ' AND (symbol LIKE ? OR company_name LIKE ?)';
      const q = `%${params.search}%`;
      binds.push(q, q);
    }
    if (params.sector) {
      sql += ' AND sector = ?';
      binds.push(params.sector);
    }

    const sort = params.sort || 'symbol';
    const order = params.order === 'desc' ? 'DESC' : 'ASC';
    const allowedSort = ['symbol', 'current_price', 'change_percent', 'company_name', 'market_cap', 'sector'];
    const sortCol = allowedSort.includes(sort) ? sort : 'symbol';

    const countSql = sql;
    const total = (db.prepare(`SELECT COUNT(*) as count FROM (${countSql})`).get(...binds) as any).count;

    sql += ` ORDER BY ${sortCol} ${order}`;

    const page = params.page || 1;
    const limit = params.limit || 50;
    const offset = (page - 1) * limit;
    sql += ' LIMIT ? OFFSET ?';
    binds.push(limit, offset);

    const stocks = db.prepare(sql).all(...binds) as Stock[];
    return { stocks, total, page, limit };
  },
  findAllSectors: () => db.prepare('SELECT DISTINCT sector FROM stocks ORDER BY sector').all() as { sector: string }[],
  findById: (id: number) => db.prepare('SELECT * FROM stocks WHERE id = ?').get(id) as Stock | undefined,
  findBySymbol: (symbol: string) => db.prepare('SELECT * FROM stocks WHERE symbol = ?').get(symbol) as Stock | undefined,
  updatePrice: (id: number, price: number, prevClose: number, changePercent: number) => {
    db.prepare('UPDATE stocks SET current_price = ?, previous_close = ?, change_percent = ? WHERE id = ?').run(price, prevClose, changePercent, id);
  },
};

export const priceHistoryQueries = {
  findByStockId: (stockId: number, range: string) => {
    let days = 30;
    if (range === '1D') days = 1;
    else if (range === '1W') days = 7;
    else if (range === '1M') days = 30;

    return db.prepare(`
      SELECT * FROM price_history 
      WHERE stock_id = ? 
      AND timestamp >= datetime('now', ? || ' days')
      ORDER BY timestamp ASC
    `).all(stockId, `-${days}`) as PriceHistory[];
  },
};

export const watchlistQueries = {
  findByUser: (userId: number) => db.prepare(`
    SELECT wi.*, s.id as stock_id, s.symbol, s.company_name, s.sector, 
           s.current_price, s.previous_close, s.change_percent, s.market_cap, s.logo_url
    FROM watchlist_items wi
    JOIN stocks s ON s.id = wi.stock_id
    WHERE wi.user_id = ?
    ORDER BY wi.created_at DESC
  `).all(userId) as any[],
  add: (userId: number, stockId: number) => {
    db.prepare('INSERT OR IGNORE INTO watchlist_items (user_id, stock_id) VALUES (?, ?)').run(userId, stockId);
    return db.prepare('SELECT * FROM watchlist_items WHERE user_id = ? AND stock_id = ?').get(userId, stockId) as WatchlistItem;
  },
  remove: (userId: number, stockId: number) => {
    db.prepare('DELETE FROM watchlist_items WHERE user_id = ? AND stock_id = ?').run(userId, stockId);
  },
};

export const portfolioQueries = {
  findByUser: (userId: number) => db.prepare(`
    SELECT pi.*, s.symbol, s.company_name, s.sector, s.current_price, 
           s.previous_close, s.change_percent, s.market_cap, s.logo_url
    FROM portfolio_items pi
    JOIN stocks s ON s.id = pi.stock_id
    WHERE pi.user_id = ? AND pi.quantity > 0
    ORDER BY pi.quantity * s.current_price DESC
  `).all(userId) as any[],
  findByUserAndStock: (userId: number, stockId: number) => db.prepare(
    'SELECT * FROM portfolio_items WHERE user_id = ? AND stock_id = ?'
  ).get(userId, stockId) as PortfolioItem | undefined,
  upsert: (userId: number, stockId: number, quantity: number, avgPrice: number) => {
    const existing = portfolioQueries.findByUserAndStock(userId, stockId);
    if (existing) {
      db.prepare('UPDATE portfolio_items SET quantity = ?, avg_price = ? WHERE id = ?').run(quantity, avgPrice, existing.id);
    } else {
      db.prepare('INSERT INTO portfolio_items (user_id, stock_id, quantity, avg_price) VALUES (?, ?, ?, ?)').run(userId, stockId, quantity, avgPrice);
    }
  },
  delete: (userId: number, stockId: number) => {
    db.prepare('DELETE FROM portfolio_items WHERE user_id = ? AND stock_id = ?').run(userId, stockId);
  },
};

export const transactionQueries = {
  create: (userId: number, stockId: number, type: string, quantity: number, price: number, total: number) => {
    const result = db.prepare(
      'INSERT INTO transactions (user_id, stock_id, type, quantity, price, total, status) VALUES (?, ?, ?, ?, ?, ?, \'FILLED\')'
    ).run(userId, stockId, type, quantity, price, total);
    return db.prepare('SELECT * FROM transactions WHERE id = ?').get(result.lastInsertRowid) as Transaction;
  },
  findByUser: (userId: number, page = 1, limit = 10) => {
    const offset = (page - 1) * limit;
    const transactions = db.prepare(`
      SELECT t.*, s.symbol, s.company_name, s.sector, s.current_price, 
             s.previous_close, s.change_percent, s.market_cap, s.logo_url
      FROM transactions t
      JOIN stocks s ON s.id = t.stock_id
      WHERE t.user_id = ?
      ORDER BY t.created_at DESC
      LIMIT ? OFFSET ?
    `).all(userId, limit, offset) as any[];
    const total = (db.prepare('SELECT COUNT(*) as count FROM transactions WHERE user_id = ?').get(userId) as any).count;
    return { transactions, total };
  },
};

export const statsQueries = {
  findByUser: (userId: number) => db.prepare('SELECT * FROM user_stats WHERE user_id = ?').get(userId) as UserStats | undefined,
  upsert: (userId: number, data: { total_return: number; total_profit: number; weekly_return: number }) => {
    const existing = statsQueries.findByUser(userId);
    if (existing) {
      db.prepare('UPDATE user_stats SET total_return = ?, total_profit = ?, weekly_return = ? WHERE user_id = ?')
        .run(data.total_return, data.total_profit, data.weekly_return, userId);
    } else {
      db.prepare('INSERT INTO user_stats (user_id, total_return, total_profit, weekly_return) VALUES (?, ?, ?, ?)')
        .run(userId, data.total_return, data.total_profit, data.weekly_return);
    }
  },
  updateRanks: () => {
    const all = db.prepare('SELECT user_id, total_return FROM user_stats ORDER BY total_return DESC').all() as any[];
    all.forEach((row, idx) => {
      db.prepare('UPDATE user_stats SET rank = ? WHERE user_id = ?').run(idx + 1, row.user_id);
    });
  },
  getRanked: (limit = 50) => db.prepare(`
    SELECT us.*, u.username FROM user_stats us
    JOIN users u ON u.id = us.user_id
    ORDER BY us.total_return DESC
    LIMIT ?
  `).all(limit) as any[],
};

export const newsQueries = {
  findAll: (limit = 5) => db.prepare('SELECT * FROM news_items ORDER BY created_at DESC LIMIT ?').all(limit) as NewsItem[],
};
