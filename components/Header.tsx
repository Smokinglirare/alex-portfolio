import ThemeToggle from "./ThemeToggle";
import MobileMenu from "./MobileMenu";
import styles from "./Header.module.css";

const links = [
  { href: "#work", label: "Work" },
  { href: "#about", label: "About" },
  { href: "#contact", label: "Contact" },
] as const;

export default function Header() {
  return (
    <header className={styles.header}>
      <div className={`section-shell ${styles.inner}`}>
        <a
          href="#top"
          className={`${styles.logo} theme-ink theme-dissolve`}
          aria-label="Alexander Klondiras home"
        >
          AK
        </a>

        <nav className={styles.nav} aria-label="Primary">
          {links.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className={`${styles.link} theme-ink`}
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className={styles.actions}>
          <ThemeToggle />
          <MobileMenu />
        </div>
      </div>
    </header>
  );
}
