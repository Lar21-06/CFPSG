import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';
import { randomUUID } from 'crypto';

export async function GET(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  const userId = (session.user as any).id;
  const role = (session.user as any).role;

  let result;
  if (role === 'STUDENT') {
    result = await db.execute(
      `SELECT er.*, u.name as teacherName, tp.photoUrl, tp.subjects
       FROM EnrollmentRequest er
       JOIN User u ON er.teacherId = u.id
       JOIN TeacherProfile tp ON tp.userId = u.id
       WHERE er.studentId = ?
       ORDER BY er.createdAt DESC`,
      [userId]
    );
  } else if (role === 'TEACHER') {
    result = await db.execute(
      `SELECT er.*, u.name as studentName, u.email as studentEmail
       FROM EnrollmentRequest er
       JOIN User u ON er.studentId = u.id
       WHERE er.teacherId = ?
       ORDER BY er.createdAt DESC`,
      [userId]
    );
  } else if (role === 'ADMIN') {
    result = await db.execute(
      `SELECT er.*, 
       s.name as studentName, s.email as studentEmail,
       t.name as teacherName, t.email as teacherEmail
       FROM EnrollmentRequest er
       JOIN User s ON er.studentId = s.id
       JOIN User t ON er.teacherId = t.id
       ORDER BY er.createdAt DESC`,
      []
    );
  } else {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  return NextResponse.json(result.rows);
}

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user || (session.user as any).role !== 'STUDENT') {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { teacherId, message, receiptUrl } = await req.json();
  if (!teacherId) {
    return NextResponse.json({ error: 'Teacher ID required' }, { status: 400 });
  }

  const studentId = (session.user as any).id;

  // Check duplicate
  const existing = await db.execute(
    `SELECT id FROM EnrollmentRequest WHERE studentId = ? AND teacherId = ? AND status = 'PENDING'`,
    [studentId, teacherId]
  );
  if (existing.rows.length > 0) {
    return NextResponse.json({ error: 'Already have a pending request' }, { status: 409 });
  }

  const id = randomUUID();
  await db.execute(
    'INSERT INTO EnrollmentRequest (id, studentId, teacherId, message, receiptUrl) VALUES (?, ?, ?, ?, ?)',
    [id, studentId, teacherId, message || null, receiptUrl || null]
  );

  return NextResponse.json({ success: true, id });
}
