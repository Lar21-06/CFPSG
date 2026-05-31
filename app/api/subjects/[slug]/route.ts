import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET(req: Request, { params }: { params: { slug: string } }) {
  const subject = params.slug;
  const result = await db.execute(
    `SELECT tp.*, u.name, u.email FROM TeacherProfile tp
     JOIN User u ON tp.userId = u.id
     WHERE tp.isApproved = 1 AND tp.subjects LIKE ?
     ORDER BY tp.rating DESC`,
    [`%"${subject}"%`]
  );
  return NextResponse.json(result.rows);
}
