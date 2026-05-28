'use client';

import { useState, useRef, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Link2, Shield, Lock, WifiOff, Plus, Loader2, Upload, AlertCircle, CheckCircle } from 'lucide-react';
import { useAuth } from '@/lib/firebase/AuthContext';
import { formatCurrency } from '@/lib/utils/calculations';
import { doc, setDoc, Timestamp } from 'firebase/firestore';
import { db } from '@/lib/firebase/config';
import { getAccounts } from '@/lib/firebase/firestore';
import { simulateConnection, generateMockTrades } from '@/lib/mt4/connector';
import { parseHtmlStatement, parseCsvStatement, convertToSchemaTrades } from '@/lib/utils/statementParser';
import { BrokerAccount } from '@/lib/types/trade';
import styles from './connect.module.css';

const brokers = ['IC Markets', 'Pepperstone', 'FTMO', 'Exness', 'XM', 'FBS', 'Tickmill', 'FP Markets', 'RoboForex', 'Other'];

export default function ConnectPage() {
  const router = useRouter();
  const { user } = useAuth();
  
  // Tabs: 'api' or 'file'
  const [activeTab, setActiveTab] = useState<'api' | 'file'>('api');
  
  // Dynamic connected accounts list
  const [accounts, setAccounts] = useState<BrokerAccount[]>([]);
  const [accountsLoading, setAccountsLoading] = useState(true);

  // API Sync Form State
  const [platform, setPlatform] = useState<'MT4' | 'MT5'>('MT5');
  const [broker, setBroker] = useState('');
  const [server, setServer] = useState('');
  const [accountNumber, setAccountNumber] = useState('');
  const [password, setPassword] = useState('');
  const [connecting, setConnecting] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);

  // File Upload State
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [dragOver, setDragOver] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadStatus, setUploadStatus] = useState<{ success: boolean; message: string } | null>(null);

  // Fetch accounts from Firestore
  const loadAccountsList = async () => {
    if (!user) return;
    try {
      setAccountsLoading(true);
      const fetched = await getAccounts(user.uid);
      setAccounts(fetched);
    } catch (err) {
      console.error('Failed to load accounts list:', err);
    } finally {
      setAccountsLoading(false);
    }
  };

  useEffect(() => {
    if (user) {
      loadAccountsList();
    }
  }, [user]);

  // Handle API Connection Submit
  const handleConnectAPI = async () => {
    if (!user) return;
    if (!broker || !server || !accountNumber || !password) {
      setApiError('All fields are required.');
      return;
    }
    setApiError(null);
    setConnecting(true);
    setUploadStatus(null);
    
    try {
      // Step 1: Simulate connection network latency
      const connectionResult = await simulateConnection(server, accountNumber, password);
      if (!connectionResult.success) {
        throw new Error(connectionResult.message || 'Broker connection failed.');
      }

      // Step 2: Generate 10 trades matching the schema in the client context
      const generatedTrades = generateMockTrades(user.uid, accountNumber, 10);

      // Step 3: Loop and save trades locally (signed by the authenticated client session)
      for (const trade of generatedTrades) {
        const tradeDocRef = doc(db, 'trades', trade.id);

        await setDoc(tradeDocRef, {
          ...trade,
          openTime: trade.openTime,
          closeTime: trade.closeTime,
          createdAt: Timestamp.now(),
          updatedAt: Timestamp.now(),
        });
      }

      // Step 4: Write BrokerAccount to Firestore
      const accountDocRef = doc(db, 'accounts', accountNumber);
      const newAccount: Omit<BrokerAccount, 'id'> = {
        userId: user.uid,
        brokerName: broker,
        accountNumber: accountNumber,
        platform: platform,
        serverAddress: server,
        encryptedPassword: '***encrypted***',
        balance: 10000.00,
        equity: 10000.00,
        currency: 'USD',
        leverage: '1:500',
        isConnected: true,
        lastSyncAt: new Date(),
        syncStatus: 'active',
        createdAt: new Date(),
      };

      await setDoc(accountDocRef, {
        ...newAccount,
        id: accountNumber,
        lastSyncAt: Timestamp.now(),
        createdAt: Timestamp.now(),
      });

      setUploadStatus({
        success: true,
        message: `Successfully connected! Imported ${generatedTrades.length} historical trades.`,
      });
      
      // Reload accounts list
      await loadAccountsList();

      setTimeout(() => {
        router.push('/dashboard');
      }, 1500);
    } catch (err: any) {
      setApiError(err.message || 'Connection failed.');
    } finally {
      setConnecting(false);
    }
  };

  // Handle File Upload Select
  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      await processFile(selectedFile);
    }
  };

  // Drag-and-drop triggers
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(true);
  };

  const handleDragLeave = () => {
    setDragOver(false);
  };

  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    const droppedFile = e.dataTransfer.files?.[0];
    if (droppedFile) {
      await processFile(droppedFile);
    }
  };

  // Parse and upload statement to Firestore
  const processFile = async (file: File) => {
    if (!user) return;
    setUploading(true);
    setUploadStatus(null);
    
    const reader = new FileReader();
    reader.onload = async (event) => {
      try {
        const text = event.target?.result as string;
        let parsed = [];
        
        if (file.name.endsWith('.csv')) {
          parsed = parseCsvStatement(text);
        } else if (file.name.endsWith('.html') || file.name.endsWith('.htm')) {
          parsed = parseHtmlStatement(text);
        } else {
          throw new Error('Unsupported file extension. Please upload a .html, .htm, or .csv statement.');
        }
        
        if (parsed.length === 0) {
          throw new Error('Could not parse any valid trades. Ensure this is an MT4/MT5 report.');
        }
        
        const platformType = file.name.endsWith('.csv') ? 'manual' : (text.toLowerCase().includes('metatrader 4') ? 'MT4' : 'MT5');
        const schemaTrades = convertToSchemaTrades(parsed, user.uid, `import-${platformType.toLowerCase()}`);
        
        // Loop and write trades to Firestore
        let count = 0;
        for (const trade of schemaTrades) {
          const tradeDocRef = doc(db, 'trades', trade.id);
          // Convert JS dates to Firestore Timestamps for schema compliance
          await setDoc(tradeDocRef, {
            ...trade,
            openTime: Timestamp.fromDate(new Date(trade.openTime)),
            closeTime: Timestamp.fromDate(new Date(trade.closeTime)),
            createdAt: Timestamp.now(),
            updatedAt: Timestamp.now(),
          });
          count++;
        }
        
        // Also register an account record for this import
        const accountId = `import-${platformType.toLowerCase()}-${Date.now().toString().slice(-6)}`;
        const accountDocRef = doc(db, 'accounts', accountId);
        await setDoc(accountDocRef, {
          id: accountId,
          userId: user.uid,
          brokerName: file.name.slice(0, 15),
          accountNumber: 'Manual Import',
          platform: platformType === 'manual' ? 'manual' : platformType,
          serverAddress: 'Imported File',
          encryptedPassword: '',
          balance: 0,
          equity: 0,
          currency: 'USD',
          leverage: 'N/A',
          isConnected: true,
          lastSyncAt: Timestamp.now(),
          syncStatus: 'active',
          createdAt: Timestamp.now(),
        });

        setUploadStatus({
          success: true,
          message: `Successfully imported ${count} trades from your ${file.name} statement!`,
        });
        
        // Reload list
        await loadAccountsList();

        setTimeout(() => {
          router.push('/dashboard');
        }, 1500);
      } catch (err: any) {
        setUploadStatus({
          success: false,
          message: err.message || 'Failed to process statement file.',
        });
      } finally {
        setUploading(false);
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className={styles.connect}>
      <div className="page-header">
        <h2 className="page-title">Connect Your Broker</h2>
      </div>

      <p className="text-secondary" style={{ marginBottom: 24, maxWidth: 600 }}>
        Sync your MT4/MT5 trades dynamically. Connect directly using investor passwords, or upload your historical statements manually.
      </p>

      {/* Security Info */}
      <div className={styles.securityBadge}>
        <Lock size={20} style={{ color: 'var(--accent-green)' }} />
        <div>
          <strong style={{ color: 'var(--accent-green)' }}>Bank-Level Security</strong>
          <p className="text-muted" style={{ fontSize: '0.8rem', marginTop: 2 }}>
            Read-Only Access — We can never execute, edit, or close transactions on your account.
          </p>
        </div>
        <Shield size={24} style={{ color: 'var(--accent-green)', opacity: 0.5 }} />
      </div>

      {/* Tabs selection */}
      <div className={styles.tabHeader}>
        <button
          className={`${styles.tabBtn} ${activeTab === 'api' ? styles.tabBtnActive : ''}`}
          onClick={() => {
            setActiveTab('api');
            setUploadStatus(null);
            setApiError(null);
          }}
        >
          Sync API (Automatic)
        </button>
        <button
          className={`${styles.tabBtn} ${activeTab === 'file' ? styles.tabBtnActive : ''}`}
          onClick={() => {
            setActiveTab('file');
            setUploadStatus(null);
            setApiError(null);
          }}
        >
          Upload Statement (Manual)
        </button>
      </div>

      {/* API connection tab */}
      {activeTab === 'api' && (
        <div className={`glass-card-static ${styles.formCard}`}>
          <h4 style={{ marginBottom: 20 }}>Sync Metatrader API</h4>
          
          {/* Platform Toggle */}
          <div style={{ marginBottom: 20 }}>
            <label className="input-label">Platform</label>
            <div className="tabs" style={{ width: 200 }}>
              <button className={`tab ${platform === 'MT4' ? 'active' : ''}`} onClick={() => setPlatform('MT4')}>MT4</button>
              <button className={`tab ${platform === 'MT5' ? 'active' : ''}`} onClick={() => setPlatform('MT5')}>MT5</button>
            </div>
          </div>

          <div className={styles.formGrid}>
            <div className={styles.formGroup}>
              <label className="input-label">Broker Name</label>
              <select className="input-field" value={broker} onChange={e => setBroker(e.target.value)}>
                <option value="">Select broker...</option>
                {brokers.map(b => <option key={b} value={b}>{b}</option>)}
              </select>
            </div>

            <div className={styles.formGroup}>
              <label className="input-label">Server Address</label>
              <input
                className="input-field"
                placeholder="e.g., ICMarkets-Demo01"
                value={server}
                onChange={e => setServer(e.target.value)}
              />
            </div>

            <div className={styles.formGroup}>
              <label className="input-label">Account Number</label>
              <input
                className="input-field"
                type="number"
                placeholder="12345678"
                value={accountNumber}
                onChange={e => setAccountNumber(e.target.value)}
              />
            </div>

            <div className={styles.formGroup}>
              <label className="input-label">Investor Password (Read-Only)</label>
              <input
                className="input-field"
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={e => setPassword(e.target.value)}
              />
            </div>
          </div>

          {apiError && (
            <div className={styles.errorText} style={{ display: 'flex', alignItems: 'center', gap: 6, color: 'var(--accent-red)' }}>
              <AlertCircle size={16} /> {apiError}
            </div>
          )}

          {uploadStatus?.success && (
            <div className={styles.successText} style={{ display: 'flex', alignItems: 'center', gap: 6, color: 'var(--accent-green)' }}>
              <CheckCircle size={16} /> {uploadStatus.message}
            </div>
          )}

          <button className="btn btn-primary btn-lg" style={{ width: '100%', marginTop: 20 }} onClick={handleConnectAPI} disabled={connecting}>
            {connecting ? <><Loader2 size={18} className={styles.spinning} /> Connecting Broker...</> : <><Link2 size={18} /> Sync Account</>}
          </button>
        </div>
      )}

      {/* File statement uploader tab */}
      {activeTab === 'file' && (
        <div className={`glass-card-static ${styles.formCard}`}>
          <h4 style={{ marginBottom: 12 }}>Import Account Statement</h4>
          <p className="text-secondary" style={{ fontSize: '0.85rem', marginBottom: 20 }}>
            Export your history report from MT4/MT5 (Terminal ➔ Account History ➔ Right Click ➔ "Save as Report") and upload the HTML file below.
          </p>

          <input
            type="file"
            ref={fileInputRef}
            className={styles.fileInput}
            accept=".html,.htm,.csv"
            onChange={handleFileChange}
          />

          <div
            className={`${styles.uploadArea} ${dragOver ? styles.uploadAreaActive : ''}`}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
          >
            <Upload size={32} className={styles.uploadIcon} />
            <strong>Drag & Drop your Statement file</strong>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: 4 }}>
              Supports MT4/MT5 HTML reports or standard CSV history logs
            </span>
          </div>

          {uploading && (
            <div style={{ display: 'flex', justifyContent: 'center', padding: '10px' }}>
              <Loader2 size={24} className={styles.spinning} style={{ color: 'var(--accent-blue)' }} />
              <span style={{ marginLeft: 8, color: 'var(--text-secondary)' }}>Parsing and saving trades to Firestore...</span>
            </div>
          )}

          {uploadStatus && (
            <div
              className={uploadStatus.success ? styles.successText : styles.errorText}
              style={{ display: 'flex', alignItems: 'center', gap: 6, justifyContent: 'center' }}
            >
              {uploadStatus.success ? <CheckCircle size={16} /> : <AlertCircle size={16} />}
              {uploadStatus.message}
            </div>
          )}
        </div>
      )}

      {/* Connected Accounts */}
      <div style={{ marginTop: 32 }}>
        <h4 style={{ marginBottom: 16 }}>Connected Accounts</h4>
        <div className={styles.accountList}>
          {accountsLoading ? (
            <div style={{ display: 'flex', justifyContent: 'center', padding: '20px', width: '100%' }}>
              <Loader2 className={styles.spinning} size={24} style={{ color: 'var(--accent-blue)' }} />
            </div>
          ) : accounts.length === 0 ? (
            <div className="text-secondary" style={{ padding: '24px', textAlign: 'center', fontSize: '0.9rem', gridColumn: '1 / -1', background: 'var(--bg-card)', borderRadius: 'var(--radius-lg)', border: '1px dashed var(--border-light)' }}>
              No linked accounts found. Link your first broker account above to display sync connections.
            </div>
          ) : (
            accounts.map(acc => {
              const lastSync = acc.lastSyncAt 
                ? ((acc.lastSyncAt as any).toDate ? (acc.lastSyncAt as any).toDate() : new Date(acc.lastSyncAt)) 
                : new Date();
              const minsAgo = Math.max(0, Math.floor((Date.now() - lastSync.getTime()) / 60000));
              
              return (
                <div key={acc.id} className={`glass-card-static ${styles.accountCard}`}>
                  <div className={styles.accountHeader}>
                    <div className="flex-row">
                      <div className={styles.brokerIcon}>{acc.platform}</div>
                      <div>
                        <strong>{acc.brokerName}</strong>
                        <p className="text-muted" style={{ fontSize: '0.8rem' }}>Account #{acc.accountNumber}</p>
                      </div>
                    </div>
                    <div className="live-indicator">
                      {acc.isConnected ? <><div className="live-dot" /> Connected</> : <><WifiOff size={12} /> Disconnected</>}
                    </div>
                  </div>
                  <div className={styles.accountStats}>
                    <div><span className="text-muted">Balance</span><span className="text-mono" style={{ fontWeight: 600 }}>{formatCurrency(acc.balance)}</span></div>
                    <div><span className="text-muted">Equity</span><span className="text-mono" style={{ fontWeight: 600 }}>{formatCurrency(acc.equity)}</span></div>
                    <div><span className="text-muted">Leverage</span><span>{acc.leverage}</span></div>
                    <div><span className="text-muted">Last Sync</span><span>{minsAgo === 0 ? 'Just now' : `${minsAgo} min ago`}</span></div>
                  </div>
                  <div className="flex-between" style={{ marginTop: 12 }}>
                    <button className="btn btn-ghost btn-sm" onClick={loadAccountsList}>Sync Now</button>
                    <button className="btn btn-ghost btn-sm" style={{ color: 'var(--accent-red)', borderColor: 'rgba(239,68,68,0.3)' }}>Disconnect</button>
                  </div>
                </div>
              );
            })
          )}

          {/* Add Another */}
          <div className={styles.addCard} onClick={() => setActiveTab('api')}>
            <Plus size={24} />
            <span>Add Another Account</span>
            <span className="text-muted" style={{ fontSize: '0.75rem' }}>Pro: 3 accounts · Elite: Unlimited</span>
          </div>
        </div>
      </div>
    </div>
  );
}
