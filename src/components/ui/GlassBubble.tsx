import type { ReactNode } from 'react';

interface GlassBubbleProps {
  contentClassName?: string;
  children: ReactNode;
}

export function GlassBubble({ contentClassName = 'p-5', children }: GlassBubbleProps) {
  return (
    <div className="liquid-bubble">
      <span className="lg-layer lg-shadow" aria-hidden="true" />
      <span className="lg-layer lg-backdrop" aria-hidden="true" />
      <span className="lg-layer lg-tint" aria-hidden="true" />
      <div className={`lg-layer lg-content ${contentClassName}`}>{children}</div>
    </div>
  );
}
