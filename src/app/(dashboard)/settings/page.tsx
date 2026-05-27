'use client';
import { useState } from 'react';
import { User, Bell, Shield, CreditCard, Globe, Moon, Download, Trash2 } from 'lucide-react';
import { mockUser, mockAccounts } from '@/lib/mock/data';
import styles from './settings.module.css';

export default function SettingsPage() {
  const [activeTab, setActiveTab] = useState('profile');

  const tabs = [
    { id: 'profile', label: 'Profile', icon: User },
    { id: 'notifications', label: 'Notifications', icon: Bell },
    { id: 'security', label: 'Security', icon: Shield },
    { id: 'subscription', label: 'Subscription', icon: CreditCard },
    { id: 'preferences', label: 'Preferences', icon: Globe },
  ];

  return (
    <div className={styles.settings}>
      <h2 className="page-title">Settings</h2>

      <div className={styles.settingsLayout}>
        {/* Tab Nav */}
        <div className={styles.tabNav}>
          {tabs.map(tab => (
            <button
              key={tab.id}
              className={`${styles.tabItem} ${activeTab === tab.id ? styles.tabActive : ''}`}
              onClick={() => setActiveTab(tab.id)}
            >
              <tab.icon size={18} />
              <span>{tab.label}</span>
            </button>
          ))}
        </div>

        {/* Content */}
        <div className={styles.tabContent}>
          {activeTab === 'profile' && (
            <div className="animate-fade-in">
              <h4 style={{ marginBottom: 20 }}>Profile Settings</h4>
              <div className={styles.avatarSection}>
                <div className={styles.avatarLarge}>AM</div>
                <div>
                  <button className="btn btn-ghost btn-sm">Change Avatar</button>
                  <p className="text-muted" style={{ fontSize: '0.75rem', marginTop: 4 }}>JPG, PNG. Max 2MB.</p>
                </div>
              </div>
              <div className={styles.formGrid}>
                <div className={styles.formGroup}>
                  <label className="input-label">Display Name</label>
                  <input className="input-field" defaultValue={mockUser.displayName} />
                </div>
                <div className={styles.formGroup}>
                  <label className="input-label">Email</label>
                  <input className="input-field" defaultValue={mockUser.email} type="email" />
                </div>
                <div className={styles.formGroup} style={{ gridColumn: '1 / -1' }}>
                  <label className="input-label">Bio</label>
                  <textarea className="input-field" rows={3} defaultValue={mockUser.social.bio} />
                </div>
                <div className={styles.formGroup}>
                  <label className="input-label">Timezone</label>
                  <select className="input-field" defaultValue={mockUser.settings.timezone}>
                    <option>UTC</option>
                    <option>America/New_York</option>
                    <option>Europe/London</option>
                    <option>Asia/Tokyo</option>
                    <option>Asia/Kolkata</option>
                    <option>Asia/Dubai</option>
                  </select>
                </div>
                <div className={styles.formGroup}>
                  <label className="input-label">Currency</label>
                  <select className="input-field" defaultValue={mockUser.settings.currency}>
                    <option>USD</option>
                    <option>EUR</option>
                    <option>GBP</option>
                    <option>INR</option>
                    <option>AED</option>
                  </select>
                </div>
              </div>
              <div className="flex-between" style={{ marginTop: 20 }}>
                <label className="input-label" style={{ margin: 0 }}>Public Profile</label>
                <div className={`toggle-switch ${mockUser.social.isPublicProfile ? 'active' : ''}`} />
              </div>
              <button className="btn btn-primary" style={{ marginTop: 24 }}>Save Changes</button>
            </div>
          )}

          {activeTab === 'notifications' && (
            <div className="animate-fade-in">
              <h4 style={{ marginBottom: 20 }}>Notification Preferences</h4>
              {[
                { label: 'Trade Sync Alerts', desc: 'Notify when trades are synced from MT4/MT5' },
                { label: 'AI Report Ready', desc: 'Notify when a new AI report is generated' },
                { label: 'Leaderboard Updates', desc: 'Weekly leaderboard ranking changes' },
                { label: 'Chat Mentions', desc: 'When someone mentions you in the Traders Lounge' },
                { label: 'Price Alerts', desc: 'Custom price level notifications' },
                { label: 'Daily P&L Summary', desc: 'End-of-day P&L summary email' },
              ].map((item, i) => (
                <div key={i} className={styles.notifRow}>
                  <div>
                    <span style={{ fontWeight: 500 }}>{item.label}</span>
                    <p className="text-muted" style={{ fontSize: '0.8rem', marginTop: 2 }}>{item.desc}</p>
                  </div>
                  <div className={`toggle-switch ${i < 3 ? 'active' : ''}`} />
                </div>
              ))}
            </div>
          )}

          {activeTab === 'security' && (
            <div className="animate-fade-in">
              <h4 style={{ marginBottom: 20 }}>Security</h4>
              <div className={styles.securityCard}>
                <Shield size={20} style={{ color: 'var(--accent-green)' }} />
                <div>
                  <strong>Bank-Level Encryption</strong>
                  <p className="text-muted" style={{ fontSize: '0.8rem' }}>All data encrypted with AES-256. Broker connections use read-only investor passwords.</p>
                </div>
              </div>
              <div className={styles.formGrid} style={{ marginTop: 20 }}>
                <div className={styles.formGroup}>
                  <label className="input-label">Current Password</label>
                  <input className="input-field" type="password" placeholder="••••••••" />
                </div>
                <div className={styles.formGroup}>
                  <label className="input-label">New Password</label>
                  <input className="input-field" type="password" placeholder="••••••••" />
                </div>
              </div>
              <button className="btn btn-primary" style={{ marginTop: 16 }}>Update Password</button>
              <div style={{ marginTop: 32 }}>
                <h5 style={{ color: 'var(--accent-red)', marginBottom: 8 }}>Danger Zone</h5>
                <button className="btn btn-ghost" style={{ borderColor: 'var(--accent-red)', color: 'var(--accent-red)' }}>
                  <Trash2 size={14} /> Delete Account
                </button>
              </div>
            </div>
          )}

          {activeTab === 'subscription' && (
            <div className="animate-fade-in">
              <h4 style={{ marginBottom: 20 }}>Subscription</h4>
              <div className={styles.currentPlan}>
                <div>
                  <span className="pill pill-tag" style={{ fontSize: '0.8rem' }}>PRO PLAN</span>
                  <p style={{ marginTop: 8 }}>Unlimited trades, 3 MT4/MT5 accounts, AI reports, community access</p>
                  <p className="text-muted" style={{ fontSize: '0.8rem', marginTop: 4 }}>Renews: Dec 31, 2026</p>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <span style={{ fontSize: '2rem', fontWeight: 700 }}>$29</span>
                  <span className="text-muted">/month</span>
                </div>
              </div>
              <div className={styles.upgradeCard}>
                <div>
                  <strong>Upgrade to Elite</strong>
                  <p className="text-muted" style={{ fontSize: '0.85rem' }}>Unlimited MT4/MT5 accounts, backtesting, AI news, Traders Lounge, VIP support</p>
                </div>
                <button className="btn btn-primary">Upgrade — $79/mo</button>
              </div>
              <div style={{ marginTop: 20 }}>
                <h5 style={{ marginBottom: 12 }}>Connected Accounts ({mockAccounts.length}/3)</h5>
                {mockAccounts.map(acc => (
                  <div key={acc.id} className={styles.accountRow}>
                    <div>
                      <strong>{acc.brokerName}</strong> · {acc.platform}
                      <p className="text-muted" style={{ fontSize: '0.8rem' }}>Account: {acc.accountNumber}</p>
                    </div>
                    <div className="live-indicator">
                      <div className="live-dot" />
                      Connected
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'preferences' && (
            <div className="animate-fade-in">
              <h4 style={{ marginBottom: 20 }}>Preferences</h4>
              <div className={styles.formGroup}>
                <label className="input-label">Default Risk Per Trade (%)</label>
                <input className="input-field" type="number" defaultValue={mockUser.settings.riskPerTrade} step={0.5} style={{ width: 120 }} />
              </div>
              <div className={styles.formGroup} style={{ marginTop: 16 }}>
                <label className="input-label">Theme</label>
                <div className="flex-row" style={{ gap: 8 }}>
                  <button className="btn btn-primary btn-sm"><Moon size={14} /> Dark Mode</button>
                  <button className="btn btn-ghost btn-sm">Light Mode</button>
                </div>
              </div>
              <div className={styles.formGroup} style={{ marginTop: 16 }}>
                <label className="input-label">Default Checklist Items</label>
                {mockUser.settings.defaultChecklist.map((item, i) => (
                  <div key={i} className={styles.checklistItem}>
                    <input className="input-field" defaultValue={item} style={{ flex: 1 }} />
                    <button className={styles.removeBtn}><Trash2 size={14} /></button>
                  </div>
                ))}
                <button className="btn btn-ghost btn-sm" style={{ marginTop: 8 }}>+ Add Item</button>
              </div>
              <div style={{ marginTop: 24 }}>
                <button className="btn btn-ghost"><Download size={14} /> Export All Data (CSV)</button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
