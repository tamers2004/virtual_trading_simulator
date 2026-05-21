import { useAuth } from '../context/AuthContext';

export default function TopBar() {
  const { user } = useAuth();

  return (
    <header className="fixed top-0 right-0 left-64 h-16 bg-surface border-b border-outline-variant flex items-center justify-between px-margin-desktop z-20">
      <div className="flex items-center gap-4 flex-1 max-w-md">
        <span className="material-symbols-outlined text-on-surface-variant">search</span>
        <input
          type="text"
          placeholder="Search markets..."
          className="bg-transparent border-none outline-none text-sm text-on-surface placeholder-on-surface-variant flex-1"
        />
      </div>

      <div className="flex items-center gap-6">
        <div className="text-right">
          <p className="text-sm font-semibold text-on-surface">
            ${user?.cash_balance?.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </p>
          <p className="text-xs text-success-green font-medium flex items-center gap-1">
            <span className="material-symbols-outlined text-sm">trending_up</span>
            +12.5% Today
          </p>
        </div>

        <button className="relative text-on-surface-variant hover:text-on-surface">
          <span className="material-symbols-outlined text-2xl">notifications</span>
          <span className="absolute top-0 right-0 w-2 h-2 bg-danger-red rounded-full" />
        </button>

        <span className="material-symbols-outlined text-2xl text-on-surface-variant">account_circle</span>
      </div>
    </header>
  );
}
