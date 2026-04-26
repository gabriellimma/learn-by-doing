"use client";

import { useState } from "react";
import styles from "@/app/learning/page.module.css";
import { Module, Lesson } from "@/lib/curriculum";

interface LeftPanelProps {
  module: Module;
  lesson: Lesson;
  testResults?: { passed: boolean; error?: string }[] | null;
}

export default function LeftPanel({ module, lesson, testResults }: LeftPanelProps) {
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
            <span className={`${styles.badgeSm} ${styles.bGreen}`}>{module.title}</span>
            <span className={`${styles.badgeSm} ${styles.bGray}`}>{module.difficulty}</span>
          </div>
          <div className={styles.lessonTitle}>{lesson.title}</div>
          <div className={styles.lessonDesc}>
            {lesson.description}
          </div>

          {lesson.exampleCode && (
            <div className={styles.conceptBlock}>
              <div className={styles.conceptLabel}>Exemplo</div>
              <pre className={styles.conceptCode} style={{ margin: 0, whiteSpace: 'pre-wrap' }}>
                <code>{lesson.exampleCode}</code>
              </pre>
            </div>
          )}

          <div className={styles.taskBlock}>
            <div className={styles.taskLabel}>Sua tarefa</div>
            <div className={styles.taskText} style={{ whiteSpace: 'pre-wrap' }}>
              {lesson.taskDescription}
            </div>
          </div>

          <button className={styles.hintBtn} onClick={() => setHintVisible(!hintVisible)}>
            <span>💡</span> {hintVisible ? "Esconder dica" : "Ver dica"}
          </button>
          
          <div className={`${styles.hintBlock} ${hintVisible ? styles.hintBlockVisible : ""}`}>
            {lesson.hint}
          </div>
        </div>
      )}

      {activeTab === "tests" && (
        <div className={styles.panelScroll}>
          <div className={styles.lessonTitle} style={{ fontSize: "16px", marginBottom: "16px" }}>Casos de teste</div>
          
          {lesson.testCases.map((test, index) => {
            const result = testResults?.[index];
            const isPassed = result?.passed;
            const isFailed = result && !result.passed;
            
            return (
              <div key={index} style={{ 
                display: "flex", 
                gap: "12px", 
                alignItems: "flex-start", 
                padding: "12px", 
                marginBottom: "8px",
                borderRadius: "6px",
                background: isPassed ? "rgba(0, 255, 136, 0.05)" : isFailed ? "rgba(255, 68, 68, 0.05)" : "transparent",
                border: `1px solid ${isPassed ? "rgba(0, 255, 136, 0.2)" : isFailed ? "rgba(255, 68, 68, 0.2)" : "#1e1e1e"}`,
                transition: "all 0.2s ease"
              }}>
                <div style={{ 
                  width: "20px", 
                  height: "20px", 
                  borderRadius: "50%", 
                  display: "flex", 
                  alignItems: "center", 
                  justifyContent: "center",
                  background: isPassed ? "var(--accent)" : isFailed ? "#ff4444" : "#1e1e1e",
                  color: isPassed || isFailed ? "#000" : "#666",
                  fontSize: "12px",
                  fontWeight: "bold",
                  flexShrink: 0,
                  marginTop: "1px"
                }}>
                  {isPassed ? "✓" : isFailed ? "✕" : index + 1}
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
                  <div style={{ 
                    fontFamily: "var(--mono)", 
                    fontSize: "13px", 
                    color: isPassed ? "var(--accent)" : isFailed ? "#ff4444" : "var(--fg-faint)",
                    fontWeight: isPassed || isFailed ? 500 : 400
                  }}>
                    {test.description}
                  </div>
                  {isFailed && result.error && (
                    <div style={{ 
                      fontSize: "11px", 
                      color: "#ff4444", 
                      opacity: 0.8,
                      fontFamily: "var(--mono)",
                      padding: "4px 8px",
                      background: "rgba(255, 68, 68, 0.1)",
                      borderRadius: "4px",
                      marginTop: "4px"
                    }}>
                      {result.error}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

