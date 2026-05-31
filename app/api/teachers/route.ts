import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';
import bcrypt from 'bcryptjs';
import { randomUUID } from 'crypto';

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const search = searchParams.get('search') || '';

  let sql = `SELECT tp.*, u.name, u.email FROM TeacherProfile tp
             JOIN User u ON tp.userId = u.id
             WHERE tp.isApproved = 1`;
  const args: string[] = [];

  if (search) {
    sql += ` AND (u.name LIKE ? OR tp.subjects LIKE ? OR tp.bio LIKE ?)`;
    args.push(`%${search}%`, `%${search}%`, `%${search}%`);
  }

  sql += ' ORDER BY tp.rating DESC';
  const result = await db.execute(sql, args);
  return NextResponse.json(result.rows);
}
