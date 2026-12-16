import { useState, type CSSProperties, type TransitionEvent } from 'react';
import { useProgress } from '@react-three/drei';

interface LoaderProps {
  isReady: boolean;
}

const DOWNLOAD_SHARE = 0.9;

export function Loader({ isReady }: LoaderProps) {
  const { progress } = useProgress();
  const [peak, setPeak] = useState(0);
  if (progress > peak) setPeak(progress);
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
