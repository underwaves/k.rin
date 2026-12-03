'use client';

import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import type { Profile, ShippingAddress } from '@/types/database';

interface AuthContextValue {
  user: Profile | null;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<{ error?: string }>;
  signUp: (
    email: string,
    password: string,
    fullName: string,
    phone?: string
  ) => Promise<{ error?: string }>;
  updateProfile: (fullName: string, phone: string) => Promise<{ error?: string }>;
  changePassword: (currentPassword: string, newPassword: string) => Promise<{ error?: string }>;
  signOut: () => Promise<void>;
  signOutAllDevices: () => Promise<void>;
  updateSavedAddresses: (addresses: ShippingAddress[]) => Promise<void>;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);

  const refreshProfile = useCallback(async () => {
    try {
      const res = await fetch('/api/auth/me', { cache: 'no-store' });
      if (!res.ok) {
        setUser(null);
        return;
      }
      const data = (await res.json()) as { user?: Profile | null };
      setUser(data.user ?? null);
    } catch {
      setUser(null);
    }
  }, []);

  useEffect(() => {
    let mounted = true;
    refreshProfile().finally(() => {
      if (mounted) setLoading(false);
    });
    return () => {
      mounted = false;
    };
  }, [refreshProfile]);

  const signIn = async (email: string, password: string): Promise<{ error?: string }> => {
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim().toLowerCase(), password }),
      });
      const data = (await res.json()) as { user?: Profile; error?: string };
      if (!res.ok) {
        return { error: data.error || 'เข้าสู่ระบบไม่สำเร็จ' };
      }
      setUser(data.user ?? null);
      return {};
    } catch {
      return { error: 'ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์ได้ กรุณาลองใหม่' };
    }
  };

  const signUp = async (
    email: string,
    password: string,
    fullName: string,
    phone = ''
  ): Promise<{ error?: string }> => {
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: email.trim().toLowerCase(),
          password,
          full_name: fullName.trim(),
          phone: phone.trim(),
        }),
      });
      const data = (await res.json()) as { user?: Profile; error?: string };
      if (!res.ok) {
        return { error: data.error || 'สมัครสมาชิกไม่สำเร็จ' };
      }
      setUser(data.user ?? null);
      return {};
    } catch {
      return { error: 'ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์ได้ กรุณาลองใหม่' };
    }
  };

  const updateProfile = async (
    fullName: string,
    phone: string
  ): Promise<{ error?: string }> => {
    try {
      const res = await fetch('/api/auth/profile', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ full_name: fullName.trim(), phone: phone.trim() }),
      });
      const data = (await res.json()) as { user?: Profile; error?: string };
      if (!res.ok) return { error: data.error || 'บันทึกโปรไฟล์ไม่สำเร็จ' };
      if (data.user) setUser(data.user);
      return {};
    } catch {
      return { error: 'ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์ได้' };
    }
  };

  const changePassword = async (
    currentPassword: string,
    newPassword: string
  ): Promise<{ error?: string }> => {
    try {
      const res = await fetch('/api/auth/profile', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          current_password: currentPassword,
          new_password: newPassword,
        }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) return { error: data.error || 'เปลี่ยนรหัสผ่านไม่สำเร็จ' };
      return {};
    } catch {
      return { error: 'ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์ได้' };
    }
  };

  const signOut = async () => {
    try {
      await fetch('/api/auth/logout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ scope: 'local' }),
      });
    } finally {
      setUser(null);
    }
  };

  const signOutAllDevices = async () => {
    try {
      await fetch('/api/auth/logout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ scope: 'global' }),
      });
    } finally {
      setUser(null);
    }
  };

  const updateSavedAddresses = async (addresses: ShippingAddress[]) => {
    if (!user) return;
    setUser({ ...user, saved_addresses: addresses });
    try {
      const res = await fetch('/api/auth/profile', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ saved_addresses: addresses }),
      });
      if (res.ok) {
        const data = (await res.json()) as { user?: Profile };
        if (data.user) setUser(data.user);
      }
    } catch {
      // ignore network error
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        signIn,
        signUp,
        updateProfile,
        changePassword,
        signOut,
        signOutAllDevices,
        updateSavedAddresses,
        refreshProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
