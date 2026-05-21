import { useApi } from '../hooks/useApi';
import { portfolioApi, watchlistApi, marketApi, stocksApi } from '../api';
import Card from '../components/ui/Card';
import Sparkline from '../components/ui/Sparkline';
import { AreaChart, Area, XAxis, YAxis, ResponsiveContainer, Tooltip } from 'recharts';
import type { Stock, WatchlistItem, NewsItem, PortfolioSummary } from '../types';

function EquityChart() {
  const { data: history } = useApi(() => portfolioApi.history(), []);
  const { data: summary } = useApi<PortfolioSummary>(() => portfolioApi.summary(), []);
  const chartData = history || [];
  const isPositive = (summary?.daily_change_percent ?? 0) >= 0;

  return (
    <Card className="col-span-8 p-5">
      <div className="flex items-start justify-between mb-4">
        <div>
          <p className="font-label-caps text-on-surface-variant">Total Portfolio Equity</p>
          <p className="text-3xl font-bold text-on-surface mt-1 font-data-lg">
            ${summary?.total_equity?.toLocaleString('en-US', { minimumFractionDigits: 2 }) ?? '---'}
          </p>
          <p className={`text-sm font-medium flex items-center gap-1 mt-1 ${isPositive ? 'text-success-green' : 'text-danger-red'}`}>
            <span className="material-symbols-outlined text-sm">{isPositive ? 'trending_up' : 'trending_down'}</span>
            {isPositive ? '+' : ''}${summary?.daily_change?.toLocaleString('en-US', { minimumFractionDigits: 2 }) ?? '---'} ({isPositive ? '+' : ''}{summary?.daily_change_percent?.toFixed(2) ?? '---'}%)
          </p>
        </div>
        <span className={`${isPositive ? 'bg-success-green/20 text-success-green' : 'bg-danger-red/20 text-danger-red'} text-xs font-semibold px-2.5 py-1 rounded-full`}>
          {isPositive ? '+12.5%' : '-12.5%'} Today
        </span>
      </div>
      <div className="h-48">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={chartData}>
            <defs>
              <linearGradient id="equityGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#adc6ff" stopOpacity={0.3} />
                <stop offset="100%" stopColor="#adc6ff" stopOpacity={0} />
              </linearGradient>
            </defs>
            <XAxis dataKey="date" hide />
            <YAxis hide domain={['dataMin - 5000', 'dataMax + 5000']} />
            <Tooltip
              contentStyle={{ backgroundColor: '#171f33', border: '1px solid #424754', borderRadius: '4px' }}
              labelStyle={{ color: '#c2c6d6' }}
              itemStyle={{ color: '#dae2fd' }}
            />
            <Area type="monotone" dataKey="equity" stroke="#adc6ff" strokeWidth={2} fill="url(#equityGradient)" />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </Card>
  );
}

function AssetAllocation() {
  const allocation = [
    { label: 'Technology', value: 45, color: '#adc6ff' },
    { label: 'Crypto Assets', value: 30, color: '#4edea3' },
    { label: 'Options/Hedging', value: 15, color: '#3b82f6' },
    { label: 'Cash Reserves', value: 10, color: '#8c909f' },
  ];

  return (
    <Card className="col-span-4 p-5">
      <h3 className="font-label-caps text-on-surface-variant mb-4">Asset Allocation</h3>
      <div className="space-y-4">
        {allocation.map((item) => (
          <div key={item.label}>
            <div className="flex justify-between text-sm mb-1">
              <span className="text-on-surface">{item.label}</span>
              <span className="text-on-surface-variant">{item.value}%</span>
            </div>
            <div className="h-2 bg-surface-container-highest rounded-full overflow-hidden">
              <div className="h-full rounded-full transition-all" style={{ width: `${item.value}%`, backgroundColor: item.color }} />
            </div>
          </div>
        ))}
      </div>
      <button className="text-sm text-primary hover:underline mt-4 font-medium">Rebalance Portfolio</button>
    </Card>
  );
}

function RecentMoves() {
  const recent = [
    { action: 'Bought', symbol: 'NVDA', pl: '+$420.50', positive: true },
    { action: 'Sold', symbol: 'AAPL', pl: '-$12.40', positive: false },
    { action: 'Bought', symbol: 'BTC', pl: 'Pending', positive: null },
  ];

  return (
    <Card className="col-span-7 p-5">
      <h3 className="font-label-caps text-on-surface-variant mb-4">Recent Moves</h3>
      <div className="space-y-3">
        {recent.map((item, i) => (
          <div key={i} className="flex items-center justify-between py-2 border-b border-outline-variant/30 last:border-0">
            <div className="flex items-center gap-3">
              <span className={`material-symbols-outlined ${item.positive === true ? 'text-success-green' : item.positive === false ? 'text-danger-red' : 'text-on-surface-variant'}`}>
                {item.symbol === 'BTC' ? 'currency_bitcoin' : 'shopping_cart'}
              </span>
              <div>
                <p className="text-sm font-medium text-on-surface">{item.action} {item.symbol}</p>
                <p className="text-xs text-on-surface-variant">Just now</p>
              </div>
            </div>
            <Sparkline data={Array.from({ length: 10 }, () => ({ value: Math.random() * 100 }))} positive={item.positive ?? true} />
            <span className={`text-sm font-data-md ${item.positive === true ? 'text-success-green' : item.positive === false ? 'text-danger-red' : 'text-on-surface-variant'}`}>
              {item.pl}
            </span>
          </div>
        ))}
      </div>
    </Card>
  );
}

function WatchlistCard() {
  const { data: items } = useApi<WatchlistItem[]>(() => watchlistApi.list(), []);

  return (
    <Card className="col-span-5 p-5">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-label-caps text-on-surface-variant">Watchlist</h3>
        <div className="flex gap-1">
          <button className="p-1.5 text-on-surface-variant hover:text-on-surface rounded">
            <span className="material-symbols-outlined text-lg">edit</span>
          </button>
          <button className="p-1.5 text-on-surface-variant hover:text-on-surface rounded">
            <span className="material-symbols-outlined text-lg">add</span>
          </button>
        </div>
      </div>
      <table className="w-full">
        <thead>
          <tr className="font-label-caps text-on-surface-variant text-xs">
            <th className="text-left pb-2">Symbol</th>
            <th className="text-right pb-2">Price</th>
            <th className="text-right pb-2">24h %</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-outline-variant/30">
          {(items || []).map((item) => {
            const pos = (item.stock.change_percent ?? 0) >= 0;
            const sparkData = Array.from({ length: 8 }, () => ({ value: item.stock.current_price * (0.95 + Math.random() * 0.1) }));
            return (
              <tr key={item.id} className="hover:bg-surface-container-high">
                <td className="py-2.5">
                  <p className="text-sm font-medium text-on-surface">{item.stock.symbol}</p>
                </td>
                <td className="py-2.5 text-right font-data-md text-sm text-on-surface">
                  ${item.stock.current_price.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                </td>
                <td className="py-2.5 text-right">
                  <span className={`font-data-md text-sm ${pos ? 'text-success-green' : 'text-danger-red'}`}>
                    {pos ? '+' : ''}{item.stock.change_percent?.toFixed(1)}%
                  </span>
                </td>
              </tr>
            );
          })}
          {(!items || items.length === 0) && (
            <tr><td colSpan={3} className="py-8 text-center text-on-surface-variant text-sm">No stocks in watchlist</td></tr>
          )}
        </tbody>
      </table>
    </Card>
  );
}

function MarketNews() {
  const { data: news } = useApi<NewsItem[]>(() => marketApi.news(), []);

  return (
    <Card className="col-span-12 p-5">
      <h3 className="font-label-caps text-on-surface-variant mb-4">Market News</h3>
      <div className="grid grid-cols-3 gap-4">
        {(news || []).slice(0, 3).map((item) => (
          <div key={item.id} className="bg-surface-container-high rounded-lg overflow-hidden border border-outline-variant">
            {item.image_url && (
              <img src={item.image_url} alt="" className="w-full h-32 object-cover" />
            )}
            <div className="p-3">
              <h4 className="text-sm font-semibold text-on-surface mb-1">{item.title}</h4>
              <p className="text-xs text-on-surface-variant">{item.summary}</p>
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
}

export default function Dashboard() {
  return (
    <div className="grid grid-cols-12 gap-gutter">
      <EquityChart />
      <AssetAllocation />
      <RecentMoves />
      <WatchlistCard />
      <MarketNews />
    </div>
  );
}
