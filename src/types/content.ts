import type { IconName } from '../components/ui/Icon';

// Formes des contenus affichés dans les fiches (ch. 2).

export interface Fact {
  id: string;
  icon: IconName;
  label: string;
}

export interface MethodStep {
  id: string;
  when: string;
  title: string;
  description: string;
}

export interface Service {
  id: string;
  icon: IconName;
  title: string;
  description: string;
  /** Projet qui illustre le service : un clic ouvre sa fiche dans la bulle des projets. */
  example: { label: string; projectId: string };
}

export interface ClientProject {
  id: string;
  name: string;
  kind: string;
  context: string;
  status: 'En ligne' | 'En cours';
  logo: string;
  logoTone: 'light' | 'dark';
  preview: string;
  summary: string;
  /** Titre de la rubrique d'avant-projet : « Avant » ou « Le besoin ». */
  beforeLabel: string;
  before: string;
  done: string[];
  tags: string[];
  site?: { url: string; domain: string };
  note?: string;
}

export interface TagGroup {
  id: string;
  title: string;
  tags: string[];
}

export interface Diploma {
  id: string;
  title: string;
  place: string;
  period: string;
  /** Vrai tant que l'information n'a pas été fournie. */
  isPlaceholder: boolean;
}

export interface TimelineStep {
  id: string;
  period: string;
  title: string;
  place: string;
  description: string;
  isCurrent: boolean;
}

export interface Passion {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  facts: string[];
  image: string;
  imageAlt: string;
  /** Cadrage de la photo dans son cadre (CSS object-position), par exemple « center 85% ». */
  imagePosition?: string;
  isPlaceholder: boolean;
}

export interface ContactLink {
  id: string;
  icon: IconName;
  label: string;
  value: string;
  href: string;
}
