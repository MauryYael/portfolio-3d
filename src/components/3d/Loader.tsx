import { useState } from 'react';
import { useProgress } from '@react-three/drei';

interface LoaderProps {
  /** L'île est entière à l'écran (voir SceneReady) : c'est le seul signal de fin. */
  isReady: boolean;
}

/** Part de la barre donnée aux téléchargements. Le reste, c'est la carte graphique qui prépare l'île. */
const DOWNLOAD_SHARE = 0.9;

/**
 * Écran de chargement des modèles 3D, monté par Scene à côté du Canvas.
 * useProgress lit le gestionnaire de chargement de three.js : il marche hors du Canvas.
 * Il se retire en fondu quand Scene annonce l'île prête (SceneReady), puis laisse passer les clics (inert).
 */
export function Loader({ isReady }: LoaderProps) {
  const { progress } = useProgress();
  // La barre ne recule jamais. Un modèle qui arrive annonce parfois un fichier de plus (son image de couleurs) :
  // le total grandit et le pourcentage brut redescend un instant. On garde le plus haut atteint
  // (information tirée des rendus précédents : mise à jour pendant le rendu, ch. 4).
  const [peak, setPeak] = useState(0);
  if (progress > peak) setPeak(progress);
  const shown = isReady ? 100 : Math.round(Math.max(peak, progress) * DOWNLOAD_SHARE);
  const isDone = isReady;

  return (
    <div
      inert={isDone}
      className={`absolute inset-0 z-30 grid place-items-center bg-gradient-to-b from-[#c4e8f2] to-[#3aa3c9] transition-opacity delay-100 duration-700 ${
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
          <progress className="progress progress-primary mt-3 h-2.5 w-full" value={shown} max={100} />
          <p className="mt-1 text-xs font-bold text-ink/50">{shown} %</p>
        </div>
      </div>
    </div>
  );
}
