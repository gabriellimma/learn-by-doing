"use client";

import Link from "next/link";
import styles from "@/app/learning/page.module.css";
import { Module, Lesson } from "@/lib/curriculum";
import { useProgress } from "@/context/ProgressContext";

interface TopbarProps {
  currentModule?: Module;
  currentLesson?: Lesson;
  currentLessonIndex?: number;
  totalLessons?: number;
  prevUrl?: string | null;
  nextUrl?: string | null;
  moduleId?: string;
}

export default function Topbar({
  currentModule,
  currentLesson,
  currentLessonIndex = 0,
  totalLessons = 1,
  prevUrl,
  nextUrl,
  moduleId
}: TopbarProps) {
  const { isLessonCompleted } = useProgress();

  const progressPercent = Math.round(((currentLessonIndex + 1) / totalLessons) * 100);
  const lessonKey = moduleId && currentLesson ? `${moduleId}:${currentLesson.id}` : currentLesson?.id ?? "";
  const isCompleted = currentLesson ? isLessonCompleted(lessonKey) : false;

  return (
    <div className={styles.topbar}>
      <Link className={styles.logo} href="/learning">
        <div className={styles.logoBadge}>JS</div>
        <span className={styles.logoWord}>lab</span>
      </Link>
      <div className={styles.dividerV}></div>
      
      {currentModule && currentLesson && (
        <div className={styles.modulePath}>
          <span>{currentModule.title}</span>
          <span className={styles.sep}>/</span>
          <span className={styles.cur}>Exercício {currentLessonIndex + 1} — {currentLesson.title}</span>
          {isCompleted && (
            <span style={{ 
              marginLeft: "12px", 
              fontSize: "11px", 
              background: "var(--accent)", 
              color: "#000", 
              padding: "2px 6px", 
              borderRadius: "4px",
              fontWeight: 600
            }}>
              ✓ Concluído
            </span>
          )}
        </div>
      )}
      
      {currentModule && currentLesson && (
        <div className={styles.topbarRight}>
          <div className={styles.progressWrap}>
            <div className={styles.progressBar}>
              <div className={styles.progressFill} style={{ width: `${progressPercent}%` }}></div>
            </div>
            <span className={styles.progressLabel}>{currentLessonIndex + 1} / {totalLessons}</span>
          </div>
          
          {prevUrl ? (
            <Link href={prevUrl} className={styles.navBtn}>← Anterior</Link>
          ) : (
            <button className={styles.navBtn} disabled style={{ opacity: 0.5, cursor: "not-allowed" }}>← Anterior</button>
          )}

          {nextUrl ? (
            <Link href={nextUrl} className={`${styles.navBtn} ${styles.navBtnNext}`}>
              Próximo →
            </Link>
          ) : (
            <Link href="/learning" className={`${styles.navBtn} ${styles.navBtnNext}`}>
              Ver Resumo →
            </Link>
          )}
        </div>
      )}
    </div>
  );
}
