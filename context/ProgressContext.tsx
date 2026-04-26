"use client";

import React, { createContext, useContext, useState, useEffect, ReactNode, useCallback } from "react";

interface ProgressContextType {
  completedLessons: string[];
  solutions: Record<string, string>;
  markLessonCompleted: (id: string, solutionCode?: string) => void;
  isLessonCompleted: (id: string) => boolean;
  getSavedSolution: (id: string) => string | null;
}

const ProgressContext = createContext<ProgressContextType | undefined>(undefined);

const PROGRESS_KEY = "jslab_progress";
const SOLUTIONS_KEY = "jslab_solutions";

export const ProgressProvider = ({ children }: { children: ReactNode }) => {
  const [completedLessons, setCompletedLessons] = useState<string[]>([]);
  const [solutions, setSolutions] = useState<Record<string, string>>({});
  const [isLoaded, setIsLoaded] = useState(false);

  // Load from local storage on mount
  useEffect(() => {
    try {
      const storedProgress = localStorage.getItem(PROGRESS_KEY);
      if (storedProgress) {
        setCompletedLessons(JSON.parse(storedProgress));
      }
      
      const storedSolutions = localStorage.getItem(SOLUTIONS_KEY);
      if (storedSolutions) {
        setSolutions(JSON.parse(storedSolutions));
      }
    } catch (e) {
      console.error("Failed to load progress from local storage", e);
    }
    setIsLoaded(true);
  }, []);

  // Save to local storage whenever it changes
  useEffect(() => {
    if (isLoaded) {
      localStorage.setItem(PROGRESS_KEY, JSON.stringify(completedLessons));
      localStorage.setItem(SOLUTIONS_KEY, JSON.stringify(solutions));
    }
  }, [completedLessons, solutions, isLoaded]);

  const markLessonCompleted = useCallback((id: string, solutionCode?: string) => {
    setCompletedLessons((prev) => {
      if (prev.includes(id)) return prev;
      return [...prev, id];
    });

    if (solutionCode) {
      setSolutions((prev) => ({
        ...prev,
        [id]: solutionCode
      }));
    }
  }, []);

  const isLessonCompleted = useCallback((id: string) => {
    return completedLessons.includes(id);
  }, [completedLessons]);

  const getSavedSolution = useCallback((id: string) => {
    return solutions[id] || null;
  }, [solutions]);

  return (
    <ProgressContext.Provider value={{ 
      completedLessons, 
      solutions, 
      markLessonCompleted, 
      isLessonCompleted,
      getSavedSolution 
    }}>
      {children}
    </ProgressContext.Provider>
  );
};

export const useProgress = () => {
  const context = useContext(ProgressContext);
  if (context === undefined) {
    throw new Error("useProgress must be used within a ProgressProvider");
  }
  return context;
};
