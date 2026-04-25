"use client";

import styles from "@/app/learning/page.module.css";

export default function Console() {
  return (
    <div className={styles.outputPanel}>
      <div className={styles.outputHeader}>
        <span className={styles.outputTitle}>output</span>
        {/* Placeholder status for now */}
        <span className={styles.outputStatus}>
          {/* <span className={styles.statusOk}>✓ 5/5 testes</span> */}
        </span>
      </div>
      <div className={styles.outputBody}>
        <div className={styles.outLine}>
          <span className={styles.outMuted}>// Execute o código para ver o resultado</span>
        </div>
      </div>
    </div>
  );
}
