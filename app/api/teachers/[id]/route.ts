import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET(req: Request, { params }: { params: { id: string } }) {
  const teacherResult = await db.execute(
    `SELECT tp.*, u.name, u.email FROM TeacherProfile tp
     JOIN User u ON tp.userId = u.id
     WHERE u.id = ? OR tp.id = ?`,
    [params.id, params.id]
  );
  if (teacherResult.rows.length === 0) {
    return NextResponse.json({ error: 'Not found' }, { status: 404 });
  }
  const teacher = teacherResult.rows[0];

  const reviewsResult = await db.execute(
    `SELECT r.*, u.name as studentName FROM Review r
     JOIN User u ON r.studentId = u.id
     WHERE r.teacherId = ?
     ORDER BY r.createdAt DESC`,
    [teacher.id as string]
  );

  return NextResponse.json({ teacher, reviews: reviewsResult.rows });
}
