"use client";

import Link from "next/link";
import styles from "@/app/learning/page.module.css";

export default function Topbar() {
  return (
    <div className={styles.topbar}>
      <Link className={styles.logo} href="/">
        <div className={styles.logoBadge}>JS</div>
        <span className={styles.logoWord}>lab</span>
      </Link>
      <div className={styles.dividerV}></div>
      <div className={styles.modulePath}>
        <span>Módulo 01</span>
        <span className={styles.sep}>/</span>
        <span className={styles.cur}>Exercício 3 — Funções básicas</span>
      </div>
      <div className={styles.topbarRight}>
        <div className={styles.progressWrap}>
          <div className={styles.progressBar}>
            <div className={styles.progressFill} style={{ width: "17%" }}></div>
          </div>
          <span className={styles.progressLabel}>3 / 12</span>
        </div>
        <button className={styles.navBtn}>← Anterior</button>
        <button className={`${styles.navBtn} ${styles.navBtnNext}`}>Próximo →</button>
      </div>
    </div>
  );
}
