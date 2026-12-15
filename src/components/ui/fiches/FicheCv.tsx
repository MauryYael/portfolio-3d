import { CV } from '../../../data/etudes';
import { Icon } from '../Icon';

/**
 * Mon CV : la page s'affiche dans la fiche, un clic l'ouvre en grand dans un nouvel onglet.
 * <object> affiche le PDF quand le navigateur sait le faire ; sinon, son contenu
 * (une page dessinée) sert de repli.
 */
export function FicheCv() {
  return (
    <div className="space-y-4">
      <a href={CV.file} target="_blank" rel="noopener" className="cv-preview" aria-label="Ouvrir mon CV dans un nouvel onglet">
        <object
          data={`${CV.file}#toolbar=0&navpanes=0&view=FitH`}
          type="application/pdf"
          className="cv-object"
          aria-hidden="true"
          tabIndex={-1}
        >
          <span className="flex h-full flex-col gap-2.5 p-6">
            <span className="font-display text-xl font-semibold text-ink">{CV.owner}</span>
            <span className="h-1.5 w-16 rounded-full bg-etudes" />
            {[92, 80, 86, 58, 0, 90, 74, 84, 66, 0, 88, 70].map((width, index) =>
              width === 0 ? (
                <span key={index} className="h-2" />
              ) : (
                <span key={index} className="h-1.5 rounded-full bg-ink/12" style={{ width: `${width}%` }} />
              ),
            )}
          </span>
        </object>
        <span className="cv-cover">
          Ouvrir le CV
          <Icon name="external" className="size-4" />
        </span>
      </a>

      <div className="flex gap-2">
        <a href={CV.file} target="_blank" rel="noopener" className="btn btn-neutral flex-1 rounded-full">
          <Icon name="file" className="size-4" />
          Ouvrir
        </a>
        <a href={CV.file} download="CV-Yael-Maury.pdf" className="btn flex-1 rounded-full border-0 bg-white/70 text-ink">
          <Icon name="download" className="size-4" />
          Télécharger
        </a>
      </div>

      {CV.isPlaceholder && (
        <p className="rounded-2xl border-2 border-dashed border-ink/20 px-3.5 py-2.5 text-xs text-ink/55">
          CV provisoire : remplacer le fichier <code className="font-bold">public/perso/cv.pdf</code>.
        </p>
      )}
    </div>
  );
}
