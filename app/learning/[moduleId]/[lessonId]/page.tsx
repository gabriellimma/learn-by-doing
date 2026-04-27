"use client";

import { useState, useRef, useEffect } from "react";
import styles from "@/app/learning/page.module.css";
import Topbar from "@/components/ide/Topbar";
import LeftPanel from "@/components/ide/LeftPanel";
import RightPanel from "@/components/ide/RightPanel";
import { curriculum } from "@/lib/curriculum";
import { useParams, useRouter } from "next/navigation";
import SuccessModal from "@/components/ide/SuccessModal";

export default function IDEPage() {
  const params = useParams();
  const router = useRouter();
  const moduleId = params.moduleId as string;
  const lessonId = params.lessonId as string;

  const [leftWidth, setLeftWidth] = useState(42); // percentage
  const [testResults, setTestResults] = useState<{ passed: boolean; error?: string }[] | null>(null);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const isResizing = useRef(false);

  // Find the current module and lesson
  const currentModuleIndex = curriculum.findIndex((m) => m.id === moduleId);
  const currentModule = curriculum[currentModuleIndex];
  
  const currentLessonIndex = currentModule?.lessons.findIndex((l) => l.id === lessonId) ?? -1;
  const currentLesson = currentModule?.lessons[currentLessonIndex];

  // Calculate next and prev links
  let nextUrl = null;
  let prevUrl = null;

  if (currentModule && currentLesson) {
    if (currentLessonIndex < currentModule.lessons.length - 1) {
      nextUrl = `/learning/${moduleId}/${currentModule.lessons[currentLessonIndex + 1].id}`;
    } else if (currentModuleIndex < curriculum.length - 1) {
      nextUrl = `/learning/${curriculum[currentModuleIndex + 1].id}/${curriculum[currentModuleIndex + 1].lessons[0].id}`;
    }

    if (currentLessonIndex > 0) {
      prevUrl = `/learning/${moduleId}/${currentModule.lessons[currentLessonIndex - 1].id}`;
    } else if (currentModuleIndex > 0) {
      const prevModule = curriculum[currentModuleIndex - 1];
      prevUrl = `/learning/${prevModule.id}/${prevModule.lessons[prevModule.lessons.length - 1].id}`;
    }
  }

  useEffect(() => {
    // Redirect to curriculum if module/lesson not found
    if (!currentModule || !currentLesson) {
      router.push("/learning");
    }
  }, [currentModule, currentLesson, router]);

  useEffect(() => {
    setTestResults(null);
    setShowSuccessModal(false);
  }, [lessonId]);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!isResizing.current) return;
      const newWidth = (e.clientX / window.innerWidth) * 100;
      // Constrain between 20% and 65%
      if (newWidth > 20 && newWidth < 65) {
        setLeftWidth(newWidth);
      }
    };

    const handleMouseUp = () => {
      if (isResizing.current) {
        isResizing.current = false;
        document.body.style.cursor = "";
        document.body.style.userSelect = "";
      }
    };

    document.addEventListener("mousemove", handleMouseMove);
    document.addEventListener("mouseup", handleMouseUp);

    return () => {
      document.removeEventListener("mousemove", handleMouseMove);
      document.removeEventListener("mouseup", handleMouseUp);
    };
  }, []);

  const handleMouseDown = () => {
    isResizing.current = true;
    document.body.style.cursor = "col-resize";
    document.body.style.userSelect = "none";
  };

  const handleTestResults = (results: { passed: boolean; error?: string }[] | null) => {
    setTestResults(results);
    const allPassed = results && results.length > 0 && results.every((r) => r.passed);
    if (allPassed) {
      setShowSuccessModal(true);
    }
  };

  const handleNext = () => {
    if (nextUrl) {
      router.push(nextUrl);
    } else {
      router.push("/learning");
    }
  };

  if (!currentModule || !currentLesson) {
    return null; // Or a loading spinner
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100vh", overflow: "hidden", background: "var(--bg)", color: "var(--fg)" }}>
      <Topbar
        currentModule={currentModule}
        currentLesson={currentLesson}
        currentLessonIndex={currentLessonIndex}
        totalLessons={currentModule.lessons.length}
        prevUrl={prevUrl}
        nextUrl={nextUrl}
        moduleId={moduleId}
      />
      
      <div className={styles.main}>
        <div style={{ width: `${leftWidth}%`, flexShrink: 0, borderRight: "1px solid var(--border-s)", display: "flex", flexDirection: "column", overflow: "hidden", background: "var(--surface)" }}>
          <LeftPanel module={currentModule} lesson={currentLesson} testResults={testResults} />
        </div>

        <div className={styles.resizeHandle} onMouseDown={handleMouseDown}></div>

        <div style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden", background: "var(--bg)", position: "relative" }}>
          <RightPanel moduleId={moduleId} lesson={currentLesson} onTestResults={handleTestResults} />
        </div>
      </div>

      <SuccessModal 
        isOpen={showSuccessModal} 
        onClose={() => setShowSuccessModal(false)}
        onNext={handleNext}
        isLastLesson={!nextUrl}
      />
    </div>
  );
}
