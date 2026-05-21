import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const navItems = [
  { to: '/dashboard', label: 'Dashboard', icon: 'dashboard' },
  { to: '/stocks', label: 'Stocks', icon: 'search' },
  { to: '/trade', label: 'Trade', icon: 'show_chart' },
  { to: '/portfolio', label: 'Portfolio', icon: 'account_balance_wallet' },
  { to: '/leaderboard', label: 'Leaderboard', icon: 'leaderboard' },
];

export default function Sidebar() {
  const { user, signOut } = useAuth();

  return (
    <aside className="fixed left-0 top-0 w-64 h-screen bg-surface-container border-r border-outline-variant flex flex-col z-30">
      <div className="px-6 pt-6 pb-8">
        <h1 className="text-primary font-semibold text-lg tracking-tight">
          <span className="material-symbols-outlined align-middle mr-2 text-primary">show_chart</span>
          Paper Trader Pro
        </h1>
        <p className="text-on-surface-variant text-xs font-label-caps mt-1">Institutional Grade</p>
      </div>

      <nav className="flex-1 px-3 space-y-1">
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) =>
              `flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors ${
                isActive
                  ? 'bg-primary/10 text-primary border-l-2 border-primary rounded-none pl-3'
                  : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high'
              }`
            }
          >
            <span className="material-symbols-outlined text-xl">{item.icon}</span>
            {item.label}
          </NavLink>
        ))}

        <button className="w-full mt-4 bg-primary hover:bg-primary-container text-on-primary font-semibold py-2.5 px-4 rounded-lg text-sm flex items-center justify-center gap-2 transition-colors">
          <span className="material-symbols-outlined text-lg">add</span>
          New Trade
        </button>
      </nav>

      <div className="px-4 py-4 space-y-2 border-t border-outline-variant">
        <NavLink to="/settings" className="flex items-center gap-3 px-4 py-2 text-on-surface-variant hover:text-on-surface text-sm rounded-lg">
          <span className="material-symbols-outlined text-xl">settings</span>
          Settings
        </NavLink>
        <NavLink to="/support" className="flex items-center gap-3 px-4 py-2 text-on-surface-variant hover:text-on-surface text-sm rounded-lg">
          <span className="material-symbols-outlined text-xl">help_outline</span>
          Support
        </NavLink>
        <div className="flex items-center gap-3 px-4 py-3 mt-2 bg-surface-container-high rounded-lg">
          <span className="material-symbols-outlined text-2xl text-on-surface-variant">account_circle</span>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-on-surface truncate">{user?.username || 'User'}</p>
            <p className="text-xs text-on-surface-variant">Standard Tier</p>
          </div>
          <button onClick={signOut} className="text-on-surface-variant hover:text-on-surface" title="Sign out">
            <span className="material-symbols-outlined text-lg">logout</span>
          </button>
        </div>
      </div>
    </aside>
  );
}
