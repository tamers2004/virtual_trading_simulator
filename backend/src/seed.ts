import db from './db';
import bcrypt from 'bcryptjs';

const SECTORS = ['Technology', 'Financial', 'Healthcare', 'Consumer Cyclical', 'Consumer Defensive',
  'Energy', 'Industrials', 'Communication', 'Cryptocurrency', 'Automotive', 'Real Estate', 'Utilities',
  'Basic Materials', 'Aerospace & Defense', 'Biotechnology', 'Semiconductors', 'Media', 'Retail',
  'Insurance', 'Transportation', 'Software', 'Hardware', 'Pharmaceuticals', 'Banking'];

const prefixes = ['Aero', 'Blue', 'Core', 'Delta', 'Echo', 'First', 'Global', 'Horizon', 'Iron', 'Key',
  'Luna', 'Macro', 'Nova', 'Omega', 'Prime', 'Quantum', 'Red', 'Sigma', 'Titan', 'Ultra',
  'Vertex', 'Wave', 'Xenon', 'Zen', 'Arc', 'Bright', 'Cloud', 'Dyna', 'Elite', 'Fusion',
  'Genesis', 'Helix', 'Infra', 'Jade', 'Kinetic', 'Liberty', 'Meridian', 'Nexus', 'Orion', 'Pulse',
  'Rock', 'Solar', 'Trident', 'Unity', 'Vector', 'Atlas', 'Beacon', 'Century', 'Digital', 'Equity'];

const suffixes = ['Corp', 'Inc', 'Group', 'Holdings', 'Tech', 'Works', 'Systems', 'Global', 'Partners',
  'Industries', 'Ventures', 'Dynamics', 'Solutions', 'Enterprises', 'Capital', 'Networks', 'Datalabs',
  'Robotics', 'Analytics', 'Cyber', 'Health', 'Medix', 'Finance', 'Power', 'Comm',
  'Logic', 'Soft', 'Ware', 'Cloud', 'Mobile', 'Edge', 'Nano', 'Bio', 'Genix', 'Matrix'];

const realStocks = [
  { symbol: 'AAPL', company: 'Apple Inc.', sector: 'Technology', base: 228.45, mcap: 3500000000000 },
  { symbol: 'TSLA', company: 'Tesla Inc.', sector: 'Automotive', base: 345.67, mcap: 1100000000000 },
  { symbol: 'NVDA', company: 'NVIDIA Corporation', sector: 'Semiconductors', base: 132.89, mcap: 3300000000000 },
  { symbol: 'MSFT', company: 'Microsoft Corporation', sector: 'Technology', base: 415.20, mcap: 3100000000000 },
  { symbol: 'AMD', company: 'Advanced Micro Devices', sector: 'Semiconductors', base: 145.78, mcap: 235000000000 },
  { symbol: 'GOOGL', company: 'Alphabet Inc.', sector: 'Technology', base: 175.34, mcap: 2200000000000 },
  { symbol: 'AMZN', company: 'Amazon.com Inc.', sector: 'Consumer Cyclical', base: 198.50, mcap: 2050000000000 },
  { symbol: 'META', company: 'Meta Platforms Inc.', sector: 'Technology', base: 567.89, mcap: 1450000000000 },
  { symbol: 'JPM', company: 'JPMorgan Chase', sector: 'Financial', base: 210.45, mcap: 605000000000 },
  { symbol: 'V', company: 'Visa Inc.', sector: 'Financial', base: 285.60, mcap: 585000000000 },
  { symbol: 'JNJ', company: 'Johnson & Johnson', sector: 'Healthcare', base: 162.78, mcap: 395000000000 },
  { symbol: 'WMT', company: 'Walmart Inc.', sector: 'Consumer Defensive', base: 172.34, mcap: 465000000000 },
  { symbol: 'KO', company: 'Coca-Cola Co.', sector: 'Consumer Defensive', base: 68.90, mcap: 298000000000 },
  { symbol: 'XOM', company: 'Exxon Mobil Corp.', sector: 'Energy', base: 118.45, mcap: 470000000000 },
  { symbol: 'BA', company: 'Boeing Company', sector: 'Aerospace & Defense', base: 185.60, mcap: 112000000000 },
  { symbol: 'NFLX', company: 'Netflix Inc.', sector: 'Communication', base: 695.20, mcap: 300000000000 },
  { symbol: 'DIS', company: 'Walt Disney Co.', sector: 'Communication', base: 112.34, mcap: 205000000000 },
  { symbol: 'PYPL', company: 'PayPal Holdings Inc.', sector: 'Financial', base: 82.56, mcap: 89000000000 },
  { symbol: 'BTC', company: 'Bitcoin', sector: 'Cryptocurrency', base: 64312.45, mcap: 1260000000000 },
  { symbol: 'ETH', company: 'Ethereum', sector: 'Cryptocurrency', base: 3456.78, mcap: 416000000000 },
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

function pick<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function generateStocks(count: number) {
  const stocks: { symbol: string; company: string; sector: string; base: number; mcap: number }[] = [...realStocks];
  const usedSymbols = new Set(realStocks.map((s) => s.symbol));
  const usedNames = new Set(realStocks.map((s) => s.company));

  while (stocks.length < count) {
    let prefix = pick(prefixes);
    let suffix = pick(suffixes);
    let symbol = (prefix.slice(0, 3) + suffix.slice(0, 2)).toUpperCase();

    if (symbol.length > 5) symbol = symbol.slice(0, 5);
    if (symbol.length < 3) symbol = prefix.slice(0, 3).toUpperCase();

    while (usedSymbols.has(symbol)) {
      symbol = (pick(prefixes).slice(0, 2) + pick(suffixes).slice(0, 3)).toUpperCase().slice(0, 5);
    }

    const company = `${prefix} ${suffix}`;
    if (usedNames.has(company)) continue;

    usedSymbols.add(symbol);
    usedNames.add(company);

    const sector = pick(SECTORS);
    const base = parseFloat(randomBetween(5, 800).toFixed(2));
    const mcap = Math.floor(randomBetween(500000000, 500000000000));

    stocks.push({ symbol, company, sector, base, mcap });
  }

  return stocks;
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

  const allStocks = generateStocks(300);

  const tx = db.transaction(() => {
    for (const s of allStocks) {
      const prev = parseFloat((s.base * randomBetween(0.92, 1.08)).toFixed(2));
      const changePct = parseFloat(((s.base - prev) / prev * 100).toFixed(2));

      insertStock.run(s.symbol, s.company, s.sector, s.base, prev, changePct, s.mcap);

      const stock = db.prepare('SELECT id FROM stocks WHERE symbol = ?').get(s.symbol) as any;
      const stockId = stock.id;

      for (let d = 30; d >= 0; d--) {
        const dayPrice = parseFloat((s.base * (1 + randomBetween(-0.08, 0.08))).toFixed(2));
        const volume = Math.floor(randomBetween(100000, 5000000));
        const timestamp = new Date(Date.now() - d * 86400000).toISOString();
        insertPrice.run(stockId, dayPrice, volume, timestamp);
      }
    }

    const hash = bcrypt.hashSync('password123', 10);
    insertUser.run('demo@example.com', 'DemoTrader', hash, 100000);

    const usernames = [
      'CryptoQueen', 'Alex.Trades', 'BullRunner', 'MarketMaker_99', 'KevCapital',
      'JenInvest', 'LeoX', 'TinaTrades', 'StockWizard', 'TradeMaster42',
      'BlueChip_Pro', 'RisingStar', 'WallStreetWolf', 'DividendKing', 'QuantumTrader',
    ];
    for (const username of usernames) {
      const email = `${username.toLowerCase().replace(/[^a-z0-9]/g, '')}@example.com`;
      const userHash = bcrypt.hashSync('password123', 10);
      const cash = parseFloat(randomBetween(50000, 200000).toFixed(2));
      insertUser.run(email, username, userHash, cash);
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
        const avgPrice = parseFloat((stock.current_price * randomBetween(0.9, 1.1)).toFixed(2));

        insertPortfolio.run(userId, stock.id, qty, avgPrice);
        insertTx.run(userId, stock.id, 'BUY', qty, avgPrice, parseFloat((qty * avgPrice).toFixed(2)), 'FILLED');
      }

      const totalInvested = randomBetween(50000, 150000);
      const totalReturn = randomBetween(-20, 90);
      const totalProfit = totalInvested * (totalReturn / 100);
      const weeklyReturn = randomBetween(-5, 15);

      insertStats.run(userId,
        parseFloat(totalReturn.toFixed(2)),
        parseFloat(totalProfit.toFixed(2)),
        parseFloat(weeklyReturn.toFixed(2)),
        0);
    }

    db.prepare('UPDATE user_stats SET rank = (SELECT COUNT(*) FROM user_stats us2 WHERE us2.total_return > user_stats.total_return) + 1').run();
  });

  dataTx();

  console.log('Seed complete!');
  console.log('Demo login: demo@example.com / password123');
}

seed();
