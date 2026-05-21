import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function SignUp() {
  const { signUp } = useAuth();
  const [email, setEmail] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await signUp(email, username, password);
    } catch (err: any) {
      setError(err.response?.data?.error || 'Sign up failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center px-4">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-2 mb-2">
            <span className="material-symbols-outlined text-3xl text-primary">show_chart</span>
            <h1 className="text-2xl font-bold text-primary">Paper Trader Pro</h1>
          </div>
          <p className="text-on-surface-variant text-sm">Create your account</p>
        </div>

        <form onSubmit={handleSubmit} className="bg-surface-container border border-outline-variant rounded-lg p-6 space-y-4">
          {error && (
            <div className="bg-error-container/20 text-error text-sm p-3 rounded-lg">{error}</div>
          )}

          <div>
            <label className="font-label-caps text-on-surface-variant block mb-1.5">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="w-full bg-surface-container-high border border-outline-variant rounded text-sm px-3 py-2.5 text-on-surface focus:border-action-blue focus:outline-none transition-colors"
              placeholder="you@example.com"
            />
          </div>

          <div>
            <label className="font-label-caps text-on-surface-variant block mb-1.5">Username</label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
              className="w-full bg-surface-container-high border border-outline-variant rounded text-sm px-3 py-2.5 text-on-surface focus:border-action-blue focus:outline-none transition-colors"
              placeholder="trader123"
            />
          </div>

          <div>
            <label className="font-label-caps text-on-surface-variant block mb-1.5">Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={6}
              className="w-full bg-surface-container-high border border-outline-variant rounded text-sm px-3 py-2.5 text-on-surface focus:border-action-blue focus:outline-none transition-colors"
              placeholder="••••••••"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-primary hover:bg-primary-container text-on-primary font-semibold py-2.5 rounded text-sm transition-colors disabled:opacity-50"
          >
            {loading ? 'Creating account...' : 'Sign Up'}
          </button>

          <p className="text-center text-sm text-on-surface-variant">
            Already have an account?{' '}
            <Link to="/signin" className="text-primary hover:underline">Sign In</Link>
          </p>
        </form>
      </div>
    </div>
  );
}
