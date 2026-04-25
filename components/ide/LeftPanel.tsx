"use client";

import { useState } from "react";
import styles from "@/app/learning/page.module.css";

export default function LeftPanel() {
  const [activeTab, setActiveTab] = useState<"lesson" | "tests">("lesson");
  const [hintVisible, setHintVisible] = useState(false);

  return (
    <div className={styles.leftPanel} style={{ width: "100%", height: "100%" }}>
      <div className={styles.panelTabs}>
        <button
          className={`${styles.tab} ${activeTab === "lesson" ? styles.tabActive : ""}`}
          onClick={() => setActiveTab("lesson")}
        >
          Lição
        </button>
        <button
          className={`${styles.tab} ${activeTab === "tests" ? styles.tabActive : ""}`}
          onClick={() => setActiveTab("tests")}
        >
          Testes
        </button>
      </div>

      {activeTab === "lesson" && (
        <div className={styles.panelScroll}>
          <div className={styles.lessonMeta}>
            <span className={`${styles.badgeSm} ${styles.bGreen}`}>Módulo 01</span>
            <span className={`${styles.badgeSm} ${styles.bGray}`}>Iniciante</span>
          </div>
          <div className={styles.lessonTitle}>Funções básicas</div>
          <div className={styles.lessonDesc}>
            Uma função é um bloco de código reutilizável que recebe entradas (parâmetros) e retorna um resultado. Em JavaScript, você pode declarar funções de várias formas.
          </div>

          <div className={styles.conceptBlock}>
            <div className={styles.conceptLabel}>Exemplo</div>
            <div className={styles.conceptCode}>
              <span style={{ color: "#ff79c6" }}>function</span> <span style={{ color: "#50fa7b" }}>saudacao</span><span style={{ color: "#cdd6f4" }}>(</span><span style={{ color: "#8be9fd" }}>nome</span><span style={{ color: "#cdd6f4" }}>) {"{"}</span><br />
              &nbsp;&nbsp;<span style={{ color: "#ff79c6" }}>return</span> <span style={{ color: "#f1fa8c" }}>"Olá, "</span> <span style={{ color: "#cdd6f4" }}>+</span> <span style={{ color: "#8be9fd" }}>nome</span><span style={{ color: "#cdd6f4" }}>;</span><br />
              <span style={{ color: "#cdd6f4" }}>{"}"}</span><br /><br />
              <span style={{ color: "#50fa7b" }}>saudacao</span><span style={{ color: "#cdd6f4" }}>(</span><span style={{ color: "#f1fa8c" }}>"Ana"</span><span style={{ color: "#cdd6f4" }}>);</span> <span style={{ color: "#6272a4" }}>// "Olá, Ana"</span>
            </div>
          </div>

          <div className={styles.taskBlock}>
            <div className={styles.taskLabel}>Sua tarefa</div>
            <div className={styles.taskText}>
              Escreva uma função chamada <code>soma</code> que recebe dois parâmetros, <code>a</code> e <code>b</code>, e retorna a soma deles.<br /><br />
              Em seguida, crie uma função <code>multiplica</code> que retorna o produto dos dois parâmetros.
            </div>
          </div>

          <button className={styles.hintBtn} onClick={() => setHintVisible(!hintVisible)}>
            <span>💡</span> {hintVisible ? "Esconder dica" : "Ver dica"}
          </button>
          
          <div className={`${styles.hintBlock} ${hintVisible ? styles.hintBlockVisible : ""}`}>
            Use a palavra-chave <strong>return</strong> para retornar o valor calculado. Lembre-se: uma função sem <code>return</code> retorna <code>undefined</code>.
          </div>
        </div>
      )}

      {activeTab === "tests" && (
        <div className={styles.panelScroll}>
          <div className={styles.lessonTitle} style={{ fontSize: "16px", marginBottom: "16px" }}>Casos de teste</div>
          
          {/* Static mocks for now */}
          <div style={{ display: "flex", gap: "10px", alignItems: "baseline", padding: "10px 0", borderBottom: "1px solid #1e1e1e" }}>
            <span style={{ fontFamily: "var(--mono)", fontSize: "14px", color: "#444", flexShrink: 0 }}>○</span>
            <span style={{ fontFamily: "var(--mono)", fontSize: "12px", color: "#666" }}>soma(2, 3) deve retornar 5</span>
          </div>
          <div style={{ display: "flex", gap: "10px", alignItems: "baseline", padding: "10px 0", borderBottom: "1px solid #1e1e1e" }}>
            <span style={{ fontFamily: "var(--mono)", fontSize: "14px", color: "#444", flexShrink: 0 }}>○</span>
            <span style={{ fontFamily: "var(--mono)", fontSize: "12px", color: "#666" }}>multiplica(3, 4) deve retornar 12</span>
          </div>
        </div>
      )}
    </div>
  );
}
