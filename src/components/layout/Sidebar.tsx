'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import {
  LayoutDashboard,
  BookOpen,
  FlaskConical,
  Brain,
  Users,
  Link2,
  Settings,
  LogOut,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { mockUser } from '@/lib/mock/data';
import { useAuth } from '@/lib/firebase/AuthContext';
import styles from './Sidebar.module.css';

/* ─── Navigation Map ────────────────────────────────── */
const primaryNav = [
  { icon: LayoutDashboard, label: 'Dashboard', href: '/dashboard' },
  { icon: BookOpen, label: 'Trade Journal', href: '/journal' },
  { icon: FlaskConical, label: 'Backtesting', href: '/backtesting' },
  { icon: Brain, label: 'AI Reports', href: '/ai-reports' },
  { icon: Users, label: 'Traders Lounge', href: '/traders-lounge' },
];

const secondaryNav = [
  { icon: Settings, label: 'Settings', href: '/settings' },
];

/* ─── Framer Motion Variants ────────────────────────── */
const linkMotion = {
  whileHover: { x: 4 },
  whileTap: { scale: 0.98 },
  transition: { type: 'spring' as const, stiffness: 400, damping: 25 },
};

export default function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const [collapsed, setCollapsed] = useState(false);
  const { user, profile, logout } = useAuth();

  const displayName = profile?.displayName || mockUser.displayName;
  const plan = profile?.plan || mockUser.plan;
  const planLabel = plan.charAt(0).toUpperCase() + plan.slice(1) + ' Plan';

  const initials = displayName
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2) || 'TR';

  const isActive = (href: string) =>
    pathname === href || pathname?.startsWith(href + '/');

  const handleLogout = async () => {
    try {
      await logout();
      router.push('/login/');
    } catch (err) {
      console.error('Failed to log out:', err);
    }
  };

  const renderNavItem = (
    item: { icon: React.ComponentType<{ size?: number }>; label: string; href: string },
  ) => {
    const active = isActive(item.href);
    const Icon = item.icon;

    return (
      <motion.div key={item.href} {...linkMotion}>
        <Link
          href={item.href}
          className={active ? styles.navLinkActive : styles.navLink}
          title={collapsed ? item.label : undefined}
        >
          <Icon size={20} />
          <span className={styles.navLabel}>{item.label}</span>
        </Link>
      </motion.div>
    );
  };

  return (
    <aside className={`${styles.sidebar} ${collapsed ? styles.collapsed : ''}`}>
      {/* ── Logo ─────────────────────────────────────── */}
      <div className={styles.logoArea}>
        <div className={styles.logoMark}>
          <span className={styles.logoLetters}>TFX</span>
        </div>
        <span className={styles.logoWordmark}>TradeFXBook</span>
      </div>

      {/* ── Primary Nav ──────────────────────────────── */}
      <span className={styles.sectionLabel}>Menu</span>
      <nav className={styles.nav}>
        {primaryNav.map(renderNavItem)}

        <div className={styles.divider} />

        {secondaryNav.map(renderNavItem)}
      </nav>

      {/* ── Bottom ───────────────────────────────────── */}
      <div className={styles.bottom}>
        {/* Connect Broker CTA */}
        <Link href="/connect" className={styles.connectBroker}>
          <Link2 size={18} />
          <span>Connect MT4/MT5</span>
        </Link>

        {/* User Profile */}
        <div className={styles.userProfile}>
          <div className={styles.avatar} title={displayName}>
            {initials}
          </div>
          <div className={styles.userMeta}>
            <span className={styles.userName}>{displayName}</span>
            <span className={styles.userPlan}>{planLabel}</span>
          </div>
          {user && (
            <button
              className={styles.logoutBtn}
              onClick={handleLogout}
              title="Log Out"
              aria-label="Log Out"
            >
              <LogOut size={16} />
            </button>
          )}
        </div>
      </div>

      {/* ── Collapse Toggle ──────────────────────────── */}
      <button
        className={styles.collapseToggle}
        onClick={() => setCollapsed(!collapsed)}
        aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
      >
        {collapsed ? <ChevronRight size={14} /> : <ChevronLeft size={14} />}
      </button>
    </aside>
  );
}
