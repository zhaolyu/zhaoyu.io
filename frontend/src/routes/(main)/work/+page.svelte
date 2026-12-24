<script lang="ts">
  import { WorkSection } from '$lib/components/features/work';
  import { SITE_URL, SITE_CARD_IMAGE } from '$lib/constants/structured-data';

  const canonicalUrl = `${SITE_URL}/work`;
  const pageTitle = 'Selected Work · Zhao Yu';
  const description = 'Every project on this site, at CNBC and independent.';
</script>

<svelte:head>
  <title>{pageTitle}</title>
  <meta name="description" content={description} />

  <meta property="og:type" content="website" />
  <meta property="og:url" content={canonicalUrl} />
  <meta property="og:title" content={pageTitle} />
  <meta property="og:description" content={description} />
  <meta property="og:image" content={SITE_CARD_IMAGE} />
  <meta property="twitter:card" content="summary_large_image" />
  <meta property="twitter:url" content={canonicalUrl} />
  <meta property="twitter:title" content={pageTitle} />
  <meta property="twitter:description" content={description} />
  <meta property="twitter:image" content={SITE_CARD_IMAGE} />
  <link rel="canonical" href={canonicalUrl} />
</svelte:head>

<main id="main">
  <WorkSection all />
</main>
