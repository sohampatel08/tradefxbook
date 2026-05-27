'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Upload, Check, Brain, Target, CheckSquare, FileText, Image } from 'lucide-react';
import { formatCurrency } from '@/lib/utils/calculations';
import styles from './TradeJournalModal.module.css';

/* ─── Types ─────────────────────────────────────────── */
export interface TradeData {
  id: string;
  symbol: string;
  type: 'Buy' | 'Sell';
  openTime: string;
  closeTime: string;
  lots: number;
  netPnl: number;
}

export interface TradeJournalModalProps {
  isOpen: boolean;
  onClose: () => void;
  trade: TradeData | null;
}

type Emotion = 'Calm' | 'Confident' | 'Anxious' | 'Fearful' | 'Greedy' | 'Neutral';

interface EmotionOption {
  value: Emotion;
  emoji: string;
}

const EMOTIONS: EmotionOption[] = [
  { value: 'Calm', emoji: '😌' },
  { value: 'Confident', emoji: '💪' },
  { value: 'Anxious', emoji: '😰' },
  { value: 'Fearful', emoji: '😨' },
  { value: 'Greedy', emoji: '🤑' },
  { value: 'Neutral', emoji: '😐' },
];

interface ChecklistItem {
  id: string;
  label: string;
  checked: boolean;
}

/* ─── Component ─────────────────────────────────────── */
export default function TradeJournalModal({ isOpen, onClose, trade }: TradeJournalModalProps) {
  const [selectedEmotion, setSelectedEmotion] = useState<Emotion | null>(null);
  const [strategy, setStrategy] = useState('');
  const [isRevenge, setIsRevenge] = useState(false);
  const [checklist, setChecklist] = useState<ChecklistItem[]>([
    { id: 'c1', label: 'Trend direction aligned?', checked: false },
    { id: 'c2', label: 'Risk strictly below 1%?', checked: false },
    { id: 'c3', label: 'Checklist setup conditions met?', checked: false },
  ]);
  const [notes, setNotes] = useState('');

  // Reset fields when trade changes
  useEffect(() => {
    if (trade) {
      setSelectedEmotion(null);
      setStrategy('');
      setIsRevenge(false);
      setChecklist([
        { id: 'c1', label: 'Trend direction aligned?', checked: false },
        { id: 'c2', label: 'Risk strictly below 1%?', checked: false },
        { id: 'c3', label: 'Checklist setup conditions met?', checked: false },
      ]);
      setNotes('');
    }
  }, [trade]);

  if (!trade) return null;

  const isProfit = trade.netPnl >= 0;
  const isBuy = trade.type === 'Buy';

  const toggleChecklistItem = (id: string) => {
    setChecklist(
      checklist.map((item) => (item.id === id ? { ...item, checked: !item.checked } : item))
    );
  };

  const handleSave = () => {
    // Logic for saving (e.g. firestore upload, cache update)
    console.log('Saving journal:', {
      tradeId: trade.id,
      selectedEmotion,
      strategy,
      isRevenge,
      checklist,
      notes,
    });
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className={styles.backdrop}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        >
            {/* ── Slide-out panel ─────────────────────── */}
            <motion.div
              className={styles.panel}
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', stiffness: 300, damping: 30 }}
              onClick={(e) => e.stopPropagation()} // Prevent closing when clicking panel
            >
              {/* ── Header ────────────────────────────── */}
              <div className={styles.header}>
                <div className={styles.titleGroup}>
                  <span className={styles.symbol}>{trade.symbol}</span>
                  <span
                    className={`badge ${isBuy ? 'pill-buy' : 'pill-sell'}`}
                    style={{ margin: 0 }}
                  >
                    {isBuy ? 'LONG' : 'SHORT'}
                  </span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                  <span className={`${styles.pnl} ${isProfit ? styles.pnlProfit : styles.pnlLoss}`}>
                    {isProfit ? '+' : ''}
                    {formatCurrency(trade.netPnl)}
                  </span>
                  <button className={styles.closeBtn} onClick={onClose} aria-label="Close modal">
                    <X size={20} />
                  </button>
                </div>
              </div>

              {/* ── Body ──────────────────────────────── */}
              <div className={styles.body}>
                {/* Section A: Emotional Tracker */}
                <div className={styles.card}>
                  <div className={styles.cardHeader}>
                    <Brain size={18} className={styles.cardHeaderIcon} />
                    <h4 className={styles.cardTitle}>Psychological State</h4>
                  </div>
                  <div className={styles.emotionGrid}>
                    {EMOTIONS.map((emo) => (
                      <button
                        key={emo.value}
                        className={`${styles.emotionPill} ${
                          selectedEmotion === emo.value ? styles.emotionActive : ''
                        }`}
                        onClick={() => setSelectedEmotion(emo.value)}
                      >
                        <span className={styles.emotionEmoji}>{emo.emoji}</span>
                        <span>{emo.value}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Section B: Strategy Setup */}
                <div
                  className={`${styles.card} ${
                    isRevenge ? styles.cardRevengeHighlight : ''
                  }`}
                >
                  <div className={styles.cardHeader}>
                    <Target size={18} />
                    <h4 className={styles.cardTitle}>Trade Setup</h4>
                  </div>
                  <div className={styles.formGroup}>
                    <label className={styles.inputLabel} htmlFor="strategyInput">
                      Strategy Tag
                    </label>
                    <input
                      id="strategyInput"
                      type="text"
                      className={styles.textInput}
                      placeholder="e.g., Breakout, Pullback"
                      value={strategy}
                      onChange={(e) => setStrategy(e.target.value)}
                    />
                  </div>
                  <div
                    className={styles.checkboxRow}
                    onClick={() => setIsRevenge(!isRevenge)}
                  >
                    <span className={styles.inputLabel} style={{ margin: 0, cursor: 'pointer' }}>
                      🚨 Was this a Revenge Trade?
                    </span>
                    <div className={`${styles.toggleSwitch} ${isRevenge ? styles.toggleActive : ''}`}>
                      <div className={styles.toggleThumb} />
                    </div>
                  </div>
                </div>

                {/* Section C: Pre-Trade Checklist */}
                <div className={styles.card}>
                  <div className={styles.cardHeader}>
                    <CheckSquare size={18} />
                    <h4 className={styles.cardTitle}>Pre-Trade Checklist</h4>
                  </div>
                  <div className={styles.checklist}>
                    {checklist.map((item) => (
                      <label key={item.id} className={styles.checkItem}>
                        <input
                          type="checkbox"
                          checked={item.checked}
                          onChange={() => toggleChecklistItem(item.id)}
                        />
                        <div className={styles.customCheck}>
                          {item.checked && <Check size={12} strokeWidth={3} />}
                        </div>
                        <motion.span
                          className={styles.checkLabel}
                          animate={{
                            textDecorationLine: item.checked ? 'line-through' : 'none',
                            opacity: item.checked ? 0.5 : 1,
                          }}
                          transition={{ duration: 0.15 }}
                        >
                          {item.label}
                        </motion.span>
                      </label>
                    ))}
                  </div>
                </div>

                {/* Section D: Notes */}
                <div className={styles.card}>
                  <div className={styles.cardHeader}>
                    <FileText size={18} />
                    <h4 className={styles.cardTitle}>Trade Notes</h4>
                  </div>
                  <div className={styles.formGroup}>
                    <textarea
                      className={styles.textarea}
                      placeholder="What was your market entry trigger? What went well? Any lessons learned?"
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      rows={4}
                    />
                  </div>
                </div>

                {/* Section E: Screenshots */}
                <div className={styles.card}>
                  <div className={styles.cardHeader}>
                    <Image size={18} />
                    <h4 className={styles.cardTitle}>Chart Screenshots</h4>
                  </div>
                  <div className={styles.dropzone}>
                    <Upload size={24} className={styles.dropzoneIcon} />
                    <div className={styles.dropzoneText}>
                      <strong>Drag & drop MT4/MT5 chart images</strong>
                      <br />
                      or click to browse from files
                    </div>
                  </div>
                </div>
              </div>

              {/* ── Footer ────────────────────────────── */}
              <div className={styles.footer}>
                <button className={styles.saveBtn} onClick={handleSave}>
                  Save Journal Entry
                </button>
              </div>
            </motion.div>
          </motion.div>
      )}
    </AnimatePresence>
  );
}
