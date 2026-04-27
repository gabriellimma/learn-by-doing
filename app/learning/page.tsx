"use client";

import Link from "next/link";
import styles from "./page.module.css";
import { curriculum } from "@/lib/curriculum";
import { useProgress } from "@/context/ProgressContext";

export default function TopicOverviewPage() {
  const { isLessonCompleted } = useProgress();

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100vh", overflow: "auto", background: "var(--bg)", color: "var(--fg)" }}>
      {/* Simple Topbar for overview */}
      <div className={styles.topbar}>
        <Link className={styles.logo} href="/">
          <div className={styles.logoBadge}>JS</div>
          <span className={styles.logoWord}>lab</span>
        </Link>
        <div className={styles.dividerV}></div>
        <div className={styles.modulePath}>
          <span className={styles.cur}>Visão Geral do Currículo</span>
        </div>
      </div>

      <div style={{ maxWidth: "800px", margin: "0 auto", padding: "40px 20px", width: "100%" }}>
        <h1 style={{ fontFamily: "var(--mono)", fontSize: "32px", marginBottom: "40px", color: "var(--fg)" }}>
          Trilha de Aprendizado
        </h1>

        <div style={{ display: "flex", flexDirection: "column", gap: "32px" }}>
          {curriculum.map((mod) => (
            <div key={mod.id} style={{ background: "var(--surface)", border: "1px solid var(--border)", borderRadius: "var(--radius)", padding: "24px" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "16px" }}>
                <h2 style={{ fontFamily: "var(--mono)", fontSize: "20px", color: "var(--fg)", margin: 0 }}>
                  {mod.title}
                </h2>
                <span className={`${styles.badgeSm} ${styles.bGray}`}>{mod.difficulty}</span>
              </div>
              
              <div style={{ display: "flex", flexDirection: "column", gap: "1px", background: "var(--border-s)" }}>
                {mod.lessons.map((lesson, idx) => (
                  <Link 
                    key={lesson.id} 
                    href={`/learning/${mod.id}/${lesson.id}`}
                    style={{ 
                      display: "flex", 
                      alignItems: "center", 
                      gap: "16px", 
                      padding: "16px", 
                      background: "var(--surface)",
                      textDecoration: "none",
                      transition: "background 150ms"
                    }}
                    onMouseEnter={(e) => e.currentTarget.style.background = "rgba(255,255,255,0.02)"}
                    onMouseLeave={(e) => e.currentTarget.style.background = "var(--surface)"}
                  >
                    <div style={{ fontFamily: "var(--mono)", color: "var(--fg-faint)", fontSize: "14px", width: "32px" }}>
                      {String(idx + 1).padStart(2, '0')}
                    </div>
                    <div style={{ color: "var(--fg)", fontSize: "15px", fontWeight: 500 }}>
                      {lesson.title}
                      {isLessonCompleted(`${mod.id}:${lesson.id}`) && (
                        <span style={{ marginLeft: "8px", color: "var(--accent)", fontSize: "14px" }}>✓</span>
                      )}
                    </div>
                    <div style={{ marginLeft: "auto", color: "var(--accent)", fontFamily: "var(--mono)", fontSize: "12px" }}>
                      {isLessonCompleted(`${mod.id}:${lesson.id}`) ? "Revisar →" : "Acessar →"}
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
