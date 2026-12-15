import { useEffect, useState } from 'react'
import { fetchRepos, GITHUB_USER } from '../../api/github'
import type { GithubRepo } from '../../types/github'
import { Icon } from './Icon'

export function GithubRepos() {
  const [repos, setRepos] = useState<GithubRepo[] | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const controller = new AbortController()

    async function load() {
      try {
        const data = await fetchRepos(GITHUB_USER, controller.signal)
        setRepos(data)
      } catch (err) {
        if (controller.signal.aborted) return
        setError(err instanceof Error ? err.message : 'Erreur inconnue')
      } finally {
        if (!controller.signal.aborted) setIsLoading(false)
      }
    }

    load()
    return () => controller.abort()
  }, [])

  if (isLoading) {
    return <p className="text-sm text-ink/70" aria-busy="true">Chargement des dépôts…</p>
  }

  if (error) {
    return (
      <p role="alert" className="rounded-2xl bg-error/15 p-3 text-sm text-ink">
        {error}
      </p>
    )
  }

  const visibleRepos = repos ?? []

  if (visibleRepos.length === 0) {
    return <p className="text-sm text-ink/70">Aucun dépôt public pour l'instant.</p>
  }

  return (
    <ul className="space-y-2">
      {visibleRepos.map((repo) => (
        <li key={repo.id}>
          <a
            href={repo.html_url}
            target="_blank"
            rel="noreferrer"
            className="lg-card flex items-start gap-3 rounded-2xl p-3 transition hover:bg-white/50"
          >
            <Icon name="github" className="mt-0.5 size-5 shrink-0 text-ink/50" />
            <span className="min-w-0 flex-1">
              <span className="block truncate text-sm font-bold text-ink">{repo.name}</span>
              {repo.description && <span className="block text-xs text-ink/70">{repo.description}</span>}
              <span className="mt-1 flex gap-3 text-xs text-ink/60">
                {repo.language && <span>{repo.language}</span>}
                <span>★ {repo.stargazers_count}</span>
              </span>
            </span>
          </a>
        </li>
      ))}
    </ul>
  )
}
