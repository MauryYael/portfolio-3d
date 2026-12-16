import { CERTIFICATIONS, DIPLOMAS } from '../../../data/etudes';
import { FicheHeading } from '../FicheHeading';
import { DiplomaList } from './DiplomaList';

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
