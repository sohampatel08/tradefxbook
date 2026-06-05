'use client';

import React, { useRef, Suspense, lazy } from 'react';
import { motion, useMotionValue, useTransform } from 'framer-motion';
import { Zap, Play, Sparkles, TrendingUp, Brain, ShieldAlert, Award } from 'lucide-react';
import Link from 'next/link';
import styles from './LandingHero.module.css';

const ParticleMesh = lazy(() => import('./ParticleMesh'));

/* ─── Framer Motion Staggered Variants ──────────────── */
const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.15,
      delayChildren: 0.2,
    },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 30 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { type: 'spring' as const, stiffness: 100, damping: 20 },
  },
};

export default function LandingHero() {
  const containerRef = useRef<HTMLDivElement>(null);
  
  // Motion values for 3D card tilt effect
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  
  const rotateX = useTransform(y, [-300, 300], [15, -15]);
  const rotateY = useTransform(x, [-300, 300], [-15, 15]);

  const handleMouseMove = (event: React.MouseEvent<HTMLDivElement, MouseEvent>) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const width = rect.width;
    const height = rect.height;
    const mouseX = event.clientX - rect.left - width / 2;
    const mouseY = event.clientY - rect.top - height / 2;
    x.set(mouseX);
    y.set(mouseY);
  };

  const handleMouseLeave = () => {
    x.set(0);
    y.set(0);
  };

  return (
    <section className={styles.heroSection}>
      {/* Three.js Particle Background */}
      <Suspense fallback={null}>
        <ParticleMesh />
      </Suspense>
      
      {/* Overlay gradient for text readability */}
      <div className={styles.meshGlow1} />
      <div className={styles.meshGlow2} />
      
      <motion.div
        className={styles.contentWrapper}
        variants={containerVariants}
        initial="hidden"
        animate="visible"
      >
        {/* Animated Badge */}
        <motion.div className={styles.badgeWrapper} variants={itemVariants}>
          <span className={styles.heroBadge}>
            <Sparkles size={14} className={styles.sparkleIcon} />
            The Ultimate AI-Powered Trading Journal
          </span>
        </motion.div>

        {/* Headline */}
        <motion.h1 className={styles.headline} variants={itemVariants}>
          Master Your Psychology.
          <br />
          <span className={styles.gradientText}>Dominate the Markets.</span>
        </motion.h1>

        {/* Subheadline */}
        <motion.p className={styles.subheadline} variants={itemVariants}>
          Eliminate emotional mistakes, optimize sizing strategy, and automate logs. 
          TradeFXBook syncs directly with MetaTrader 4 & 5 to analyze trade data and destroy revenge trading.
        </motion.p>

        {/* CTA Group */}
        <motion.div className={styles.ctaGroup} variants={itemVariants}>
          <Link href="/register" className={styles.primaryBtn}>
            <Zap size={16} />
            Connect Broker - Start Free
          </Link>
          <a href="#features" className={styles.secondaryBtn}>
            <Play size={14} fill="currentColor" />
            Explore Features
          </a>
        </motion.div>

        {/* 3D Dashboard Mockup Showcase */}
        <motion.div 
          className={styles.perspectiveFrame}
          variants={itemVariants}
          ref={containerRef}
          onMouseMove={handleMouseMove}
          onMouseLeave={handleMouseLeave}
          style={{
            rotateX: rotateX,
            rotateY: rotateY,
            transformStyle: 'preserve-3d' as const,
          }}
        >
          <div className={styles.previewContainer}>
            {/* Window Glass Header Controls */}
            <div className={styles.windowHeader}>
              <div className={styles.windowDots}>
                <span className={styles.dotRed} />
                <span className={styles.dotYellow} />
                <span className={styles.dotGreen} />
              </div>
              <div className={styles.windowTitle}>TradeFXBook Core Terminal</div>
              <div className={styles.liveBadge}>
                <span className={styles.pulseDot} />
                MT5 Live Connected
              </div>
            </div>

            {/* Inner Dashboard Layout */}
            <div className={styles.dashboardMock}>
              {/* Top stats */}
              <div className={styles.mockStatsGrid}>
                <div className={styles.mockStatCard}>
                  <span className={styles.statLabel}>Win Rate</span>
                  <span className={`${styles.statValue} text-profit`}>68.4%</span>
                </div>
                <div className={styles.mockStatCard}>
                  <span className={styles.statLabel}>Profit Factor</span>
                  <span className={styles.statValue}>2.45</span>
                </div>
                <div className={styles.mockStatCard}>
                  <span className={styles.statLabel}>Net PnL</span>
                  <span className={`${styles.statValue} text-profit`}>+$14,240</span>
                </div>
              </div>

              {/* Chart Visualizer */}
              <div className={styles.mockChartArea}>
                <div className={styles.chartLegend}>
                  <span className={styles.legendItem}>
                    <TrendingUp size={14} className="text-profit" />
                    Equity Curve
                  </span>
                </div>
                {/* SVG Curve */}
                <div className={styles.svgContainer}>
                  <svg viewBox="0 0 500 120" className={styles.svgChart}>
                    <defs>
                      <linearGradient id="chartGlow" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="var(--accent-cyan)" stopOpacity="0.25" />
                        <stop offset="100%" stopColor="var(--accent-cyan)" stopOpacity="0.0" />
                      </linearGradient>
                    </defs>
                    <path
                      d="M0,100 Q80,80 150,90 T300,50 T400,20 T500,10"
                      fill="url(#chartGlow)"
                    />
                    <path
                      d="M0,100 Q80,80 150,90 T300,50 T400,20 T500,10"
                      fill="none"
                      stroke="var(--color-primary)"
                      strokeWidth="3"
                    />
                    {/* Glowing dots */}
                    <circle cx="150" cy="90" r="4" fill="var(--accent-cyan)" />
                    <circle cx="300" cy="50" r="4" fill="var(--accent-gold)" />
                    <circle cx="400" cy="20" r="4" fill="var(--accent-cyan)" />
                    <circle cx="500" cy="10" r="5" fill="var(--accent-gold)" />
                  </svg>
                </div>
              </div>

              {/* Interactive micro-events or logs */}
              <div className={styles.mockBottomGrid}>
                <div className={styles.mockLogList}>
                  <div className={styles.mockLogHeader}>Automatic Execution logs</div>
                  <div className={styles.mockLogItem}>
                    <span className={styles.logTime}>14:32:05</span>
                    <span className={styles.logAction}>Synced XAUUSD Long</span>
                    <span className={`${styles.logResult} text-profit`}>+$420.00</span>
                  </div>
                  <div className={styles.mockLogItem}>
                    <span className={styles.logTime}>12:15:40</span>
                    <span className={styles.logAction}>Synced EURUSD Short</span>
                    <span className={`${styles.logResult} text-loss`}>-$110.00</span>
                  </div>
                </div>
                
                <div className={styles.mockHeatmap}>
                  <div className={styles.mockHeatmapHeader}>Consistency Rhythm</div>
                  <div className={styles.mockGridCells}>
                    {[...Array(14)].map((_, i) => (
                      <span 
                        key={i} 
                        className={styles.mockCell} 
                        style={{
                          background: i % 5 === 0 ? 'var(--accent-red-dim)' : i % 2 === 0 ? 'var(--accent-green-dim)' : 'rgba(255,255,255,0.03)'
                        }}
                      />
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Overlapping Floating Wow Cards */}
            <motion.div 
              className={styles.floatingCard1}
              animate={{ y: [0, -10, 0] }}
              transition={{ repeat: Infinity, duration: 4, ease: "easeInOut" }}
            >
              <div className={styles.floatInner}>
                <Brain size={16} className={styles.floatIcon} />
                <div>
                  <div className={styles.floatTitle}>Recency Bias Warning</div>
                  <div className={styles.floatDesc}>AI detected over-leveraged trade</div>
                </div>
              </div>
            </motion.div>

            <motion.div 
              className={styles.floatingCard2}
              animate={{ y: [0, 8, 0] }}
              transition={{ repeat: Infinity, duration: 5, ease: "easeInOut" }}
            >
              <div className={styles.floatInner}>
                <ShieldAlert size={16} className={styles.floatIconRed} />
                <div>
                  <div className={styles.floatTitle}>Tilt Shield Active</div>
                  <div className={styles.floatDesc}>Terminal locked: 2h cooling off</div>
                </div>
              </div>
            </motion.div>
            
            <motion.div 
              className={styles.floatingCard3}
              animate={{ scale: [1, 1.03, 1] }}
              transition={{ repeat: Infinity, duration: 3.5, ease: "easeInOut" }}
            >
              <div className={styles.floatInner}>
                <Award size={16} className={styles.floatIconGold} />
                <div>
                  <div className={styles.floatTitle}>Discipline Grade A+</div>
                  <div className={styles.floatDesc}>Best performance week this quarter</div>
                </div>
              </div>
            </motion.div>
          </div>
        </motion.div>
      </motion.div>
    </section>
  );
}
