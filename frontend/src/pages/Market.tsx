import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { stocksApi } from '../api';
import Card from '../components/ui/Card';
import type { Stock } from '../types';

export default function Market() {
  const navigate = useNavigate();
  const [stocks, setStocks] = useState<Stock[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [sector, setSector] = useState('');
  const [sectors, setSectors] = useState<string[]>([]);
  const [sort, setSort] = useState('symbol');
  const [order, setOrder] = useState('asc');
  const [page, setPage] = useState(1);
  const limit = 50;

  useEffect(() => {
    stocksApi.sectors().then(setSectors).catch(() => {});
  }, []);

  const fetchStocks = useCallback(async () => {
    setLoading(true);
    try {
      const result = await stocksApi.search({ search, sector: sector || undefined, sort, order, page, limit });
      setStocks(result.stocks);
      setTotal(result.total);
    } catch {
      setStocks([]);
    } finally {
      setLoading(false);
    }
  }, [search, sector, sort, order, page]);

  useEffect(() => { fetchStocks(); }, [fetchStocks]);

  const totalPages = Math.ceil(total / limit);

  const handleSort = (col: string) => {
    if (sort === col) {
      setOrder(order === 'asc' ? 'desc' : 'asc');
    } else {
      setSort(col);
      setOrder('asc');
    }
    setPage(1);
  };

  const sortIcon = (col: string) => {
    if (sort !== col) return '';
    return order === 'asc' ? ' \u25B2' : ' \u25BC';
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-on-surface">Stock Market</h1>
        <p className="text-sm text-on-surface-variant">{total.toLocaleString()} stocks</p>
      </div>

      <Card className="p-4 mb-4">
        <div className="flex gap-3 items-center">
          <div className="flex-1 relative">
            <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant text-lg">search</span>
            <input
              type="text"
              value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(1); }}
              placeholder="Search by symbol or company name..."
              className="w-full bg-surface-container-high border border-outline-variant rounded text-sm pl-10 pr-3 py-2.5 text-on-surface focus:border-action-blue focus:outline-none"
            />
          </div>
          <select
            value={sector}
            onChange={(e) => { setSector(e.target.value); setPage(1); }}
            className="bg-surface-container-high border border-outline-variant rounded text-sm px-3 py-2.5 text-on-surface focus:border-action-blue focus:outline-none"
          >
            <option value="">All Sectors</option>
            {sectors.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>
      </Card>

      <Card padding={false} className="overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="font-label-caps text-on-surface-variant text-xs">
              <th className="text-left px-4 py-3 cursor-pointer select-none hover:text-on-surface" onClick={() => handleSort('symbol')}>
                Symbol{sortIcon('symbol')}
              </th>
              <th className="text-left px-4 py-3 cursor-pointer select-none hover:text-on-surface" onClick={() => handleSort('company_name')}>
                Company{sortIcon('company_name')}
              </th>
              <th className="text-left px-4 py-3 cursor-pointer select-none hover:text-on-surface" onClick={() => handleSort('sector')}>
                Sector{sortIcon('sector')}
              </th>
              <th className="text-right px-4 py-3 cursor-pointer select-none hover:text-on-surface" onClick={() => handleSort('current_price')}>
                Price{sortIcon('current_price')}
              </th>
              <th className="text-right px-4 py-3 cursor-pointer select-none hover:text-on-surface" onClick={() => handleSort('change_percent')}>
                24h %{sortIcon('change_percent')}
              </th>
              <th className="text-right px-4 py-3">Market Cap</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-outline-variant/30">
            {stocks.map((s) => {
              const positive = s.change_percent >= 0;
              return (
                <tr
                  key={s.id}
                  onClick={() => navigate(`/stocks/${s.id}`)}
                  className="hover:bg-surface-container-high cursor-pointer"
                >
                  <td className="px-4 py-3">
                    <span className="text-sm font-semibold text-primary">{s.symbol}</span>
                  </td>
                  <td className="px-4 py-3 text-sm text-on-surface">{s.company_name}</td>
                  <td className="px-4 py-3 text-sm text-on-surface-variant">{s.sector}</td>
                  <td className="px-4 py-3 text-right font-data-md text-sm text-on-surface">
                    ${s.current_price.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                  </td>
                  <td className={`px-4 py-3 text-right font-data-md text-sm ${positive ? 'text-success-green' : 'text-danger-red'}`}>
                    {positive ? '+' : ''}{s.change_percent.toFixed(2)}%
                  </td>
                  <td className="px-4 py-3 text-right text-sm text-on-surface-variant">
                    ${(s.market_cap / 1e9).toFixed(1)}B
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>

        {loading && (
          <div className="py-12 text-center text-on-surface-variant text-sm">Loading...</div>
        )}

        {!loading && stocks.length === 0 && (
          <div className="py-12 text-center text-on-surface-variant text-sm">No stocks found</div>
        )}
      </Card>

      {totalPages > 1 && (
        <div className="flex items-center justify-between mt-4 text-sm text-on-surface-variant">
          <span>Showing {(page - 1) * limit + 1} to {Math.min(page * limit, total)} of {total.toLocaleString()}</span>
          <div className="flex gap-1">
            <button
              disabled={page <= 1}
              onClick={() => setPage(page - 1)}
              className="px-3 py-1 border border-outline-variant rounded text-xs hover:bg-surface-container-high disabled:opacity-30"
            >
              Previous
            </button>
            {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => {
              const start = Math.max(1, Math.min(page - 2, totalPages - 4));
              const p = start + i;
              if (p > totalPages) return null;
              return (
                <button
                  key={p}
                  onClick={() => setPage(p)}
                  className={`px-3 py-1 border rounded text-xs ${p === page ? 'border-primary text-primary bg-primary/10' : 'border-outline-variant hover:bg-surface-container-high'}`}
                >
                  {p}
                </button>
              );
            })}
            <button
              disabled={page >= totalPages}
              onClick={() => setPage(page + 1)}
              className="px-3 py-1 border border-outline-variant rounded text-xs hover:bg-surface-container-high disabled:opacity-30"
            >
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
