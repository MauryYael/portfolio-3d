import type { GithubRepo } from '../types/github'

export const GITHUB_USER = 'MauryYael'

export async function fetchRepos(username: string, signal: AbortSignal): Promise<GithubRepo[]> {
  const url = `https://api.github.com/users/${username}/repos?sort=updated&per_page=8`
  const response = await fetch(url, { signal })

  if (response.status === 403 || response.status === 429) {
    throw new Error('GitHub limite le nombre de requêtes. Réessayez dans quelques minutes.')
  }

  if (!response.ok) {
    throw new Error(`Erreur HTTP ${response.status}`)
  }

  return (await response.json()) as GithubRepo[]
}
