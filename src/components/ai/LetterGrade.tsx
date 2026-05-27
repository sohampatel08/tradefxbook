'use client';

import { motion } from 'framer-motion';
import styles from './LetterGrade.module.css';

/* ─── Types ─────────────────────────────────────────── */
export interface LetterGradeProps {
  grade: string;
  score: number;
  trend: string;
}

/* ─── Component ─────────────────────────────────────── */
export default function LetterGrade({ grade, score, trend }: LetterGradeProps) {
  const normGrade = grade.trim().toUpperCase();
  const isProfit = normGrade.startsWith('A') || normGrade.startsWith('B');
  const isWarning = normGrade.startsWith('C');

  // Determine styles
  const gradeClass = isProfit
    ? styles.gradeProfit
    : isWarning
    ? styles.gradeWarning
    : styles.gradeLoss;

  const glowClass = isProfit
    ? styles.glowProfit
    : isWarning
    ? styles.glowWarning
    : styles.glowLoss;

  return (
    <motion.div
      className={`${styles.container} ${glowClass}`}
      initial={{ scale: 0.5, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ type: 'spring', bounce: 0.5, duration: 0.7 }}
    >
      <span className={styles.title}>Behavioral Grade</span>
      <h2 className={`${styles.letter} ${gradeClass}`}>{grade}</h2>
      
      <div className={styles.scoreRow}>
        <span className={styles.scoreVal}>{score}</span>
        <span className={styles.scoreMax}>/100</span>
      </div>

      <p className={styles.trend}>{trend}</p>
    </motion.div>
  );
}
