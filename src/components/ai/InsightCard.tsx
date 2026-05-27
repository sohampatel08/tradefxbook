'use client';

import React from 'react';
import { motion } from 'framer-motion';
import styles from './InsightCard.module.css';

/* ─── Types ─────────────────────────────────────────── */
export interface InsightCardProps {
  title: string;
  type: 'strength' | 'weakness' | 'blindspot';
  items: string[];
  icon: React.ComponentType<{ size?: number; className?: string }>;
}

/* ─── Component ─────────────────────────────────────── */
export default function InsightCard({ title, type, items, icon: Icon }: InsightCardProps) {
  // Determine styles by card type
  const borderClass =
    type === 'strength'
      ? styles.borderStrength
      : type === 'weakness'
      ? styles.borderWeakness
      : styles.borderBlindspot;

  const iconClass =
    type === 'strength'
      ? styles.iconStrength
      : type === 'weakness'
      ? styles.iconWeakness
      : styles.iconBlindspot;

  const bulletClass =
    type === 'strength'
      ? styles.bulletStrength
      : type === 'weakness'
      ? styles.bulletWeakness
      : styles.bulletBlindspot;

  return (
    <motion.div
      className={`${styles.card} ${borderClass}`}
      whileHover={{ y: -2 }}
      transition={{ duration: 0.15 }}
    >
      <div className={styles.header}>
        <div className={`${styles.icon} ${iconClass}`}>
          <Icon size={18} />
        </div>
        <h4 className={styles.title}>{title}</h4>
      </div>

      <ul className={styles.list}>
        {items.map((item, idx) => (
          <li key={idx} className={styles.listItem}>
            <span className={`${styles.bullet} ${bulletClass}`} />
            <span>{item}</span>
          </li>
        ))}
      </ul>
    </motion.div>
  );
}
