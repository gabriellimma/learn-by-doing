"use client";

import { motion, AnimatePresence } from "framer-motion";
import styles from "./SuccessModal.module.css";
import { Check, ArrowRight, RotateCcw } from "lucide-react";

interface SuccessModalProps {
  isOpen: boolean;
  onClose: () => void;
  onNext: () => void;
  isLastLesson: boolean;
}

export default function SuccessModal({ isOpen, onClose, onNext, isLastLesson }: SuccessModalProps) {
  return (
    <AnimatePresence>
      {isOpen && (
        <div className={styles.backdrop} onClick={onClose}>
          <motion.div
            className={styles.modal}
            initial={{ scale: 0.9, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.9, opacity: 0, y: 20 }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className={styles.iconWrapper}>
              <Check size={40} strokeWidth={3} />
            </div>
            
            <h2 className={styles.title}>Parabéns!</h2>
            <p className={styles.message}>
              Você concluiu este desafio com sucesso. Pronto para continuar sua jornada?
            </p>

            <div className={styles.actions}>
              <button className={styles.btnSecondary} onClick={onClose}>
                <RotateCcw size={18} />
                Revisar
              </button>
              <button className={styles.btnPrimary} onClick={onNext}>
                {isLastLesson ? "Ver Resumo" : "Próxima Aula"}
                <ArrowRight size={18} />
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
