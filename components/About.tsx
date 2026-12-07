import styles from "./About.module.css";

export default function About() {
  return (
    <section id="about" className={styles.section} aria-labelledby="about-heading">
      <div className={`section-shell ${styles.inner}`}>
        <div className={styles.media} aria-hidden="true">
          <div className={styles.image} />
        </div>

        <div className={styles.copy}>
          <div className={styles.labelRow}>
            <h2 id="about-heading" className={styles.label}>
              About
            </h2>
            <div className={styles.rule} />
          </div>

          <p className={styles.lead}>
            I&apos;m Alexander Klondiras, a freelance film editor based in
            Stockholm.
          </p>

          <p className={styles.body}>
            I craft compelling and emotional stories through precise editing,
            with a focus on rhythm, atmosphere and detail.
          </p>

          <a href="#contact" className={styles.cta}>
            Learn More <span aria-hidden="true">→</span>
          </a>
        </div>
      </div>
    </section>
  );
}
