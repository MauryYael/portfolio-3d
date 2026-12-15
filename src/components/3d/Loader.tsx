import { useState, type CSSProperties, type TransitionEvent } from 'react';
import { useProgress } from '@react-three/drei';

interface LoaderProps {
  /** L'île est entière à l'écran (voir SceneReady) : c'est le seul signal de fin. */
  isReady: boolean;
}

/** Part de la barre donnée aux téléchargements. Le reste, c'est la carte graphique qui prépare l'île. */
const DOWNLOAD_SHARE = 0.9;

/**
 * Écran de chargement « L'île émerge », monté par Scene à côté du Canvas : un ciel, une mer, et l'île qui monte hors de l'eau
 * au rythme du chargement. Les styles sont dans index.css (section « Écran de chargement »).
 * index.html en contient une copie à 0 %, affichée avant que le code de la 3D n'arrive :
 * garder les deux identiques.
 * useProgress lit le gestionnaire de chargement de three.js : il marche hors du Canvas.
 */
export function Loader({ isReady }: LoaderProps) {
  const { progress } = useProgress();
  // La barre ne recule jamais. Un modèle qui arrive annonce parfois un fichier de plus (son image de couleurs) :
  // le total grandit et le pourcentage brut redescend un instant. On garde le plus haut atteint
  // (information tirée des rendus précédents : mise à jour pendant le rendu, ch. 4).
  const [peak, setPeak] = useState(0);
  if (progress > peak) setPeak(progress);
  // Une fois le fondu fini, l'écran quitte la page : ses vagues et ses nuages cessent de tourner pendant la visite.
  const [isGone, setIsGone] = useState(false);
  const shown = isReady ? 100 : Math.round(Math.max(peak, progress) * DOWNLOAD_SHARE);

  function handleTransitionEnd(event: TransitionEvent<HTMLDivElement>) {
    if (isReady && event.target === event.currentTarget && event.propertyName === 'opacity') setIsGone(true);
  }

  if (isGone) return null;

  return (
    <div
      inert={isReady}
      className={`loader ${isReady ? 'is-done' : ''}`}
      style={{ '--p': shown / 100 } as CSSProperties}
      onTransitionEnd={handleTransitionEnd}
    >
      <span className="loader-sun" aria-hidden="true" />
      <span className="loader-cloud" aria-hidden="true" />
      <span className="loader-cloud loader-cloud-2" aria-hidden="true" />

      <div className="loader-above">
        <img className="loader-island" src="/chargement/ile.svg" alt="" width={240} height={124} />
      </div>
      <div className="loader-sea" aria-hidden="true" />

      <div className="loader-brand">
        <img src="/brand/codacut-mark.webp" alt="" width={240} height={195} />
        <span>
          <span className="loader-name">
            Coda<span>Cut</span>
          </span>
          <span className="loader-sub">Le portfolio de Yael Maury</span>
        </span>
      </div>

      <div className="loader-info">
        <p className="loader-percent">
          {shown}
          <span> %</span>
        </p>
        <p className="loader-caption">L’île sort de l’eau…</p>
        <div
          className="loader-track"
          role="progressbar"
          aria-label="Chargement de l’île"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={shown}
        >
          <span />
        </div>
      </div>
    </div>
  );
}
