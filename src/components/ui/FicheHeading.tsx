import type { ReactNode } from 'react';

interface FicheHeadingProps {
  children: ReactNode;
}

/** Intertitre à l'intérieur d'une fiche. */
export function FicheHeading({ children }: FicheHeadingProps) {
  return <h4 className="mb-2 text-[11px] font-extrabold tracking-wider text-ink/55 uppercase">{children}</h4>;
}
