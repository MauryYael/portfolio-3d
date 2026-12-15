import { useState } from 'react'
import { CLIENT_PROJECTS } from '../../data/projects'
import { Icon } from './Icon'
import { TagList } from './TagList'

export function ProjectList() {
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const selected = CLIENT_PROJECTS.find((project) => project.id === selectedId)

  if (selected) {
    return (
      <div className="space-y-3">
        <button
          type="button"
          onClick={() => setSelectedId(null)}
          className="lg-button inline-flex items-center gap-1 rounded-full py-1 pr-3 pl-2 text-sm font-bold text-ink"
        >
          <Icon name="chevron-left" className="size-4" />
          Tous les projets
        </button>

        <div className="flex items-center gap-3">
          <img src={selected.logo} alt="" className="project-logo" data-tone={selected.logoTone} />
          <div>
            <h4 className="font-display text-base font-semibold text-ink">{selected.name}</h4>
            <p className="text-xs text-ink/60">
              {selected.kind} · {selected.status}
            </p>
          </div>
        </div>

        <img src={selected.preview} alt={`Aperçu du site ${selected.name}`} className="project-preview" />

        <p className="text-sm leading-relaxed text-ink/80">{selected.summary}</p>

        <ul className="list-disc space-y-1 pl-5 text-sm text-ink/80">
          {selected.done.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>

        <TagList tags={selected.tags} />

        {selected.site && (
          <a
            href={selected.site.url}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 text-sm font-bold text-codacut hover:underline"
          >
            {selected.site.domain}
            <Icon name="external" className="size-3.5" />
          </a>
        )}
      </div>
    )
  }

  return (
    <ul className="space-y-2">
      {CLIENT_PROJECTS.map((project) => (
        <li key={project.id}>
          <button
            type="button"
            onClick={() => setSelectedId(project.id)}
            className="lg-card flex w-full items-center gap-3 rounded-2xl p-2 text-left transition hover:bg-white/50"
          >
            <img src={project.logo} alt="" className="project-logo" data-tone={project.logoTone} />
            <span className="flex-1">
              <span className="block text-sm font-bold text-ink">{project.name}</span>
              <span className="block text-xs text-ink/60">{project.kind}</span>
            </span>
            <Icon name="chevron-right" className="size-4 text-ink/50" />
          </button>
        </li>
      ))}
    </ul>
  )
}