'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Zap, CheckCircle2, ShieldCheck, Brain, Play, Sliders, ChevronRight 
} from 'lucide-react';
import styles from './InteractiveDemo.module.css';

interface MockPosition {
  pair: string;
  type: 'BUY' | 'SELL';
  lots: number;
  pnl: number;
}

const MOCK_POSITIONS: MockPosition[] = [
  { pair: 'XAUUSD', type: 'BUY', lots: 5.0, pnl: 850 },
  { pair: 'EURUSD', type: 'SELL', lots: 10.0, pnl: -220 },
  { pair: 'GBPJPY', type: 'BUY', lots: 2.0, pnl: 430 }
];

export default function InteractiveDemo() {
  const [step, setStep] = useState<'start' | 'syncing' | 'synced' | 'logging' | 'analyzing' | 'complete'>('start');
  const [progress, setProgress] = useState(0);
  const [selectedEmotion, setSelectedEmotion] = useState<string>('Calm');
  const [isRevenge, setIsRevenge] = useState(false);
  const [anxietyLevel, setAnxietyLevel] = useState(30);

  const startSync = () => {
    setStep('syncing');
    setProgress(0);
    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          setTimeout(() => setStep('synced'), 400);
          return 100;
        }
        return prev + 10;
      });
    }, 150);
  };

  const saveJournal = () => {
    setStep('analyzing');
    setTimeout(() => {
      setStep('complete');
    }, 2000);
  };

  const restartDemo = () => {
    setStep('start');
    setSelectedEmotion('Calm');
    setIsRevenge(false);
    setAnxietyLevel(30);
  };

  return (
    <section className={styles.demoSection} id="demo">
      <div className={styles.demoWrapper}>
        
        {/* Left Side: Information */}
        <div className={styles.infoCol}>
          <span className={styles.tagLine}>Interactive Experience</span>
          <h2 className={styles.title}>Test-Drive TradeFXBook</h2>
          <p className={styles.desc}>
            See how easily TradeFXBook links with your brokerage and uses AI to inspect your trading psychology. Run the simulator to experience the workflow.
          </p>

          <div className={styles.stepsList}>
            <div className={`${styles.stepItem} ${step !== 'start' ? styles.stepDone : ''}`}>
              <div className={styles.stepNum}>1</div>
              <div>
                <h4 className={styles.stepTitle}>Link Broker Account</h4>
                <p className={styles.stepDesc}>Establish verified MT4/MT5 secure sync credentials.</p>
              </div>
            </div>
            <div className={`${styles.stepItem} ${(step === 'logging' || step === 'analyzing' || step === 'complete') ? styles.stepDone : ''}`}>
              <div className={styles.stepNum}>2</div>
              <div>
                <h4 className={styles.stepTitle}>Log Emotional Context</h4>
                <p className={styles.stepDesc}>Record how you felt during the trade and upload snapshots.</p>
              </div>
            </div>
            <div className={`${styles.stepItem} ${step === 'complete' ? styles.stepDone : ''}`}>
              <div className={styles.stepNum}>3</div>
              <div>
                <h4 className={styles.stepTitle}>Deploy AI Coach Analysis</h4>
                <p className={styles.stepDesc}>AI grades your discipline and detects cognitive bias warnings.</p>
              </div>
            </div>
          </div>
        </div>

        {/* Right Side: Simulator Glass Box */}
        <div className={styles.simulatorCol}>
          <div className={styles.glassTerminal}>
            <div className={styles.terminalHeader}>
              <div className={styles.terminalTitle}>Simulator Connection Portal</div>
              <div className={styles.statusIndicator}>
                <span className={`${styles.statusDot} ${step === 'start' ? '' : styles.statusActive}`} />
                {step === 'start' ? 'Offline' : 'Connected'}
              </div>
            </div>

            <div className={styles.terminalBody}>
              <AnimatePresence mode="wait">
                
                {/* STEP 1: START */}
                {step === 'start' && (
                  <motion.div 
                    key="start"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    className={styles.centerContainer}
                  >
                    <div className={styles.iconCircle}>
                      <Zap size={32} className={styles.pulseIcon} />
                    </div>
                    <h3>Launch Broker Connection</h3>
                    <p className={styles.simulatorHelp}>
                      This simulates connecting your MetaTrader account credentials to extract recent history.
                    </p>
                    <button className={styles.actionBtn} onClick={startSync}>
                      Connect MT5 Account <ChevronRight size={16} />
                    </button>
                  </motion.div>
                )}

                {/* STEP 2: SYNCING */}
                {step === 'syncing' && (
                  <motion.div 
                    key="syncing"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className={styles.centerContainer}
                  >
                    <h3>Establishing MT5 Connection</h3>
                    <span className={styles.pingTime}>ICMarkets-SC-Live // Ping: 14ms</span>
                    
                    {/* Progress loader */}
                    <div className={styles.progressTrack}>
                      <motion.div 
                        className={styles.progressBar}
                        style={{ width: `${progress}%` }}
                      />
                    </div>
                    <span className={styles.percentText}>{progress}% Synced</span>
                  </motion.div>
                )}

                {/* STEP 3: SYNCED / CHOOSE TRADE */}
                {step === 'synced' && (
                  <motion.div 
                    key="synced"
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0 }}
                    className={styles.listContainer}
                  >
                    <div className={styles.successTitleRow}>
                      <CheckCircle2 size={16} className="text-profit" />
                      <span>Sync Success: 3 Open Positions Synced</span>
                    </div>

                    <div className={styles.positionsList}>
                      {MOCK_POSITIONS.map((pos) => (
                        <div key={pos.pair} className={styles.positionItem}>
                          <div className={styles.posMeta}>
                            <span className={pos.type === 'BUY' ? styles.buyTag : styles.sellTag}>
                              {pos.type}
                            </span>
                            <span className={styles.posPair}>{pos.pair}</span>
                            <span className={styles.posLots}>{pos.lots} Lots</span>
                          </div>
                          <span className={pos.pnl > 0 ? 'text-profit' : 'text-loss'}>
                            {pos.pnl > 0 ? `+$${pos.pnl}` : `-$${Math.abs(pos.pnl)}`}
                          </span>
                        </div>
                      ))}
                    </div>

                    <button 
                      className={styles.actionBtn} 
                      onClick={() => setStep('logging')}
                    >
                      Journal Sync History <ChevronRight size={16} />
                    </button>
                  </motion.div>
                )}

                {/* STEP 4: LOGGING EMOTIONS */}
                {step === 'logging' && (
                  <motion.div 
                    key="logging"
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className={styles.journalContainer}
                  >
                    <div className={styles.journalHeader}>
                      <Brain size={18} className={styles.accentIcon} />
                      <span>Trade Psychology Logger</span>
                    </div>

                    {/* Emotion pill grid */}
                    <div className={styles.formSection}>
                      <span className={styles.formLabel}>What was your primary emotional state?</span>
                      <div className={styles.emotionGrid}>
                        {['Calm', 'Fear', 'FOMO', 'Greed'].map((em) => (
                          <button
                            key={em}
                            className={`${styles.emotionOption} ${selectedEmotion === em ? styles.emotionActive : ''}`}
                            onClick={() => setSelectedEmotion(em)}
                          >
                            {em}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Anxiety Slider */}
                    <div className={styles.formSection}>
                      <div className={styles.labelRow}>
                        <span className={styles.formLabel}>Stress / Anxiety Level</span>
                        <span className={styles.monoLabel}>{anxietyLevel}%</span>
                      </div>
                      <input 
                        type="range" 
                        min="0" 
                        max="100" 
                        value={anxietyLevel} 
                        onChange={(e) => setAnxietyLevel(Number(e.target.value))}
                        className={styles.rangeInput}
                      />
                    </div>

                    {/* Revenge trade indicator */}
                    <div className={styles.checkboxRow}>
                      <input 
                        type="checkbox" 
                        id="revenge" 
                        checked={isRevenge}
                        onChange={(e) => setIsRevenge(e.target.checked)}
                        className={styles.checkboxInput}
                      />
                      <label htmlFor="revenge" className={styles.checkboxLabel}>
                        Was this trade an attempt to recover past losses? (Revenge Trade)
                      </label>
                    </div>

                    <button className={styles.actionBtn} onClick={saveJournal}>
                      Submit to AI Coach
                    </button>
                  </motion.div>
                )}

                {/* STEP 5: ANALYZING */}
                {step === 'analyzing' && (
                  <motion.div 
                    key="analyzing"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className={styles.centerContainer}
                  >
                    <div className={styles.pulseGrade}>
                      <Brain size={48} className={styles.coachGlow} />
                    </div>
                    <h3>AI Quant Coach Analyzing...</h3>
                    <p className={styles.simulatorHelp}>
                      Parsing risk management ratios, emotional tags, and consecutive loss profiles.
                    </p>
                  </motion.div>
                )}

                {/* STEP 6: COMPLETE */}
                {step === 'complete' && (
                  <motion.div 
                    key="complete"
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0 }}
                    className={styles.completeContainer}
                  >
                    <div className={styles.gradeContainer}>
                      <div className={`${styles.gradeOutput} ${isRevenge || anxietyLevel > 60 ? styles.gradeLoss : styles.gradeProfit}`}>
                        {isRevenge ? 'D' : anxietyLevel > 60 ? 'C+' : 'A+'}
                      </div>
                      <div>
                        <h3>Psychology Report Generated</h3>
                        <span className={styles.scoreText}>
                          Score: {isRevenge ? '35' : anxietyLevel > 60 ? '68' : '98'}/100
                        </span>
                      </div>
                    </div>

                    {/* AI Feedback alerts */}
                    <div className={styles.aiAlert}>
                      <ShieldCheck size={16} className={styles.alertIcon} />
                      <div className={styles.alertBody}>
                        {isRevenge ? (
                          <span><strong>Revenge Trading Alert:</strong> Trading to recover losses triggers high emotional bias. Tilt Shield has synced and recommended a cooling-off limit.</span>
                        ) : anxietyLevel > 60 ? (
                          <span><strong>FOMO Warning:</strong> High anxiety levels identified. Sizing down by 50% is recommended for the next session.</span>
                        ) : (
                          <span><strong>Excellent Discipline:</strong> Sized correctly and executed with a calm state. No emotional anomalies detected.</span>
                        )}
                      </div>
                    </div>

                    <button className={styles.restartBtn} onClick={restartDemo}>
                      Restart Simulator
                    </button>
                  </motion.div>
                )}
                
              </AnimatePresence>
            </div>
          </div>
        </div>

      </div>
    </section>
  );
}
