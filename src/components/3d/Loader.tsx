import { useProgress } from '@react-three/drei';

/**
 * Écran de chargement des modèles 3D, monté par Scene à côté du Canvas.
 * useProgress lit le gestionnaire de chargement de three.js : il marche hors du Canvas.
 * Il s'efface en fondu une fois tout chargé, puis laisse passer les clics (inert).
 */
export function Loader() {
  const { active, progress } = useProgress();
  // Valeur dérivée : pas de state en plus (ch. 4).
  const isDone = !active && progress === 100;

  return (
    <div
      inert={isDone}
      className={`absolute inset-0 z-30 grid place-items-center bg-gradient-to-b from-[#c4e8f2] to-[#3aa3c9] transition-opacity delay-300 duration-700 ${
        isDone ? 'pointer-events-none opacity-0' : 'opacity-100'
      }`}
    >
      <div className="clay flex w-[min(20rem,calc(100%-3rem))] flex-col items-center gap-4 rounded-[2rem] px-8 py-7 text-center">
        <svg viewBox="0 0 64 40" className="loader-bob w-24" aria-hidden="true">
          <ellipse cx="32" cy="30" rx="26" ry="8" fill="#f2d9a2" />
          <ellipse cx="32" cy="27" rx="20" ry="6.5" fill="#9bd06a" />
          <path d="M22 26 L26 12 L30 26 Z" fill="#2e8a63" />
          <path d="M31 26 L36 8 L41 26 Z" fill="#3c9a6f" />
          <rect x="13" y="20" width="8" height="6" rx="1.5" fill="#f08a24" />
          <rect x="44" y="16" width="3" height="10" fill="#e2463c" />
        </svg>
        <div className="w-full">
          <p className="font-display text-lg font-semibold text-ink">L’île sort de l’eau…</p>
          <progress className="progress progress-primary mt-3 h-2.5 w-full" value={progress} max={100} />
          <p className="mt-1 text-xs font-bold text-ink/50">{Math.round(progress)} %</p>
        </div>
      </div>
    </div>
  );
}
