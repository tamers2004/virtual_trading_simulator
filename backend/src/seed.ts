import db from './db';
import bcrypt from 'bcryptjs';
import { v4 as uuid } from 'uuid';

const stocksData = [
  { symbol: 'AAPL', company: 'Apple Inc.', sector: 'Technology', price: 228.45, prev: 225.10, mcap: 3500000000000 },
  { symbol: 'TSLA', company: 'Tesla Inc.', sector: 'Automotive', price: 345.67, prev: 338.20, mcap: 1100000000000 },
  { symbol: 'NVDA', company: 'NVIDIA Corporation', sector: 'Technology', price: 132.89, prev: 125.30, mcap: 3300000000000 },
  { symbol: 'MSFT', company: 'Microsoft Corporation', sector: 'Technology', price: 415.20, prev: 410.50, mcap: 3100000000000 },
  { symbol: 'AMD', company: 'Advanced Micro Devices', sector: 'Technology', price: 145.78, prev: 148.20, mcap: 235000000000 },
  { symbol: 'GOOGL', company: 'Alphabet Inc.', sector: 'Technology', price: 175.34, prev: 173.80, mcap: 2200000000000 },
  { symbol: 'AMZN', company: 'Amazon.com Inc.', sector: 'Consumer Cyclical', price: 198.50, prev: 195.20, mcap: 2050000000000 },
  { symbol: 'META', company: 'Meta Platforms Inc.', sector: 'Technology', price: 567.89, prev: 555.40, mcap: 1450000000000 },
  { symbol: 'BTC', company: 'Bitcoin', sector: 'Cryptocurrency', price: 64312.45, prev: 62780.30, mcap: 1260000000000 },
  { symbol: 'ETH', company: 'Ethereum', sector: 'Cryptocurrency', price: 3456.78, prev: 3345.20, mcap: 416000000000 },
  { symbol: 'JPM', company: 'JPMorgan Chase', sector: 'Financial', price: 210.45, prev: 208.30, mcap: 605000000000 },
  { symbol: 'V', company: 'Visa Inc.', sector: 'Financial', price: 285.60, prev: 283.10, mcap: 585000000000 },
  { symbol: 'JNJ', company: 'Johnson & Johnson', sector: 'Healthcare', price: 162.78, prev: 164.20, mcap: 395000000000 },
  { symbol: 'WMT', company: 'Walmart Inc.', sector: 'Consumer Defensive', price: 172.34, prev: 170.80, mcap: 465000000000 },
  { symbol: 'KO', company: 'The Coca-Cola Company', sector: 'Consumer Defensive', price: 68.90, prev: 69.50, mcap: 298000000000 },
  { symbol: 'XOM', company: 'Exxon Mobil Corporation', sector: 'Energy', price: 118.45, prev: 116.70, mcap: 470000000000 },
  { symbol: 'BA', company: 'Boeing Company', sector: 'Industrials', price: 185.60, prev: 188.40, mcap: 112000000000 },
  { symbol: 'NFLX', company: 'Netflix Inc.', sector: 'Communication', price: 695.20, prev: 678.50, mcap: 300000000000 },
  { symbol: 'DIS', company: 'The Walt Disney Company', sector: 'Communication', price: 112.34, prev: 114.80, mcap: 205000000000 },
  { symbol: 'PYPL', company: 'PayPal Holdings Inc.', sector: 'Financial', price: 82.56, prev: 84.20, mcap: 89000000000 },
];

const newsData = [
  { title: 'Fed Holds Interest Rates Steady', summary: 'The Federal Reserve maintained its benchmark interest rate, signaling a cautious approach to monetary policy amid mixed economic data.', source: 'MarketWire', image: null },
  { title: 'Tech Stocks Rally on AI Optimism', summary: 'Technology shares surged as investors bet on continued growth in artificial intelligence and cloud computing sectors.', source: 'TechDaily', image: null },
  { title: 'Bitcoin Breaks $64K Resistance', summary: 'Bitcoin prices surged past the $64,000 mark as institutional adoption continues to drive demand for the leading cryptocurrency.', source: 'CryptoBeat', image: null },
  { title: 'Oil Prices Dip on Supply Concerns', summary: 'Crude oil prices edged lower as OPEC+ considers production adjustments amid weakening global demand forecasts.', source: 'EnergyWatch', image: null },
  { title: 'Retail Sales Beat Expectations', summary: 'U.S. retail sales rose more than expected in the latest month, suggesting consumer spending remains resilient.', source: 'MarketWire', image: null },
];

function randomBetween(min: number, max: number) {
  return min + Math.random() * (max - min);
}

function seed() {
  console.log('Seeding database...');

  const existingStocks = db.prepare('SELECT COUNT(*) as count FROM stocks').get() as any;
  if (existingStocks.count > 0) {
    console.log('Database already seeded, skipping.');
    return;
  }

  const insertStock = db.prepare(
    'INSERT INTO stocks (symbol, company_name, sector, current_price, previous_close, change_percent, market_cap) VALUES (?, ?, ?, ?, ?, ?, ?)'
  );
  const insertPrice = db.prepare(
    'INSERT INTO price_history (stock_id, price, volume, timestamp) VALUES (?, ?, ?, ?)'
  );
  const insertUser = db.prepare(
    'INSERT INTO users (email, username, password_hash, cash_balance) VALUES (?, ?, ?, ?)'
  );
  const insertNews = db.prepare(
    'INSERT INTO news_items (title, summary, source, image_url) VALUES (?, ?, ?, ?)'
  );

  const tx = db.transaction(() => {
    for (const s of stocksData) {
      const changePct = ((s.price - s.prev) / s.prev) * 100;
      insertStock.run(s.symbol, s.company, s.sector, s.price, s.prev, parseFloat(changePct.toFixed(2)), s.mcap);

      const stock = db.prepare('SELECT id FROM stocks WHERE symbol = ?').get(s.symbol) as any;
      const stockId = stock.id;

      for (let d = 30; d >= 0; d--) {
        const dayPrice = s.price * (1 + randomBetween(-0.05, 0.05));
        const volume = Math.floor(randomBetween(100000, 5000000));
        const timestamp = new Date(Date.now() - d * 86400000).toISOString();
        insertPrice.run(stockId, parseFloat(dayPrice.toFixed(2)), volume, timestamp);
      }
    }

    const hash = bcrypt.hashSync('password123', 10);
    const demoUser = insertUser.run('demo@example.com', 'DemoTrader', hash, 100000);

    const usernames = [
      'CryptoQueen', 'Alex.Trades', 'BullRunner', 'MarketMaker_99', 'KevCapital',
      'JenInvest', 'LeoX', 'TinaTrades', 'StockWizard', 'TradeMaster42',
      'BlueChip_Pro', 'RisingStar', 'WallStreetWolf', 'DividendKing', 'QuantumTrader',
    ];
    for (const username of usernames) {
      const email = `${username.toLowerCase().replace(/[^a-z0-9]/g, '')}@example.com`;
      const userHash = bcrypt.hashSync('password123', 10);
      const cash = randomBetween(50000, 200000);
      insertUser.run(email, username, userHash, parseFloat(cash.toFixed(2)));
    }

    for (const n of newsData) {
      insertNews.run(n.title, n.summary, n.source, n.image);
    }
  });

  tx();

  const insertPortfolio = db.prepare(
    'INSERT INTO portfolio_items (user_id, stock_id, quantity, avg_price) VALUES (?, ?, ?, ?)'
  );
  const insertTx = db.prepare(
    'INSERT INTO transactions (user_id, stock_id, type, quantity, price, total, status) VALUES (?, ?, ?, ?, ?, ?, ?)'
  );
  const insertStats = db.prepare(
    'INSERT INTO user_stats (user_id, total_return, total_profit, weekly_return, rank) VALUES (?, ?, ?, ?, ?)'
  );

  const dataTx = db.transaction(() => {
    const users = db.prepare('SELECT id FROM users').all() as any[];
    const stocks = db.prepare('SELECT id, current_price FROM stocks').all() as any[];

    for (let i = 0; i < users.length; i++) {
      const userId = users[i].id;
      const numHoldings = Math.floor(randomBetween(1, 5));

      for (let h = 0; h < numHoldings; h++) {
        const stock = stocks[Math.floor(Math.random() * stocks.length)];
        const qty = Math.floor(randomBetween(1, 50));
        const avgPrice = stock.current_price * randomBetween(0.9, 1.1);

        insertPortfolio.run(userId, stock.id, qty, parseFloat(avgPrice.toFixed(2)));

        insertTx.run(userId, stock.id, 'BUY', qty, parseFloat(avgPrice.toFixed(2)), parseFloat((qty * avgPrice).toFixed(2)), 'FILLED');
      }

      const totalInvested = randomBetween(50000, 150000);
      const totalReturn = randomBetween(-20, 90);
      const totalProfit = totalInvested * (totalReturn / 100);
      const weeklyReturn = randomBetween(-5, 15);

      insertStats.run(userId, parseFloat(totalReturn.toFixed(2)), parseFloat(totalProfit.toFixed(2)), parseFloat(weeklyReturn.toFixed(2)), 0);
    }

    db.prepare('UPDATE user_stats SET rank = (SELECT COUNT(*) FROM user_stats us2 WHERE us2.total_return > user_stats.total_return) + 1').run();
  });

  dataTx();

  console.log('Seed complete!');
  console.log('Demo login: demo@example.com / password123');
}

seed();
