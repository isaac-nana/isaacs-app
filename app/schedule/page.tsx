'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { supabase } from '../../lib/supabase';

const CLASS_CODE = 'ISAAC2026';
const DAYS = [
  { id: 1, day: 'Monday', topic: 'Reading Comprehension & Vocabulary', duration: '60 mins', href: '/reading', label: 'Start Reading' },
  { id: 2, day: 'Tuesday', topic: 'Listening Practice & Note-taking', duration: '45 mins', href: '/listening', label: 'Start Listening' },
  { id: 3, day: 'Wednesday', topic: 'Writing Task 1: Learn + Practice', duration: '60 mins', href: '/writing?task=1', label: 'Learn Task 1' },
  { id: 4, day: 'Thursday', topic: 'Speaking Fluency Practice', duration: '30 mins', href: '/speaking', label: 'Start Speaking' },
  { id: 5, day: 'Friday', topic: 'Writing Task 2: Learn + Practice', duration: '60 mins', href: '/writing?task=2', label: 'Learn Task 2' },
  { id: 6, day: 'Saturday', topic: 'Full Mock Test & Review', duration: '120 mins', href: '/mock-test', label: 'Start Mock Test' },
];

export default function SchedulePage() {
  const [done, setDone] = useState<number[]>([]);
  const [name, setName] = useState('');
  const [code, setCode] = useState('');
  const [student, setStudent] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem('isaac-student-name') || '';
    if (saved) loadStudent(saved);
  }, []);

  async function loadStudent(studentName: string) {
    setLoading(true);
    const key = studentName.trim().toLowerCase();
    const { data } = await supabase.from('isaac_student_progress')
      .select('done_days').eq('student_name', key).eq('class_code', CLASS_CODE).maybeSingle();
    setStudent(studentName.trim());
    setDone(data?.done_days || []);
    localStorage.setItem('isaac-student-name', studentName.trim());
    setLoading(false);
  }

  function login() {
    if (!name.trim()) return setError('Type your name');
    if (code.trim().toUpperCase() !== CLASS_CODE) return setError('Wrong class code');
    setError(''); loadStudent(name);
  }

  const percent = Math.round((done.length / DAYS.length) * 100);

  if (!student) return (
    <div className="min-h-screen bg-[#F4F8FB] text-black flex items-center justify-center p-6">
      <div className="bg-white rounded-[28px] p-8 w-full max-w-md shadow-xl">
        <p className="text-xs font-extrabold tracking-[0.3em] text-[#14B8A6]">ISAAC&apos;S APP</p>
        <h1 className="text-3xl font-extrabold mt-2 text-[#102A43]">Student Login</h1>
        <p className="text-[#5B7F86] mt-1">Tên của em + mã lớp</p>
        <input value={name} onChange={e => setName(e.target.value)} placeholder="Your name / Họ tên"
          className="w-full border-2 border-gray-300 rounded-2xl p-4 mt-6 font-bold text-black bg-white placeholder:text-gray-400" />
        <input value={code} onChange={e => setCode(e.target.value)} placeholder="Class code / Mã lớp"
          className="w-full border-2 border-gray-300 rounded-2xl p-4 mt-3 font-bold text-black bg-white placeholder:text-gray-400 uppercase" />
        {error && <p className="text-red-500 font-bold mt-3">{error}</p>}
        <button onClick={login} className="w-full bg-[#0B1F3A] text-white font-extrabold py-4 rounded-full mt-5">
          {loading ? 'Loading...' : 'Enter / Vào học →'}
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F4F8FB] text-[#102A43] p-6">
      <div className="max-w-4xl mx-auto">
        <div className="flex flex-wrap justify-between items-center gap-3">
          <div>
            <p className="text-xs font-extrabold tracking-[0.3em] text-[#14B8A6]">ISAAC&apos;S APP</p>
            <h1 className="text-3xl md:text-4xl font-extrabold mt-2">Study Schedule</h1>
            <p className="text-[#5B7F86] mt-1">Hello, <b>{student}</b> 👋 Finish lesson to complete day. No Mark Done.</p>
          </div>
          <div className="flex gap-2">
            <button onClick={() => { localStorage.removeItem('isaac-student-name'); setStudent(''); setDone([]); }}
              className="bg-white text-black font-extrabold px-5 py-3 rounded-full">Change Student</button>
            <Link href="/" className="bg-[#0B1F3A] text-white font-extrabold px-6 py-3 rounded-full">← Dashboard</Link>
          </div>
        </div>

        <div className="bg-white rounded-[28px] p-6 mt-6 shadow border-t-4 border-[#FACC15]">
          <div className="flex justify-between font-extrabold"><span>Weekly Progress</span><span>{done.length}/6 • {percent}%</span></div>
          <div className="h-3 bg-teal-100 rounded-full mt-3 overflow-hidden">
            <div className="h-full bg-gradient-to-r from-[#0E7C86] to-[#14B8A6]" style={{ width: `${percent}%` }} />
          </div>
        </div>

        <div className="grid gap-4 mt-6">
          {DAYS.map((item, index) => {
            const completed = done.includes(item.id);
            const locked = index > 0 && !done.includes(DAYS[index - 1].id) && !completed;
            return (
              <div key={item.id} className={`flex flex-wrap items-center justify-between gap-4 rounded-[24px] p-5 shadow border ${completed ? 'bg-green-50 border-green-300' : locked ? 'bg-gray-100 opacity-70' : 'bg-white'}`}>
                <div>
                  <span className="bg-[#EFFAFA] text-[#0E7C86] px-3 py-1 rounded-full text-xs font-extrabold">{item.day}</span>
                  <span className="text-sm text-[#5B7F86] font-semibold ml-2">{item.duration}</span>
                  {completed && <span className="text-green-600 font-extrabold text-sm ml-2">✓ Completed</span>}
                  {locked && <span className="text-gray-500 font-extrabold text-sm ml-2">🔒 Locked</span>}
                  <h3 className={`mt-2 text-lg font-extrabold ${completed ? 'line-through text-gray-400' : ''}`}>{item.topic}</h3>
                </div>
                {!locked
                  ? <Link href={item.href} className="bg-gradient-to-r from-[#0E7C86] to-[#14B8A6] text-white px-5 py-2.5 rounded-full text-sm font-extrabold">{completed ? 'Practice Again' : item.label} →</Link>
                  : <span className="bg-gray-300 text-gray-600 px-5 py-2.5 rounded-full text-sm font-extrabold">Finish previous day</span>}
              </div>
            );
          })}
        </div>
        <p className="text-center text-sm text-[#5B7F86] font-semibold mt-8">Made by Isaac • Class code: {CLASS_CODE}</p>
      </div>
    </div>
  );
}