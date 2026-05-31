import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';

export async function PATCH(req: Request, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);
  if (!session?.user || (session.user as any).role !== 'ADMIN') {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { isApproved } = await req.json();
  await db.execute(
    'UPDATE TeacherProfile SET isApproved = ? WHERE id = ?',
    [isApproved ? 1 : 0, params.id]
  );

  return NextResponse.json({ success: true });
}
