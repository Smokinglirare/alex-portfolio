import Magnetic from "./Magnetic";
import styles from "./Hero.module.css";

export default function Hero() {
  return (
    <section id="top" className={styles.hero} aria-label="Introduction">
      <div className={styles.media} aria-hidden="true">
        <div className={`${styles.image} ${styles.imageDark}`} />
        <div className={`${styles.image} ${styles.imageLight}`} />
        <div className={`${styles.veil} ${styles.veilDark}`} />
        <div className={`${styles.veil} ${styles.veilLight}`} />
      </div>

      <div className={`section-shell ${styles.content}`}>
        <h1 className={`${styles.name} theme-ink theme-dissolve`}>
          Alexander Klondiras
        </h1>
        <p className={`${styles.role} theme-ink theme-dissolve`}>
          Freelance Film Editor
        </p>
        <Magnetic strength={0.36} radius={88}>
          <a href="#work" className={`${styles.cta} theme-ink`}>
            View Work <span aria-hidden="true">→</span>
          </a>
        </Magnetic>
      </div>
    </section>
  );
}
