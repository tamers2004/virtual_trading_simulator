import { useState } from 'react';
import { useApi } from '../hooks/useApi';
import { leaderboardApi } from '../api';
import Card from '../components/ui/Card';
import type { LeaderboardEntry, UserStats } from '../types';

const podiumColors = ['', 'border-primary', 'border-on-surface-variant', 'border-tertiary'];
const podiumHeights = ['', 'h-44', 'h-32', 'h-24'];

function Podium() {
  const { data: entries } = useApi<LeaderboardEntry[]>(() => leaderboardApi.list(), []);
  const top3 = (entries || []).slice(0, 3);

  const order = top3.length >= 3
    ? [top3[1], top3[0], top3[2]]
    : top3;

  return (
    <div className="max-w-4xl mx-auto mb-8">
      <div className="flex items-end justify-center gap-6">
        {order.map((entry, i) => {
          const rank = i === 0 ? 2 : i === 1 ? 1 : 3;
          const isCenter = rank === 1;
          return (
            <div key={entry.user_id} className={`flex flex-col items-center ${isCenter ? 'order-2' : i === 0 ? 'order-1' : 'order-3'}`}>
              <div className={`relative w-16 h-16 rounded-full bg-surface-container-higher border-2 ${podiumColors[rank]} flex items-center justify-center mb-2 overflow-hidden`}>
                <span className="text-xl font-bold text-primary">{entry.username[0]?.toUpperCase()}</span>
                <span className={`absolute -top-1 -right-1 w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold text-white ${rank === 1 ? 'bg-[#ffd700]' : rank === 2 ? 'bg-[#c0c0c0]' : 'bg-[#cd7f32]'}`}>
                  {rank}
                </span>
              </div>
              <p className="text-sm font-semibold text-on-surface">{entry.username}</p>
              <p className={`text-lg font-bold font-data-md ${entry.total_return >= 0 ? 'text-success-green' : 'text-danger-red'}`}>
                {entry.total_return >= 0 ? '+' : ''}{entry.total_return.toFixed(1)}%
              </p>
              <p className="text-xs text-on-surface-variant">
                ${entry.total_profit.toLocaleString('en-US', { minimumFractionDigits: 2 })} Profit
              </p>
              <div className={`w-16 mt-2 ${podiumHeights[rank]} bg-surface-container-higher rounded-t-lg border-t-2 ${podiumColors[rank]}`} />
            </div>
          );
        })}
      </div>
    </div>
  );
}

function RankingsTable() {
  const [period, setPeriod] = useState<'all' | 'week'>('all');
  const { data: entries } = useApi<LeaderboardEntry[]>(() => leaderboardApi.list(period), [period]);

  return (
    <Card padding={false} className="overflow-hidden">
      <div className="p-4 border-b border-outline-variant flex items-center justify-between">
        <h3 className="font-label-caps text-on-surface-variant">Global Rankings</h3>
        <div className="flex bg-surface-container-highest rounded-lg p-0.5">
          {[
            { key: 'all' as const, label: 'All Time' },
            { key: 'week' as const, label: 'This Week' },
          ].map((t) => (
            <button
              key={t.key}
              onClick={() => setPeriod(t.key)}
              className={`px-4 py-1.5 text-xs font-semibold rounded-md transition-colors ${
                period === t.key ? 'bg-primary text-on-primary' : 'text-on-surface-variant hover:text-on-surface'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      <table className="w-full">
        <thead>
          <tr className="font-label-caps text-on-surface-variant text-xs">
            <th className="text-left px-4 py-3">RANK</th>
            <th className="text-left px-4 py-3">USER</th>
            <th className="text-right px-4 py-3">TOTAL RETURN %</th>
            <th className="text-right px-4 py-3">TOTAL PROFIT</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-outline-variant/30">
          {(entries || []).map((entry) => (
            <tr key={entry.user_id} className="hover:bg-surface-container-high">
              <td className="px-4 py-3">
                <span className={`font-data-md text-sm ${entry.rank <= 3 ? 'text-primary font-bold' : 'text-on-surface-variant'}`}>
                  #{entry.rank}
                </span>
              </td>
              <td className="px-4 py-3">
                <div className="flex items-center gap-2">
                  <span className="w-7 h-7 rounded-full bg-surface-container-higher flex items-center justify-center text-xs font-bold text-primary">
                    {entry.username[0]?.toUpperCase()}
                  </span>
                  <span className="text-sm font-medium text-on-surface">{entry.username}</span>
                </div>
              </td>
              <td className={`px-4 py-3 text-right font-data-md text-sm ${entry.total_return >= 0 ? 'text-success-green' : 'text-danger-red'}`}>
                {entry.total_return >= 0 ? '+' : ''}{entry.total_return.toFixed(2)}%
              </td>
              <td className={`px-4 py-3 text-right font-data-md text-sm ${entry.total_profit >= 0 ? 'text-success-green' : 'text-danger-red'}`}>
                {entry.total_profit >= 0 ? '+' : ''}${entry.total_profit.toLocaleString('en-US', { minimumFractionDigits: 2 })}
              </td>
            </tr>
          ))}
          {(!entries || entries.length === 0) && (
            <tr><td colSpan={4} className="py-12 text-center text-on-surface-variant text-sm">No rankings yet</td></tr>
          )}
        </tbody>
      </table>
    </Card>
  );
}

function YourRankBar() {
  const { data: stats } = useApi<UserStats>(() => leaderboardApi.myStats(), []);

  if (!stats) return null;

  return (
    <div className="fixed bottom-0 right-0 left-64 bg-primary-container/90 backdrop-blur-md border-t border-outline-variant shadow-[-8px_0_24px_rgba(0,0,0,0.3)] z-20">
      <div className="flex items-center justify-between px-margin-desktop py-3">
        <div className="flex items-center gap-4">
          <span className="font-label-caps text-on-primary-container text-xs">Your Global Rank</span>
          <span className="text-lg font-bold font-data-lg text-on-primary-container">#{stats.rank?.toLocaleString()}</span>
          <span className="w-7 h-7 rounded-full bg-surface-container-higher flex items-center justify-center text-xs font-bold text-primary">U</span>
          <span className="text-sm font-medium text-on-primary-container">PaperTraderPro_User</span>
        </div>
        <div className="flex items-center gap-6">
          <div className="text-right">
            <p className="font-label-caps text-on-primary-container/70 text-xs">Weekly Return</p>
            <p className={`text-sm font-bold font-data-md ${(stats.weekly_return ?? 0) >= 0 ? 'text-success-green' : 'text-danger-red'}`}>
              {(stats.weekly_return ?? 0) >= 0 ? '+' : ''}{stats.weekly_return?.toFixed(2) ?? '0.00'}%
            </p>
          </div>
          <div className="text-right">
            <p className="font-label-caps text-on-primary-container/70 text-xs">Percentile</p>
            <p className="text-sm font-bold text-on-primary-container">Top {stats.percentile ?? 0}%</p>
          </div>
          <button className="bg-primary hover:bg-primary-container text-on-primary font-semibold py-2 px-4 rounded text-sm transition-colors">
            View Stats
          </button>
        </div>
      </div>
    </div>
  );
}

export default function Leaderboard() {
  return (
    <div className="pb-20">
      <Podium />
      <RankingsTable />
      <YourRankBar />
    </div>
  );
}
