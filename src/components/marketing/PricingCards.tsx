'use client';

import { motion } from 'framer-motion';
import { Check } from 'lucide-react';
import Link from 'next/link';
import styles from './PricingCards.module.css';

/* ─── Types ─────────────────────────────────────────── */
interface PricingTier {
  name: string;
  price: string;
  period: string;
  features: string[];
  isPopular: boolean;
  ctaText: string;
  link: string;
}

/* ─── Tiers Datasets (Razorpay pricing specifications) ── */
const TIERS: PricingTier[] = [
  {
    name: 'Free',
    price: '₹0',
    period: '/forever',
    features: ['15 manual trades / month', '1 connected broker account', 'Basic metrics & charts'],
    isPopular: false,
    ctaText: 'Start Free',
    link: '/register',
  },
  {
    name: 'Pro',
    price: '₹2,499',
    period: '/month',
    features: [
      'Unlimited manual & auto trades',
      '3 MT4/MT5 synced accounts',
      'Full AI behavioral analyzer',
      'Traders Lounge community chat',
    ],
    isPopular: true,
    ctaText: 'Go Pro',
    link: '/register',
  },
  {
    name: 'Elite',
    price: '₹6,499',
    period: '/month',
    features: [
      'Unlimited synced accounts',
      'AI-powered news impact analyzer',
      'Interactive candlestick backtesting',
      'VIP lounge & direct mentor support',
    ],
    isPopular: false,
    ctaText: 'Go Elite',
    link: '/register',
  },
];

/* ─── Component ─────────────────────────────────────── */
export default function PricingCards() {
  return (
    <section className={styles.pricingSection} id="pricing">
      <div className={styles.titleGroup}>
        <h2 className={styles.title}>Transparent Pricing, Built for Growth</h2>
        <p className={styles.subtitle}>Select the plan that fits your trading scale. Upgrade or downgrade anytime.</p>
      </div>

      <div className={styles.pricingGrid}>
        {TIERS.map((tier) => (
          <motion.div
            key={tier.name}
            className={`${styles.card} ${tier.isPopular ? styles.cardHighlight : ''}`}
            whileHover={{ scale: 1.02, y: -5 }}
            transition={{ type: 'spring', stiffness: 300, damping: 20 }}
          >
            {/* "Most Popular" Badge */}
            {tier.isPopular && <div className={styles.popularBadge}>Most Popular</div>}

            <h3 className={styles.tierName}>{tier.name}</h3>

            <div className={styles.priceRow}>
              <span className={styles.price}>{tier.price}</span>
              <span className={styles.period}>{tier.period}</span>
            </div>

            <ul className={styles.featureList}>
              {tier.features.map((feature, idx) => (
                <li key={idx} className={styles.featureItem}>
                  <Check size={14} className={styles.checkIcon} />
                  <span>{feature}</span>
                </li>
              ))}
            </ul>

            <Link
              href={tier.link}
              className={`${styles.ctaBtn} ${
                tier.isPopular ? styles.btnPrimary : styles.btnSecondary
              }`}
            >
              {tier.ctaText}
            </Link>
          </motion.div>
        ))}
      </div>
    </section>
  );
}
