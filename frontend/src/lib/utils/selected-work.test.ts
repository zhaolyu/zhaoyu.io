import { describe, it, expect } from 'vitest';
import { groupSelectedWork } from './selected-work';
import { builderProjects, type BuilderProject } from '$lib/constants/content';

const card = (title: string, over: Partial<BuilderProject> = {}): BuilderProject => ({
  title,
  category: 'professional',
  description: '',
  stack: [],
  status: 'active',
  ...over,
});

const titles = (cards: BuilderProject[]) => cards.map((c) => c.title);

describe('groupSelectedWork', () => {
  it('splits the professional cards around the diagram card, keeping order', () => {
    const groups = groupSelectedWork([
      card('a'),
      card('b'),
      card('g', { diagram: 'migration-arch' }),
      card('h'),
      card('ob1', { category: 'independent' }),
    ]);
    expect(titles(groups.before)).toEqual(['a', 'b']);
    expect(groups.featured?.title).toBe('g');
    expect(titles(groups.after)).toEqual(['h']);
    expect(titles(groups.independent)).toEqual(['ob1']);
  });

  it('keeps every professional card in one run when none carries a diagram', () => {
    const groups = groupSelectedWork([card('a'), card('x', { category: 'experiment' }), card('b')]);
    expect(titles(groups.before)).toEqual(['a', 'b']);
    expect(groups.featured).toBeUndefined();
    expect(groups.after).toEqual([]);
    expect(titles(groups.independent)).toEqual(['x']);
  });

  it('handles an empty list', () => {
    expect(groupSelectedWork([])).toEqual({ before: [], after: [], independent: [] });
  });

  it('lays out the shipped cards in the master résumé order (v8.4)', () => {
    const groups = groupSelectedWork(builderProjects);
    expect(titles(groups.before)).toEqual([
      'CNBC.com Next-Gen Rebuild',
      'Shared Auth Platform',
      'AI Engineering Standard',
      'Video & Live Streaming Rebuild',
      'AI-Powered Investing Tools (Frontend Architecture)',
      'Kalshi Partnership',
    ]);
    expect(groups.featured?.title).toBe('Edge & Access Architecture');
    expect(titles(groups.after)).toEqual(['Infrastructure & Privacy Separation']);
    expect(titles(groups.independent)).toEqual(['OB1: Exocortex Retrieval Layer']);
  });

  it('keeps the landing page to four or five flagship cards, led by the rebuild', () => {
    const flagship = builderProjects.filter((p) => p.flagship);
    expect(flagship.length).toBeGreaterThanOrEqual(4);
    expect(flagship.length).toBeLessThanOrEqual(5);
    expect(flagship[0].title).toBe('CNBC.com Next-Gen Rebuild');
  });
});
