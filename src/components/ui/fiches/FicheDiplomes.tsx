import { CERTIFICATIONS, DIPLOMAS } from '../../../data/etudes';
import { FicheHeading } from '../FicheHeading';
import { DiplomaList } from './DiplomaList';

/** Mes diplômes et mes certifications. */
export function FicheDiplomes() {
  return (
    <div className="space-y-5">
      <section>
        <FicheHeading>Diplômes</FicheHeading>
        <DiplomaList items={DIPLOMAS} icon="graduation" />
      </section>
      <section>
        <FicheHeading>Certifications</FicheHeading>
        <DiplomaList items={CERTIFICATIONS} icon="award" />
      </section>
    </div>
  );
}
