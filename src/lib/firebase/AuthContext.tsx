'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import { User as FirebaseUser } from 'firebase/auth';
import { auth } from './config';
import { loginWithEmail, registerWithEmail, loginWithGoogle, logout, resetPassword, onAuthChange } from './auth';
import { User } from '../types/trade';
import { getUserProfile, createUserProfile } from './firestore';

interface AuthContextType {
  user: FirebaseUser | null;
  profile: User | null;
  loading: boolean;
  loginWithEmail: typeof loginWithEmail;
  registerWithEmail: typeof registerWithEmail;
  loginWithGoogle: typeof loginWithGoogle;
  logout: typeof logout;
  resetPassword: typeof resetPassword;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [profile, setProfile] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthChange(async (firebaseUser) => {
      setUser(firebaseUser);
      if (firebaseUser) {
        try {
          let userProfile = await getUserProfile(firebaseUser.uid);
          if (!userProfile) {
            // Create a default profile
            userProfile = {
              uid: firebaseUser.uid,
              email: firebaseUser.email || '',
              displayName: firebaseUser.displayName || firebaseUser.email?.split('@')[0] || 'Trader',
              avatarUrl: firebaseUser.photoURL || '',
              plan: 'free',
              planExpiresAt: new Date(Date.now() + 30 * 86400000), // 30 days
              createdAt: new Date(),
              settings: {
                timezone: 'UTC',
                currency: 'USD',
                riskPerTrade: 2,
                defaultChecklist: [
                  'Checked trend direction',
                  'Set stop loss',
                  'Risk within 2%',
                  'Followed trading plan',
                  'Logged emotional state',
                ],
              },
              stats: {
                totalTrades: 0,
                winRate: 0,
                profitFactor: 0,
                totalPnl: 0,
                letterGrade: 'N/A',
                lastGradeDate: new Date(),
              },
              social: {
                friendIds: [],
                isPublicProfile: true,
                bio: 'New trader joining the Lounge',
              },
            };
            await createUserProfile(userProfile);
          }
          setProfile(userProfile);
        } catch (err) {
          console.error('Error fetching or creating user profile:', err);
        }
      } else {
        setProfile(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        loading,
        loginWithEmail,
        registerWithEmail,
        loginWithGoogle,
        logout,
        resetPassword,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
