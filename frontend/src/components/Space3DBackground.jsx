// Deterministic starfield so renders stay pure while producing 130+ twinkling stars
const STAR_DOTS = Array.from({ length: 116 }, (_, index) => {
  const top = ((index * 37 + 13) % 94) + 2;
  const left = ((index * 53 + 19) % 96) + 2;
  const sizeBucket = index % 10;
  const size = sizeBucket === 0 ? 4.5 : sizeBucket <= 3 ? 3 : 1.75;
  const duration = 2.4 + (index % 7) * 0.55;
  const delay = -((index * 0.43) % 5);
  const tint =
    index % 9 === 0
      ? 'bg-amber-100 shadow-[0_0_10px_rgba(254,243,199,0.95)]'
      : index % 4 === 0
        ? 'bg-sky-200 shadow-[0_0_10px_rgba(186,230,253,0.95)]'
        : 'bg-white shadow-[0_0_8px_rgba(255,255,255,0.9)]';

  return { id: `dot-${index}`, top, left, size, duration, delay, tint };
});

const EMOJI_STARS = Array.from({ length: 18 }, (_, index) => ({
  id: `estar-${index}`,
  emoji: index % 2 === 0 ? '✨' : '⭐',
  top: ((index * 41 + 7) % 88) + 4,
  left: ((index * 61 + 11) % 92) + 4,
  sizeClass: index % 3 === 0 ? 'text-base sm:text-xl' : 'text-[10px] sm:text-xs',
  duration: 2.8 + (index % 5) * 0.6,
  delay: -((index * 0.71) % 4.5),
}));

const SHOOTING_STARS = [
  { id: 'shoot-1', top: '10%', left: '-10%', duration: '6.5s', delay: '0.8s' },
  { id: 'shoot-2', top: '26%', left: '-15%', duration: '7.8s', delay: '3.4s' },
  { id: 'shoot-3', top: '6%', left: '15%', duration: '8.6s', delay: '5.9s' },
];

const CLOUDS = [
  { id: 'cloud-1', top: '13%', sizeClass: 'text-5xl sm:text-7xl', duration: '44s', delay: '-12s', opacity: 'opacity-20' },
  { id: 'cloud-2', top: '29%', sizeClass: 'text-6xl sm:text-8xl', duration: '58s', delay: '-34s', opacity: 'opacity-15' },
  { id: 'cloud-3', top: '68%', sizeClass: 'text-5xl sm:text-7xl', duration: '50s', delay: '-22s', opacity: 'opacity-15' },
  { id: 'cloud-4', top: '83%', sizeClass: 'text-6xl sm:text-8xl', duration: '64s', delay: '-48s', opacity: 'opacity-10' },
];

export default function Space3DBackground({ emojis, className = '', children }) {
  return (
    <div
      className={`relative min-h-screen w-full overflow-hidden bg-gradient-to-b from-[#040c28] via-[#020817] to-[#000000] flex flex-col items-center px-4 select-none ${className}`}
    >
      {/* Subtle night horizon and lunar ambient glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -right-20 h-96 w-96 sm:h-[30rem] sm:w-[30rem] rounded-full bg-sky-400/15 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/3 -left-24 h-80 w-80 sm:h-[26rem] sm:w-[26rem] rounded-full bg-indigo-900/25 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-28 left-1/2 -translate-x-1/2 h-80 w-[34rem] rounded-full bg-blue-950/35 blur-3xl"
      />

      {/* 100+ Twinkling Star Dots */}
      {STAR_DOTS.map((star) => (
        <span
          key={star.id}
          aria-hidden="true"
          style={{
            top: `${star.top}%`,
            left: `${star.left}%`,
            width: `${star.size}px`,
            height: `${star.size}px`,
            animationDuration: `${star.duration}s`,
            animationDelay: `${star.delay}s`,
          }}
          className={`pointer-events-none absolute rounded-full animate-twinkle ${star.tint}`}
        />
      ))}

      {/* Twinkling Sparkle & Star Emojis */}
      {EMOJI_STARS.map((star) => (
        <span
          key={star.id}
          aria-hidden="true"
          style={{
            top: `${star.top}%`,
            left: `${star.left}%`,
            animationDuration: `${star.duration}s`,
            animationDelay: `${star.delay}s`,
          }}
          className={`pointer-events-none absolute animate-twinkle drop-shadow-[0_0_8px_rgba(254,240,138,0.85)] ${star.sizeClass}`}
        >
          {star.emoji}
        </span>
      ))}

      {/* Slow Drifting Night Clouds */}
      {CLOUDS.map((cloud) => (
        <div
          key={cloud.id}
          aria-hidden="true"
          style={{
            top: cloud.top,
            animationDuration: cloud.duration,
            animationDelay: cloud.delay,
          }}
          className={`pointer-events-none absolute left-0 z-[2] animate-cloud-drift ${cloud.opacity}`}
        >
          <span className={`block blur-[1px] drop-shadow-[0_0_24px_rgba(148,163,184,0.35)] ${cloud.sizeClass}`}>
            ☁️
          </span>
        </div>
      ))}

      {/* Shooting Stars */}
      {SHOOTING_STARS.map((streak) => (
        <div
          key={streak.id}
          aria-hidden="true"
          style={{
            top: streak.top,
            left: streak.left,
            animationDuration: streak.duration,
            animationDelay: streak.delay,
          }}
          className="pointer-events-none absolute z-[3] flex items-center animate-shooting-star"
        >
          <span className="h-[2px] w-24 sm:w-36 bg-gradient-to-r from-transparent via-sky-300/70 to-white rounded-full shadow-[0_0_12px_rgba(186,230,253,0.9)]" />
          <span className="-ml-2 text-base sm:text-xl drop-shadow-[0_0_12px_rgba(255,255,255,0.95)]">
            💫
          </span>
        </div>
      ))}

      {/* Glowing 3D Moon in Top-Right Corner */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-4 right-4 sm:top-7 sm:right-9 z-[5] flex items-center justify-center"
      >
        <div className="relative flex items-center justify-center">
          <div className="absolute h-24 w-24 sm:h-36 sm:w-36 rounded-full bg-amber-200/20 blur-2xl" />
          <div className="absolute h-16 w-16 sm:h-24 sm:w-24 rounded-full bg-sky-200/20 blur-xl" />
          <span className="animate-moon-glow text-5xl sm:text-7xl">🌙</span>
        </div>
      </div>

      {/* Floating 3D Finance Emojis */}
      {emojis.map(({ emoji, positionClass, delay }) => (
        <div
          key={emoji}
          aria-hidden="true"
          style={{ animationDelay: delay }}
          className={`pointer-events-none absolute z-10 emoji-3d-shadow ${positionClass}`}
        >
          <span className="inline-flex items-center justify-center rounded-2xl bg-slate-900/45 backdrop-blur-md border border-sky-300/20 p-2.5 sm:p-3.5 shadow-[0_14px_30px_rgba(0,0,0,0.65),0_0_20px_rgba(56,189,248,0.18),inset_0_1px_1px_rgba(224,242,254,0.28)]">
            {emoji}
          </span>
        </div>
      ))}

      {children}
    </div>
  );
}
