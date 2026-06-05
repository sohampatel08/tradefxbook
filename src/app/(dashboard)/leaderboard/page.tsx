'use client';
import { useState } from 'react';
import { Crown, Medal, Award, TrendingUp, Target, BarChart3 } from 'lucide-react';
import { mockLeaderboard, mockUser } from '@/lib/mock/data';
import { formatCurrency, formatPercent } from '@/lib/utils/calculations';
import styles from './leaderboard.module.css';

export default function LeaderboardPage() {
  const [period, setPeriod] = useState<'daily' | 'weekly' | 'monthly'>('weekly');

  const avatarColors = ['#3B82F6', '#10B981', '#8B5CF6', '#F59E0B', '#EF4444', '#EC4899', '#06B6D4', '#84CC16'];
  const getColor = (name: string) => avatarColors[name.charCodeAt(0) % avatarColors.length];
  const getInitials = (name: string) => name.slice(0, 2).toUpperCase();
  const medalIcons = [
    <Crown key="g" size={24} className="rank-gold" />,
    <Medal key="s" size={24} className="rank-silver" />,
    <Award key="b" size={24} className="rank-bronze" />,
  ];

  return (
    <div className={styles.leaderboard}>
      <div className="page-header">
        <h2 className="page-title">🏆 Leaderboard</h2>
        <div className="tabs">
          {(['daily', 'weekly', 'monthly'] as const).map(p => (
            <button key={p} className={`tab ${period === p ? 'active' : ''}`} onClick={() => setPeriod(p)}>
              {p.charAt(0).toUpperCase() + p.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {/* Top 3 Podium */}
      <div className={styles.podium}>
        {mockLeaderboard.slice(0, 3).map((entry, i) => (
          <div key={entry.userId} className={`${styles.podiumCard} ${i === 0 ? styles.gold : i === 1 ? styles.silver : styles.bronze}`} style={{ animationDelay: `${i * 0.1}s` }}>
            <div className={styles.podiumMedal}>{medalIcons[i]}</div>
            <div className={styles.podiumAvatar} style={{ background: getColor(entry.displayName), boxShadow: i === 0 ? '0 0 30px var(--accent-gold-glow)' : 'none' }}>
              {getInitials(entry.displayName)}
            </div>
            <h4 className={styles.podiumName}>{entry.displayName}</h4>
            <span className={styles.podiumPnl}>+{formatCurrency(entry.pnl)}</span>
            <span className="text-muted" style={{ fontSize: '0.8rem' }}>+{entry.pnlPercent}%</span>
            <div className={styles.podiumStats}>
              <div><Target size={12} /> {entry.winRate}% WR</div>
              <div><BarChart3 size={12} /> {entry.totalTrades} trades</div>
            </div>
          </div>
        ))}
      </div>

      {/* Full List */}
      <div className="glass-card-static" style={{ marginTop: 24 }}>
        <table className="data-table">
          <thead>
            <tr>
              <th>Rank</th>
              <th>Trader</th>
              <th>P&L</th>
              <th>P&L %</th>
              <th>Win Rate</th>
              <th>Trades</th>
            </tr>
          </thead>
          <tbody>
            {mockLeaderboard.map((entry, i) => {
              const isUser = entry.userId === mockUser.uid;
              return (
                <tr key={entry.userId} className={`animate-fade-in ${isUser ? styles.userRow : ''}`} style={{ animationDelay: `${i * 0.05}s` }}>
                  <td>
                    <span className={styles.rankBadge} style={{ background: i < 3 ? ['var(--accent-gold-dim)', 'rgba(192,192,192,0.15)', 'rgba(205,127,50,0.15)'][i] : 'transparent', color: i < 3 ? ['var(--accent-gold)', '#C0C0C0', '#CD7F32'][i] : 'var(--text-muted)' }}>
                      #{entry.rank}
                    </span>
                  </td>
                  <td>
                    <div className="flex-row">
                      <div className={styles.tableAvatar} style={{ background: getColor(entry.displayName) }}>
                        {getInitials(entry.displayName)}
                      </div>
                      <span style={{ fontWeight: 600 }}>{entry.displayName}</span>
                      {isUser && <span className="pill pill-tag" style={{ fontSize: '0.65rem' }}>YOU</span>}
                    </div>
                  </td>
                  <td className="text-mono" style={{ color: 'var(--accent-green)', fontWeight: 700 }}>+{formatCurrency(entry.pnl)}</td>
                  <td className="text-mono" style={{ color: 'var(--accent-green)' }}>+{entry.pnlPercent}%</td>
                  <td className="text-mono">{entry.winRate}%</td>
                  <td className="text-mono">{entry.totalTrades}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
