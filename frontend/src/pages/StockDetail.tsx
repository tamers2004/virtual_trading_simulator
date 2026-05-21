import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useApi } from '../hooks/useApi';
import { useAuth } from '../context/AuthContext';
import { stocksApi, watchlistApi, ordersApi } from '../api';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import { AreaChart, Area, XAxis, YAxis, ResponsiveContainer, Tooltip } from 'recharts';
import type { Stock, PricePoint } from '../types';

const timeframes = [
  { label: '1D', value: '1D' },
  { label: '1W', value: '1W' },
  { label: '1M', value: '1M' },
  { label: '1Y', value: '1Y' },
];

function PriceChart({ stockId }: { stockId: number }) {
  const [range, setRange] = useState('1M');
  const { data: history } = useApi<PricePoint[]>(() => stocksApi.history(stockId, range), [stockId, range]);

  const chartData = (history || []).map((p) => ({
    time: new Date(p.timestamp).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
    price: p.price,
    volume: p.volume,
  }));

  const positive = chartData.length >= 2 && chartData[chartData.length - 1].price >= chartData[0].price;

  return (
    <Card className="p-5">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-label-caps text-on-surface-variant">Price Chart</h3>
        <div className="flex gap-1">
          {timeframes.map((t) => (
            <button
              key={t.value}
              onClick={() => setRange(t.value)}
              className={`px-3 py-1 text-xs font-medium rounded transition-colors ${range === t.value ? 'bg-primary/20 text-primary' : 'text-on-surface-variant hover:text-on-surface'}`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>
      <div className="h-72">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={chartData}>
            <defs>
              <linearGradient id="stockGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={positive ? '#10b981' : '#ef4444'} stopOpacity={0.25} />
                <stop offset="100%" stopColor={positive ? '#10b981' : '#ef4444'} stopOpacity={0} />
              </linearGradient>
            </defs>
            <XAxis dataKey="time" tick={{ fill: '#8c909f', fontSize: 11 }} axisLine={false} tickLine={false} />
            <YAxis domain={['dataMin - 5', 'dataMax + 5']} tick={{ fill: '#8c909f', fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={(v: number) => `$${v.toFixed(0)}`} />
            <Tooltip
              contentStyle={{ backgroundColor: '#171f33', border: '1px solid #424754', borderRadius: '4px' }}
              labelStyle={{ color: '#c2c6d6' }}
              itemStyle={{ color: '#dae2fd' }}
            />
            <Area type="monotone" dataKey="price" stroke={positive ? '#10b981' : '#ef4444'} strokeWidth={2} fill="url(#stockGradient)" />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </Card>
  );
}

function TradePanel({ stock }: { stock: Stock }) {
  const { user } = useAuth();
  const { data: position } = useApi(() => stocksApi.position(stock.id), [stock.id]);
  const [type, setType] = useState<'BUY' | 'SELL'>('BUY');
  const [quantity, setQuantity] = useState(1);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  const total = stock.current_price * quantity;

  const handleTrade = async () => {
    setError('');
    setSuccess('');
    setLoading(true);
    try {
      const result = await ordersApi.place({ stock_id: stock.id, type, quantity });
      setSuccess(`${type} order filled: ${quantity} shares @ $${stock.current_price.toFixed(2)}`);
    } catch (err: any) {
      setError(err.response?.data?.error || 'Trade failed');
    } finally {
      setLoading(false);
    }
  };

  const maxBuy = Math.floor((user?.cash_balance || 0) / stock.current_price);
  const maxSell = position?.quantity || 0;

  return (
    <Card className="p-5">
      <h3 className="font-label-caps text-on-surface-variant mb-4">Trade {stock.symbol}</h3>

      <div className="flex rounded-lg overflow-hidden border border-outline-variant mb-4">
        {(['BUY', 'SELL'] as const).map((t) => (
          <button
            key={t}
            onClick={() => setType(t)}
            className={`flex-1 py-2 text-sm font-semibold transition-colors ${
              type === t
                ? t === 'BUY' ? 'bg-success-green text-white' : 'bg-danger-red text-white'
                : 'bg-transparent text-on-surface-variant hover:text-on-surface'
            }`}
          >
            {t === 'BUY' ? 'Buy' : 'Sell'}
          </button>
        ))}
      </div>

      <div className="mb-4">
        <label className="font-label-caps text-on-surface-variant block mb-1.5">Quantity</label>
        <div className="flex gap-2">
          <input
            type="number"
            min={1}
            value={quantity}
            onChange={(e) => setQuantity(Math.max(1, parseInt(e.target.value) || 1))}
            className="flex-1 bg-surface-container-high border border-outline-variant rounded text-sm px-3 py-2.5 text-on-surface font-data-md focus:border-action-blue focus:outline-none"
          />
          <div className="flex gap-1">
            {[25, 50, 75, 100].map((pct) => {
              const qty = type === 'BUY'
                ? Math.max(1, Math.floor(maxBuy * (pct / 100)))
                : Math.max(1, Math.floor(maxSell * (pct / 100)));
              return (
                <button
                  key={pct}
                  onClick={() => setQuantity(qty)}
                  className="px-2 py-1 text-xs font-medium text-on-surface-variant border border-outline-variant rounded hover:bg-surface-container-high"
                >
                  {pct}%
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div className="space-y-1.5 text-sm mb-4">
        <div className="flex justify-between">
          <span className="text-on-surface-variant">Price</span>
          <span className="text-on-surface font-data-md">${stock.current_price.toFixed(2)}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-on-surface-variant">Total</span>
          <span className="text-on-surface font-data-md">${total.toLocaleString('en-US', { minimumFractionDigits: 2 })}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-on-surface-variant">Available</span>
          <span className="text-on-surface font-data-md">${(user?.cash_balance || 0).toLocaleString('en-US', { minimumFractionDigits: 2 })}</span>
        </div>
      </div>

      {error && <div className="bg-error-container/20 text-error text-sm p-3 rounded-lg mb-3">{error}</div>}
      {success && <div className="bg-success-green/20 text-success-green text-sm p-3 rounded-lg mb-3">{success}</div>}

      <Button
        variant={type === 'BUY' ? 'success' : 'danger'}
        className="w-full py-3 text-base font-bold"
        onClick={handleTrade}
        disabled={loading || quantity < 1}
      >
        {loading ? 'Processing...' : `${type === 'BUY' ? 'Buy' : 'Sell'} ${quantity} ${quantity === 1 ? 'Share' : 'Shares'}`}
      </Button>
    </Card>
  );
}

function PositionCard({ stockId }: { stockId: number }) {
  const { data: position } = useApi(() => stocksApi.position(stockId), [stockId]);
  if (!position) return null;

  const positive = position.pl >= 0;
  return (
    <Card className="p-5 mt-4">
      <h3 className="font-label-caps text-on-surface-variant mb-3">Your Position</h3>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <p className="text-xs text-on-surface-variant font-label-caps">Shares</p>
          <p className="text-lg font-bold font-data-lg text-on-surface">{position.quantity}</p>
        </div>
        <div>
          <p className="text-xs text-on-surface-variant font-label-caps">Avg Price</p>
          <p className="text-lg font-bold font-data-lg text-on-surface">${position.avg_price.toFixed(2)}</p>
        </div>
        <div>
          <p className="text-xs text-on-surface-variant font-label-caps">Current Value</p>
          <p className="text-lg font-bold font-data-lg text-on-surface">${position.current_value.toFixed(2)}</p>
        </div>
        <div>
          <p className="text-xs text-on-surface-variant font-label-caps">P/L</p>
          <p className={`text-lg font-bold font-data-lg ${positive ? 'text-success-green' : 'text-danger-red'}`}>
            {positive ? '+' : ''}${position.pl.toFixed(2)} ({positive ? '+' : ''}{position.pl_percent.toFixed(2)}%)
          </p>
        </div>
      </div>
    </Card>
  );
}

function StockHeader({ stock }: { stock: Stock }) {
  const { data: watchlist } = useApi(() => watchlistApi.list(), []);
  const [watchlisted, setWatchlisted] = useState(false);
  const positive = stock.change_percent >= 0;

  useEffect(() => {
    if (watchlist) {
      setWatchlisted(watchlist.some((w) => w.stock_id === stock.id));
    }
  }, [watchlist, stock.id]);

  const toggleWatchlist = async () => {
    try {
      if (watchlisted) {
        await watchlistApi.remove(stock.id);
        setWatchlisted(false);
      } else {
        await watchlistApi.add(stock.id);
        setWatchlisted(true);
      }
    } catch {}
  };

  return (
    <div className="flex items-start justify-between mb-6">
      <div>
        <div className="flex items-center gap-3">
          <h1 className="text-3xl font-bold text-on-surface">{stock.symbol}</h1>
          <span className="text-sm text-on-surface-variant bg-surface-container-high px-2.5 py-0.5 rounded-full">
            {stock.company_name}
          </span>
        </div>
        <div className="flex items-center gap-3 mt-2">
          <span className="text-3xl font-bold font-data-lg text-on-surface">
            ${stock.current_price.toLocaleString('en-US', { minimumFractionDigits: 2 })}
          </span>
          <span className={`flex items-center gap-1 text-base font-semibold font-data-md ${positive ? 'text-success-green' : 'text-danger-red'}`}>
            <span className="material-symbols-outlined text-lg">{positive ? 'trending_up' : 'trending_down'}</span>
            {positive ? '+' : ''}{stock.change_percent.toFixed(2)}%
          </span>
        </div>
      </div>
      <button
        onClick={toggleWatchlist}
        className={`p-2 rounded-lg transition-colors ${watchlisted ? 'text-primary' : 'text-on-surface-variant hover:text-on-surface'}`}
        title={watchlisted ? 'Remove from watchlist' : 'Add to watchlist'}
      >
        <span className="material-symbols-outlined text-2xl">{watchlisted ? 'star' : 'star_outline'}</span>
      </button>
    </div>
  );
}

export default function StockDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const stockId = parseInt(id || '0');
  const { data: stock, loading } = useApi<Stock>(() => stocksApi.get(stockId), [stockId]);

  if (loading) {
    return <div className="flex items-center justify-center py-20 text-on-surface-variant">Loading...</div>;
  }

  if (!stock) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-on-surface-variant">
        <span className="material-symbols-outlined text-4xl mb-2">error_outline</span>
        <p className="text-lg font-medium mb-2">Stock not found</p>
        <button onClick={() => navigate('/stocks')} className="text-primary hover:underline text-sm">Browse stocks</button>
      </div>
    );
  }

  return (
    <div>
      <button onClick={() => navigate('/stocks')} className="flex items-center gap-1 text-sm text-on-surface-variant hover:text-on-surface mb-4">
        <span className="material-symbols-outlined text-lg">arrow_back</span>
        Back to Market
      </button>

      <StockHeader stock={stock} />

      <div className="grid grid-cols-12 gap-gutter">
        <div className="col-span-8">
          <PriceChart stockId={stockId} />

          <Card className="p-5 mt-4">
            <h3 className="font-label-caps text-on-surface-variant mb-3">Key Statistics</h3>
            <div className="grid grid-cols-4 gap-4">
              <div>
                <p className="text-xs text-on-surface-variant font-label-caps">Sector</p>
                <p className="text-sm font-medium text-on-surface mt-0.5">{stock.sector}</p>
              </div>
              <div>
                <p className="text-xs text-on-surface-variant font-label-caps">Market Cap</p>
                <p className="text-sm font-medium text-on-surface mt-0.5">${(stock.market_cap / 1e9).toFixed(2)}B</p>
              </div>
              <div>
                <p className="text-xs text-on-surface-variant font-label-caps">Previous Close</p>
                <p className="text-sm font-medium text-on-surface mt-0.5">${stock.previous_close.toFixed(2)}</p>
              </div>
              <div>
                <p className="text-xs text-on-surface-variant font-label-caps">Current Price</p>
                <p className="text-sm font-medium text-on-surface mt-0.5">${stock.current_price.toFixed(2)}</p>
              </div>
            </div>
          </Card>

          <PositionCard stockId={stockId} />
        </div>

        <div className="col-span-4">
          <TradePanel stock={stock} />
        </div>
      </div>
    </div>
  );
}
