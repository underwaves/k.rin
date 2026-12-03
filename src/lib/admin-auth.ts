import { getD1 } from '@/lib/cloudflare';
import { getSessionUser } from '@/lib/auth-d1';

export async function requireAdminApi(): Promise<
  | { authorized: true; userId: string; email: string }
  | { authorized: false; error: string; status: number }
> {
  const db = await getD1();
  if (!db) {
    return {
      authorized: false,
      error: 'ไม่สามารถเชื่อมต่อฐานข้อมูล Cloudflare D1 ได้',
      status: 503,
    };
  }

  const user = await getSessionUser();
  if (!user) {
    return { authorized: false, error: 'กรุณาเข้าสู่ระบบก่อนดำเนินการ', status: 401 };
  }

  if (user.role !== 'admin' || user.is_suspended) {
    return {
      authorized: false,
      error: 'เฉพาะผู้ดูแลระบบที่มีสถานะปกติเท่านั้นที่ดำเนินการส่วนนี้ได้',
      status: 403,
    };
  }

  return { authorized: true, userId: user.id, email: user.email };
}
