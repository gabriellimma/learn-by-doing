"use client";

import { useState, useRef, useEffect } from "react";
import dynamic from "next/dynamic";
import styles from "@/app/learning/page.module.css";
import Console, { OutputLog } from "./Console";

import { useProgress } from "@/context/ProgressContext";
import { Lesson } from "@/lib/curriculum";

// Dynamic import of CodeEditor to avoid SSR issues with window/document
const CodeEditor = dynamic(() => import("./CodeEditor"), { ssr: false });

interface RightPanelProps {
  moduleId: string;
  lesson: Lesson;
  onTestResults?: (results: { passed: boolean; error?: string }[] | null) => void;
}

export default function RightPanel({ moduleId, lesson, onTestResults }: RightPanelProps) {
  const [code, setCode] = useState(lesson.defaultCode);
  const [output, setOutput] = useState<OutputLog[]>([]);
  const workerRef = useRef<Worker | null>(null);
  
  const { markLessonCompleted, getSavedSolution } = useProgress();
  const [isInitialized, setIsInitialized] = useState(false);

  // Reset code when lesson changes
  useEffect(() => {
    const saved = getSavedSolution(`${moduleId}:${lesson.id}`);
    setCode(saved || lesson.defaultCode);
    setOutput([]);
    setIsInitialized(true);
  }, [lesson, getSavedSolution]);

  useEffect(() => {
    return () => {
      if (workerRef.current) {
        workerRef.current.terminate();
      }
    };
  }, []);

  const handleExecute = () => {
    // Clear previous output and worker
    setOutput([]);
    onTestResults?.(null);
    if (workerRef.current) {
      workerRef.current.terminate();
    }

    // Create new worker
    const worker = new Worker("/sandboxWorker.js");
    workerRef.current = worker;

    // Set timeout to catch infinite loops (1.5 seconds)
    const timeoutId = setTimeout(() => {
      worker.terminate();
      setOutput((prev) => [...prev, { type: "timeout", text: "Timeout Error: Maximum execution time (1500ms) exceeded. Infinite loop detected?" }]);
    }, 1500);

    // Listen for messages
    worker.onmessage = (e) => {
      const { type, text, results } = e.data;
      if (type === "done") {
        clearTimeout(timeoutId);
      } else if (type === "test_results") {
        // Evaluate test results
        onTestResults?.(results);
        const allPassed = results && results.length > 0 && results.every((r: any) => r.passed);
        if (allPassed) {
          markLessonCompleted(`${moduleId}:${lesson.id}`, code);
          setOutput((prev) => [...prev, { type: "return", text: "✓ Todos os testes passaram!" }]);
        } else {
          setOutput((prev) => [...prev, { type: "error", text: "✕ Algum teste falhou." }]);
          results.forEach((r: any, idx: number) => {
            if (!r.passed) {
              const testDesc = lesson.testCases[idx]?.description || `Teste ${idx + 1}`;
              setOutput((prev) => [...prev, { type: "error", text: `  - ${testDesc}: ${r.error}` }]);
            }
          });
        }
      } else {
        setOutput((prev) => [...prev, { type, text }]);
      }
    };

    worker.onerror = (err) => {
      clearTimeout(timeoutId);
      setOutput((prev) => [...prev, { type: "error", text: err.message }]);
    };

    // Send code and test cases
    const testCases = lesson.testCases.map(tc => tc.code);
    worker.postMessage({ code, testCases });
  };

  const handleReset = () => {
    setCode(lesson.defaultCode);
  };

  const handleClear = () => {
    setOutput([]);
  };

  return (
    <div className={styles.rightPanel}>
      <div className={styles.ideHeader}>
        <div className={`${styles.fileTab} ${styles.fileTabActive}`}>{lesson.id}.js</div>
        <div className={styles.ideActions}>
          <button className={styles.iconBtn} onClick={handleReset}>↺ Resetar</button>
          <button className={styles.iconBtnDanger} onClick={handleClear}>Limpar tudo</button>
          <button className={styles.runBtn} onClick={handleExecute}>▶ Executar</button>
        </div>
      </div>

      {/* Editor area wrapper */}
      <CodeEditor value={code} onChange={setCode} />

      {/* Toast could be shown on specific execution output later */}
      {/* <div className={styles.successToast}>
        ✓ Todos os testes passaram! Bom trabalho.
      </div> */}

      <Console output={output} />
    </div>
  );
}

