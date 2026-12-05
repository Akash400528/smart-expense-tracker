import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Space3DBackground from '../components/Space3DBackground';

const WELCOME_EMOJIS = [
  {
    emoji: '💸',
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
      'top-[38%] left-[4%] sm:top-[46%] sm:left-[8%] text-3xl sm:text-5xl animate-float-3d-alt',
    delay: '0.9s',
  },
  {
    emoji: '📈',
    positionClass:
      'top-[44%] right-[4%] sm:top-[48%] sm:right-[8%] text-3xl sm:text-5xl animate-float-3d',
    delay: '0.6s',
  },
  {
    emoji: '💰',
    positionClass:
      'bottom-[20%] left-[8%] sm:bottom-[18%] sm:left-[16%] text-4xl sm:text-5xl md:text-6xl animate-float-3d',
    delay: '1.1s',
  },
  {
    emoji: '🏦',
    positionClass:
      'bottom-[20%] right-[8%] sm:bottom-[16%] sm:right-[16%] text-4xl sm:text-5xl md:text-6xl animate-float-3d-alt',
    delay: '0.3s',
  },
];

export default function Welcome() {
  const navigate = useNavigate();

  useEffect(() => {
    const timer = setTimeout(() => {
      navigate('/login', { replace: true });
    }, 3000);

    return () => clearTimeout(timer);
  }, [navigate]);

  return (
    <Space3DBackground emojis={WELCOME_EMOJIS} className="justify-between py-10 sm:py-14">
      {/* Top spacer to keep glassmorphism card centered */}
      <div className="h-6 sm:h-8" />

      {/* Center Glassmorphism 3D Card Glowing in Night */}
      <main className="relative z-20 w-full max-w-xl animate-card-3d">
        <div className="relative rounded-[2rem] border border-sky-200/25 bg-slate-900/40 backdrop-blur-2xl px-6 py-12 sm:px-12 sm:py-16 text-center shadow-[0_28px_85px_rgba(0,0,0,0.9),0_0_55px_rgba(56,189,248,0.22),0_0_100px_rgba(99,102,241,0.18),inset_0_1px_1px_rgba(224,242,254,0.38)]">
          {/* Glossy starlight top inner reflection */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-6 top-0 h-px bg-gradient-to-r from-transparent via-sky-200/80 to-transparent"
          />

          <h1 className="text-3d-title font-black tracking-tight text-white text-4xl sm:text-5xl md:text-6xl leading-tight">
            Welcome to Akash <span className="animate-wave-hand">👋</span>
          </h1>

          <p className="text-3d-subtitle mt-5 sm:mt-6 font-extrabold tracking-wide text-emerald-200 text-lg sm:text-2xl md:text-3xl">
            Smart Expense Trackers 💰📊
          </p>
        </div>
      </main>

      {/* Bottom Starlight Loading Bar */}
      <footer className="relative z-20 w-full max-w-sm sm:max-w-md px-2">
        <div className="rounded-2xl border border-sky-200/20 bg-slate-900/45 backdrop-blur-xl px-5 py-4 shadow-[0_16px_45px_rgba(0,0,0,0.75),0_0_30px_rgba(56,189,248,0.15),inset_0_1px_1px_rgba(224,242,254,0.22)]">
          <div className="h-3 w-full rounded-full bg-slate-950/80 border border-sky-300/20 overflow-hidden p-0.5 shadow-inner">
            <div className="relative h-full rounded-full bg-gradient-to-r from-indigo-500 via-sky-400 to-cyan-300 animate-loading-fill shadow-[0_0_18px_rgba(125,211,252,0.85)] overflow-hidden">
              <div className="absolute inset-0 w-1/2 bg-gradient-to-r from-transparent via-white/60 to-transparent animate-shimmer" />
            </div>
          </div>
          <p className="mt-3 text-center text-xs sm:text-sm font-semibold tracking-wide text-sky-100 drop-shadow-[0_0_10px_rgba(186,230,253,0.45)]">
            Loading your money... 💵
          </p>
        </div>
      </footer>
    </Space3DBackground>
  );
}
