import type { CSSProperties } from "react";
import Magnetic from "./Magnetic";
import styles from "./Footer.module.css";

export default function Footer() {
  return (
    <footer id="contact" className={styles.footer}>
      <div className={`section-shell ${styles.inner}`}>
        <div className={styles.headingRow} data-reveal="soft">
          <h2 className={`${styles.heading} theme-ink theme-dissolve`}>
            Let&apos;s Work Together
          </h2>
          <div className={`${styles.rule} theme-line`} aria-hidden="true" />
        </div>

        <div
          className={styles.row}
          data-reveal
          style={{ "--reveal-delay": "80ms" } as CSSProperties}
        >
          <div className={styles.copy}>
            <p className={`${styles.prompt} theme-ink`}>
              Have a project in mind? Get in touch.
            </p>
            <Magnetic strength={0.28} radius={96}>
              <a
                className={`${styles.email} theme-border theme-ink`}
                href="mailto:alexander@klondiras.se"
              >
                <span className={styles.envelope} aria-hidden="true">
                  <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.6">
                    <rect x="3" y="5" width="18" height="14" rx="1.5" />
                    <path d="m4 7 8 6 8-6" />
                  </svg>
                </span>
                <span>alexander@klondiras.se</span>
              </a>
            </Magnetic>
          </div>

          <ul className={styles.social} aria-label="Social links">
            <li>
              <a
                href="https://www.instagram.com/"
                target="_blank"
                rel="noreferrer"
                aria-label="Instagram"
              >
                <InstagramIcon />
              </a>
            </li>
            <li>
              <a href="https://vimeo.com/" target="_blank" rel="noreferrer" aria-label="Vimeo">
                <VimeoIcon />
              </a>
            </li>
            <li>
              <a
                href="https://www.linkedin.com/"
                target="_blank"
                rel="noreferrer"
                aria-label="LinkedIn"
              >
                <LinkedInIcon />
              </a>
            </li>
          </ul>
        </div>

        <div className={styles.bottom}>
          <p>© 2025 Alexander Klondiras</p>
          <p>Film Editing / Stockholm, SE</p>
        </div>
      </div>
    </footer>
  );
}

function InstagramIcon() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
      <rect x="3.5" y="3.5" width="17" height="17" rx="4" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.4" cy="6.6" r="0.9" fill="currentColor" stroke="none" />
    </svg>
  );
}

function VimeoIcon() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true">
      <path d="M21.8 8.3c-.1 2.3-3.3 6.5-5.7 9.1-2.4 2.6-4.3 3.9-5.8 3.9-1 0-1.8-1.1-2.5-3.2-.5-1.7-1-4.4-1.5-6.5-.6-2.3-1.2-3.5-1.9-3.5-.1 0-.7.3-1.7.9L2 7.5c1.1-.9 2.1-1.8 3.1-2.7 1.4-1.2 2.4-1.8 3.1-1.9 1.6-.2 2.6 1 3 3.3.4 2.5.7 4.1 1 4.8.7 2.1 1.4 3.2 2.1 3.2.6 0 1.4-1 2.6-3 .6-1.1.9-2 .9-2.7 0-.6-.2-1-.7-1.1-.5-.1-1.1.1-1.8.5l1.1-3.4c1.2-.4 2.3-.6 3.3-.6 2.1.1 3.1 1.2 2.9 3.4z" />
    </svg>
  );
}

function LinkedInIcon() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true">
      <path d="M6.3 9.2H3.1V20h3.2V9.2zM4.7 4C3.6 4 2.7 4.9 2.7 6s.9 2 2 2 2-.9 2-2-.9-2-2-2zM20.9 13.4c0-3.1-1.7-4.5-3.9-4.5-1.8 0-2.6.9-3.1 1.6V9.2H10.8c0 .9 0 10.8 0 10.8h3.1v-6c0-.3 0-.7.1-.9.3-.7.9-1.4 2-1.4 1.4 0 2 1.1 2 2.7V20h3.1v-6.6z" />
    </svg>
  );
}
