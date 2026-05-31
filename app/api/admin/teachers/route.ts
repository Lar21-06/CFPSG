import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';

export async function GET(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user || (session.user as any).role !== 'ADMIN') {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const pending = searchParams.get('pending');

  let sql = `SELECT tp.*, u.name, u.email FROM TeacherProfile tp JOIN User u ON tp.userId = u.id`;
  if (pending === 'true') sql += ` WHERE tp.isApproved = 0`;
  sql += ` ORDER BY u.createdAt DESC`;

  const result = await db.execute(sql, []);
  return NextResponse.json(result.rows);
}
