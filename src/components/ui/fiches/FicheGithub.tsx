import { GITHUB_USER } from '../../../api/github';
import { GithubRepos } from '../GithubRepos';
import { Icon } from '../Icon';

/** Mes dépôts publics, lus en direct sur GitHub. */
export function FicheGithub() {
  return (
    <div className="space-y-4">
      <GithubRepos />
      <a
        href={`https://github.com/${GITHUB_USER}`}
        target="_blank"
        rel="noopener"
        className="btn btn-neutral btn-block rounded-full"
      >
        <Icon name="github" className="size-4" />
        Voir le profil @{GITHUB_USER}
      </a>
    </div>
  );
}
