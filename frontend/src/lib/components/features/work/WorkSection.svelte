<script lang="ts">
  import { onMount } from 'svelte';
  import ProjectCard from './ProjectCard.svelte';
  import BuilderCard from '$lib/components/features/builder/BuilderCard.svelte';
  import { builderProjects } from '$lib/constants/content';
  import { SectionHeader } from '$lib/components/ui';
  import { observeSection } from '$lib/utils/section-observer';
  import { visibleItems } from '$lib/utils/feature-flags';
  import { groupSelectedWork } from '$lib/utils/selected-work';

  /** The landing page shows the flagship cards; /work passes `all` for every card. */
  let { all = false }: { all?: boolean } = $props();

  const cards = visibleItems(builderProjects);
  const { before, featured, after, independent } = $derived(
    groupSelectedWork(all ? cards : cards.filter((card) => card.flagship)),
  );
  let sectionVisible = $state(false);
  let workSection: HTMLElement;

  onMount(() => {
    return observeSection(workSection, {
      onVisible: () => {
        sectionVisible = true;
      },
      threshold: 0.1,
    });
  });
</script>

<section id="work" class="work-section" bind:this={workSection}>
  <SectionHeader badge="Selected Work & Systems" level={all ? 'h1' : 'h2'}>
    Work at CNBC,<br />
    <span class="headline-accent">and the sandbox where I test ideas.</span>
  </SectionHeader>

  <!-- Always rendered so the cards prerender; the reveal is animation-only.
       The CNBC cards keep their listed order: the one card with a diagram
       renders full width in its place, so the grid splits around it. -->
  <div class="work-stack reveal" class:revealed={sectionVisible}>
    {#if before.length}
      <div class="systems-grid">
        {#each before as project (project.title)}
          <BuilderCard {project} />
        {/each}
      </div>
    {/if}

    {#if featured}
      <ProjectCard
        title={featured.title}
        description={featured.description}
        metrics={featured.metrics ?? []}
        tags={featured.stack}
        diagram={featured.diagram}
      />
    {/if}

    {#if after.length}
      <div class="systems-grid">
        {#each after as project (project.title)}
          <BuilderCard {project} />
        {/each}
      </div>
    {/if}
  </div>

  {#if independent.length}
    <div class="independent reveal reveal-delayed" class:revealed={sectionVisible}>
      <h3 class="independent-title">Independent work</h3>
      <div class="systems-grid">
        {#each independent as project (project.title)}
          <BuilderCard {project} />
        {/each}
      </div>
    </div>
  {/if}

  {#if !all}
    <a href="/work" class="all-work-link">All {cards.length} projects &rarr;</a>
  {/if}
</section>

<style>
  .work-section {
    padding: var(--section-y-lg) var(--section-x);
    max-width: var(--content-max);
    margin: 0 auto;
    background: var(--bg-primary);
    color: var(--text-primary);
    transition:
      background-color var(--duration-base),
      color var(--duration-base);
    scroll-margin-top: var(--space-3xl);
  }

  @media (min-width: 768px) {
    .work-section {
      scroll-margin-top: 5rem;
    }
  }

  .work-stack {
    display: flex;
    flex-direction: column;
    gap: var(--space-lg);
  }

  .independent {
    margin-top: var(--space-3xl);
  }

  .independent-title {
    font-size: var(--type-lg);
    font-weight: var(--weight-semibold);
    color: var(--text-primary);
    margin-bottom: var(--space-lg);
  }

  .all-work-link {
    display: inline-block;
    margin-top: var(--space-xl);
    font-family: var(--font-mono);
    font-size: var(--type-xs);
    letter-spacing: var(--tracking-wide);
    text-transform: uppercase;
    color: var(--accent-primary-text);
    text-decoration: none;
  }

  .all-work-link:hover {
    text-decoration: underline;
  }

  .systems-grid {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: var(--space-lg);
  }

  /* The lead card is the headline of the section, so it takes the full row and
     the rest run two-up beneath it. The second rule keeps that honest when the
     card count changes behind a feature flag: a trailing card that would sit
     alone at half width (i.e. an even total, since the lead takes its own row)
     spans the row instead of leaving dead space beside it. Both are no-ops in
     the single-column mobile grid. */
  .systems-grid > :global(*:first-child),
  .systems-grid > :global(*:last-child:nth-child(even)) {
    grid-column: 1 / -1;
  }

  /* Entrance animation only when JS runs and motion is allowed; content is
     always in the DOM so crawlers and no-JS readers get the full section. */
  @media (scripting: enabled) and (prefers-reduced-motion: no-preference) {
    .reveal {
      opacity: 0;
      transform: translateY(16px);
      transition:
        opacity 0.6s ease,
        transform 0.5s ease;
    }

    .reveal-delayed {
      transition-delay: 0.2s;
    }

    .reveal.revealed {
      opacity: 1;
      transform: none;
    }
  }

  @media (max-width: 768px) {
    .work-section {
      padding: var(--section-y-lg) var(--section-x) var(--space-3xl) var(--section-x);
    }

    .systems-grid {
      grid-template-columns: 1fr;
    }
  }
</style>
