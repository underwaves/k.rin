'use client';

import React, { createContext, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import type { CartItem } from '@/types/database';

interface CartContextValue {
  items: CartItem[];
  isDrawerOpen: boolean;
  setDrawerOpen: (open: boolean) => void;
  addItem: (item: CartItem) => void;
  updateQuantity: (productId: string, variant: string | undefined, quantity: number) => void;
  removeItem: (productId: string, variant?: string) => void;
  clearCart: () => void;
  totalCount: number;
  subtotal: number;
  hasPhysicalItems: boolean;
}

const CartContext = createContext<CartContextValue | null>(null);
const LEGACY_STORAGE_KEY = 'phutdakfan_cart_v1';
const STORAGE_PREFIX = 'suichou_cart_v2:';

function readStoredCart(key: string): CartItem[] {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as CartItem[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function mergeCartItems(base: CartItem[], incoming: CartItem[]): CartItem[] {
  const result = [...base];
  for (const item of incoming) {
    const idx = result.findIndex(
      (i) => i.productId === item.productId && (i.variant || '') === (item.variant || '')
    );
    if (idx > -1) {
      const mergedQty = Math.min(result[idx].quantity + item.quantity, item.maxStock || 99);
      result[idx] = { ...result[idx], quantity: mergedQty };
    } else {
      result.push(item);
    }
  }
  return result;
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const { user, loading: authLoading } = useAuth();
  const [items, setItems] = useState<CartItem[]>([]);
  const [isDrawerOpen, setDrawerOpen] = useState(false);
  const [loadedKey, setLoadedKey] = useState<string | null>(null);
  const prevUserIdRef = useRef<string | null | undefined>(undefined);

  const userId = user?.id ?? null;
  const ownerKey = userId ? `${STORAGE_PREFIX}${userId}` : `${STORAGE_PREFIX}guest`;

  // แยกตะกร้าตามบัญชีผู้ใช้ และล้างตะกร้าทันทีเมื่อออกจากระบบ
  useEffect(() => {
    if (authLoading) return;

    const prevUserId = prevUserIdRef.current;
    prevUserIdRef.current = userId;

    try {
      // ลบคีย์เก่าที่ไม่แยกบัญชี เพื่อไม่ให้สินค้าค้างหลังออกจากระบบ
      localStorage.removeItem(LEGACY_STORAGE_KEY);

      // กรณีเพิ่งกดออกจากระบบ (เคยล็อกอินอยู่ -> กลายเป็นไม่ล็อกอิน)
      if (prevUserId && !userId) {
        localStorage.removeItem(`${STORAGE_PREFIX}guest`);
        setItems([]);
        setDrawerOpen(false);
        setLoadedKey(ownerKey);
        return;
      }

      // กรณีเพิ่งล็อกอินเข้ามา (จาก guest -> user): รวมสินค้าที่หยิบตอนเป็น guest เข้าตะกร้าบัญชีนี้แล้วล้าง guest
      if (prevUserId === null && userId) {
        const guestItems = readStoredCart(`${STORAGE_PREFIX}guest`);
        const userItems = readStoredCart(ownerKey);
        const merged = guestItems.length > 0 ? mergeCartItems(userItems, guestItems) : userItems;
        localStorage.removeItem(`${STORAGE_PREFIX}guest`);
        localStorage.setItem(ownerKey, JSON.stringify(merged));
        setItems(merged);
        setLoadedKey(ownerKey);
        return;
      }

      // โหลดตะกร้าของบัญชีปัจจุบัน (หรือ guest)
      setItems(readStoredCart(ownerKey));
      setLoadedKey(ownerKey);
    } catch {
      setItems([]);
      setLoadedKey(ownerKey);
    }
  }, [authLoading, userId, ownerKey]);

  // บันทึกลง storage เฉพาะเมื่อ loadedKey ตรงกับบัญชีปัจจุบันเท่านั้น (กันการเขียนทับข้ามบัญชี)
  useEffect(() => {
    if (authLoading || loadedKey !== ownerKey) return;
    try {
      if (items.length === 0) {
        localStorage.removeItem(ownerKey);
      } else {
        localStorage.setItem(ownerKey, JSON.stringify(items));
      }
    } catch {
      // ignore storage quota errors
    }
  }, [items, authLoading, loadedKey, ownerKey]);

  const addItem = (incoming: CartItem) => {
    setItems((prev) => {
      const idx = prev.findIndex(
        (i) => i.productId === incoming.productId && (i.variant || '') === (incoming.variant || '')
      );
      if (idx > -1) {
        const next = [...prev];
        const target = next[idx];
        const newQty = Math.min(target.quantity + incoming.quantity, incoming.maxStock || 99);
        next[idx] = { ...target, quantity: newQty };
        return next;
      }
      return [...prev, incoming];
    });
  };

  const updateQuantity = (productId: string, variant: string | undefined, quantity: number) => {
    setItems((prev) => {
      if (quantity <= 0) {
        return prev.filter(
          (i) => !(i.productId === productId && (i.variant || '') === (variant || ''))
        );
      }
      return prev.map((i) =>
        i.productId === productId && (i.variant || '') === (variant || '')
          ? { ...i, quantity: Math.min(quantity, i.maxStock || 99) }
          : i
      );
    });
  };

  const removeItem = (productId: string, variant?: string) => {
    setItems((prev) =>
      prev.filter((i) => !(i.productId === productId && (i.variant || '') === (variant || '')))
    );
  };

  const clearCart = () => setItems([]);

  const value = useMemo<CartContextValue>(() => {
    const totalCount = items.reduce((acc, i) => acc + i.quantity, 0);
    const subtotal = items.reduce((acc, i) => acc + i.price * i.quantity, 0);
    const hasPhysicalItems = items.some((i) => !i.isDigital);
    return {
      items,
      isDrawerOpen,
      setDrawerOpen,
      addItem,
      updateQuantity,
      removeItem,
      clearCart,
      totalCount,
      subtotal,
      hasPhysicalItems,
    };
  }, [items, isDrawerOpen]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
}
