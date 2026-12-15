interface TagListProps {
  tags: string[];
}

/** Liste de pastilles en verre (technologies, compétences, faits). */
export function TagList({ tags }: TagListProps) {
  return (
    <ul className="flex flex-wrap gap-1.5">
      {tags.map((tag) => (
        <li key={tag} className="lg-card rounded-full px-2.5 py-0.5 text-xs font-bold text-ink/80">
          {tag}
        </li>
      ))}
    </ul>
  );
}
