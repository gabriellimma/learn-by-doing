"use client";

import dynamic from "next/dynamic";
import styles from "@/app/learning/page.module.css";
import Console from "./Console";

// Dynamic import of CodeEditor to avoid SSR issues with window/document
const CodeEditor = dynamic(() => import("./CodeEditor"), { ssr: false });

export default function RightPanel() {
  return (
    <div className={styles.rightPanel}>
      <div className={styles.ideHeader}>
        <div className={`${styles.fileTab} ${styles.fileTabActive}`}>exercicio-03.js</div>
        <div className={styles.ideActions}>
          <button className={styles.iconBtn}>↺ Resetar</button>
          <button className={styles.iconBtnDanger}>Limpar tudo</button>
          <button className={styles.runBtn}>▶ Executar</button>
        </div>
      </div>

      {/* Editor area wrapper */}
      <CodeEditor />

      <div className={styles.successToast}>
        ✓ Todos os testes passaram! Bom trabalho.
      </div>

      <Console />
    </div>
  );
}
