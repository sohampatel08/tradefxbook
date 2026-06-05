'use client';

import { ReactNode } from 'react';
import { motion } from 'framer-motion';
import { ArrowUpRight, ArrowDownRight } from 'lucide-react';
import styles from './MetricCard.module.css';

export interface MetricCardProps {
  /** Label above the value — e.g. "Total Net P&L" */
  title: string;
  /** The primary display value — e.g. "$12,458.32" */
  value: string | number;
  /** Percentage trend — positive = up, negative = down */
  trend: number;
  /** Determines color coding: true = green, false = red */
  isProfit: boolean;
  /** Lucide icon element */
  icon: ReactNode;
  /** Optional text beneath the trend — e.g. "vs last month" */
  subtitle?: string;
}

export default function MetricCard({
  title,
  value,
  trend,
  isProfit,
  icon,
  subtitle = 'vs last month',
}: MetricCardProps) {
  // Determine glow class
  const glowClass = isProfit
    ? styles.profitGlow
    : trend === 0
      ? styles.neutralGlow
      : styles.lossGlow;

  // Determine icon container class
  const iconClass = isProfit
    ? styles.iconProfit
    : trend === 0
      ? styles.iconNeutral
      : styles.iconLoss;

  // Determine hover border class
  const borderHoverClass = isProfit
    ? styles.borderProfit
    : trend === 0
      ? styles.borderNeutral
      : styles.borderLoss;

  const isPositive = trend >= 0;

  return (
    <motion.div
      className={`${styles.card} ${glowClass}`}
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -4, scale: 1.01 }}
      transition={{ type: 'spring' as const, stiffness: 300, damping: 24 }}
    >
      {/* Animated gradient border on hover */}
      <div className={`${styles.borderHover} ${borderHoverClass}`} />
      {/* Header: title + icon */}
      <div className={styles.header}>
        <span className={styles.title}>{title}</span>
        <div className={iconClass}>{icon}</div>
      </div>

      {/* Value */}
      <div className={styles.value}>{value}</div>

      {/* Trend + Subtitle */}
      <div className={styles.trendRow}>
        <span className={isPositive ? styles.trendUp : styles.trendDown}>
          {isPositive ? <ArrowUpRight size={12} /> : <ArrowDownRight size={12} />}
          {isPositive ? '+' : ''}
          {trend.toFixed(1)}%
        </span>
        <span className={styles.trendLabel}>{subtitle}</span>
      </div>
    </motion.div>
  );
}
