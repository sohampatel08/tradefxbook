'use client';

import { motion } from 'framer-motion';
import { Sparkles, TrendingDown, EyeOff, Plus } from 'lucide-react';
import LetterGrade from '@/components/ai/LetterGrade';
import InsightCard from '@/components/ai/InsightCard';
import styles from './page.module.css';

/* ─── Framer Motion Page Transition ─────────────────── */
const pageEntrance = {
  hidden: { opacity: 0, y: 15 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.35,
      ease: 'easeOut' as const,
    },
  },
};

/* ─── Mock Data ─────────────────────────────────────── */
const MOCK_REPORT = {
  grade: 'B+',
  score: 84,
  trend: 'Up 12% from last week',
  strengths: [
    'High win rate during London Session (82%)',
    'Strict adherence to 1% risk rule',
  ],
  weaknesses: [
    'Average hold time on losers is 3x longer than winners',
  ],
  blindSpots: [
    'Detected 4 setups executed within 15 mins of a stop-out. Net impact: -₹12,400',
  ],
};

/* ─── Component ─────────────────────────────────────── */
export default function AIReportsPage() {
  return (
    <motion.div
      className={styles.container}
      variants={pageEntrance}
      initial="hidden"
      animate="visible"
    >
      {/* ── Header Area ───────────────────────────────── */}
      <div className={styles.headerRow}>
        <div className={styles.titleGroup}>
          <h1>AI Behavioral Report</h1>
          <p>Period: Last 30 Days</p>
        </div>
        <button className={styles.generateBtn} onClick={() => console.log('Generating new report...')}>
          <Plus size={16} />
          Generate New Report
        </button>
      </div>

      {/* ── Asymmetrical Layout Grid ─────────────────── */}
      <div className={styles.layoutGrid}>
        {/* Left Column: Grade Showcase */}
        <LetterGrade
          grade={MOCK_REPORT.grade}
          score={MOCK_REPORT.score}
          trend={MOCK_REPORT.trend}
        />

        {/* Right Column: Insight List */}
        <div className={styles.insightsSubgrid}>
          <InsightCard
            title="Strengths"
            type="strength"
            items={MOCK_REPORT.strengths}
            icon={Sparkles}
          />
          <InsightCard
            title="Weaknesses"
            type="weakness"
            items={MOCK_REPORT.weaknesses}
            icon={TrendingDown}
          />
          <InsightCard
            title="Blind Spots"
            type="blindspot"
            items={MOCK_REPORT.blindSpots}
            icon={EyeOff}
          />
        </div>
      </div>
    </motion.div>
  );
}
