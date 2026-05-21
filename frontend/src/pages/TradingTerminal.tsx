import { useState } from 'react';
import { useApi } from '../hooks/useApi';
import { stocksApi, ordersApi } from '../api';
import { ordersApi as ordersApiAction } from '../api';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import { BarChart, Bar, XAxis, YAxis, ResponsiveContainer, Tooltip, Line } from 'recharts';
import type { Stock, OrderBook, PortfolioItem } from '../types';

const timeframes = ['1H', '4H', '1D', '1W'];
const chartData = Array.from({ length: 50 }, (_, i) => ({
  time: `${i}`,
  open: 64000 + Math.random() * 1000,
  close: 64000 + Math.random() * 1000,
  high: 64500 + Math.random() * 500,
  low: 63500 + Math.random() * 500,
  volume: Math.random() * 1000,
}));

function PriceChart() {
  const [tf, setTf] = useState('1D');
  return (
    <div className="bg-surface-container border border-outline-variant rounded-lg p-4 flex flex-col">
      <div className="flex items-center justify-between mb-3">
        <div className="flex gap-1">
          {timeframes.map((t) => (
            <button
              key={t}
              onClick={() => setTf(t)}
              className={`px-3 py-1 text-xs font-medium rounded transition-colors ${tf === t ? 'bg-primary/20 text-primary' : 'text-on-surface-variant hover:text-on-surface'}`}
            >
              {t}
            </button>
          ))}
        </div>
        <div className="flex gap-1">
          <button className="p-1 text-on-surface-variant hover:text-on-surface"><span className="material-symbols-outlined text-lg">settings</span></button>
          <button className="p-1 text-on-surface-variant hover:text-on-surface"><span className="material-symbols-outlined text-lg">fullscreen</span></button>
        </div>
      </div>
      <div className="flex-1 min-h-0">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={chartData}>
            <XAxis dataKey="time" hide />
            <YAxis hide domain={['dataMin - 500', 'dataMax + 500']} />
            <Tooltip
              contentStyle={{ backgroundColor: '#171f33', border: '1px solid #424754', borderRadius: '4px' }}
              labelStyle={{ color: '#c2c6d6' }}
              itemStyle={{ color: '#dae2fd' }}
            />
            <Bar dataKey="volume" fill="#2d3449" opacity={0.5} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

function OrderBookPanel() {
  const { data: book } = useApi<OrderBook>(() => ordersApiAction.book(1), []);
  const asks = (book?.asks || []).slice(0, 5);
  const bids = (book?.bids || []).slice(0, 5);
  const maxTotal = Math.max(
    ...asks.map((a) => a.total),
    ...bids.map((b) => b.total),
    1
  );

  return (
    <Card className="overflow-hidden" padding={false}>
      <div className="p-3 border-b border-outline-variant">
        <h3 className="font-label-caps text-on-surface-variant">ORDER BOOK</h3>
      </div>
      <div className="px-3 py-2 grid grid-cols-3 font-label-caps text-on-surface-variant text-xs">
        <span>PRICE (USD)</span>
        <span className="text-right">AMOUNT (BTC)</span>
        <span className="text-right">TOTAL</span>
      </div>
      <div className="px-3">
        {asks.map((a, i) => (
          <div key={`ask-${i}`} className="relative grid grid-cols-3 py-1.5 text-sm font-data-md">
            <div className="absolute right-0 top-0 h-full bg-danger-red/10" style={{ width: `${(a.total / maxTotal) * 100}%` }} />
            <span className="text-danger-red relative z-10">{a.price.toFixed(2)}</span>
            <span className="text-right text-on-surface relative z-10">{a.amount.toFixed(4)}</span>
            <span className="text-right text-on-surface-variant relative z-10">{a.total.toFixed(4)}</span>
          </div>
        ))}
      </div>
      <div className="px-3 py-2 border-y border-outline-variant text-center font-data-md text-sm text-on-surface">
        {book?.last_price?.toFixed(2) ?? '---'} <span className="text-on-surface-variant text-xs">(Spread: {book?.spread?.toFixed(2) ?? '---'})</span>
      </div>
      <div className="px-3">
        {bids.map((b, i) => (
          <div key={`bid-${i}`} className="relative grid grid-cols-3 py-1.5 text-sm font-data-md">
            <div className="absolute right-0 top-0 h-full bg-success-green/10" style={{ width: `${(b.total / maxTotal) * 100}%` }} />
            <span className="text-success-green relative z-10">{b.price.toFixed(2)}</span>
            <span className="text-right text-on-surface relative z-10">{b.amount.toFixed(4)}</span>
            <span className="text-right text-on-surface-variant relative z-10">{b.total.toFixed(4)}</span>
          </div>
        ))}
      </div>
    </Card>
  );
}

function TradeExecution() {
  const [orderType, setOrderType] = useState<'LIMIT' | 'MARKET'>('LIMIT');
  const [price, setPrice] = useState('64312.45');
  const [amount, setAmount] = useState('0.00');

  return (
    <Card padding={false}>
      <div className="p-3 border-b border-outline-variant">
        <h3 className="font-label-caps text-on-surface-variant">TRADE EXECUTION</h3>
      </div>
      <div className="p-4 space-y-4">
        <div className="flex rounded-lg overflow-hidden border border-outline-variant">
          {(['LIMIT', 'MARKET'] as const).map((t) => (
            <button
              key={t}
              onClick={() => setOrderType(t)}
              className={`flex-1 py-2 text-sm font-semibold transition-colors ${
                orderType === t ? 'bg-primary text-on-primary' : 'bg-transparent text-on-surface-variant hover:text-on-surface'
              }`}
            >
              {t}
            </button>
          ))}
        </div>

        <div>
          <label className="font-label-caps text-on-surface-variant block mb-1">PRICE (USD)</label>
          <input
            type="text"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            className="w-full bg-surface-container-high border border-outline-variant rounded text-sm px-3 py-2.5 text-on-surface font-data-md focus:border-action-blue focus:outline-none"
          />
        </div>

        <div>
          <label className="font-label-caps text-on-surface-variant block mb-1">AMOUNT (BTC)</label>
          <input
            type="text"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            className="w-full bg-surface-container-high border border-outline-variant rounded text-sm px-3 py-2.5 text-on-surface font-data-md focus:border-action-blue focus:outline-none"
          />
        </div>

        <div className="grid grid-cols-4 gap-2">
          {['25%', '50%', '75%', '100%'].map((pct) => (
            <button key={pct} className="py-1.5 text-xs font-medium text-on-surface-variant border border-outline-variant rounded hover:bg-surface-container-high transition-colors">
              {pct}
            </button>
          ))}
        </div>

        <div className="space-y-1 text-sm">
          <div className="flex justify-between">
            <span className="text-on-surface-variant">Available</span>
            <span className="text-on-surface font-data-md">$100,000.00</span>
          </div>
          <div className="flex justify-between">
            <span className="text-on-surface-variant">Total Cost</span>
            <span className="text-on-surface font-data-md">$0.00</span>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <Button variant="success" className="w-full py-3 text-base font-bold">
            BUY
          </Button>
          <Button variant="danger" className="w-full py-3 text-base font-bold">
            SELL
          </Button>
        </div>
      </div>
    </Card>
  );
}

function PositionsPanel() {
  const [tab, setTab] = useState<'OPEN' | 'ORDERS' | 'HISTORY'>('OPEN');
  const { data: positions } = useApi<PortfolioItem[]>(() => ordersApiAction.positions(), []);

  const tabs = [
    { key: 'OPEN' as const, label: 'Open Positions' },
    { key: 'ORDERS' as const, label: 'Active Orders' },
    { key: 'HISTORY' as const, label: 'Trade History' },
  ];

  return (
    <div className="bg-surface-container border border-outline-variant rounded-lg p-4">
      <div className="flex gap-4 mb-4">
        {tabs.map((t) => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className={`text-sm font-medium pb-1 border-b-2 transition-colors ${
              tab === t.key ? 'text-primary border-primary' : 'text-on-surface-variant border-transparent hover:text-on-surface'
            }`}
          >
            {t.label} ({t.key === 'OPEN' ? (positions?.length ?? 0) : '0'})
          </button>
        ))}
      </div>

      {tab === 'OPEN' && (
        <div>
          {(!positions || positions.length === 0) ? (
            <div className="flex flex-col items-center justify-center py-12 text-on-surface-variant">
              <span className="material-symbols-outlined text-4xl mb-2">inbox</span>
              <p className="text-sm">No open positions in this session</p>
            </div>
          ) : (
            <table className="w-full">
              <thead>
                <tr className="font-label-caps text-on-surface-variant text-xs">
                  <th className="text-left pb-2">Asset</th>
                  <th className="text-right pb-2">Qty</th>
                  <th className="text-right pb-2">Avg Price</th>
                  <th className="text-right pb-2">Current</th>
                  <th className="text-right pb-2">P/L</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant/30">
                {positions.map((p) => {
                  const plPositive = p.pl >= 0;
                  return (
                    <tr key={p.id} className="hover:bg-surface-container-high">
                      <td className="py-2.5 text-sm font-medium text-on-surface">{p.stock.symbol}</td>
                      <td className="py-2.5 text-right font-data-md text-sm text-on-surface">{p.quantity}</td>
                      <td className="py-2.5 text-right font-data-md text-sm text-on-surface">${p.avg_price.toFixed(2)}</td>
                      <td className="py-2.5 text-right font-data-md text-sm text-on-surface">${p.stock.current_price.toFixed(2)}</td>
                      <td className={`py-2.5 text-right font-data-md text-sm ${plPositive ? 'text-success-green' : 'text-danger-red'}`}>
                        {plPositive ? '+' : ''}${p.pl.toFixed(2)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      )}

      {(tab === 'ORDERS' || tab === 'HISTORY') && (
        <div className="flex flex-col items-center justify-center py-12 text-on-surface-variant">
          <span className="material-symbols-outlined text-4xl mb-2">inbox</span>
          <p className="text-sm">No items to display</p>
        </div>
      )}
    </div>
  );
}

function RecentTrades() {
  const trades = [
    { price: 64311.20, amount: 0.0042, time: '12:30:15', buy: true },
    { price: 64308.50, amount: 0.0081, time: '12:29:48', buy: false },
    { price: 64305.00, amount: 0.0035, time: '12:29:12', buy: true },
    { price: 64302.80, amount: 0.0067, time: '12:28:55', buy: false },
    { price: 64300.10, amount: 0.0092, time: '12:28:30', buy: true },
  ];

  return (
    <Card padding={false}>
      <div className="p-3 border-b border-outline-variant">
        <h3 className="font-label-caps text-on-surface-variant">RECENT TRADES</h3>
      </div>
      <div className="px-3 py-2 grid grid-cols-3 font-label-caps text-on-surface-variant text-xs">
        <span>Price (USD)</span>
        <span className="text-right">Amount (BTC)</span>
        <span className="text-right">Time</span>
      </div>
      <div className="px-3 divide-y divide-outline-variant/30">
        {trades.map((t, i) => (
          <div key={i} className="grid grid-cols-3 py-1.5 text-sm font-data-md">
            <span className={t.buy ? 'text-success-green' : 'text-danger-red'}>{t.price.toFixed(2)}</span>
            <span className="text-right text-on-surface">{t.amount.toFixed(4)}</span>
            <span className="text-right text-on-surface-variant">{t.time}</span>
          </div>
        ))}
      </div>
    </Card>
  );
}

export default function TradingTerminal() {
  return (
    <div
      className="grid gap-gutter"
      style={{
        display: 'grid',
        gridTemplateColumns: '1fr 320px 320px',
        gridTemplateRows: '1fr 300px',
        height: 'calc(100vh - 112px)',
      }}
    >
      <PriceChart />
      <OrderBookPanel />
      <TradeExecution />
      <div style={{ gridColumn: '1 / 3' }}>
        <PositionsPanel />
      </div>
      <RecentTrades />
    </div>
  );
}
