import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET() {
  const result = await db.execute('SELECT * FROM Subject ORDER BY name', []);
  return NextResponse.json(result.rows);
}
