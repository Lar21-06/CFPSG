'use client';
import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import StarRating from '@/components/StarRating';
import StatusBadge from '@/components/StatusBadge';
import { Phone, MessageSquare, Star, BookOpen, DollarSign, ArrowLeft, Send, CheckCircle } from 'lucide-react';
import Link from 'next/link';

export default function TeacherProfilePage() {
  const params = useParams();
  const router = useRouter();
  const { data: session } = useSession();
  const role = (session?.user as any)?.role;

  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [showPhone, setShowPhone] = useState(false);
  const [enrollMsg, setEnrollMsg] = useState('');
  const [receipt, setReceipt] = useState<File | null>(null);
  const [enrolling, setEnrolling] = useState(false);
  const [enrollSuccess, setEnrollSuccess] = useState(false);
  const [enrollError, setEnrollError] = useState('');
  const [reviewRating, setReviewRating] = useState(0);
  const [reviewComment, setReviewComment] = useState('');
  const [reviewSubmitting, setReviewSubmitting] = useState(false);
  const [reviewSuccess, setReviewSuccess] = useState(false);
  const [reviewError, setReviewError] = useState('');

  useEffect(() => {
    fetch(`/api/teachers/${params.id}`)
      .then(r => r.json())
      .then(d => { setData(d); setLoading(false); })
      .catch(() => setLoading(false));
  }, [params.id]);

  async function handleEnroll(e: React.FormEvent) {
    e.preventDefault();
    if (!receipt) { setEnrollError('Please upload a receipt'); return; }
    setEnrolling(true); setEnrollError('');
    try {
      const formData = new FormData();
      formData.append('file', receipt);
      formData.append('type', 'receipt');
      const uploadRes = await fetch('/api/upload', { method: 'POST', body: formData });
      const { url } = await uploadRes.json();
      const res = await fetch('/api/enrollments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ teacherId: data.teacher.userId, message: enrollMsg, receiptUrl: url }),
      });
      const result = await res.json();
      if (result.error) { setEnrollError(result.error); } else { setEnrollSuccess(true); }
    } catch { setEnrollError('Something went wrong'); }
    setEnrolling(false);
  }

  async function handleReview(e: React.FormEvent) {
    e.preventDefault();
    if (!reviewRating) { setReviewError('Please select a rating'); return; }
    setReviewSubmitting(true); setReviewError('');
    const res = await fetch('/api/reviews', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ teacherProfileId: data.teacher.id, rating: reviewRating, comment: reviewComment }),
    });
    const result = await res.json();
    if (result.error) { setReviewError(result.error); } else { setReviewSuccess(true); }
    setReviewSubmitting(false);
  }

  if (loading) return (
    <div className="max-w-4xl mx-auto px-4 py-10">
      <div className="h-64 bg-slate-200 rounded-2xl animate-pulse mb-6" />
      <div className="h-8 bg-slate-200 rounded w-1/3 animate-pulse mb-4" />
      <div className="h-4 bg-slate-200 rounded animate-pulse mb-2" />
    </div>
  );

  if (!data?.teacher) return (
    <div className="max-w-4xl mx-auto px-4 py-20 text-center">
      <p className="text-slate-500 text-lg">Teacher not found</p>
      <Link href="/teachers" className="mt-4 inline-block text-indigo-600 hover:underline">← Back to teachers</Link>
    </div>
  );

  const { teacher, reviews } = data;
  let subjectList: string[] = [];
  try { subjectList = JSON.parse(teacher.subjects || '[]'); } catch {}

  return (
    <div className="max-w-5xl mx-auto px-4 py-10">
      <Link href="/teachers" className="inline-flex items-center gap-2 text-slate-500 hover:text-indigo-600 transition-colors mb-6 text-sm">
        <ArrowLeft className="w-4 h-4" /> Back to Teachers
      </Link>

      <div className="grid md:grid-cols-3 gap-8">
        {/* Left: Profile */}
        <div className="md:col-span-2 space-y-6">
          {/* Header card */}
          <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
            <div className="h-40 bg-gradient-to-r from-indigo-500 to-purple-600" />
            <div className="px-6 pb-6">
              <div className="flex items-end gap-4 -mt-12 mb-4">
                {teacher.photoUrl ? (
                  <img src={teacher.photoUrl} alt={teacher.name} className="w-20 h-20 rounded-2xl border-4 border-white shadow-lg object-cover" />
                ) : (
                  <div className="w-20 h-20 rounded-2xl border-4 border-white shadow-lg bg-indigo-100 flex items-center justify-center text-3xl font-bold text-indigo-600">
                    {teacher.name[0]}
                  </div>
                )}
                <div>
                  <h1 className="text-2xl font-bold text-slate-900">{teacher.name}</h1>
                  <StarRating value={Math.round(teacher.rating)} readonly size="sm" />
                  <span className="text-sm text-slate-500">{teacher.rating > 0 ? `${teacher.rating.toFixed(1)} rating` : 'No reviews yet'} · {reviews.length} reviews</span>
                </div>
              </div>

              {subjectList.length > 0 && (
                <div className="flex flex-wrap gap-2 mb-4">
                  {subjectList.map((s: string) => (
                    <span key={s} className="px-3 py-1 bg-indigo-50 text-indigo-700 rounded-full text-sm font-medium">{s}</span>
                  ))}
                </div>
              )}

              {teacher.priceRange && (
                <div className="flex items-center gap-2 text-slate-600 text-sm mb-4">
                  <DollarSign className="w-4 h-4" />
                  <span className="font-medium">Price Range:</span> {teacher.priceRange}
                </div>
              )}

              {teacher.bio && (
                <p className="text-slate-600 leading-relaxed">{teacher.bio}</p>
              )}
            </div>
          </div>

          {/* Reviews */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6">
            <h2 className="font-semibold text-slate-900 text-lg mb-4">Reviews ({reviews.length})</h2>
            {reviews.length === 0 ? (
              <p className="text-slate-400 text-sm">No reviews yet. Be the first!</p>
            ) : (
              <div className="space-y-4">
                {reviews.map((r: any) => (
                  <div key={r.id} className="border-b border-slate-100 pb-4 last:border-0 last:pb-0">
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-medium text-slate-800 text-sm">{r.studentName}</span>
                      <StarRating value={r.rating} readonly size="sm" />
                    </div>
                    {r.comment && <p className="text-slate-600 text-sm">{r.comment}</p>}
                    <p className="text-xs text-slate-400 mt-1">{new Date(r.createdAt).toLocaleDateString()}</p>
                  </div>
                ))}
              </div>
            )}

            {/* Leave a review */}
            {role === 'STUDENT' && teacher.isApproved && (
              <div className="mt-6 pt-6 border-t border-slate-200">
                <h3 className="font-medium text-slate-800 mb-3">Leave a Review</h3>
                {reviewSuccess ? (
                  <div className="flex items-center gap-2 text-green-600 text-sm">
                    <CheckCircle className="w-4 h-4" /> Review submitted!
                  </div>
                ) : (
                  <form onSubmit={handleReview} className="space-y-3">
                    <StarRating value={reviewRating} onChange={setReviewRating} size="lg" />
                    <textarea
                      value={reviewComment}
                      onChange={e => setReviewComment(e.target.value)}
                      placeholder="Share your experience..."
                      rows={3}
                      className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-indigo-400 resize-none"
                    />
                    {reviewError && <p className="text-red-500 text-xs">{reviewError}</p>}
                    <button
                      type="submit"
                      disabled={reviewSubmitting}
                      className="px-5 py-2 bg-indigo-600 text-white rounded-xl text-sm font-medium hover:bg-indigo-700 transition-colors disabled:opacity-60"
                    >
                      {reviewSubmitting ? 'Submitting...' : 'Submit Review'}
                    </button>
                  </form>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Right: Enroll sidebar */}
        <div>
          <div className="bg-white rounded-2xl border border-slate-200 p-6 sticky top-20">
            <h2 className="font-semibold text-slate-900 mb-4">Contact Teacher</h2>

            {!session ? (
              <div className="text-center">
                <p className="text-slate-500 text-sm mb-4">Login to contact or enroll</p>
                <Link href="/login" className="block w-full text-center px-5 py-3 bg-indigo-600 text-white rounded-xl font-medium hover:bg-indigo-700 transition-colors">
                  Login to Enroll
                </Link>
              </div>
            ) : role !== 'STUDENT' ? (
              <p className="text-slate-500 text-sm text-center">Only students can enroll</p>
            ) : enrollSuccess ? (
              <div className="text-center">
                <CheckCircle className="w-10 h-10 text-green-500 mx-auto mb-3" />
                <p className="font-medium text-slate-800">Request Sent!</p>
                <p className="text-sm text-slate-500 mt-1">Admin will review within 24hrs</p>
                <Link href="/student/dashboard" className="mt-4 inline-block text-indigo-600 text-sm hover:underline">View in Dashboard</Link>
              </div>
            ) : (
              <>
                {/* Direct contact */}
                {teacher.phone && (
                  <div className="mb-4">
                    <button
                      onClick={() => setShowPhone(!showPhone)}
                      className="w-full flex items-center justify-center gap-2 px-4 py-3 border-2 border-indigo-600 text-indigo-600 rounded-xl font-medium hover:bg-indigo-50 transition-colors text-sm"
                    >
                      <Phone className="w-4 h-4" />
                      {showPhone ? teacher.phone : 'Show Phone Number'}
                    </button>
                  </div>
                )}

                <div className="relative">
                  <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-slate-200" /></div>
                  <div className="relative text-center"><span className="bg-white px-2 text-xs text-slate-400">OR</span></div>
                </div>

                {/* Enrollment form */}
                <form onSubmit={handleEnroll} className="mt-4 space-y-3">
                  <p className="text-sm font-medium text-slate-700">Send Enrollment Request</p>
                  <textarea
                    value={enrollMsg}
                    onChange={e => setEnrollMsg(e.target.value)}
                    placeholder="Introduce yourself, your goals..."
                    rows={3}
                    className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-indigo-400 resize-none"
                  />
                  <div>
                    <label className="text-xs font-medium text-slate-600 block mb-1">Upload Payment Receipt *</label>
                    <input
                      type="file"
                      accept="image/*,.pdf"
                      onChange={e => setReceipt(e.target.files?.[0] || null)}
                      className="w-full text-xs text-slate-500 file:mr-3 file:py-2 file:px-3 file:rounded-lg file:border-0 file:bg-indigo-50 file:text-indigo-600 file:text-xs file:font-medium hover:file:bg-indigo-100 cursor-pointer"
                    />
                  </div>
                  {enrollError && <p className="text-red-500 text-xs">{enrollError}</p>}
                  <button
                    type="submit"
                    disabled={enrolling}
                    className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-indigo-600 text-white rounded-xl font-medium hover:bg-indigo-700 transition-colors text-sm disabled:opacity-60"
                  >
                    <Send className="w-4 h-4" />
                    {enrolling ? 'Sending...' : 'Send Request'}
                  </button>
                </form>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
