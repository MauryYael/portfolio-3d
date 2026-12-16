import type { IconName } from '../components/ui/Icon';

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
  example: { label: string; projectId: string };
}

// la forme d'un projet client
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
  imagePosition?: string;
  isPlaceholder: boolean;
}
