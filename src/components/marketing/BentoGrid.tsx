'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  TrendingUp, Brain, Users, Award, ShieldAlert, 
  HelpCircle, Calendar, Zap, AlertTriangle, Eye, X, BookOpen
} from 'lucide-react';
import styles from './BentoGrid.module.css';

interface FeatureItem {
  id: number;
  title: string;
  category: string;
  description: string;
  icon: React.ReactNode;
  screenshotUrl: string;
  gridSpan: string;
  badge?: string;
  accent: string;
  mockComponent?: React.ReactNode;
}

const FEATURES: FeatureItem[] = [
  {
    id: 1,
    title: 'Analytics Dashboard',
    category: 'ADVANCED VISUALS',
    description: 'Track equity curves, drawdowns, and daily win rates with beautiful, responsive charts in real-time.',
    icon: <TrendingUp size={20} />,
    screenshotUrl: 'https://lh3.googleusercontent.com/aida/ADBb0ugfuPwyIkhfxqDr1nAlv4-y_nhK8sUZy5Roq9zRRZc2rjxckhGLqmEuwGt5JHzeWSr-k4pDcyNQ0IKbJsgguTnBdkI9iEiSEamV5QzLP-5QZDMmYYCsT-uzQh6SaKplXkKKZd1-jbOAyS9Yqb7EAYaPq81oHjaVi732HkK-aPL5m5LbSJCJPfPePAaXUhF0y-5zxepfoYBFPsPWfgkk6R_sRBir73J7t7MqdNDj0STqzflz726tQVweDcCF',
    gridSpan: 'span-2-2',
    badge: 'Core Platform',
    accent: 'var(--accent-blue)',
    mockComponent: (
      <div className={styles.mockChart}>
        <div className={styles.mockChartHeader}>
          <span>EURUSD Long Trend</span>
          <span className="text-profit">+68% Win Rate</span>
        </div>
        <div className={styles.mockBarChart}>
          {[30, 45, 25, 60, 75, 40, 85].map((h, i) => (
            <div 
              key={i} 
              className={styles.mockBar} 
              style={{ height: `${h}%`, background: i === 6 ? 'var(--color-primary)' : 'rgba(59, 130, 246, 0.2)' }} 
            />
          ))}
        </div>
      </div>
    )
  },
  {
    id: 2,
    title: 'Emotion-Logged Trade Journal',
    category: 'PSYCHOLOGY',
    description: 'Track mental states, discipline levels, and upload screenshot proof of setups immediately upon execution.',
    icon: <BookOpen size={20} />,
    screenshotUrl: 'https://lh3.googleusercontent.com/aida/ADBb0uj5tfckngixNsTQUskRV8aS3-cAtlRlEQ2yz7lYu7C_ZRAwG1lz1pHh3wpNAAxuKUYVvJoKNi76hBQtDzlZ2b5HQcwcJv175kuqHW6KIQQV5rYfhE3nrQBOsdRFdi3WtFhIl1jHoF3dyWTmHYBmEOSOkvziwmWOXf9WP3Q_Uti0wMJkdAGqqGXfyXZ8nbn4PPycjQTq9eiQjw96uC1qJPB5RmYAfOq-L4kgQKjTc9aCx62ZM7VPntBcO9g',
    gridSpan: 'span-2-1',
    accent: 'var(--accent-purple)',
    mockComponent: (
      <div className={styles.mockEmotions}>
        <span className={styles.emotionPill} style={{ background: 'var(--accent-green-dim)', color: 'var(--accent-green)' }}>Calm</span>
        <span className={styles.emotionPill} style={{ background: 'var(--accent-yellow-dim)', color: 'var(--accent-yellow)' }}>FOMO</span>
        <span className={styles.emotionPill} style={{ background: 'var(--accent-red-dim)', color: 'var(--accent-red)' }}>Revenge</span>
      </div>
    )
  },
  {
    id: 3,
    title: 'Behavioral Insights & AI Coach',
    category: 'ARTIFICIAL INTELLIGENCE',
    description: 'Get constructive quantitative behavioral feedback. Discover cognitive biases and get graded on discipline.',
    icon: <Brain size={20} />,
    screenshotUrl: 'https://lh3.googleusercontent.com/aida/ADBb0uiSQFJ6rlqurAYx1nekVOx3-8r68Y3cyb5rLNG_FteDerDUPoxf5ST4gM9ipPNYSF9CGMeXW-CqgoQXok80916p0eGTrRiVTIp_5adBLLCvtDXd2bVjwP9OXQc6wLkhjv3u0gcQwetUMBLg6EJ_jAtYW7A6X74l6UpeI-B6jAr1yDOcqCPiCmTgbfqH3QFpAvUUaIvu3Y6hTbjRuUL4vLYWgOPY98ZT8VwAkAkyv90eXvNpfNIzamG5FfLr',
    gridSpan: 'span-1-2',
    badge: 'Popular',
    accent: 'var(--accent-green)',
    mockComponent: (
      <div className={styles.mockGrade}>
        <div className={styles.gradeCircle}>A-</div>
        <span className={styles.gradeLabel}>Discipline Score: 88/100</span>
      </div>
    )
  },
  {
    id: 4,
    title: 'Broker Sync settings',
    category: 'INTEGRATION',
    description: 'Sync trades automatically via MetaTrader 4, MetaTrader 5, cTrader, or TradingView with zero effort.',
    icon: <Zap size={20} />,
    screenshotUrl: 'https://lh3.googleusercontent.com/aida/ADBb0uhQzV_502Q-kyvZMaz9RB5Xc37_3BUxnASYHrv-DRdbStnv9jokl46PU2106gmRe7Xef2NspAn1Bgo0-FWVX6SvCMiFcdJd-uLWAMWd0zohZiPbvq5_m1sd8GoBo6vO5j6fzbfdZr5pSIJaNqZTzsUjpBXxfZvLK3UkaBe22Bgd8tBfNhIfvVeFBsg7wNJSvC_8Y6X2Lrq2_vKy2bOwDf8UeODY2zPMl0EOrrjRIQEG8OCKFK5VFfjGh28',
    gridSpan: 'span-1-1',
    accent: 'var(--accent-blue)'
  },
  {
    id: 5,
    title: 'Live Traders Lounge',
    category: 'COMMUNITY',
    description: 'Share setups, discuss real-time market action, and chat with verified premium traders.',
    icon: <Users size={20} />,
    screenshotUrl: 'https://lh3.googleusercontent.com/aida/ADBb0uhW2im6qj2wyOoViKEewTTs68d_NvlzIDOvuKm6gX-mu9mNzNW8U1JhEH0YYPDC2qlG1RIrUvAxw5gybX5x0ZXUQLJgqcN9ydEubvGydiXbsS8ewIjKYW9nJ-qdtai009BhQ6VJpMADe_V_YeAyLDm9j_q3pjrbEN29r4yKqdtKSWDhaVoXL8yDNxvwf_d2kFnAfYjt_HRQ2RfGRvPePIOo46yuGp9VpHGZ6HeDhus3V9Y2WOeS4F4-nvO7',
    gridSpan: 'span-2-1',
    accent: 'rgba(59, 130, 246, 0.6)',
    mockComponent: (
      <div className={styles.mockChat}>
        <div className={styles.chatBubble}>Gold testing $2,420...</div>
        <div className={styles.chatBubbleRight}>Scaling in now.</div>
      </div>
    )
  },
  {
    id: 6,
    title: 'Verified Leaderboard',
    category: 'GAMIFICATION',
    description: 'Rank among top traders based on profit factor and consistency, and unlock performance badges.',
    icon: <Award size={20} />,
    screenshotUrl: 'https://lh3.googleusercontent.com/aida/ADBb0uihLaPyJGqFv_3WG9-7e0cWV--B6SRmcpC2P_95ns1bjdByGVrMQldeb9Ctf-Xgk4I-STXpZnq7P7C2DJ6R2O3F8LE8nZKBw8xR6U5mh-gO1hv3sqy7KCOt06xqH-HYIdH9jCiNg0SBUh8_XRko8CGHIpVQzOm0VNFhlpmfhYwnz83xE-7zCjqnvp2mlO3bco1ldnyC-STPyDIsADzyIL6fhltkh7uqda0CXUtPH28y9fKFgFUbwHpZzGkp',
    gridSpan: 'span-1-1',
    accent: 'var(--accent-yellow)'
  },
  {
    id: 7,
    title: 'Backtesting Sandbox',
    category: 'SIMULATION',
    description: 'Verify strategies manually on historical candlestick charts to check rules and risk-to-reward ratios.',
    icon: <HelpCircle size={20} />,
    screenshotUrl: 'https://lh3.googleusercontent.com/aida/ADBb0ujnpgFnxMGE1eY8DgYkZVo-WuuTgMwuW9Jx7pbP4jPvK4Q3hJjSgdMpy-Of5PQdWgd4O7cKfdcPvIpoRFaxSxwJELEAY97vl7AzlJH_w5_cdb7P4kP6uhhwSHUi9Sptov3j_xHA-g4ol6GCCrcoKfsg0dzK9U1IlXP8YmpDjizxOx1D2-0_sZGYPxkARiuRHZrerbuw0Tw-ayyy8TOy0KBVtZCHjSFHHQ8pVXHeuo23erfw0VB2cbLomovJ',
    gridSpan: 'span-2-1',
    badge: 'Pro & Elite',
    accent: 'var(--accent-blue)',
    mockComponent: (
      <div className={styles.mockCandles}>
        <div className={styles.candleGreen} style={{ height: '35px' }} />
        <div className={styles.candleRed} style={{ height: '25px' }} />
        <div className={styles.candleGreen} style={{ height: '45px' }} />
      </div>
    )
  },
  {
    id: 8,
    title: 'News Impact Analyzer',
    category: 'DATA CORRELATION',
    description: 'Find out exactly how high-impact news releases affect your win-rate and execution speeds.',
    icon: <Calendar size={20} />,
    screenshotUrl: 'https://lh3.googleusercontent.com/aida/ADBb0ujIW9QFdjzua6b0xtdIO4-Aag5XmbetWiLxKQN_-VC6RU0ChoeDHKAJSXgQ7zXJMdMpPS4XrkQStesZVQfwRqaYTXEzYb3z2OToOjrpPfr9mGHtpZB1yc___5tM_2CPm47XskQTJ4UGo2vNN4xtv42Lp-UZD6Iu4t6GPW7PLd7tJITLF1UQWDHsy9wMD8hIw0oYDZ0m31UkJGd6IFiiq2l4d9TmHijWkaIIg3x5L0PjS_DOhKjeOcLBJ5VN',
    gridSpan: 'span-1-1',
    accent: 'var(--accent-red)'
  },
  {
    id: 9,
    title: 'Tilt Prevention Shield',
    category: 'RISK CONTROL',
    description: 'Auto-lock your MT4/MT5 broker connection when loss limits or emotional triggers are reached.',
    icon: <ShieldAlert size={20} />,
    screenshotUrl: 'https://lh3.googleusercontent.com/aida/ADBb0uhuEUZvj0XfZjEuHN7C35hG1Np120a6zHA39wJqCUtyoQdwLmn4xl9G6fMDq4rkOslHfIfyUPlm4fZUMv6AebcQCVcExRYfdq4mQyWISpynLBiPaDeKkUTj7Lxf6_cPhCHYqLD0hwXGeI1TJauLyaEq_uLbQx0BJJwzXDp3W4ECLekrNmwlPGkWsOYbueiWhjbBYmcuf0Z64H6T3zSYraXc9gqQ2qZ8Vf15h2CJ5dVowS10l7nnXmSYGEz3',
    gridSpan: 'span-2-1',
    badge: 'Exclusive',
    accent: 'var(--accent-red)',
    mockComponent: (
      <div className={styles.mockShield}>
        <AlertTriangle size={18} className={styles.warningGlow} />
        <span>Locked: Cooling down (01:42)</span>
      </div>
    )
  },
  {
    id: 10,
    title: 'Trade Specs Inspector',
    category: 'ORDER FLOW',
    description: 'Analyze precise tick data, slippages, latency, and psychological audit tags on a single trade level.',
    icon: <Eye size={20} />,
    screenshotUrl: 'https://lh3.googleusercontent.com/aida/ADBb0ugmwnCDFoBLfHl0rHZn59r24H7O8uRJBs606SPYapOzgNruI2HnfU8VcPz98F-ZULMqIk7uk-zCyw3H-1n2mgamUxKURpUJdlH-T6tBB4s9F5ynx7SUTWFCOI-xBg6HqH-ilZek6dnWcjQZVv55GaPntOAKc8XahXgLKv4_TQNa_jRR7yJ5jtULwR3cHS4b3Yq3SCKkbxT-D2SQuGRJHnKVIHNZ6BKilj6NDWYkAiy0dFMeel88OcFndWE',
    gridSpan: 'span-1-1',
    accent: 'var(--accent-blue)'
  }
];

export default function BentoGrid() {
  const [selectedFeature, setSelectedFeature] = useState<FeatureItem | null>(null);

  return (
    <section className={styles.bentoSection} id="features">
      <div className={styles.titleGroup}>
        <span className={styles.sectionSubtitle}>Institutional Architecture</span>
        <h2 className={styles.sectionTitle}>Everything You Need to Scale Capital</h2>
        <p className={styles.sectionDesc}>
          Click on any feature below to inspect the high-fidelity UI prototype generated directly in Google Stitch.
        </p>
      </div>

      <div className={styles.bentoGrid}>
        {FEATURES.map((feat) => (
          <motion.div
            key={feat.id}
            className={`${styles.bentoCard} ${styles[feat.gridSpan]}`}
            onClick={() => setSelectedFeature(feat)}
            whileHover={{ y: -6 }}
            transition={{ type: 'spring', stiffness: 350, damping: 25 }}
            style={{ '--accent-color': feat.accent } as React.CSSProperties}
          >
            {/* Card Accent Glow */}
            <div className={styles.cardGlow} />

            <div className={styles.cardHeader}>
              <div className={styles.iconBox} style={{ color: feat.accent }}>
                {feat.icon}
              </div>
              <div className={styles.badgeRow}>
                {feat.badge && <span className={styles.cardBadge}>{feat.badge}</span>}
                <span className={styles.viewLabel}>
                  <Eye size={12} /> Inspect Prototype
                </span>
              </div>
            </div>

            <div className={styles.cardBody}>
              <span className={styles.categoryLabel}>{feat.category}</span>
              <h3 className={styles.cardTitle}>{feat.title}</h3>
              <p className={styles.cardDesc}>{feat.description}</p>
            </div>

            {/* Embedded interactive mini mock, if exists */}
            {feat.mockComponent && (
              <div className={styles.mockWrapper}>
                {feat.mockComponent}
              </div>
            )}
          </motion.div>
        ))}
      </div>

      {/* Lightbox Screen Preview Modal */}
      <AnimatePresence>
        {selectedFeature && (
          <motion.div 
            className={styles.modalBackdrop}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedFeature(null)}
          >
            <motion.div 
              className={styles.modalContent}
              initial={{ scale: 0.95, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 20 }}
              transition={{ type: 'spring', stiffness: 300, damping: 25 }}
              onClick={(e) => e.stopPropagation()}
            >
              {/* Modal glass header */}
              <div className={styles.modalHeader}>
                <div className={styles.modalMeta}>
                  <span className={styles.categoryLabel} style={{ color: selectedFeature.accent }}>
                    {selectedFeature.category}
                  </span>
                  <h3 className={styles.modalTitle}>{selectedFeature.title}</h3>
                </div>
                <button className={styles.closeBtn} onClick={() => setSelectedFeature(null)}>
                  <X size={18} />
                </button>
              </div>

              {/* HD Screenshot Display */}
              <div className={styles.modalImageContainer}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img 
                  src={selectedFeature.screenshotUrl} 
                  alt={selectedFeature.title} 
                  className={styles.screenshotImage}
                />
              </div>

              {/* Details and desc */}
              <div className={styles.modalFooter}>
                <p className={styles.modalDesc}>{selectedFeature.description}</p>
                <div className={styles.modalActions}>
                  <span className={styles.modalPlatform}>Google Stitch Prototype</span>
                  <button className={styles.ctaButton} onClick={() => setSelectedFeature(null)}>
                    Done Inspecting
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
