import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';
import { randomUUID } from 'crypto';

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user || (session.user as any).role !== 'STUDENT') {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { teacherProfileId, rating, comment } = await req.json();
  if (!teacherProfileId || !rating) {
    return NextResponse.json({ error: 'Missing fields' }, { status: 400 });
  }

  const studentId = (session.user as any).id;

  // Check if already reviewed
  const existing = await db.execute(
    'SELECT id FROM Review WHERE studentId = ? AND teacherId = ?',
    [studentId, teacherProfileId]
  );
  if (existing.rows.length > 0) {
    return NextResponse.json({ error: 'Already reviewed' }, { status: 409 });
  }

  const id = randomUUID();
  await db.execute(
    'INSERT INTO Review (id, studentId, teacherId, rating, comment) VALUES (?, ?, ?, ?, ?)',
    [id, studentId, teacherProfileId, rating, comment || null]
  );

  // Recalculate average rating
  const avgResult = await db.execute(
    'SELECT AVG(rating) as avg FROM Review WHERE teacherId = ?',
    [teacherProfileId]
  );
  const avg = (avgResult.rows[0] as any).avg || 0;
  await db.execute(
    'UPDATE TeacherProfile SET rating = ? WHERE id = ?',
    [avg, teacherProfileId]
  );

  return NextResponse.json({ success: true });
}
