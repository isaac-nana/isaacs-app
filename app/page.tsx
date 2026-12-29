'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';

const FEATURES = [
  { icon:'📅', badge:'WEEKLY PLAN', title:'Weekly Schedule', text:'Your personal study plan for the week. Stay consistent, track your progress, and build a daily IELTS habit.', href:'/schedule', button:'Open My Schedule' },
  { icon:'🎬', badge:'WATCH • NOTE • PLAY', title:'Watch & Play', text:'Learn English the fun way. Watch real conversations, take smart notes, and master new words through interactive games.', href:'/watch-and-play', button:'Start Watching' },
  { icon:'📊', badge:'8 QUESTIONS • AI FEEDBACK', title:'Writing Task 1', text:'Master charts, tables, maps, and diagrams with guided practice, model answers, and instant AI Tutor feedback.', href:'/writing?task=1', button:'Learn Task 1' },
  { icon:'✍️', badge:'8 QUESTIONS • AI FEEDBACK', title:'Writing Task 2', text:'Write high-band essays with confidence. Practice real IELTS questions and get detailed AI feedback on every essay.', href:'/writing?task=2', button:'Learn Task 2' },
];

const UNITS = [
  ['1','Family','Relationships, household, and traditions.'],
  ['2','Leisure','Hobbies, free time, and daily routines.'],
  ['3','Different Cultures','Customs, festivals, and diversity.'],
  ['4','Places to Live','Homes, neighborhoods, and cities.'],
  ['5','Entertainment Media','Movies, music, and online media.'],
  ['6','The Natural World','Nature, weather, and the environment.'],
  ['7','Education','School subjects, studying, and teachers.'],
  ['8','Work','Jobs, colleagues, and workplace habits.'],
  ['9','Holidays and Travels','Trips, destinations, and sightseeing.'],
  ['10','Health','Fitness, diet, and healthy routines.'],
  ['11','Civic Responsibilities','Community, volunteering, and citizenship.'],
  ['12','Money','Saving, spending, and budgeting.'],
];

const card3d = 'group bg-white rounded-[28px] p-6 border border-white shadow-[0_18px_40px_rgba(11,31,58,0.12)] transition-all duration-300 hover:-translate-y-2 hover:shadow-[0_30px_60px_rgba(14,124,134,0.28)]';
const btn3d = 'inline-flex items-center gap-2 bg-gradient-to-r from-[#0E7C86] to-[#14B8A6] text-white font-extrabold px-6 py-3 rounded-full shadow-[0_8px_0_#0B5563] transition hover:-translate-y-0.5 active:translate-y-1 active:shadow-[0_3px_0_#0B5563]';
const lockedBtn = 'inline-flex items-center gap-2 bg-gray-200 text-gray-500 font-extrabold px-6 py-3 rounded-full cursor-not-allowed';

export default function Dashboard() {
  const [quizDone, setQuizDone] = useState<number[]>([]);

  useEffect(() => {
    try { setQuizDone(JSON.parse(localStorage.getItem('isaac-quiz-done') || '[]')); } catch {}
  }, []);

  return (
    <div className="min-h-screen bg-[#F4F8FB] text-[#102A43]">
      <header className="bg-gradient-to-r from-[#0B1F3A] via-[#0E7C86] to-[#14B8A6] text-white shadow-[0_20px_50px_rgba(11,31,58,0.35)] border-b-4 border-[#FACC15]">
        <div className="max-w-7xl mx-auto px-6 py-8">
          <p className="text-xs uppercase tracking-[0.35em] text-[#99F6E4] font-extrabold">Isaac&apos;s App</p>
          <h1 className="text-3xl md:text-5xl font-extrabold tracking-tight drop-shadow mt-2">Isaac&apos;s IELTS Learning Portal</h1>
          <p className="text-teal-50/90 mt-2 font-medium text-lg">Learn smarter. Practice daily. Reach your target band.</p>
          <nav className="flex flex-wrap gap-2 mt-6">
            <span className="px-5 py-2.5 rounded-full bg-[#FACC15] text-[#0B1F3A] font-extrabold shadow-[0_5px_0_#A16207]">Dashboard</span>
            <Link href="/vocabulary" className="px-5 py-2.5 rounded-full bg-white/15 hover:bg-white/25 font-bold">Vocabulary</Link>
            <Link href="/units/1/quiz" className="px-5 py-2.5 rounded-full bg-white/15 hover:bg-white/25 font-bold">Quizzes</Link>
            <Link href="/schedule" className="px-5 py-2.5 rounded-full bg-white/15 hover:bg-white/25 font-bold">Schedule</Link>
          </nav>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-10">
        <section className="grid md:grid-cols-2 gap-6">
          {FEATURES.map(f => (
            <article key={f.title} className={card3d}>
              <div className="flex items-center justify-between gap-3">
                <span className="text-4xl bg-gradient-to-br from-[#EFFAFA] to-[#CCFBF1] w-16 h-16 rounded-2xl flex items-center justify-center shadow-inner group-hover:scale-110 transition">{f.icon}</span>
                <span className="text-[11px] font-extrabold tracking-wider bg-[#EFFAFA] text-[#0E7C86] px-3 py-1.5 rounded-full">{f.badge}</span>
              </div>
              <h2 className="text-2xl font-extrabold mt-5">{f.title}</h2>
              <p className="text-[#5B7F86] leading-relaxed mt-2 min-h-[72px]">{f.text}</p>
              <Link href={f.href} className={btn3d}>{f.button} →</Link>
            </article>
          ))}
        </section>

        <h2 className="text-3xl font-extrabold mt-14 mb-2">Your IELTS Units</h2>
        <p className="text-[#5B7F86] mb-2">Step by step: finish one unit quiz to unlock the next Enter Unit and Quiz.</p>
        <p className="font-extrabold text-[#0E7C86] mb-6">Quizzes Done: {quizDone.length} / 12 {quizDone.length === 12 ? '🎉' : ''}</p>

        <section className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {UNITS.map(([id, title, desc]) => {
            const unitId = Number(id);
            const completed = quizDone.includes(unitId);
            const locked = unitId > 1 && !quizDone.includes(unitId - 1) && !completed;
            return (
              <article key={id} className={`${card3d} ${completed ? '!bg-green-50 border-2 !border-green-300' : locked ? 'opacity-75 !bg-gray-50 hover:translate-y-0' : ''}`}>
                <div className="flex items-center justify-between">
                  <span className="text-xs font-extrabold tracking-wider text-[#0E7C86] bg-[#EFFAFA] px-3 py-1 rounded-full">UNIT {id}</span>
                  {completed && <span className="text-xs font-extrabold bg-green-500 text-white px-3 py-1 rounded-full">✓ DONE</span>}
                  {locked && <span className="text-xs font-extrabold bg-gray-300 text-gray-600 px-3 py-1 rounded-full">🔒 LOCKED</span>}
                </div>
                <h3 className="text-xl font-extrabold mt-3">{locked ? '🔒 ' : ''}{title}</h3>
                <p className="text-[#5B7F86] mt-1">{locked ? `Finish Unit ${unitId - 1} Quiz to unlock this unit.` : desc}</p>
                <div className="flex flex-wrap gap-2 mt-5">
                  {locked ? (
                    <>
                      <span className={lockedBtn}>🔒 Enter Unit</span>
                      <span className={lockedBtn}>🔒 Quiz</span>
                    </>
                  ) : (
                    <>
                      <Link href={`/units/${id}/speaking-ai`} className={btn3d}>Enter Unit</Link>
                      <Link href={`/units/${id}/quiz`} className={`inline-flex items-center px-5 py-3 rounded-full border-2 font-extrabold ${completed ? 'border-green-500 text-green-600 bg-white' : 'border-[#0E7C86] text-[#0E7C86] hover:bg-[#EFFAFA]'}`}>
                        {completed ? '✓ Quiz' : 'Quiz'}
                      </Link>
                    </>
                  )}
                </div>
                {locked && <p className="text-sm text-gray-500 font-semibold mt-3">🔒 Complete Unit {unitId - 1} first, step by step.</p>}
              </article>
            );
          })}
        </section>

        <p className="text-center text-sm text-[#5B7F86] mt-12 font-semibold">Made by Isaac • Learn smarter. Practice daily.</p>
      </main>
    </div>
  );
}