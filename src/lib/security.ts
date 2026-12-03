import { NextRequest } from 'next/server';

/**
 * ตรวจสอบ CSRF ด้วย Origin / Referer / Sec-Fetch-Site สำหรับคำขอ mutating (POST/PATCH/DELETE)
 */
export function verifySameOrigin(request: NextRequest): boolean {
  const host = request.headers.get('host');
  if (!host) return false;

  const secFetchSite = request.headers.get('sec-fetch-site');
  if (secFetchSite && secFetchSite !== 'same-origin' && secFetchSite !== 'same-site' && secFetchSite !== 'none') {
    return false;
  }

  const origin = request.headers.get('origin');
  if (origin) {
    try {
      return new URL(origin).host === host;
    } catch {
      return false;
    }
  }

  const referer = request.headers.get('referer');
  if (referer) {
    try {
      return new URL(referer).host === host;
    } catch {
      return false;
    }
  }

  // ยอมรับเฉพาะคำขอที่ไม่ใช่ cross-site browser (เช่น server-side หรือ curl same-host)
  return secFetchSite === 'same-origin' || !secFetchSite;
}

export function sanitizePlainText(input: string, maxLength = 2000): string {
  return input
    .replace(/[<>]/g, '')
    .trim()
    .slice(0, maxLength);
}

/**
 * Rate Limiter แบบ Sliding Window เบาๆ ต่อ Isolate (ช่วยป้องกัน Brute-force / Spam)
 * แนะนำเปิด Cloudflare Rate Limiting Rule เสริมบน Edge เพื่อครอบคลุมทุก POP
 */
const rateBuckets = new Map<string, { count: number; resetAt: number }>();

export function checkRateLimit(
  key: string,
  limit = 20,
  windowMs = 60_000
): { allowed: boolean; retryAfterSec: number } {
  const now = Date.now();
  const entry = rateBuckets.get(key);

  if (!entry || entry.resetAt <= now) {
    rateBuckets.set(key, { count: 1, resetAt: now + windowMs });
    if (rateBuckets.size > 500) {
      for (const [k, v] of rateBuckets.entries()) {
        if (v.resetAt <= now) rateBuckets.delete(k);
      }
    }
    return { allowed: true, retryAfterSec: 0 };
  }

  if (entry.count >= limit) {
    return {
      allowed: false,
      retryAfterSec: Math.max(1, Math.ceil((entry.resetAt - now) / 1000)),
    };
  }

  entry.count += 1;
  return { allowed: true, retryAfterSec: 0 };
}

export function getClientIp(request: NextRequest): string {
  return (
    request.headers.get('cf-connecting-ip') ||
    request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
    'unknown'
  );
}

/**
 * ตรวจความแข็งแรงของรหัสผ่าน (ใช้ร่วมกันทั้ง Client และ Server)
 */
export function evaluatePasswordStrength(password: string): {
  score: 0 | 1 | 2 | 3 | 4;
  label: string;
  checks: {
    minLength: boolean;
    hasLetter: boolean;
    hasNumber: boolean;
    hasUpperOrSymbol: boolean;
  };
} {
  const checks = {
    minLength: password.length >= 8,
    hasLetter: /[a-zA-Z]/.test(password),
    hasNumber: /\d/.test(password),
    hasUpperOrSymbol: /[A-Z!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?]/.test(password),
  };
  const passed = Object.values(checks).filter(Boolean).length as 0 | 1 | 2 | 3 | 4;
  const labels: Record<0 | 1 | 2 | 3 | 4, string> = {
    0: 'อ่อนมาก',
    1: 'อ่อน',
    2: 'ปานกลาง',
    3: 'แข็งแรงดี',
    4: 'ปลอดภัยสูงมาก',
  };
  return { score: passed, label: labels[passed], checks };
}
