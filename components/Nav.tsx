import Link from "next/link";
import styles from "@/app/page.module.css";

export default function Nav() {
  return (
    <nav className={styles.nav}>
      <Link className={styles.navLogo} href="/">
        <div className={styles.navBadge}>JS</div>
        <span className={styles.navWord}>
          lab<span className={styles.navCursor}></span>
        </span>
      </Link>
      <div className={styles.navLinks}>
        <Link href="#como-funciona">Como funciona</Link>
        <Link href="#modulos">Módulos</Link>
        <Link href="#">Entrar</Link>
      </div>
      <Link className={`${styles.navCta} ripple-btn`} href="/learning">
        Comece agora
      </Link>
    </nav>
  );
}
