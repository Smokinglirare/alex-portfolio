import { projects } from "@/data/projects";
import WorkGrid from "./WorkGrid";
import styles from "./Portfolio.module.css";

export default function Portfolio() {
  return (
    <section id="work" className={styles.section} aria-labelledby="portfolio-heading">
      <div className={`section-shell ${styles.inner}`}>
        <div className={styles.headingRow} data-reveal="soft">
          <h2
            id="portfolio-heading"
            className={`${styles.heading} theme-ink theme-dissolve`}
          >
            Portfolio
          </h2>
          <div className={`${styles.rule} theme-line`} aria-hidden="true" />
          <a
            className={`${styles.more} theme-ink`}
            href="https://vimeo.com"
            target="_blank"
            rel="noreferrer"
          >
            See More Work <span aria-hidden="true">→</span>
          </a>
        </div>

        <WorkGrid projects={projects} />
      </div>
    </section>
  );
}
