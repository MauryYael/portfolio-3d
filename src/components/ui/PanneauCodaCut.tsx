import type { ReactNode } from 'react';
import { PROJECTS_BUBBLE_ID, ZONE_CONTENT } from '../../data/content';
import { TECHNOLOGIES } from '../../data/codacut';
import { CLIENT_PROJECTS } from '../../data/projects';
import type { ZoneViewProps } from '../../types/bubble';
import { FicheAgence } from './fiches/FicheAgence';
import { FicheProjet } from './fiches/FicheProjet';
import { FicheServices } from './fiches/FicheServices';
import { FicheTagGroups } from './fiches/FicheTagGroups';
import { FocusLayout } from './FocusLayout';
import { ProjectList } from './ProjectList';

/**
 * Le Pôle CodaCut : l'agence et ses services à gauche, les projets clients à droite.
 * Les projets partagent une seule bulle : sa fiche montre la liste, puis le détail du projet choisi.
 */
export function PanneauCodaCut({
  isOpen,
  detail,
  onOpenBubble,
  onCloseBubble,
  onClose,
  onSelectZone,
}: ZoneViewProps) {
  // Le projet ouvert dans la bulle des projets, s'il y en a un (valeur dérivée du state reçu).
  const projectIndex =
    detail?.bubbleId === PROJECTS_BUBBLE_ID
      ? CLIENT_PROJECTS.findIndex((project) => project.id === detail.itemId)
      : -1;
  const project = projectIndex === -1 ? null : CLIENT_PROJECTS[projectIndex];

  function handleOpenProject(projectId: string) {
    onOpenBubble(PROJECTS_BUBBLE_ID, projectId);
  }

  function handleBackToProjects() {
    onOpenBubble(PROJECTS_BUBBLE_ID);
  }

  let fiche: ReactNode = null;
  if (project) {
    const next = CLIENT_PROJECTS[(projectIndex + 1) % CLIENT_PROJECTS.length];
    fiche = (
      <FicheProjet
        project={project}
        position={`${projectIndex + 1}/${CLIENT_PROJECTS.length}`}
        nextName={next.name}
        onBack={handleBackToProjects}
        onNext={() => handleOpenProject(next.id)}
      />
    );
  } else if (detail?.bubbleId === PROJECTS_BUBBLE_ID) {
    fiche = <ProjectList onSelectProject={handleOpenProject} />;
  } else if (detail?.bubbleId === 'agence') {
    fiche = <FicheAgence />;
  } else if (detail?.bubbleId === 'services') {
    fiche = <FicheServices onOpenProject={handleOpenProject} />;
  } else if (detail?.bubbleId === 'technologies') {
    fiche = (
      <FicheTagGroups intro="Les outils avec lesquels je construis les sites et les applications." groups={TECHNOLOGIES} />
    );
  }

  return (
    <FocusLayout
      zone="codacut"
      isOpen={isOpen}
      bubbles={ZONE_CONTENT.codacut}
      detail={detail}
      ficheTitle={project?.name}
      onOpenBubble={onOpenBubble}
      onCloseBubble={onCloseBubble}
      onClose={onClose}
      onSelectZone={onSelectZone}
    >
      {fiche}
    </FocusLayout>
  );
}
