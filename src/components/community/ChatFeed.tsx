'use client';

import { useState, useRef, useEffect, FormEvent } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Send } from 'lucide-react';
import styles from './ChatFeed.module.css';

/* ─── Types ─────────────────────────────────────────── */
interface Message {
  id: string;
  sender: string;
  senderInitials: string;
  text: string;
  timestamp: string;
  isSelf: boolean;
}

/* ─── Initial Mock Messages ────────────────────────── */
const INITIAL_MESSAGES: Message[] = [
  {
    id: 'm1',
    sender: 'FX_Sniper',
    senderInitials: 'FS',
    text: 'EURUSD looking like a clean sweep of the Asian session highs. Anyone scaling in?',
    timestamp: '10:35 AM',
    isSelf: false,
  },
  {
    id: 'm2',
    sender: 'BullTrader',
    senderInitials: 'BT',
    text: 'Yeah, just took a small Long position at 1.08250. Strict 8 pip stop loss.',
    timestamp: '10:38 AM',
    isSelf: false,
  },
  {
    id: 'm3',
    sender: 'Soham',
    senderInitials: 'SO',
    text: 'Nice setup. I am sitting on my hands until the London open. Risk management first!',
    timestamp: '10:40 AM',
    isSelf: true,
  },
  {
    id: 'm4',
    sender: 'PipsQueen',
    senderInitials: 'PQ',
    text: 'Good choice, spreads are still a bit wide. Gold is also testing key support at $2330.',
    timestamp: '10:41 AM',
    isSelf: false,
  },
];

/* ─── Component ─────────────────────────────────────── */
export default function ChatFeed() {
  const [messages, setMessages] = useState<Message[]>(INITIAL_MESSAGES);
  const [inputText, setInputText] = useState('');
  const messageAreaRef = useRef<HTMLDivElement>(null);

  // Auto scroll to bottom
  const scrollToBottom = () => {
    if (messageAreaRef.current) {
      messageAreaRef.current.scrollTop = messageAreaRef.current.scrollHeight;
    }
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = (e: FormEvent) => {
    e.preventDefault();
    if (!inputText.trim()) return;

    const time = new Date().toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    });

    const newMessage: Message = {
      id: `m-${Date.now()}`,
      sender: 'Soham',
      senderInitials: 'SO',
      text: inputText.trim(),
      timestamp: time,
      isSelf: true,
    };

    setMessages((prev) => [...prev, newMessage]);
    setInputText('');
  };

  return (
    <div className={styles.container}>
      {/* Header */}
      <div className={styles.header}>
        <div className={styles.titleGroup}>
          <span className={styles.title}>Live Traders Lounge</span>
        </div>
        <div className={styles.statusRow}>
          <span className={styles.pulseDot} />
          Active Chat
        </div>
      </div>

      {/* Messages */}
      <div className={styles.messageArea} ref={messageAreaRef}>
        <AnimatePresence initial={false}>
          {messages.map((msg) => (
            <motion.div
              key={msg.id}
              className={`${styles.messageWrapper} ${
                msg.isSelf ? styles.selfWrapper : styles.otherWrapper
              }`}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
            >
              {/* Avatar */}
              <div className={`${styles.avatar} ${msg.isSelf ? styles.selfAvatar : ''}`}>
                {msg.senderInitials}
              </div>

              {/* Message Bubble Column */}
              <div
                className={`${styles.bubbleContent} ${
                  msg.isSelf ? styles.selfBubbleContent : ''
                }`}
              >
                <div className={styles.meta}>
                  <span className={`${styles.username} ${msg.isSelf ? styles.selfUsername : ''}`}>
                    {msg.sender}
                  </span>
                  <span className={styles.timestamp}>{msg.timestamp}</span>
                </div>
                <div className={`${styles.bubble} ${msg.isSelf ? styles.selfBubble : styles.otherBubble}`}>
                  {msg.text}
                </div>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* Input */}
      <div className={styles.inputArea}>
        <form onSubmit={handleSend} className={styles.form}>
          <div className={styles.inputWrapper}>
            <input
              type="text"
              className={styles.input}
              placeholder="Share your setup..."
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              aria-label="Chat message input"
            />
          </div>
          <button type="submit" className={styles.sendBtn} aria-label="Send message">
            <Send size={16} />
          </button>
        </form>
      </div>
    </div>
  );
}
