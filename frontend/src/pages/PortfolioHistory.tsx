import { useState } from 'react';
import { useApi } from '../hooks/useApi';
import { portfolioApi } from '../api';
import Card from '../components/ui/Card';
import type { PortfolioItem, PortfolioSummary, Transaction } from '../types';

function SummaryCards() {
  const { data: summary } = useApi<PortfolioSummary>(() => portfolioApi.summary(), []);
  const s = summary;

  return (
    <div className="grid grid-cols-12 gap-gutter mb-6">
      <Card className="col-span-8 p-5">
        <p className="font-label-caps text-on-surface-variant mb-1">Total Equity</p>
        <p className="text-3xl font-bold text-on-surface font-data-lg">
          ${s?.total_equity?.toLocaleString('en-US', { minimumFractionDigits: 2 }) ?? '---'}
        </p>
        <div className="grid grid-cols-3 gap-4 mt-4">
          <div>
            <p className="font-label-caps text-on-surface-variant text-xs">Unrealized P/L</p>
            <p className={`text-sm font-data-md mt-0.5 ${(s?.unrealized_pl ?? 0) >= 0 ? 'text-success-green' : 'text-danger-red'}`}>
              {(s?.unrealized_pl ?? 0) >= 0 ? '+' : ''}${s?.unrealized_pl?.toLocaleString('en-US', { minimumFractionDigits: 2 }) ?? '---'}
            </p>
          </div>
          <div>
            <p className="font-label-caps text-on-surface-variant text-xs">Buying Power</p>
            <p className="text-sm font-data-md text-on-surface mt-0.5">
              ${s?.buying_power?.toLocaleString('en-US', { minimumFractionDigits: 2 }) ?? '---'}
            </p>
          </div>
          <div>
            <p className="font-label-caps text-on-surface-variant text-xs">Daily Change</p>
            <p className={`text-sm font-data-md mt-0.5 ${(s?.daily_change ?? 0) >= 0 ? 'text-success-green' : 'text-danger-red'}`}>
              {(s?.daily_change ?? 0) >= 0 ? '+' : ''}{s?.daily_change_percent?.toFixed(2) ?? '---'}%
            </p>
          </div>
        </div>
      </Card>

      <Card className="col-span-4 p-5">
        <p className="font-label-caps text-on-surface-variant mb-3">Portfolio Allocation</p>
        <div className="space-y-3">
          {[
            { label: 'Stocks', value: 65, color: '#adc6ff' },
            { label: 'Crypto', value: 25, color: '#4edea3' },
            { label: 'Forex', value: 10, color: '#3b82f6' },
          ].map((item) => (
            <div key={item.label}>
              <div className="flex justify-between text-sm mb-1">
                <span className="text-on-surface">{item.label}</span>
                <span className="text-on-surface-variant">{item.value}%</span>
              </div>
              <div className="h-2 bg-surface-container-highest rounded-full overflow-hidden">
                <div className="h-full rounded-full" style={{ width: `${item.value}%`, backgroundColor: item.color }} />
              </div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}

function HoldingsTable() {
  const { data: holdings } = useApi<PortfolioItem[]>(() => portfolioApi.holdings(), []);

  return (
    <table className="w-full">
      <thead>
        <tr className="font-label-caps text-on-surface-variant text-xs">
          <th className="text-left pb-3">Asset</th>
          <th className="text-right pb-3">Qty</th>
          <th className="text-right pb-3">Avg Price</th>
          <th className="text-right pb-3">Current Price</th>
          <th className="text-right pb-3">Total Value</th>
          <th className="text-right pb-3">P/L $</th>
          <th className="text-right pb-3">P/L %</th>
        </tr>
      </thead>
      <tbody className="divide-y divide-outline-variant/30">
        {(holdings || []).map((h) => {
          const plPositive = h.pl >= 0;
          return (
            <tr key={h.id} className="hover:bg-surface-container-high">
              <td className="py-3 text-sm font-medium text-on-surface flex items-center gap-2">
                <span className="w-6 h-6 rounded-full bg-surface-container-highest flex items-center justify-center text-xs font-bold text-primary">
                  {h.stock.symbol[0]}
                </span>
                {h.stock.symbol}
              </td>
              <td className="py-3 text-right font-data-md text-sm text-on-surface">{h.quantity}</td>
              <td className="py-3 text-right font-data-md text-sm text-on-surface">${h.avg_price.toFixed(2)}</td>
              <td className="py-3 text-right font-data-md text-sm text-on-surface">${h.stock.current_price.toFixed(2)}</td>
              <td className="py-3 text-right font-data-md text-sm text-on-surface">${h.current_value.toFixed(2)}</td>
              <td className={`py-3 text-right font-data-md text-sm ${plPositive ? 'text-success-green' : 'text-danger-red'}`}>
                {plPositive ? '+' : ''}${h.pl.toFixed(2)}
              </td>
              <td className={`py-3 text-right font-data-md text-sm ${plPositive ? 'text-success-green' : 'text-danger-red'}`}>
                {plPositive ? '+' : ''}{h.pl_percent.toFixed(2)}%
              </td>
            </tr>
          );
        })}
        {(!holdings || holdings.length === 0) && (
          <tr><td colSpan={7} className="py-12 text-center text-on-surface-variant text-sm">No holdings yet</td></tr>
        )}
      </tbody>
    </table>
  );
}

function TransactionHistory() {
  const { data: txData } = useApi(() => portfolioApi.transactions(), []);

  return (
    <table className="w-full">
      <thead>
        <tr className="font-label-caps text-on-surface-variant text-xs">
          <th className="text-left pb-3">Date & Time</th>
          <th className="text-left pb-3">Type</th>
          <th className="text-left pb-3">Asset</th>
          <th className="text-right pb-3">Qty</th>
          <th className="text-right pb-3">Price</th>
          <th className="text-right pb-3">Total</th>
          <th className="text-right pb-3">Status</th>
        </tr>
      </thead>
      <tbody className="divide-y divide-outline-variant/30">
        {(txData?.transactions || []).map((tx) => (
          <tr key={tx.id} className="hover:bg-surface-container-high">
            <td className="py-3 text-sm text-on-surface">{new Date(tx.created_at).toLocaleString()}</td>
            <td className="py-3">
              <span className={`text-xs font-semibold px-2 py-0.5 rounded ${tx.type === 'BUY' ? 'bg-success-green/20 text-success-green' : 'bg-danger-red/20 text-danger-red'}`}>
                {tx.type}
              </span>
            </td>
            <td className="py-3 text-sm font-medium text-on-surface">{tx.stock.symbol}</td>
            <td className="py-3 text-right font-data-md text-sm text-on-surface">{tx.quantity}</td>
            <td className="py-3 text-right font-data-md text-sm text-on-surface">${tx.price.toFixed(2)}</td>
            <td className="py-3 text-right font-data-md text-sm text-on-surface">${tx.total.toFixed(2)}</td>
            <td className="py-3 text-right">
              <span className="text-xs font-semibold text-success-green bg-success-green/20 px-2 py-0.5 rounded">{tx.status}</span>
            </td>
          </tr>
        ))}
        {(!txData?.transactions || txData.transactions.length === 0) && (
          <tr><td colSpan={7} className="py-12 text-center text-on-surface-variant text-sm">No transactions yet</td></tr>
        )}
      </tbody>
    </table>
  );
}

export default function PortfolioHistory() {
  const [tab, setTab] = useState<'HOLDINGS' | 'TRANSACTIONS'>('HOLDINGS');

  return (
    <div>
      <SummaryCards />

      <Card padding={false} className="overflow-hidden">
        <div className="flex items-center justify-between px-5 pt-4 pb-2 border-b border-outline-variant">
          <div className="flex gap-4">
            {[
              { key: 'HOLDINGS' as const, label: 'Current Holdings' },
              { key: 'TRANSACTIONS' as const, label: 'Transaction History' },
            ].map((t) => (
              <button
                key={t.key}
                onClick={() => setTab(t.key)}
                className={`text-sm font-medium pb-2 border-b-2 transition-colors ${
                  tab === t.key ? 'text-primary border-primary' : 'text-on-surface-variant border-transparent hover:text-on-surface'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        <div className="p-5">
          {tab === 'HOLDINGS' ? <HoldingsTable /> : <TransactionHistory />}
        </div>

        <div className="px-5 py-3 border-t border-outline-variant flex items-center justify-between text-sm text-on-surface-variant">
          <span>Showing 1 to 4 of 24 assets</span>
          <div className="flex gap-1">
            <button className="px-3 py-1 border border-outline-variant rounded text-xs hover:bg-surface-container-high">Previous</button>
            <button className="px-3 py-1 border border-primary rounded text-xs text-primary bg-primary/10">1</button>
            <button className="px-3 py-1 border border-outline-variant rounded text-xs hover:bg-surface-container-high">2</button>
            <button className="px-3 py-1 border border-outline-variant rounded text-xs hover:bg-surface-container-high">Next</button>
          </div>
        </div>
      </Card>
    </div>
  );
}
