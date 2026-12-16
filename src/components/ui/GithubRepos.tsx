import { useEffect, useState } from 'react'
import { fetchRepos, GITHUB_USER } from '../../api/github'
import type { GithubRepo } from '../../types/github'
import { Icon } from './Icon'

const LANGUAGE_COLORS: Record<string, string> = {
  TypeScript: '#3178c6',
  JavaScript: '#e8c22c',
  Python: '#3572a5',
  PHP: '#777bb4',
  HTML: '#e34c26',
  CSS: '#663399',
  Astro: '#ff5a03',
  Liquid: '#67b8de',
  Shell: '#89e051',
}

const dateFormat = new Intl.DateTimeFormat('fr-FR', { month: 'short', year: 'numeric' })

export function GithubRepos() {
  const [repos, setRepos] = useState<GithubRepo[] | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    // annuler la requête
    const controller = new AbortController()

    async function load() {
      try {
        const data = await fetchRepos(GITHUB_USER, controller.signal)
        setRepos(data)
      }
      // si c'est annulé c'est normal
       catch (err) {
        if (controller.signal.aborted) return
        setError(err instanceof Error ? err.message : 'Erreur inconnue')
      } finally {
        if (!controller.signal.aborted) setIsLoading(false)
      }
    }

    load()
    return () => controller.abort()
  // [] pour lancer la fonction une seule fois à l'ouverture du composant
  }, [])

  // affichage selon l'état
  if (isLoading) {
    return (
      <ul className="space-y-2" aria-busy="true" aria-label="Chargement des projets GitHub">
        {[0, 1, 2].map((index) => (
          <li key={index} className="skeleton h-[4.5rem] rounded-2xl bg-white/40" />
        ))}
      </ul>
    )
  }

  if (error) {
    return (
      <div role="alert" className="alert alert-soft alert-error rounded-2xl text-sm">
        {error}
      </div>
    )
  }

  const visibleRepos = repos ?? []

  if (visibleRepos.length === 0) {
    return <p className="text-sm text-ink/70">Aucun dépôt public pour l’instant.</p>
  }

  return (
    <ul className="space-y-2">
      {visibleRepos.map((repo) => (
        <li key={repo.id}>
          <a
            href={repo.html_url}
            target="_blank"
            rel="noreferrer"
            className="lg-card group flex items-start gap-3 rounded-2xl p-3 transition hover:-translate-y-0.5 hover:bg-white/55"
          >
            <Icon name="github" className="mt-0.5 size-5 shrink-0 text-ink/50" />
            <span className="min-w-0 flex-1">
              <span className="flex items-center gap-2 text-sm font-extrabold text-ink">
                <span className="truncate">{repo.name}</span>
                <Icon name="external" className="size-3.5 shrink-0 text-ink/30 transition group-hover:text-perso" />
              </span>
              {repo.description && (
                <span className="mt-0.5 block text-xs leading-snug text-ink/75">{repo.description}</span>
              )}
              <span className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-[11px] text-ink/60">
                {repo.language && (
                  <span className="flex items-center gap-1">
                    <span
                      className="size-2.5 rounded-full"
                      style={{ backgroundColor: LANGUAGE_COLORS[repo.language] ?? '#9b8f80' }}
                      aria-hidden="true"
                    />
                    {repo.language}
                  </span>
                )}
                <span className="flex items-center gap-1">
                  <Icon name="star" className="size-3.5" />
                  {repo.stargazers_count}
                </span>
                <span>Mis à jour en {dateFormat.format(new Date(repo.updated_at))}</span>
              </span>
            </span>
          </a>
        </li>
      ))}
    </ul>
  )
}
