import { cookies } from 'next/headers';
import type { NextRequest, NextResponse } from 'next/server';
import { getD1, type D1DatabaseLike } from '@/lib/cloudflare';
import type { Profile, ShippingAddress, UserRole } from '@/types/database';

export const SESSION_COOKIE_NAME = 'suichou_session';
const SESSION_TTL_DAYS = 14;
const PBKDF2_ITERATIONS = 100_000;

function toHex(bytes: Uint8Array): string {
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

function fromHex(hex: string): Uint8Array {
  const clean = hex.trim();
  const out = new Uint8Array(clean.length / 2);
  for (let i = 0; i < out.length; i++) {
    out[i] = parseInt(clean.slice(i * 2, i * 2 + 2), 16);
  }
  return out;
}

function constantTimeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

export async function sha256Hex(input: string): Promise<string> {
  const data = new TextEncoder().encode(input);
  const digest = await crypto.subtle.digest('SHA-256', data);
  return toHex(new Uint8Array(digest));
}

export function generateRandomToken(byteLen = 32): string {
  const bytes = new Uint8Array(byteLen);
  crypto.getRandomValues(bytes);
  return toHex(bytes);
}

export function generateId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${generateRandomToken(6)}`;
}

export async function hashPassword(password: string): Promise<string> {
  const salt = new Uint8Array(16);
  crypto.getRandomValues(salt);
  const key = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(password),
    'PBKDF2',
    false,
    ['deriveBits']
  );
  const bits = await crypto.subtle.deriveBits(
    {
      name: 'PBKDF2',
      salt,
      iterations: PBKDF2_ITERATIONS,
      hash: 'SHA-256',
    },
    key,
    256
  );
  return `pbkdf2_sha256$${PBKDF2_ITERATIONS}$${toHex(salt)}$${toHex(new Uint8Array(bits))}`;
}

export async function verifyPassword(password: string, storedHash: string): Promise<boolean> {
  try {
    const parts = storedHash.split('$');
    if (parts.length !== 4 || parts[0] !== 'pbkdf2_sha256') return false;
    const iterations = Number(parts[1]);
    if (!Number.isFinite(iterations) || iterations < 10_000 || iterations > 500_000) return false;
    const salt = fromHex(parts[2]);
    const expectedHex = parts[3];

    const key = await crypto.subtle.importKey(
      'raw',
      new TextEncoder().encode(password),
      'PBKDF2',
      false,
      ['deriveBits']
    );
    const bits = await crypto.subtle.deriveBits(
      {
        name: 'PBKDF2',
        salt: salt.buffer as ArrayBuffer,
        iterations,
        hash: 'SHA-256',
      },
      key,
      256
    );
    const derivedHex = toHex(new Uint8Array(bits));
    return constantTimeEqual(derivedHex, expectedHex);
  } catch {
    return false;
  }
}

export interface D1UserRow {
  id: string;
  email: string;
  password_hash: string;
  full_name: string;
  phone: string;
  avatar_url: string | null;
  role: string;
  email_verified: number;
  is_suspended: number;
  admin_note: string;
  saved_addresses: string;
  last_sign_in_at: string | null;
  created_at: string;
  updated_at: string;
}

export function mapUserRowToProfile(row: D1UserRow): Profile {
  let addresses: ShippingAddress[] = [];
  try {
    const parsed = JSON.parse(row.saved_addresses || '[]');
    if (Array.isArray(parsed)) addresses = parsed as ShippingAddress[];
  } catch {
    addresses = [];
  }
  return {
    id: row.id,
    email: row.email,
    full_name: row.full_name || '',
    phone: row.phone || '',
    avatar_url: row.avatar_url ?? null,
    role: (row.role === 'admin' ? 'admin' : 'customer') as UserRole,
    email_verified: Boolean(row.email_verified),
    is_suspended: Boolean(row.is_suspended),
    admin_note: row.admin_note || '',
    last_sign_in_at: row.last_sign_in_at ?? null,
    saved_addresses: addresses,
    created_at: row.created_at,
  };
}

export async function createD1Session(
  db: D1DatabaseLike,
  userId: string,
  request?: NextRequest
): Promise<string> {
  const rawToken = generateRandomToken(32);
  const tokenHash = await sha256Hex(rawToken);
  const sessionId = generateId('sess');
  const expiresAt = new Date(Date.now() + SESSION_TTL_DAYS * 86400 * 1000).toISOString();
  const ip =
    request?.headers.get('cf-connecting-ip') ||
    request?.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
    null;
  const ua = request?.headers.get('user-agent')?.slice(0, 240) || null;

  await db
    .prepare(
      `INSERT INTO sessions (id, user_id, token_hash, ip_address, user_agent, expires_at)
       VALUES (?, ?, ?, ?, ?, ?)`
    )
    .bind(sessionId, userId, tokenHash, ip, ua, expiresAt)
    .run();

  await db
    .prepare(`UPDATE users SET last_sign_in_at = datetime('now'), updated_at = datetime('now') WHERE id = ?`)
    .bind(userId)
    .run();

  return rawToken;
}

export function attachSessionCookie(response: NextResponse, rawToken: string): void {
  response.cookies.set(SESSION_COOKIE_NAME, rawToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: SESSION_TTL_DAYS * 86400,
  });
}

export function clearSessionCookie(response: NextResponse): void {
  response.cookies.set(SESSION_COOKIE_NAME, '', {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: 0,
  });
}

export async function getSessionUser(): Promise<Profile | null> {
  const db = await getD1();
  if (!db) return null;

  try {
    const cookieStore = await cookies();
    const rawToken = cookieStore.get(SESSION_COOKIE_NAME)?.value;
    if (!rawToken || rawToken.length < 32) return null;

    const tokenHash = await sha256Hex(rawToken);
    const row = await db
      .prepare(
        `SELECT u.*
         FROM sessions s
         INNER JOIN users u ON u.id = s.user_id
         WHERE s.token_hash = ? AND s.expires_at > ?
         LIMIT 1`
      )
      .bind(tokenHash, new Date().toISOString())
      .first<D1UserRow>();

    if (!row || row.is_suspended) return null;
    return mapUserRowToProfile(row);
  } catch {
    return null;
  }
}

export async function revokeCurrentSession(db: D1DatabaseLike): Promise<void> {
  try {
    const cookieStore = await cookies();
    const rawToken = cookieStore.get(SESSION_COOKIE_NAME)?.value;
    if (!rawToken) return;
    const tokenHash = await sha256Hex(rawToken);
    await db.prepare('DELETE FROM sessions WHERE token_hash = ?').bind(tokenHash).run();
  } catch {
    // ignore
  }
}

export async function writeAuditLog(
  db: D1DatabaseLike,
  actorId: string | null,
  actorEmail: string,
  action: string,
  targetType: string,
  targetId: string,
  details: Record<string, unknown> = {}
): Promise<void> {
  try {
    await db
      .prepare(
        `INSERT INTO admin_audit_logs (id, actor_id, actor_email, action, target_type, target_id, details_json, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .bind(
        generateId('log'),
        actorId,
        actorEmail,
        action,
        targetType,
        targetId,
        JSON.stringify(details),
        new Date().toISOString()
      )
      .run();
  } catch {
    // non-fatal audit log write
  }
}
