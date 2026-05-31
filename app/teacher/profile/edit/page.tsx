'use client';
import { useEffect, useState } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, Save, Upload, CheckCircle, AlertCircle } from 'lucide-react';

const ALL_SUBJECTS = ['Maths', 'Chemistry', 'Physics', 'Biology', 'English', 'History', 'Computing', 'Economics'];

export default function EditProfilePage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [bio, setBio] = useState('');
  const [phone, setPhone] = useState('');
  const [priceRange, setPriceRange] = useState('');
  const [selectedSubjects, setSelectedSubjects] = useState<string[]>([]);
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (status === 'unauthenticated') { router.push('/login'); return; }
    if (status === 'authenticated') {
      if ((session?.user as any)?.role !== 'TEACHER') { router.push('/'); return; }
      fetch('/api/teachers/profile').then(r => r.json()).then(p => {
        if (p) {
          setBio(p.bio || '');
          setPhone(p.phone || '');
          setPriceRange(p.priceRange || '');
          try { setSelectedSubjects(JSON.parse(p.subjects || '[]')); } catch {}
          if (p.photoUrl) setPhotoPreview(p.photoUrl);
        }
      });
    }
  }, [status, session, router]);

  function toggleSubject(s: string) {
    setSelectedSubjects(prev => prev.includes(s) ? prev.filter(x => x !== s) : [...prev, s]);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true); setError(''); setSuccess(false);
    let photoUrl = photoPreview;
    if (photoFile) {
      const fd = new FormData();
      fd.append('file', photoFile);
      fd.append('type', 'avatar');
      const upRes = await fetch('/api/upload', { method: 'POST', body: fd });
      const upData = await upRes.json();
      photoUrl = upData.url;
    }
    const res = await fetch('/api/teachers/profile', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ bio, phone, subjects: selectedSubjects, priceRange, photoUrl }),
    });
    const data = await res.json();
    if (data.error) { setError(data.error); } else { setSuccess(true); setPhotoPreview(photoUrl); }
    setSaving(false);
  }

  if (status === 'loading') return <div className="p-10 text-center text-slate-400">Loading...</div>;

  return (
    <div className="max-w-2xl mx-auto px-4 py-10">
      <Link href="/teacher/dashboard" className="inline-flex items-center gap-2 text-slate-500 hover:text-indigo-600 text-sm mb-6">
        <ArrowLeft className="w-4 h-4" /> Back to Dashboard
      </Link>
      <h1 className="text-2xl font-bold text-slate-900 mb-8">Edit Your Profile</h1>

      <form onSubmit={handleSubmit} className="space-y-6">
        {success && (
          <div className="flex items-center gap-2 bg-green-50 border border-green-200 text-green-700 rounded-xl px-4 py-3 text-sm">
            <CheckCircle className="w-4 h-4" /> Profile saved successfully!
          </div>
        )}
        {error && (
          <div className="flex items-center gap-2 bg-red-50 border border-red-200 text-red-700 rounded-xl px-4 py-3 text-sm">
            <AlertCircle className="w-4 h-4" /> {error}
          </div>
        )}

        {/* Photo Upload */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6">
          <label className="block text-sm font-semibold text-slate-700 mb-3">Profile Photo</label>
          <div className="flex items-center gap-5">
            {photoPreview ? (
              <img src={photoPreview} alt="Preview" className="w-20 h-20 rounded-xl object-cover border border-slate-200" />
            ) : (
              <div className="w-20 h-20 rounded-xl bg-slate-100 flex items-center justify-center text-3xl font-bold text-slate-400">
                {session?.user?.name?.[0]}
              </div>
            )}
            <div>
              <input
                type="file" accept="image/*"
                onChange={e => {
                  const f = e.target.files?.[0];
                  if (f) { setPhotoFile(f); setPhotoPreview(URL.createObjectURL(f)); }
                }}
                className="block text-sm text-slate-500 file:mr-3 file:py-2 file:px-4 file:rounded-lg file:border-0 file:bg-indigo-50 file:text-indigo-600 file:text-sm file:font-medium hover:file:bg-indigo-100 cursor-pointer"
              />
              <p className="text-xs text-slate-400 mt-1">JPG, PNG up to 5MB</p>
            </div>
          </div>
        </div>

        {/* Bio & Contact */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1.5">Bio</label>
            <textarea
              value={bio}
              onChange={e => setBio(e.target.value)}
              placeholder="Tell students about yourself, your experience, teaching style..."
              rows={4}
              className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-indigo-400 resize-none"
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1.5">Phone Number</label>
            <input
              type="tel"
              value={phone}
              onChange={e => setPhone(e.target.value)}
              placeholder="+94 71 234 5678"
              className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-indigo-400"
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1.5">Price Range</label>
            <input
              type="text"
              value={priceRange}
              onChange={e => setPriceRange(e.target.value)}
              placeholder="e.g. Rs. 1,500 - 2,500 per hour"
              className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-indigo-400"
            />
          </div>
        </div>

        {/* Subjects */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6">
          <label className="block text-sm font-semibold text-slate-700 mb-3">Subjects You Teach</label>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {ALL_SUBJECTS.map(s => (
              <button
                key={s} type="button"
                onClick={() => toggleSubject(s)}
                className={`px-3 py-2 rounded-xl text-sm font-medium border-2 transition-all ${
                  selectedSubjects.includes(s)
                    ? 'border-indigo-600 bg-indigo-50 text-indigo-700'
                    : 'border-slate-200 text-slate-600 hover:border-slate-300'
                }`}
              >
                {s}
              </button>
            ))}
          </div>
        </div>

        <button
          type="submit" disabled={saving}
          className="w-full flex items-center justify-center gap-2 py-3 bg-indigo-600 text-white rounded-xl font-semibold hover:bg-indigo-700 transition-colors disabled:opacity-60"
        >
          <Save className="w-4 h-4" />
          {saving ? 'Saving...' : 'Save Profile'}
        </button>
      </form>
    </div>
  );
}
