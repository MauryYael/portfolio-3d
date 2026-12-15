import type { TagGroup } from '../../../types/content';
import { FicheHeading } from '../FicheHeading';
import { TagList } from '../TagList';

interface FicheTagGroupsProps {
  intro: string;
  groups: TagGroup[];
}

/** Des pastilles rangées par famille : technologies du Pôle CodaCut, compétences du Pôle Études. */
export function FicheTagGroups({ intro, groups }: FicheTagGroupsProps) {
  return (
    <div className="space-y-4">
      <p className="text-[14px] leading-relaxed text-ink/80">{intro}</p>
      {groups.map((group) => (
        <section key={group.id}>
          <FicheHeading>{group.title}</FicheHeading>
          <TagList tags={group.tags} />
        </section>
      ))}
    </div>
  );
}
