<footer class="terminal-footer">
  <nav class="footer-links" aria-label="Footer">
    <a href="/#connect">Contact</a>
    <a href="https://linkedin.com/in/zhaolyu" target="_blank" rel="noopener">LinkedIn</a>
    <a href="https://github.com/zhaolyu" target="_blank" rel="noopener">GitHub</a>
    <a href="/rss.xml">RSS</a>
  </nav>
</footer>

<style>
  .terminal-footer {
    padding: var(--space-2xl) var(--section-x);
    background: var(--bg-inverse);
    border-top: 1px solid var(--border-on-inverse);
    font-family: var(--font-mono);
  }

  .footer-links {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-lg);
    max-width: var(--content-max);
    margin-inline: auto;
  }

  .footer-links a {
    font-size: var(--type-xs);
    color: var(--text-on-inverse-muted);
    text-decoration: none;
    letter-spacing: var(--tracking-wide);
    text-transform: uppercase;
    transition: color var(--duration-base);
  }

  .footer-links a:hover,
  .footer-links a:focus-visible {
    color: var(--accent-on-inverse);
  }

</style>
