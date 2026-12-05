import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import Space3DBackground from '../components/Space3DBackground';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const LOGIN_EMOJIS = [
  {
    emoji: '💰',
    positionClass:
      'top-[9%] left-[7%] sm:top-[13%] sm:left-[12%] text-4xl sm:text-5xl md:text-6xl animate-float-3d',
    delay: '0s',
  },
  {
    emoji: '💳',
    positionClass:
      'top-[21%] right-[6%] sm:top-[25%] sm:right-[11%] text-4xl sm:text-5xl md:text-6xl animate-float-3d-alt',
    delay: '0.4s',
  },
  {
    emoji: '🪙',
    positionClass:
      'top-[45%] left-[4%] sm:top-[48%] sm:left-[8%] text-3xl sm:text-5xl animate-float-3d-alt',
    delay: '0.8s',
  },
  {
    emoji: '📈',
    positionClass:
      'top-[46%] right-[4%] sm:top-[48%] sm:right-[8%] text-3xl sm:text-5xl animate-float-3d',
    delay: '0.5s',
  },
  {
    emoji: '💸',
    positionClass:
      'bottom-[10%] left-[8%] sm:bottom-[14%] sm:left-[15%] text-4xl sm:text-5xl md:text-6xl animate-float-3d',
    delay: '1.0s',
  },
];

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const successMessage = location.state?.message || '';

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await axios.post(`${API_URL}/auth/login`, {
        email,
        password,
      });

      login(response.data.token, response.data.user);
      navigate('/dashboard', { replace: true });
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to sign in. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Space3DBackground emojis={LOGIN_EMOJIS} className="justify-center py-12">
      <div className="relative z-20 w-full max-w-md animate-card-3d">
        <div className="relative rounded-[2rem] border border-sky-200/25 bg-slate-900/40 backdrop-blur-2xl px-6 py-8 sm:px-9 sm:py-10 shadow-[0_28px_85px_rgba(0,0,0,0.9),0_0_55px_rgba(56,189,248,0.22),0_0_100px_rgba(99,102,241,0.18),inset_0_1px_1px_rgba(224,242,254,0.38)]">
          {/* Glossy starlight top inner reflection */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-sky-200/80 to-transparent"
          />

          {/* Top 3D animated wallet badge */}
          <div className="flex justify-center mb-4">
            <div className="animate-float-3d emoji-3d-shadow inline-flex h-16 w-16 items-center justify-center rounded-2xl border border-sky-200/30 bg-gradient-to-br from-sky-500/30 via-indigo-500/35 to-cyan-400/25 backdrop-blur-xl text-3xl shadow-[0_14px_32px_rgba(0,0,0,0.65),0_0_25px_rgba(56,189,248,0.35),inset_0_1px_1px_rgba(224,242,254,0.5)]">
              💼
            </div>
          </div>

          {/* Neon Night 3D Heading & Subtitle */}
          <div className="text-center mb-7">
            <h1 className="text-3d-title font-black tracking-tight text-white text-2xl sm:text-3xl leading-tight">
              Welcome Back Akash <span className="animate-wave-hand">👋</span>
            </h1>
            <p className="text-3d-subtitle mt-2 text-sm sm:text-base font-bold tracking-wide text-emerald-200">
              Smart Expense Trackers 💰📊
            </p>
          </div>

          {successMessage && (
            <div className="mb-4 rounded-xl bg-emerald-500/20 border border-emerald-400/40 backdrop-blur-md px-4 py-3 text-sm text-emerald-100">
              {successMessage}
            </div>
          )}

          {error && (
            <div className="mb-4 rounded-xl bg-rose-500/20 border border-rose-400/40 backdrop-blur-md px-4 py-3 text-sm text-rose-100">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5 select-text">
            <div>
              <label htmlFor="email" className="block text-xs font-semibold uppercase tracking-wider text-sky-100/90 mb-2">
                Email address
              </label>
              <div className="relative flex items-center">
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute left-3.5 text-lg drop-shadow"
                >
                  📧
                </span>
                <input
                  id="email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full rounded-xl border border-sky-200/20 bg-slate-950/45 backdrop-blur-xl pl-11 pr-4 py-3 text-white placeholder:text-slate-400/75 shadow-[inset_0_2px_8px_rgba(0,0,0,0.65),0_8px_20px_rgba(0,0,0,0.35)] focus:border-sky-300/80 focus:bg-slate-900/65 focus:outline-none focus:ring-2 focus:ring-sky-400/35 transition"
                />
              </div>
            </div>

            <div>
              <label htmlFor="password" className="block text-xs font-semibold uppercase tracking-wider text-sky-100/90 mb-2">
                Password
              </label>
              <div className="relative flex items-center">
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute left-3.5 text-lg drop-shadow"
                >
                  🔒
                </span>
                <input
                  id="password"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full rounded-xl border border-sky-200/20 bg-slate-950/45 backdrop-blur-xl pl-11 pr-4 py-3 text-white placeholder:text-slate-400/75 shadow-[inset_0_2px_8px_rgba(0,0,0,0.65),0_8px_20px_rgba(0,0,0,0.35)] focus:border-sky-300/80 focus:bg-slate-900/65 focus:outline-none focus:ring-2 focus:ring-sky-400/35 transition"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn-starlight group relative w-full overflow-hidden rounded-2xl bg-gradient-to-r from-indigo-500 via-sky-400 to-cyan-300 px-5 py-3.5 text-base font-extrabold tracking-wide text-slate-950 hover:brightness-110 active:translate-y-1 focus:outline-none focus:ring-2 focus:ring-sky-300 disabled:opacity-60 disabled:cursor-not-allowed transition-all cursor-pointer"
            >
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 w-1/2 bg-gradient-to-r from-transparent via-white/60 to-transparent animate-shimmer"
              />
              <span className="relative z-10 drop-shadow-[0_1px_1px_rgba(255,255,255,0.65)]">
                {loading ? 'Signing in...' : 'Login 🚀'}
              </span>
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-slate-200/90">
            Don&apos;t have account?{' '}
            <Link
              to="/register"
              className="font-bold text-sky-300 hover:text-sky-200 underline decoration-sky-400/50 underline-offset-4 transition"
            >
              Register Here
            </Link>
          </p>
        </div>
      </div>
    </Space3DBackground>
  );
}
