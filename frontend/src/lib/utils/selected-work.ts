/**
 * Layout grouping for the Selected Work section: the CNBC cards in their
 * listed order, split around the one card that renders full width with its
 * diagram, then everything else under "Independent work".
 */

import type { BuilderProject } from '$lib/constants/content';

export interface SelectedWorkGroups {
  /** Professional cards before the diagram card, in order. */
  before: BuilderProject[];
  /** The professional card that carries a diagram, if any. */
  featured?: BuilderProject;
  /** Professional cards after the diagram card, in order. */
  after: BuilderProject[];
  /** Every non-professional card, in order. */
  independent: BuilderProject[];
}

export function groupSelectedWork(projects: readonly BuilderProject[]): SelectedWorkGroups {
  const professional = projects.filter((p) => p.category === 'professional');
  const independent = projects.filter((p) => p.category !== 'professional');
  const at = professional.findIndex((p) => p.diagram);
  if (at < 0) return { before: professional, after: [], independent };
  return {
    before: professional.slice(0, at),
    featured: professional[at],
    after: professional.slice(at + 1),
    independent,
  };
}
