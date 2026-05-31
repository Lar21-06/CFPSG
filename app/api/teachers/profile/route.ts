import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';

export async function GET(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user || (session.user as any).role !== 'TEACHER') {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  const userId = (session.user as any).id;
  const result = await db.execute(
    'SELECT * FROM TeacherProfile WHERE userId = ?',
    [userId]
  );
  return NextResponse.json(result.rows[0] || null);
}

export async function PUT(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user || (session.user as any).role !== 'TEACHER') {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  const userId = (session.user as any).id;
  const { bio, phone, subjects, priceRange, photoUrl } = await req.json();

  await db.execute(
    `UPDATE TeacherProfile SET bio=?, phone=?, subjects=?, priceRange=?, photoUrl=?
     WHERE userId=?`,
    [bio, phone, JSON.stringify(subjects), priceRange, photoUrl, userId]
  );
  return NextResponse.json({ success: true });
}
