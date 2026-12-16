import type { GithubRepo } from '../types/github'

export const GITHUB_USER = 'MauryYael'

// recupere mes dépôts sur l'api github  le signal sert à annuler
export async function fetchRepos(username: string, signal: AbortSignal): Promise<GithubRepo[]> {
  const url = `https://api.github.com/users/${username}/repos?sort=updated&per_page=8`
  const response = await fetch(url, { signal })

  // on anticipe l'erreur de quota api github (60 requetes/h par IP)
  if (response.status === 403 || response.status === 429) {
    throw new Error('GitHub limite le nombre de requêtes. Réessayez dans quelques minutes.')
  }

  // anticipe nimporte quelle autre erreur
  if (!response.ok) {
    throw new Error(`Erreur HTTP ${response.status}`)
  }

  return (await response.json()) as GithubRepo[]
}
