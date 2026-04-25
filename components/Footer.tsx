import styles from "@/app/page.module.css";

export default function Footer() {
  return (
    <footer className={styles.footer}>
      <div className={styles.footerCopy}>© 2026 JSLab</div>
      <div className={styles.footerLinks}>
        <a href="#">GitHub</a>
        <a href="#">Twitter</a>
        <a href="#">Contato</a>
      </div>
    </footer>
  );
}
