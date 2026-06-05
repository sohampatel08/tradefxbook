'use client';

import { motion } from 'framer-motion';
import Link from 'next/link';
import LandingHero from '@/components/marketing/LandingHero';
import BentoGrid from '@/components/marketing/BentoGrid';
import InteractiveDemo from '@/components/marketing/InteractiveDemo';
import PricingCards from '@/components/marketing/PricingCards';
import styles from './page.module.css';

/* ─── Framer Motion Page Transition ─────────────────── */
const pageEntrance = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      duration: 0.5,
      ease: 'easeOut' as const,
    },
  },
};

const sectionReveal = {
  hidden: { opacity: 0, y: 40 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.7, ease: [0.25, 0.46, 0.45, 0.94] as const },
  },
};

/* ─── Component ─────────────────────────────────────── */
export default function MarketingPage() {
  return (
    <motion.div
      className={styles.container}
      variants={pageEntrance}
      initial="hidden"
      animate="visible"
    >
      {/* ── Top Navigation ─────────────────────────────── */}
      <nav className={styles.nav}>
        <Link href="/" className={styles.logoArea}>
          <div className={styles.logoMark}>
            <span>TFX</span>
          </div>
          <span className={styles.logoText}>TradeFXBook</span>
        </Link>
        <div className={styles.navLinks}>
          <a href="#features" className={styles.navLink}>Features</a>
          <a href="#demo" className={styles.navLink}>Live Demo</a>
          <a href="#pricing" className={styles.navLink}>Pricing</a>
        </div>
        <Link href="/login" className={styles.loginBtn}>
          Log In
        </Link>
      </nav>

      {/* ── Hero Section ───────────────────────────────── */}
      <LandingHero />

      {/* ── Supported Brokers Cloud ────────────────────── */}
      <motion.section
        className={styles.logoCloud}
        variants={sectionReveal}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: "-100px" }}
      >
        <span className={styles.cloudTitle}>Synced Execution Platforms</span>
        <div className={styles.cloudLogos}>
          <span className={styles.brokerName}>MetaTrader 4</span>
          <span className={styles.brokerName}>MetaTrader 5</span>
          <span className={styles.brokerName}>cTrader</span>
          <span className={styles.brokerName}>TradingView</span>
        </div>
      </motion.section>

      {/* ── Bento Grid Showcase ─────────────────────────── */}
      <motion.div
        variants={sectionReveal}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: "-80px" }}
      >
        <BentoGrid />
      </motion.div>

      {/* ── Interactive Live Demo ──────────────────────── */}
      <motion.div
        variants={sectionReveal}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: "-80px" }}
      >
        <InteractiveDemo />
      </motion.div>

      {/* ── Pricing Tiers ──────────────────────────────── */}
      <motion.div
        variants={sectionReveal}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: "-80px" }}
      >
        <PricingCards />
      </motion.div>

      {/* ── Minimalist Footer ──────────────────────────── */}
      <footer className={styles.footer}>
        <div className={styles.footerInner}>
          <div className={styles.footerBrand}>
            <div className={styles.logoArea}>
              <div className={styles.logoMark}>
                <span>TFX</span>
              </div>
              <span className={styles.logoText}>TradeFXBook</span>
            </div>
            <p className={styles.footerTag}>Quantifying trader psychology to build disciplined edge.</p>
          </div>
          <div className={styles.footerLinks}>
            <a href="#features">Features</a>
            <a href="#demo">Demo</a>
            <a href="#pricing">Pricing</a>
            <Link href="/login">Log In</Link>
            <Link href="/register">Sign Up</Link>
          </div>
        </div>
        <div className={styles.footerBottom}>
          <span className={styles.copyright}>
            © {new Date().getFullYear()} TradeFXBook. All rights reserved.
          </span>
          <div className={styles.legalLinks}>
            <a href="#">Privacy Policy</a>
            <a href="#">Terms of Service</a>
          </div>
        </div>
      </footer>
    </motion.div>
  );
}

