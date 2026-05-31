'use client';
import { useEffect, useState } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import StatusBadge from '@/components/StatusBadge';
import Link from 'next/link';
import { Users, ClipboardList, Clock, CheckCircle, XCircle, Shield } from 'lucide-react';

export default function AdminDashboard() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [pendingEnrollments, setPendingEnrollments] = useState<any[]>([]);
  const [pendingTeachers, setPendingTeachers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (status === 'unauthenticated') { router.push('/login'); return; }
    if (status === 'authenticated') {
      if ((session?.user as any)?.role !== 'ADMIN') { router.push('/'); return; }
      Promise.all([
        fetch('/api/enrollments').then(r => r.json()),
        fetch('/api/admin/teachers?pending=true').then(r => r.json()),
      ]).then(([enrolls, teachers]) => {
        setPendingEnrollments(enrolls.filter((e: any) => e.status === 'PENDING').slice(0, 5));
        setPendingTeachers(teachers.slice(0, 5));
        setLoading(false);
      });
    }
  }, [status, session, router]);

  async function approveEnrollment(id: string, s: string) {
    await fetch(`/api/enrollments/${id}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ status: s }) });
    setPendingEnrollments(prev => prev.filter(e => e.id !== id));
  }

  async function approveTeacher(id: string, approved: boolean) {
    await fetch(`/api/admin/teachers/${id}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ isApproved: approved }) });
    setPendingTeachers(prev => prev.filter(t => t.id !== id));
  }

  if (status === 'loading' || loading) return (
    <div className="max-w-6xl mx-auto px-4 py-10">
      <div className="h-8 bg-slate-200 rounded w-1/3 animate-pulse mb-8" />
    </div>
  );

  return (
    <div className="max-w-6xl mx-auto px-4 py-10">
      <div className="flex items-center gap-3 mb-8">
        <Shield className="w-7 h-7 text-indigo-600" />
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Admin Dashboard</h1>
          <p className="text-slate-500 text-sm">Manage enrollment requests and teacher approvals</p>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
        <div className="bg-white rounded-2xl border border-slate-200 p-5 text-center">
          <Clock className="w-6 h-6 text-amber-500 mx-auto mb-2" />
          <div className="text-2xl font-bold">{pendingEnrollments.length}</div>
          <div className="text-xs text-slate-500">Pending Enrollments</div>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-5 text-center">
          <Users className="w-6 h-6 text-indigo-500 mx-auto mb-2" />
          <div className="text-2xl font-bold">{pendingTeachers.length}</div>
          <div className="text-xs text-slate-500">Pending Teachers</div>
        </div>
        <Link href="/admin/enrollments" className="bg-white rounded-2xl border border-slate-200 p-5 text-center hover:border-indigo-300 transition-colors">
          <ClipboardList className="w-6 h-6 text-green-500 mx-auto mb-2" />
          <div className="text-xs font-medium text-slate-700">All Enrollments</div>
        </Link>
        <Link href="/admin/teachers" className="bg-white rounded-2xl border border-slate-200 p-5 text-center hover:border-indigo-300 transition-colors">
          <Users className="w-6 h-6 text-purple-500 mx-auto mb-2" />
          <div className="text-xs font-medium text-slate-700">All Teachers</div>
        </Link>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        {/* Pending Enrollments */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6">
          <div className="flex justify-between items-center mb-4">
            <h2 className="font-semibold text-slate-900">Pending Enrollments</h2>
            <Link href="/admin/enrollments" className="text-xs text-indigo-600 hover:underline">View all</Link>
          </div>
          {pendingEnrollments.length === 0 ? (
            <div className="text-center py-8 text-slate-400 text-sm">No pending enrollments 🎉</div>
          ) : (
            <div className="space-y-3">
              {pendingEnrollments.map((e: any) => (
                <div key={e.id} className="border border-slate-100 rounded-xl p-4">
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <p className="font-medium text-slate-800 text-sm">{e.studentName} → {e.teacherName}</p>
                      {e.message && <p className="text-xs text-slate-500 mt-0.5 truncate">{e.message}</p>}
                      {e.receiptUrl && <a href={e.receiptUrl} target="_blank" rel="noopener" className="text-xs text-indigo-600 hover:underline">View receipt</a>}
                    </div>
                    <StatusBadge status={e.status} />
                  </div>
                  <div className="flex gap-2">
                    <button onClick={() => approveEnrollment(e.id, 'APPROVED')} className="flex-1 flex items-center justify-center gap-1 py-1.5 bg-green-50 text-green-700 rounded-lg text-xs font-medium hover:bg-green-100 transition-colors border border-green-200">
                      <CheckCircle className="w-3.5 h-3.5" /> Approve
                    </button>
                    <button onClick={() => approveEnrollment(e.id, 'REJECTED')} className="flex-1 flex items-center justify-center gap-1 py-1.5 bg-red-50 text-red-700 rounded-lg text-xs font-medium hover:bg-red-100 transition-colors border border-red-200">
                      <XCircle className="w-3.5 h-3.5" /> Reject
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Pending Teachers */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6">
          <div className="flex justify-between items-center mb-4">
            <h2 className="font-semibold text-slate-900">Pending Teachers</h2>
            <Link href="/admin/teachers" className="text-xs text-indigo-600 hover:underline">View all</Link>
          </div>
          {pendingTeachers.length === 0 ? (
            <div className="text-center py-8 text-slate-400 text-sm">No pending teachers 🎉</div>
          ) : (
            <div className="space-y-3">
              {pendingTeachers.map((t: any) => {
                let subjects: string[] = [];
                try { subjects = JSON.parse(t.subjects || '[]'); } catch {}
                return (
                  <div key={t.id} className="border border-slate-100 rounded-xl p-4">
                    <div className="flex items-center gap-3 mb-2">
                      {t.photoUrl ? (
                        <img src={t.photoUrl} alt={t.name} className="w-10 h-10 rounded-lg object-cover" />
                      ) : (
                        <div className="w-10 h-10 rounded-lg bg-indigo-100 flex items-center justify-center font-bold text-indigo-600">
                          {t.name?.[0]}
                        </div>
                      )}
                      <div>
                        <p className="font-medium text-slate-800 text-sm">{t.name}</p>
                        <p className="text-xs text-slate-400">{t.email}</p>
                      </div>
                    </div>
                    {subjects.length > 0 && (
                      <div className="flex flex-wrap gap-1 mb-2">
                        {subjects.map((s: string) => <span key={s} className="text-xs px-2 py-0.5 bg-indigo-50 text-indigo-600 rounded-full">{s}</span>)}
                      </div>
                    )}
                    <div className="flex gap-2">
                      <button onClick={() => approveTeacher(t.id, true)} className="flex-1 flex items-center justify-center gap-1 py-1.5 bg-green-50 text-green-700 rounded-lg text-xs font-medium hover:bg-green-100 transition-colors border border-green-200">
                        <CheckCircle className="w-3.5 h-3.5" /> Approve
                      </button>
                      <button onClick={() => approveTeacher(t.id, false)} className="flex-1 flex items-center justify-center gap-1 py-1.5 bg-red-50 text-red-700 rounded-lg text-xs font-medium hover:bg-red-100 transition-colors border border-red-200">
                        <XCircle className="w-3.5 h-3.5" /> Reject
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
