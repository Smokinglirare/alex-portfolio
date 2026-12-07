import styles from "./Hero.module.css";

export default function Hero() {
  return (
    <section id="top" className={styles.hero} aria-label="Introduction">
      <div className={styles.media} aria-hidden="true">
        <div className={styles.image} />
        <div className={styles.veil} />
      </div>

      <div className={`section-shell ${styles.content}`}>
        <h1 className={styles.name}>Alexander Klondiras</h1>
        <p className={styles.role}>Freelance Film Editor</p>
        <a href="#work" className={styles.cta}>
          View Work <span aria-hidden="true">→</span>
        </a>
      </div>
    </section>
  );
}
