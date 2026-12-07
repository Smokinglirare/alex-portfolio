import styles from "./About.module.css";

export default function About() {
  return (
    <section id="about" className={styles.section} aria-labelledby="about-heading">
      <div className={`section-shell ${styles.inner}`}>
        <div className={styles.media} aria-hidden="true">
          <div className={`${styles.image} ${styles.imageDark}`} />
          <div className={`${styles.image} ${styles.imageLight}`} />
        </div>

        <div className={styles.copy}>
          <div className={styles.labelRow}>
            <h2 id="about-heading" className={`${styles.label} theme-ink theme-dissolve`}>
              About
            </h2>
            <div className={`${styles.rule} theme-line`} />
          </div>

          <p className={`${styles.lead} theme-ink theme-dissolve`}>
            I&apos;m Alexander Klondiras, a freelance film editor based in
            Stockholm.
          </p>

          <p className={`${styles.body} theme-ink`}>
            I craft compelling and emotional stories through precise editing,
            with a focus on rhythm, atmosphere and detail.
          </p>

          <a href="#contact" className={`${styles.cta} theme-ink`}>
            Learn More <span aria-hidden="true">→</span>
          </a>
        </div>
      </div>
    </section>
  );
}
