import { getD1 } from '@/lib/cloudflare';
import { mapUserRowToProfile, type D1UserRow } from '@/lib/auth-d1';
import { SEED_CATEGORIES, SEED_PRODUCT_TYPES, SEED_SETTINGS } from '@/lib/seed-data';
import type {
  AllSettings,
  Artist,
  AuditLog,
  Category,
  Order,
  OrderItem,
  PaymentSlip,
  Product,
  ProductFile,
  ProductImage,
  ProductType,
  Profile,
  ShippingAddress,
  SocialLink,
  ZoneType,
} from '@/types/database';

function safeJsonParse<T>(raw: string | null | undefined, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export async function getCategories(): Promise<Category[]> {
  const db = await getD1();
  if (!db) return SEED_CATEGORIES;
  try {
    const { results } = await db
      .prepare('SELECT * FROM categories WHERE is_active = 1 ORDER BY sort_order ASC')
      .all<Record<string, unknown>>();
    if (!results.length) return SEED_CATEGORIES;
    return results.map((r) => ({
      id: String(r.id),
      zone: String(r.zone) as ZoneType,
      name_th: String(r.name_th),
      subtitle_th: String(r.subtitle_th || ''),
      description_th: String(r.description_th || ''),
      accent_color: String(r.accent_color || '#2FB584'),
      sort_order: Number(r.sort_order || 0),
      is_active: Boolean(r.is_active),
    }));
  } catch {
    return SEED_CATEGORIES;
  }
}

export async function getProductTypes(includeInactive = false): Promise<ProductType[]> {
  const db = await getD1();
  if (!db) return includeInactive ? SEED_PRODUCT_TYPES : SEED_PRODUCT_TYPES.filter((t) => t.is_active);
  try {
    const sql = includeInactive
      ? 'SELECT * FROM product_types ORDER BY sort_order ASC'
      : 'SELECT * FROM product_types WHERE is_active = 1 ORDER BY sort_order ASC';
    const { results } = await db.prepare(sql).all<Record<string, unknown>>();
    return results.map((r) => ({
      id: String(r.id),
      slug: String(r.slug),
      name_th: String(r.name_th),
      description_th: String(r.description_th || ''),
      icon_name: String(r.icon_name || 'sparkles'),
      is_digital: Boolean(r.is_digital),
      sort_order: Number(r.sort_order || 0),
      is_active: Boolean(r.is_active),
    }));
  } catch {
    return [];
  }
}

export async function getProducts(options?: {
  zone?: ZoneType | 'all';
  typeSlug?: string;
  featured?: boolean;
  includeInactive?: boolean;
}): Promise<Product[]> {
  const db = await getD1();
  if (!db) return [];

  try {
    const conditions: string[] = [];
    const params: unknown[] = [];
    if (!options?.includeInactive) {
      conditions.push('is_active = 1');
    }
    if (options?.zone && options.zone !== 'all') {
      conditions.push('zone = ?');
      params.push(options.zone);
    }
    if (options?.featured) {
      conditions.push('is_featured = 1');
    }

    const whereClause = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
    const [prodRes, typesList, imgRes, fileRes] = await Promise.all([
      db
        .prepare(`SELECT * FROM products ${whereClause} ORDER BY sort_order ASC, created_at DESC`)
        .bind(...params)
        .all<Record<string, unknown>>(),
      getProductTypes(true),
      db
        .prepare('SELECT * FROM product_images ORDER BY sort_order ASC')
        .all<Record<string, unknown>>(),
      db.prepare('SELECT * FROM product_files').all<Record<string, unknown>>(),
    ]);

    const typeMap = new Map<string, ProductType>(typesList.map((t) => [t.id, t]));
    const imgMap = new Map<string, ProductImage[]>();
    for (const img of imgRes.results) {
      const pid = String(img.product_id);
      const arr = imgMap.get(pid) || [];
      arr.push({
        id: String(img.id),
        product_id: pid,
        url: String(img.url),
        alt_text: String(img.alt_text || ''),
        sort_order: Number(img.sort_order || 0),
      });
      imgMap.set(pid, arr);
    }

    const fileMap = new Map<string, ProductFile[]>();
    for (const f of fileRes.results) {
      const pid = String(f.product_id);
      const arr = fileMap.get(pid) || [];
      arr.push({
        id: String(f.id),
        product_id: pid,
        file_name: String(f.file_name),
        storage_path: String(f.storage_path),
        file_size: Number(f.file_size || 0),
        mime_type: String(f.mime_type || 'application/octet-stream'),
      });
      fileMap.set(pid, arr);
    }

    let normalized: Product[] = prodRes.results.map((r) => {
      const id = String(r.id);
      const typeId = r.product_type_id ? String(r.product_type_id) : null;
      return {
        id,
        slug: String(r.slug),
        title: String(r.title),
        subtitle: String(r.subtitle || ''),
        description: String(r.description || ''),
        zone: String(r.zone) as ZoneType,
        product_type_id: typeId,
        product_type: typeId ? (typeMap.get(typeId) ?? null) : null,
        price: Number(r.price || 0),
        stock: Number(r.stock || 0),
        variants: safeJsonParse<string[]>(String(r.variants_json || '[]'), []),
        preorder_start: r.preorder_start ? String(r.preorder_start) : null,
        preorder_end: r.preorder_end ? String(r.preorder_end) : null,
        estimated_ship_date: r.estimated_ship_date ? String(r.estimated_ship_date) : null,
        is_digital: Boolean(r.is_digital),
        is_featured: Boolean(r.is_featured),
        is_active: Boolean(r.is_active),
        sort_order: Number(r.sort_order || 0),
        images: imgMap.get(id) || [],
        files: fileMap.get(id) || [],
        created_at: String(r.created_at || ''),
        updated_at: r.updated_at ? String(r.updated_at) : undefined,
      };
    });

    if (options?.typeSlug) {
      normalized = normalized.filter((p) => p.product_type?.slug === options.typeSlug);
    }
    return normalized;
  } catch {
    return [];
  }
}

export async function getProductBySlug(slug: string): Promise<Product | null> {
  const db = await getD1();
  if (!db) return null;
  try {
    const r = await db
      .prepare('SELECT * FROM products WHERE slug = ? AND is_active = 1 LIMIT 1')
      .bind(slug)
      .first<Record<string, unknown>>();
    if (!r) return null;

    const id = String(r.id);
    const typeId = r.product_type_id ? String(r.product_type_id) : null;
    const [typeRow, imgRes, fileRes] = await Promise.all([
      typeId
        ? db
            .prepare('SELECT * FROM product_types WHERE id = ? LIMIT 1')
            .bind(typeId)
            .first<Record<string, unknown>>()
        : Promise.resolve(null),
      db
        .prepare('SELECT * FROM product_images WHERE product_id = ? ORDER BY sort_order ASC')
        .bind(id)
        .all<Record<string, unknown>>(),
      db
        .prepare('SELECT * FROM product_files WHERE product_id = ?')
        .bind(id)
        .all<Record<string, unknown>>(),
    ]);

    return {
      id,
      slug: String(r.slug),
      title: String(r.title),
      subtitle: String(r.subtitle || ''),
      description: String(r.description || ''),
      zone: String(r.zone) as ZoneType,
      product_type_id: typeId,
      product_type: typeRow
        ? {
            id: String(typeRow.id),
            slug: String(typeRow.slug),
            name_th: String(typeRow.name_th),
            description_th: String(typeRow.description_th || ''),
            icon_name: String(typeRow.icon_name || 'sparkles'),
            is_digital: Boolean(typeRow.is_digital),
            sort_order: Number(typeRow.sort_order || 0),
            is_active: Boolean(typeRow.is_active),
          }
        : null,
      price: Number(r.price || 0),
      stock: Number(r.stock || 0),
      variants: safeJsonParse<string[]>(String(r.variants_json || '[]'), []),
      preorder_start: r.preorder_start ? String(r.preorder_start) : null,
      preorder_end: r.preorder_end ? String(r.preorder_end) : null,
      estimated_ship_date: r.estimated_ship_date ? String(r.estimated_ship_date) : null,
      is_digital: Boolean(r.is_digital),
      is_featured: Boolean(r.is_featured),
      is_active: Boolean(r.is_active),
      sort_order: Number(r.sort_order || 0),
      images: imgRes.results.map((img) => ({
        id: String(img.id),
        product_id: id,
        url: String(img.url),
        alt_text: String(img.alt_text || ''),
        sort_order: Number(img.sort_order || 0),
      })),
      files: fileRes.results.map((f) => ({
        id: String(f.id),
        product_id: id,
        file_name: String(f.file_name),
        storage_path: String(f.storage_path),
        file_size: Number(f.file_size || 0),
        mime_type: String(f.mime_type || 'application/octet-stream'),
      })),
      created_at: String(r.created_at || ''),
      updated_at: r.updated_at ? String(r.updated_at) : undefined,
    };
  } catch {
    return null;
  }
}

export async function getArtists(includeInactive = false): Promise<Artist[]> {
  const db = await getD1();
  if (!db) return [];
  try {
    const sql = includeInactive
      ? 'SELECT * FROM artists ORDER BY sort_order ASC'
      : 'SELECT * FROM artists WHERE is_active = 1 ORDER BY sort_order ASC';
    const [artRes, linkRes] = await Promise.all([
      db.prepare(sql).all<Record<string, unknown>>(),
      db
        .prepare('SELECT * FROM social_links ORDER BY sort_order ASC')
        .all<Record<string, unknown>>(),
    ]);

    const linksByArtist = new Map<string, SocialLink[]>();
    for (const s of linkRes.results) {
      const aid = String(s.artist_id);
      const active = Boolean(s.is_active);
      if (!includeInactive && !active) continue;
      const arr = linksByArtist.get(aid) || [];
      arr.push({
        id: String(s.id),
        artist_id: aid,
        platform: String(s.platform || 'website'),
        label: String(s.label),
        handle: String(s.handle || ''),
        url: String(s.url),
        sort_order: Number(s.sort_order || 0),
        is_active: active,
      });
      linksByArtist.set(aid, arr);
    }

    return artRes.results.map((r) => {
      const id = String(r.id);
      return {
        id,
        name: String(r.name),
        role_title: String(r.role_title || ''),
        bio: String(r.bio || ''),
        avatar_url: r.avatar_url ? String(r.avatar_url) : null,
        owner_type: (r.owner_type === 'shop_owner' ? 'shop_owner' : 'artist') as
          | 'artist'
          | 'shop_owner',
        is_active: Boolean(r.is_active),
        sort_order: Number(r.sort_order || 0),
        social_links: linksByArtist.get(id) || [],
      };
    });
  } catch {
    return [];
  }
}

export async function getAllSettings(): Promise<AllSettings> {
  const db = await getD1();
  if (!db) return SEED_SETTINGS;
  try {
    const { results } = await db
      .prepare('SELECT key, value_json FROM settings')
      .all<{ key: string; value_json: string }>();
    if (!results.length) return SEED_SETTINGS;
    const map = new Map<string, unknown>();
    for (const r of results) {
      map.set(r.key, safeJsonParse(r.value_json, {}));
    }
    return {
      payment: {
        ...SEED_SETTINGS.payment,
        ...(map.get('payment') as Partial<AllSettings['payment']>),
      },
      site_content: {
        ...SEED_SETTINGS.site_content,
        ...(map.get('site_content') as Partial<AllSettings['site_content']>),
      },
      contact: {
        ...SEED_SETTINGS.contact,
        ...(map.get('contact') as Partial<AllSettings['contact']>),
      },
    };
  } catch {
    return SEED_SETTINGS;
  }
}

function hydrateOrders(
  orderRows: Record<string, unknown>[],
  itemRows: Record<string, unknown>[],
  slipRows: Record<string, unknown>[]
): Order[] {
  const itemsByOrder = new Map<string, OrderItem[]>();
  for (const it of itemRows) {
    const oid = String(it.order_id);
    const arr = itemsByOrder.get(oid) || [];
    arr.push({
      id: String(it.id),
      order_id: oid,
      product_id: it.product_id ? String(it.product_id) : null,
      product_title: String(it.product_title),
      product_image: it.product_image ? String(it.product_image) : null,
      zone: String(it.zone) as ZoneType,
      variant_label: it.variant_label ? String(it.variant_label) : null,
      quantity: Number(it.quantity || 1),
      unit_price: Number(it.unit_price || 0),
      is_digital: Boolean(it.is_digital),
    });
    itemsByOrder.set(oid, arr);
  }

  const slipsByOrder = new Map<string, PaymentSlip[]>();
  for (const sl of slipRows) {
    const oid = String(sl.order_id);
    const storagePath = String(sl.storage_path || '');
    const previewUrl =
      storagePath.startsWith('/') || storagePath.startsWith('http') || storagePath.startsWith('data:')
        ? storagePath
        : `/api/media/${storagePath}`;
    const arr = slipsByOrder.get(oid) || [];
    arr.push({
      id: String(sl.id),
      order_id: oid,
      user_id: sl.user_id ? String(sl.user_id) : null,
      storage_path: storagePath,
      preview_url: previewUrl,
      transferred_amount: sl.transferred_amount != null ? Number(sl.transferred_amount) : null,
      transferred_at: sl.transferred_at ? String(sl.transferred_at) : null,
      created_at: String(sl.created_at || ''),
    });
    slipsByOrder.set(oid, arr);
  }

  return orderRows.map((r) => {
    const id = String(r.id);
    return {
      id,
      order_number: String(r.order_number),
      user_id: r.user_id ? String(r.user_id) : null,
      customer_name: String(r.customer_name),
      customer_email: String(r.customer_email || ''),
      customer_phone: String(r.customer_phone || ''),
      shipping_address: safeJsonParse<ShippingAddress>(String(r.shipping_address_json || '{}'), {
        full_name: String(r.customer_name || ''),
        phone: String(r.customer_phone || ''),
        address_line: '',
        subdistrict: '',
        district: '',
        province: '',
        postal_code: '',
      }),
      status: String(r.status) as Order['status'],
      subtotal: Number(r.subtotal || 0),
      shipping_fee: Number(r.shipping_fee || 0),
      total_amount: Number(r.total_amount || 0),
      tracking_number: r.tracking_number ? String(r.tracking_number) : null,
      shipping_carrier: r.shipping_carrier ? String(r.shipping_carrier) : null,
      note: String(r.note || ''),
      admin_note: r.admin_note ? String(r.admin_note) : null,
      items: itemsByOrder.get(id) || [],
      slips: slipsByOrder.get(id) || [],
      created_at: String(r.created_at || ''),
      updated_at: r.updated_at ? String(r.updated_at) : undefined,
    };
  });
}

export async function getOrdersForUser(userId?: string | null): Promise<Order[]> {
  const db = await getD1();
  if (!db || !userId) return [];
  try {
    const [orderRes, itemRes, slipRes] = await Promise.all([
      db
        .prepare('SELECT * FROM orders WHERE user_id = ? ORDER BY created_at DESC')
        .bind(userId)
        .all<Record<string, unknown>>(),
      db
        .prepare(
          `SELECT oi.* FROM order_items oi
           INNER JOIN orders o ON o.id = oi.order_id
           WHERE o.user_id = ?`
        )
        .bind(userId)
        .all<Record<string, unknown>>(),
      db
        .prepare(
          `SELECT ps.* FROM payment_slips ps
           INNER JOIN orders o ON o.id = ps.order_id
           WHERE o.user_id = ?`
        )
        .bind(userId)
        .all<Record<string, unknown>>(),
    ]);
    return hydrateOrders(orderRes.results, itemRes.results, slipRes.results);
  } catch {
    return [];
  }
}

export async function getAllOrdersAdmin(): Promise<Order[]> {
  const db = await getD1();
  if (!db) return [];
  try {
    const [orderRes, itemRes, slipRes] = await Promise.all([
      db.prepare('SELECT * FROM orders ORDER BY created_at DESC').all<Record<string, unknown>>(),
      db.prepare('SELECT * FROM order_items').all<Record<string, unknown>>(),
      db.prepare('SELECT * FROM payment_slips').all<Record<string, unknown>>(),
    ]);
    return hydrateOrders(orderRes.results, itemRes.results, slipRes.results);
  } catch {
    return [];
  }
}

export interface EnrichedUserProfile extends Profile {
  order_count: number;
  total_spent: number;
}

export async function getAllUsersAdmin(): Promise<EnrichedUserProfile[]> {
  const db = await getD1();
  if (!db) return [];
  try {
    const [userRes, statsRes] = await Promise.all([
      db.prepare('SELECT * FROM users ORDER BY created_at DESC').all<D1UserRow>(),
      db
        .prepare(
          `SELECT user_id,
                  COUNT(*) AS order_count,
                  COALESCE(SUM(CASE WHEN status != 'cancelled' THEN total_amount ELSE 0 END), 0) AS total_spent
           FROM orders
           WHERE user_id IS NOT NULL
           GROUP BY user_id`
        )
        .all<{ user_id: string; order_count: number; total_spent: number }>(),
    ]);

    const statMap = new Map(
      statsRes.results.map((s) => [
        s.user_id,
        { order_count: Number(s.order_count || 0), total_spent: Number(s.total_spent || 0) },
      ])
    );

    return userRes.results.map((row) => {
      const profile = mapUserRowToProfile(row);
      const st = statMap.get(profile.id) || { order_count: 0, total_spent: 0 };
      return { ...profile, ...st };
    });
  } catch {
    return [];
  }
}

export async function getAuditLogsAdmin(limit = 30): Promise<AuditLog[]> {
  const db = await getD1();
  if (!db) return [];
  try {
    const { results } = await db
      .prepare('SELECT * FROM admin_audit_logs ORDER BY created_at DESC LIMIT ?')
      .bind(limit)
      .all<Record<string, unknown>>();
    return results.map((r) => ({
      id: String(r.id),
      actor_id: r.actor_id ? String(r.actor_id) : null,
      actor_email: String(r.actor_email || ''),
      action: String(r.action),
      target_type: String(r.target_type || ''),
      target_id: String(r.target_id || ''),
      details: safeJsonParse<Record<string, unknown>>(String(r.details_json || '{}'), {}),
      created_at: String(r.created_at || ''),
    }));
  } catch {
    return [];
  }
}
