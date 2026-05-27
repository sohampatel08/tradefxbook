'use client';

import { motion } from 'framer-motion';
import ChatFeed from '@/components/community/ChatFeed';
import Leaderboard from '@/components/community/Leaderboard';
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

/* ─── Component ─────────────────────────────────────── */
export default function TradersLoungePage() {
  return (
    <motion.div
      className={styles.container}
      variants={pageEntrance}
      initial="hidden"
      animate="visible"
    >
      <div className={styles.loungeGrid}>
        {/* Left Column: Messages Feed */}
        <ChatFeed />

        {/* Right Column: Top Traders Leaderboard */}
        <Leaderboard />
      </div>
    </motion.div>
  );
}
