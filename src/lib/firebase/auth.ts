/**
 * Firebase Authentication Service
 * Handles sign-up, login, Google OAuth, and session management.
 */

import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signInWithPopup,
  GoogleAuthProvider,
  signOut,
  onAuthStateChanged,
  updateProfile,
  sendPasswordResetEmail,
  User as FirebaseUser,
} from 'firebase/auth';
import { doc, getDoc, setDoc, Timestamp } from 'firebase/firestore';
import { auth, db } from './config';
import { User as SchemaUser } from '../../types/schema';

const googleProvider = new GoogleAuthProvider();

/* ─── Helper: Parse Firebase Auth Errors ─────────────── */
function parseAuthError(error: any): string {
  const code = error?.code;
  switch (code) {
    case 'auth/wrong-password':
    case 'auth/invalid-credential':
      return 'Invalid email or password.';
    case 'auth/user-not-found':
      return 'No account found with this email.';
    case 'auth/email-already-in-use':
      return 'This email is already in use.';
    case 'auth/weak-password':
      return 'Password must be at least 6 characters.';
    case 'auth/invalid-email':
      return 'Invalid email address format.';
    case 'auth/popup-closed-by-user':
      return 'Sign-in popup was closed before completion.';
    default:
      return error?.message || 'Authentication operation failed.';
  }
}

/* ─── Helper: Initialize Default User in Firestore ──── */
async function initializeUserDoc(firebaseUser: FirebaseUser, displayName: string): Promise<void> {
  const userRef = doc(db, 'users', firebaseUser.uid);
  const defaultProfile: SchemaUser = {
    uid: firebaseUser.uid,
    email: firebaseUser.email || '',
    displayName: displayName || firebaseUser.email?.split('@')[0] || 'Trader',
    plan: 'free',
    settings: {
      currency: 'USD',
      riskPerTrade: 2,
    },
    stats: {
      winRate: 0,
      profitFactor: 0,
      letterGrade: 'N/A',
    },
    createdAt: Timestamp.now(),
  };
  await setDoc(userRef, defaultProfile);
}

/* ─── Auth Handlers ──────────────────────────────────── */

/**
 * Register with email and password, creating a Firestore profile
 */
export async function registerWithEmail(
  email: string,
  password: string,
  displayName: string
): Promise<{ user: FirebaseUser | null; error: string | null }> {
  try {
    const credential = await createUserWithEmailAndPassword(auth, email, password);
    if (credential.user) {
      await updateProfile(credential.user, { displayName });
      // Create Firestore profile
      await initializeUserDoc(credential.user, displayName);
    }
    return { user: credential.user, error: null };
  } catch (error) {
    return { user: null, error: parseAuthError(error) };
  }
}

/**
 * Sign in with email and password
 */
export async function loginWithEmail(
  email: string,
  password: string
): Promise<{ user: FirebaseUser | null; error: string | null }> {
  try {
    const credential = await signInWithEmailAndPassword(auth, email, password);
    return { user: credential.user, error: null };
  } catch (error) {
    return { user: null, error: parseAuthError(error) };
  }
}

/**
 * Sign in with Google OAuth, checking and initializing Firestore profile
 */
export async function loginWithGoogle(): Promise<{ user: FirebaseUser | null; error: string | null }> {
  try {
    const credential = await signInWithPopup(auth, googleProvider);
    if (credential.user) {
      // Ensure Firestore user document exists
      const userRef = doc(db, 'users', credential.user.uid);
      const userSnap = await getDoc(userRef);
      if (!userSnap.exists()) {
        await initializeUserDoc(credential.user, credential.user.displayName || '');
      }
    }
    return { user: credential.user, error: null };
  } catch (error) {
    return { user: null, error: parseAuthError(error) };
  }
}

/**
 * Sign out
 */
export async function logout(): Promise<void> {
  await signOut(auth);
}

/**
 * Send password reset email
 */
export async function resetPassword(email: string): Promise<{ success: boolean; error: string | null }> {
  try {
    await sendPasswordResetEmail(auth, email);
    return { success: true, error: null };
  } catch (error) {
    return { success: false, error: parseAuthError(error) };
  }
}

/**
 * Listen for auth state changes
 */
export function onAuthChange(callback: (user: FirebaseUser | null) => void): () => void {
  return onAuthStateChanged(auth, callback);
}

/**
 * Get current user
 */
export function getCurrentUser(): FirebaseUser | null {
  return auth.currentUser;
}
