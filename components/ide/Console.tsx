"use client";

import styles from "@/app/learning/page.module.css";

export type OutputLog = {
  type: "log" | "warn" | "error" | "return" | "timeout";
  text: string;
};

interface ConsoleProps {
  output: OutputLog[];
}

export default function Console({ output = [] }: ConsoleProps) {
  return (
    <div className={styles.outputPanel}>
      <div className={styles.outputHeader}>
        <span className={styles.outputTitle}>output</span>
      </div>
      <div className={styles.outputBody}>
        {output.length === 0 ? (
          <div className={styles.outLine}>
            <span className={styles.outMuted}>// Execute o código para ver o resultado</span>
          </div>
        ) : (
          output.map((log, index) => (
            <div key={index} className={styles.outLine}>
              <span className={styles.outPrompt}>
                {log.type === "error" || log.type === "timeout" ? "✗ " :
                 log.type === "warn" ? "⚠ " :
                 log.type === "return" ? "← " :
                 "▶ "}
              </span>
              <span className={
                log.type === "error" || log.type === "timeout" ? styles.outErr :
                log.type === "return" ? styles.outOk :
                styles.outVal
              }>
                {log.text}
              </span>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

