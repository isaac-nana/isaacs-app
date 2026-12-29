'use client';
import { useState } from 'react';
import Link from 'next/link';
import { supabase } from '../../lib/supabase';

const DAYS = ['Mon','Tue','Wed','Thu','Fri','Sat'];

export default function TeacherPage() {
  const [code, setCode] = useState('');
  const [students, setStudents] = useState<any[]>([]);
  const [open, setOpen] = useState(false);
  const [error, setError] = useState('');

  async function login() {
    const res = await fetch('/api/access', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'Isaac', role: 'teacher', code }),
    });
    if (!res.ok) return setError('Wrong teacher code');
    const { data } = await supabase.from('isaac_student_progress')
      .select('*').order('updated_at', { ascending: false });
    setStudents(data || []); setOpen(true); setError('');
  }

  if (!open) return (
    <div className="min-h-screen bg-[#F4F8FB] text-black flex items-center justify-center p-6">
      <div className="bg-white rounded-[28px] p-8 w-full max-w-md shadow-xl">
        <h1 className="text-3xl font-extrabold text-[#102A43]">Teacher Login</h1>
        <p className="text-[#5B7F86] mt-1">Only Isaac / staff</p>
        <input value={code} onChange={e => setCode(e.target.value)} placeholder="Teacher code"
          className="w-full border-2 border-gray-300 rounded-2xl p-4 mt-6 font-bold text-black bg-white placeholder:text-gray-400 uppercase" />
        {error && <p className="text-red-500 font-bold mt-3">{error}</p>}
        <button onClick={login} className="w-full bg-[#0B1F3A] text-white font-extrabold py-4 rounded-full mt-5">See Students →</button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F4F8FB] text-[#102A43] p-6">
      <div className="max-w-5xl mx-auto">
        <div className="flex justify-between items-center flex-wrap gap-3">
          <div>
            <p className="text-xs font-extrabold tracking-[0.3em] text-[#14B8A6]">ISAAC&apos;S APP</p>
            <h1 className="text-3xl font-extrabold mt-2">Student Progress</h1>
            <p className="text-[#5B7F86]">{students.length} students</p>
          </div>
          <div className="flex gap-2">
            <button onClick={login} className="bg-white text-black font-extrabold px-5 py-3 rounded-full">↻ Refresh</button>
            <Link href="/" className="bg-[#0B1F3A] text-white font-extrabold px-6 py-3 rounded-full">← Dashboard</Link>
          </div>
        </div>

        <div className="grid gap-4 mt-6">
          {students.map(s => {
            const done: number[] = s.done_days || [];
            const percent = Math.round((done.length / 6) * 100);
            return (
              <div key={s.id} className="bg-white rounded-[24px] p-5 shadow">
                <div className="flex justify-between flex-wrap gap-2">
                  <h3 className="text-lg font-extrabold capitalize">{s.student_name}</h3>
                  <span className="font-extrabold text-[#0E7C86]">{done.length}/6 • {percent}%</span>
                </div>
                <div className="flex gap-2 mt-3 flex-wrap">
                  {DAYS.map((d, i) => (
                    <span key={d} className={`px-3 py-1 rounded-full text-xs font-extrabold ${done.includes(i + 1) ? 'bg-green-500 text-white' : 'bg-gray-100 text-gray-500'}`}>
                      {done.includes(i + 1) ? '✓ ' : ''}{d}
                    </span>
                  ))}
                </div>
                <div className="h-3 bg-teal-100 rounded-full mt-3 overflow-hidden">
                  <div className="h-full bg-gradient-to-r from-[#0E7C86] to-[#14B8A6]" style={{ width: `${percent}%` }} />
                </div>
                <p className="text-xs text-gray-400 font-semibold mt-2">
                  Last active: {s.updated_at ? new Date(s.updated_at).toLocaleString() : '-'}
                </p>
              </div>
            );
          })}
          {students.length === 0 && <p className="bg-white rounded-3xl p-6 font-bold">No students yet.</p>}
        </div>
      </div>
    </div>
  );
}