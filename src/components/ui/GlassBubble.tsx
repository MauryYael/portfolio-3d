import type { ReactNode } from 'react';

interface GlassBubbleProps {
  contentClassName?: string;
  children: ReactNode;
}

/**
 * La bulle-titre « liquid glass » : ombre, fond flouté (et réfracté), teinte et reflets,
 * empilés en calques sous le contenu. Son apparition est pilotée par le
 * `data-open` du conteneur parent (voir index.css).
 */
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
