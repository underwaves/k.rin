import { getCloudflareContext } from '@opennextjs/cloudflare';

/**
 * Minimal Cloudflare D1 & R2 TypeScript interfaces (compatible with @cloudflare/workers-types
 * without requiring global ambient conflicts with DOM types).
 */
export interface D1PreparedStatementLike {
  bind(...values: unknown[]): D1PreparedStatementLike;
  first<T = Record<string, unknown>>(colName?: string): Promise<T | null>;
  all<T = Record<string, unknown>>(): Promise<{ results: T[]; success: boolean }>;
  run(): Promise<{ success: boolean; meta?: Record<string, unknown> }>;
}

export interface D1DatabaseLike {
  prepare(query: string): D1PreparedStatementLike;
  batch<T = unknown>(statements: D1PreparedStatementLike[]): Promise<T[]>;
}

export interface R2ObjectBodyLike {
  key: string;
  size: number;
  etag?: string;
  httpMetadata?: {
    contentType?: string;
    cacheControl?: string;
    contentDisposition?: string;
  };
  arrayBuffer(): Promise<ArrayBuffer>;
  body: ReadableStream<Uint8Array>;
}

export interface R2BucketLike {
  put(
    key: string,
    value: ArrayBuffer | ArrayBufferView | string | ReadableStream,
    options?: {
      httpMetadata?: {
        contentType?: string;
        cacheControl?: string;
        contentDisposition?: string;
      };
      customMetadata?: Record<string, string>;
    }
  ): Promise<unknown>;
  get(key: string): Promise<R2ObjectBodyLike | null>;
  delete(key: string): Promise<void>;
}

export interface SuichouCfEnv {
  DB?: D1DatabaseLike;
  MEDIA?: R2BucketLike;
  RESEND_API_KEY?: string;
  EMAIL_FROM?: string;
}

export async function getCfEnv(): Promise<SuichouCfEnv | null> {
  try {
    const ctx = await getCloudflareContext({ async: true });
    return (ctx?.env as unknown as SuichouCfEnv) || null;
  } catch {
    return null;
  }
}

export async function getD1(): Promise<D1DatabaseLike | null> {
  const env = await getCfEnv();
  return env?.DB ?? null;
}

export async function getR2(): Promise<R2BucketLike | null> {
  const env = await getCfEnv();
  return env?.MEDIA ?? null;
}
