'use client';
import { useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import TeacherCard from '@/components/TeacherCard';
import { Search, Filter } from 'lucide-react';
import { Suspense } from 'react';

function TeachersContent() {
  const searchParams = useSearchParams();
  const [teachers, setTeachers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState(searchParams.get('search') || '');

  useEffect(() => {
    fetchTeachers(searchParams.get('search') || '');
  }, []);

  async function fetchTeachers(q: string) {
    setLoading(true);
    const res = await fetch(`/api/teachers?search=${encodeURIComponent(q)}`);
    const data = await res.json();
    setTeachers(data);
    setLoading(false);
  }

  function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    fetchTeachers(search);
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-10">
      <h1 className="text-3xl font-bold text-slate-900 mb-2">All Teachers</h1>
      <p className="text-slate-500 mb-8">Browse our verified teachers</p>

      <form onSubmit={handleSearch} className="flex gap-3 mb-8">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search by name or subject..."
            className="w-full pl-10 pr-4 py-2.5 border border-slate-300 rounded-xl text-sm outline-none focus:ring-2 focus:ring-indigo-400"
          />
        </div>
        <button type="submit" className="px-5 py-2.5 bg-indigo-600 text-white rounded-xl text-sm font-medium hover:bg-indigo-700 transition-colors">
          Search
        </button>
      </form>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {[...Array(8)].map((_, i) => (
            <div key={i} className="bg-white rounded-2xl border border-slate-200 h-72 animate-pulse" />
          ))}
        </div>
      ) : teachers.length === 0 ? (
        <div className="text-center py-20 text-slate-400">
          <Search className="w-12 h-12 mx-auto mb-3 opacity-30" />
          <p>No teachers found</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {teachers.map((t: any) => <TeacherCard key={t.id} teacher={t} />)}
        </div>
      )}
    </div>
  );
}

export default function TeachersPage() {
  return <Suspense fallback={<div className="p-10 text-center">Loading...</div>}><TeachersContent /></Suspense>;
}
