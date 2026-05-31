'use client';
import { useEffect, useState } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import StatusBadge from '@/components/StatusBadge';
import StarRating from '@/components/StarRating';
import Link from 'next/link';
import { Edit, Users, Star, Clock, CheckCircle, AlertTriangle } from 'lucide-react';

export default function TeacherDashboard() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [profile, setProfile] = useState<any>(null);
  const [enrollments, setEnrollments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (status === 'unauthenticated') { router.push('/login'); return; }
    if (status === 'authenticated') {
      if ((session?.user as any)?.role !== 'TEACHER') { router.push('/'); return; }
      Promise.all([
        fetch('/api/teachers/profile').then(r => r.json()),
        fetch('/api/enrollments').then(r => r.json()),
      ]).then(([p, e]) => { setProfile(p); setEnrollments(e); setLoading(false); });
    }
  }, [status, session, router]);

  if (status === 'loading' || loading) return (
    <div className="max-w-5xl mx-auto px-4 py-10">
      <div className="h-8 bg-slate-200 rounded w-1/3 animate-pulse mb-8" />
      <div className="grid grid-cols-3 gap-4 mb-8">{[...Array(3)].map((_, i) => <div key={i} className="h-28 bg-white rounded-2xl border animate-pulse" />)}</div>
    </div>
  );

  let subjects: string[] = [];
  try { subjects = JSON.parse(profile?.subjects || '[]'); } catch {}

  return (
    <div className="max-w-5xl mx-auto px-4 py-10">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Teacher Dashboard</h1>
          <p className="text-slate-500 text-sm mt-1">Welcome, {session?.user?.name}</p>
        </div>
        <Link href="/teacher/profile/edit" className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-xl text-sm font-medium hover:bg-indigo-700 transition-colors">
          <Edit className="w-4 h-4" /> Edit Profile
        </Link>
      </div>

      {/* Profile approval status */}
      {!profile?.isApproved && (
        <div className="flex items-center gap-3 bg-amber-50 border border-amber-200 text-amber-700 rounded-xl px-5 py-4 mb-6">
          <AlertTriangle className="w-5 h-5 flex-shrink-0" />
          <div>
            <p className="font-medium text-sm">Profile Pending Approval</p>
            <p className="text-xs text-amber-600">Your profile is under review by our admin team. You'll appear in search results once approved.</p>
          </div>
        </div>
      )}

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4 mb-8">
        <div className="bg-white rounded-2xl border border-slate-200 p-5 text-center">
          <Users className="w-6 h-6 text-indigo-500 mx-auto mb-2" />
          <div className="text-2xl font-bold">{enrollments.length}</div>
          <div className="text-xs text-slate-500">Total Requests</div>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-5 text-center">
          <Clock className="w-6 h-6 text-amber-500 mx-auto mb-2" />
          <div className="text-2xl font-bold">{enrollments.filter(e => e.status === 'PENDING').length}</div>
          <div className="text-xs text-slate-500">Pending</div>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-5 text-center">
          <Star className="w-6 h-6 text-yellow-500 mx-auto mb-2" />
          <div className="text-2xl font-bold">{profile?.rating > 0 ? profile.rating.toFixed(1) : '—'}</div>
          <div className="text-xs text-slate-500">Avg Rating</div>
        </div>
      </div>

      <div className="grid md:grid-cols-3 gap-6">
        {/* Profile Summary */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6">
          <h2 className="font-semibold text-slate-900 mb-4">My Profile</h2>
          {profile?.photoUrl ? (
            <img src={profile.photoUrl} alt="Profile" className="w-20 h-20 rounded-xl object-cover mb-3" />
          ) : (
            <div className="w-20 h-20 rounded-xl bg-indigo-100 flex items-center justify-center text-2xl font-bold text-indigo-600 mb-3">
              {session?.user?.name?.[0]}
            </div>
          )}
          <p className="font-medium text-slate-800">{session?.user?.name}</p>
          <p className="text-sm text-slate-500">{session?.user?.email}</p>
          {profile?.priceRange && <p className="text-sm text-slate-600 mt-2">💰 {profile.priceRange}</p>}
          {subjects.length > 0 && (
            <div className="flex flex-wrap gap-1.5 mt-3">
              {subjects.map((s: string) => (
                <span key={s} className="px-2 py-0.5 text-xs bg-indigo-50 text-indigo-700 rounded-full">{s}</span>
              ))}
            </div>
          )}
          {profile?.bio && <p className="text-xs text-slate-500 mt-3 line-clamp-3">{profile.bio}</p>}
          <Link href="/teacher/profile/edit" className="mt-4 block text-center text-sm text-indigo-600 hover:underline">Edit Profile →</Link>
        </div>

        {/* Enrollment Requests */}
        <div className="md:col-span-2 bg-white rounded-2xl border border-slate-200 p-6">
          <h2 className="font-semibold text-slate-900 mb-4">Enrollment Requests</h2>
          {enrollments.length === 0 ? (
            <div className="text-center py-10 text-slate-400 text-sm">No enrollment requests yet</div>
          ) : (
            <div className="space-y-3">
              {enrollments.map((e: any) => (
                <div key={e.id} className="border border-slate-100 rounded-xl p-4">
                  <div className="flex justify-between items-start">
                    <div>
                      <p className="font-medium text-slate-800">{e.studentName}</p>
                      <p className="text-xs text-slate-400">{e.studentEmail}</p>
                      {e.message && <p className="text-sm text-slate-600 mt-1">{e.message}</p>}
                      {e.receiptUrl && (
                        <a href={e.receiptUrl} target="_blank" rel="noopener noreferrer" className="text-xs text-indigo-600 hover:underline mt-1 block">
                          View Receipt →
                        </a>
                      )}
                    </div>
                    <StatusBadge status={e.status} />
                  </div>
                  <p className="text-xs text-slate-400 mt-2">{new Date(e.createdAt).toLocaleDateString()}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
