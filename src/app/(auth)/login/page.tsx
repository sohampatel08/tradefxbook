'use client';
import { useState } from 'react';
import { Mail, Lock, Eye, EyeOff, User, Zap, BarChart3, Brain, Trophy, Loader2 } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/firebase/AuthContext';
import styles from './auth.module.css';

export default function LoginPage() {
  const [showPassword, setShowPassword] = useState(false);
  const [isRegister, setIsRegister] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const { loginWithEmail, registerWithEmail, loginWithGoogle } = useAuth();
  const router = useRouter();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      setError('Please fill in all fields.');
      return;
    }
    setError(null);
    setLoading(true);
    try {
      const { error: loginErr } = await loginWithEmail(email, password);
      if (loginErr) {
        setError(loginErr);
        setLoading(false);
      } else {
        router.push('/dashboard/');
      }
    } catch (err) {
      setError('An unexpected error occurred. Please try again.');
      setLoading(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password || !name) {
      setError('Please fill in all fields.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    setError(null);
    setLoading(true);
    try {
      const { error: regErr } = await registerWithEmail(email, password, name);
      if (regErr) {
        setError(regErr);
        setLoading(false);
      } else {
        router.push('/dashboard/');
      }
    } catch (err) {
      setError('An unexpected error occurred. Please try again.');
      setLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setError(null);
    setLoading(true);
    try {
      const { error: googleErr } = await loginWithGoogle();
      if (googleErr) {
        setError(googleErr);
        setLoading(false);
      } else {
        router.push('/dashboard/');
      }
    } catch (err) {
      setError('Google authentication failed. Please try again.');
      setLoading(false);
    }
  };

  return (
    <div className={styles.authPage}>
      {/* Brand Panel */}
      <div className={styles.brandPanel}>
        <div className={styles.brandBg} />
        <div className={styles.brandContent}>
          <div className={styles.brandLogo}>
            <div className={styles.logoIcon}><span>TFX</span></div>
            <span className={styles.logoText}>TradeFXBook</span>
          </div>
          <h1 className={styles.brandTitle}>Trade Smarter,<br />Not Harder</h1>
          <p className={styles.brandSub}>Join 10,000+ traders using AI-powered insights to improve their trading.</p>
          <div className={styles.brandFeatures}>
            <div className={styles.brandFeature}><BarChart3 size={16} /> Auto MT4/MT5 Sync</div>
            <div className={styles.brandFeature}><Brain size={16} /> AI Analysis</div>
            <div className={styles.brandFeature}><Trophy size={16} /> Community</div>
          </div>
          <div className={styles.brandQuote}>
            <p>&quot;The best trading journal I&apos;ve ever used. The AI insights alone are worth it.&quot;</p>
            <span>— Top G Traders</span>
          </div>
        </div>
      </div>

      {/* Auth Form */}
      <div className={styles.formPanel}>
        <div className={styles.formContainer}>
          {/* Tab Toggle */}
          <div className="tabs" style={{ marginBottom: 32 }}>
            <button 
              className={`tab ${!isRegister ? 'active' : ''}`} 
              onClick={() => {
                setIsRegister(false);
                setError(null);
              }}
              disabled={loading}
            >
              Login
            </button>
            <button 
              className={`tab ${isRegister ? 'active' : ''}`} 
              onClick={() => {
                setIsRegister(true);
                setError(null);
              }}
              disabled={loading}
            >
              Register
            </button>
          </div>

          {error && (
            <div className={styles.errorMessage} style={{
              background: 'rgba(239, 68, 68, 0.1)',
              border: '1px solid rgba(239, 68, 68, 0.2)',
              color: '#EF4444',
              padding: '12px 16px',
              borderRadius: '8px',
              marginBottom: '20px',
              fontSize: '0.875rem'
            }}>
              {error}
            </div>
          )}

          {!isRegister ? (
            /* Login Form */
            <form onSubmit={handleLogin} className="animate-fade-in">
              <h2 style={{ marginBottom: 8 }}>Welcome Back</h2>
              <p className="text-secondary" style={{ marginBottom: 28 }}>Enter your credentials to access your dashboard.</p>

              <div className={styles.formGroup}>
                <label className="input-label">Email</label>
                <div className={styles.inputWrap}>
                  <Mail size={16} className={styles.inputIcon} />
                  <input 
                    className="input-field" 
                    style={{ paddingLeft: 40 }} 
                    type="email" 
                    placeholder="trader@email.com" 
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    disabled={loading}
                  />
                </div>
              </div>

              <div className={styles.formGroup}>
                <label className="input-label">Password</label>
                <div className={styles.inputWrap}>
                  <Lock size={16} className={styles.inputIcon} />
                  <input 
                    className="input-field" 
                    style={{ paddingLeft: 40, paddingRight: 40 }} 
                    type={showPassword ? 'text' : 'password'} 
                    placeholder="••••••••" 
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    disabled={loading}
                  />
                  <button 
                    type="button"
                    className={styles.eyeBtn} 
                    onClick={() => setShowPassword(!showPassword)}
                    disabled={loading}
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              <div className="flex-between" style={{ margin: '12px 0 20px' }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.85rem', color: 'var(--text-secondary)', cursor: 'pointer' }}>
                  <input type="checkbox" style={{ accentColor: 'var(--accent-blue)' }} disabled={loading} /> Remember me
                </label>
                <a href="#" style={{ fontSize: '0.85rem' }}>Forgot password?</a>
              </div>

              <button 
                type="submit" 
                className="btn btn-primary btn-lg" 
                style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}
                disabled={loading}
              >
                {loading ? <Loader2 className="animate-spin" size={18} /> : 'Sign In'}
              </button>

              <div className={styles.divider}>
                <span>or continue with</span>
              </div>

              <button 
                type="button" 
                className={styles.googleBtn} 
                onClick={handleGoogleSignIn}
                disabled={loading}
              >
                <svg width="18" height="18" viewBox="0 0 24 24"><path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" fill="#4285F4"/><path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/><path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/><path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/></svg>
                Sign in with Google
              </button>

              <p style={{ textAlign: 'center', marginTop: 20, fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
                Don&apos;t have an account? <button type="button" onClick={() => setIsRegister(true)} style={{ color: 'var(--accent-blue)', background: 'none', border: 'none', cursor: 'pointer', fontWeight: 600 }} disabled={loading}>Register</button>
              </p>
            </form>
          ) : (
            /* Register Form */
            <form onSubmit={handleRegister} className="animate-fade-in">
              <h2 style={{ marginBottom: 8 }}>Create Account</h2>
              <p className="text-secondary" style={{ marginBottom: 28 }}>Start your trading journal journey today.</p>

              <div className={styles.formGroup}>
                <label className="input-label">Full Name</label>
                <div className={styles.inputWrap}>
                  <User size={16} className={styles.inputIcon} />
                  <input 
                    className="input-field" 
                    style={{ paddingLeft: 40 }} 
                    placeholder="John Doe" 
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                    disabled={loading}
                  />
                </div>
              </div>

              <div className={styles.formGroup}>
                <label className="input-label">Email</label>
                <div className={styles.inputWrap}>
                  <Mail size={16} className={styles.inputIcon} />
                  <input 
                    className="input-field" 
                    style={{ paddingLeft: 40 }} 
                    type="email" 
                    placeholder="trader@email.com" 
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    disabled={loading}
                  />
                </div>
              </div>

              <div className={styles.formGroup}>
                <label className="input-label">Password</label>
                <div className={styles.inputWrap}>
                  <Lock size={16} className={styles.inputIcon} />
                  <input 
                    className="input-field" 
                    style={{ paddingLeft: 40 }} 
                    type="password" 
                    placeholder="Min 6 characters" 
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    disabled={loading}
                  />
                </div>
              </div>

              <div className={styles.formGroup}>
                <label className="input-label">Confirm Password</label>
                <div className={styles.inputWrap}>
                  <Lock size={16} className={styles.inputIcon} />
                  <input 
                    className="input-field" 
                    style={{ paddingLeft: 40 }} 
                    type="password" 
                    placeholder="••••••••" 
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    required
                    disabled={loading}
                  />
                </div>
              </div>

              <label style={{ display: 'flex', alignItems: 'center', gap: 8, margin: '16px 0 20px', fontSize: '0.85rem', color: 'var(--text-secondary)', cursor: 'pointer' }}>
                <input type="checkbox" style={{ accentColor: 'var(--accent-blue)' }} required disabled={loading} />
                I agree to the <a href="#">Terms of Service</a> and <a href="#">Privacy Policy</a>
              </label>

              <button 
                type="submit" 
                className="btn btn-primary btn-lg" 
                style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}
                disabled={loading}
              >
                {loading ? <Loader2 className="animate-spin" size={18} /> : 'Create Account'}
              </button>

              <div className={styles.divider}><span>or continue with</span></div>

              <button 
                type="button" 
                className={styles.googleBtn} 
                onClick={handleGoogleSignIn}
                disabled={loading}
              >
                <svg width="18" height="18" viewBox="0 0 24 24"><path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" fill="#4285F4"/><path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/><path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/><path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/></svg>
                Sign up with Google
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
