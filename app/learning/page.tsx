"use client";

import { useState, useRef, useEffect } from "react";
import styles from "./page.module.css";
import Topbar from "@/components/ide/Topbar";
import LeftPanel from "@/components/ide/LeftPanel";
import RightPanel from "@/components/ide/RightPanel";

export default function LearningPage() {
  const [leftWidth, setLeftWidth] = useState(42); // percentage
  const isResizing = useRef(false);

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

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100vh", overflow: "hidden", background: "var(--bg)", color: "var(--fg)" }}>
      <Topbar />
      
      <div className={styles.main}>
        <div style={{ width: `${leftWidth}%`, flexShrink: 0, borderRight: "1px solid var(--border-s)", display: "flex", flexDirection: "column", overflow: "hidden", background: "var(--surface)" }}>
          <LeftPanel />
        </div>

        <div className={styles.resizeHandle} onMouseDown={handleMouseDown}></div>

        <div style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden", background: "var(--bg)", position: "relative" }}>
          <RightPanel />
        </div>
      </div>
    </div>
  );
}
