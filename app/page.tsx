"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

const ISAAC_UNITS = [
  { id: "1", title: "Family", description: "Relationships, household, and traditions." },
  { id: "2", title: "Leisure", description: "Hobbies, free time, and daily routines." },
  { id: "3", title: "Different Cultures", description: "Customs, festivals, and diversity." },
  { id: "4", title: "Places to Live", description: "Homes, neighbourhoods, and cities." },
  { id: "5", title: "Entertainment Media", description: "Movies, music, and online media." },
  { id: "6", title: "The Natural World", description: "Nature, weather, and the environment." },
  { id: "7", title: "Education", description: "School subjects, studying, and teachers." },
  { id: "8", title: "Work", description: "Jobs, colleagues, and workplace habits." },
  { id: "9", title: "Holidays and Travel", description: "Trips, destinations, and sightseeing." },
  { id: "10", title: "Health", description: "Fitness, diet, and healthy routines." },
  { id: "11", title: "Civic Responsibilities", description: "Community, volunteering, and citizenship." },
  { id: "12", title: "Money", description: "Saving, spending, and budgeting." },
];

const WEEK = [
  { id: 1, day: "Mon", label: "Reading" },
  { id: 2, day: "Tue", label: "Listening" },
  { id: 3, day: "Wed", label: "Writing Task 1" },
  { id: 4, day: "Thu", label: "Speaking" },
  { id: 5, day: "Fri", label: "Writing Task 2" },
  { id: 6, day: "Sat", label: "Mock Test" },
];

export default function IsaacDashboard() {
  const [done, setDone] = useState<number[]>([]);
  const [watchDone, setWatchDone] = useState<number[]>([]);

  useEffect(() => {
    try { setDone(JSON.parse(localStorage.getItem("isaac-schedule-done") || "[]")); } catch {}
    try { setWatchDone(JSON.parse(localStorage.getItem("isaac-watch-play-done") || "[]")); } catch {}
  }, []);

  const percent = Math.round((done.length / WEEK.length) * 100);

  return (
    <div className="min-h-screen bg-[#EFFAFA] text-[#073B3F] font-sans">
      <header className="bg-[#0E7C86] text-white shadow-sm">
        <div className="max-w-7xl mx-auto px-6 py-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <span className="text-xs uppercase tracking-widest text-teal-100 font-semibold">Isaac&apos;s App</span>
            <h1 className="text-2xl font-bold tracking-tight">Isaac&apos;s IELTS Learning Portal</h1>
          </div>
          <nav className="flex flex-wrap gap-2 text-sm font-medium">
            <span className="px-3 py-1.5 rounded-full bg-[#14B8A6] text-white">Dashboard</span>
            <Link href="/vocabulary" className="px-3 py-1.5 text-teal-50 hover:bg-[#14B8A6] rounded-full">Vocabulary</Link>
            <Link href="/watch-play" className="px-3 py-1.5 text-teal-50 hover:bg-[#14B8A6] rounded-full">🎬 Watch &amp; Play ✓ {watchDone.length}/12</Link>
            <Link href="/writing?task=1" className="px-3 py-1.5 text-teal-50 hover:bg-[#14B8A6] rounded-full">Writing</Link>
            <Link href="/schedule" className="px-3 py-1.5 text-teal-50 hover:bg-[#14B8A6] rounded-full">Schedule ✓ {done.length}/6</Link>
          </nav>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-8">
        <section className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-3xl border border-teal-100 shadow-sm p-6">
            <div className="flex justify-between items-center">
              <h2 className="font-bold text-lg">📅 Weekly Schedule</h2>
              <span className="font-extrabold text-[#0E7C86]">{done.length}/6 · {percent}%</span>
            </div>
            <div className="h-3 bg-teal-100 rounded-full mt-3 overflow-hidden">
              <div className="h-full bg-[#14B8A6] transition-all" style={{ width: percent + "%" }} />
            </div>
            <ul className="mt-4 space-y-2 text-sm">
              {WEEK.map((d) => (
                <li key={d.id} className="flex items-center gap-2">
                  <span className={done.includes(d.id) ? "w-6 h-6 rounded-full bg-green-500 text-white flex items-center justify-center font-bold" : "w-6 h-6 rounded-full border-2 border-teal-200 flex items-center justify-center text-transparent font-bold"}>✓</span>
                  <b>{d.day}</b>
                  <span className={done.includes(d.id) ? "line-through text-gray-400" : ""}>{d.label}</span>
                </li>
              ))}
            </ul>
            <Link href="/schedule" className="block text-center mt-5 py-2.5 rounded-full bg-[#0E7C86] text-white text-sm font-bold">Open Schedule →</Link>
          </div>

          <div className="bg-white rounded-3xl border border-teal-100 shadow-sm p-6">
            <h2 className="font-bold text-lg">🎬 Watch &amp; Play</h2>
            <p className="text-sm text-[#5B7F86] mt-2">Separate section. Watch English conversations, take notes, play word games.</p>
            <p className="font-extrabold text-[#0E7C86] mt-3">✓ {watchDone.length}/12 done</p>
            <Link href="/watch-play" className="block text-center mt-5 py-2.5 rounded-full bg-[#14B8A6] text-white text-sm font-bold">Watch &amp; Play →</Link>
          </div>

          <div className="bg-white rounded-3xl border border-teal-100 shadow-sm p-6">
            <h2 className="font-bold text-lg">✍️ Writing Task 1</h2>
            <p className="text-sm text-[#5B7F86] mt-2">Charts, tables, maps and diagrams. 8 questions, 150+ words, AI Tutor hints.</p>
            <Link href="/writing?task=1" className="block text-center mt-5 py-2.5 rounded-full bg-[#14B8A6] text-white text-sm font-bold">Learn Task 1 →</Link>
          </div>

          <div className="bg-white rounded-3xl border border-teal-100 shadow-sm p-6">
            <h2 className="font-bold text-lg">📝 Writing Task 2</h2>
            <p className="text-sm text-[#5B7F86] mt-2">Essay questions the IELTS way. 8 questions, 250+ words, AI Tutor checks.</p>
            <Link href="/writing?task=2" className="block text-center mt-5 py-2.5 rounded-full bg-[#14B8A6] text-white text-sm font-bold">Learn Task 2 →</Link>
          </div>
        </section>

        <div className="mb-8 bg-white border-l-4 border-[#14B8A6] p-4 rounded-r-2xl shadow-sm">
          <p className="text-sm"><strong>Course Structure:</strong> Each unit contains a reading assignment, speaking practice, and a discussion forum.</p>
        </div>

        <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {ISAAC_UNITS.map((unit) => (
            <article key={unit.id} className="bg-white rounded-3xl border border-teal-100 shadow-sm p-6 flex flex-col justify-between">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-[#0E7C86]">Unit {unit.id}</span>
                <h2 className="text-lg font-bold mt-1">{unit.title}</h2>
                <p className="text-sm text-[#5B7F86] mt-2">{unit.description}</p>
                <div className="mt-6 space-y-2">
                  <div className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Unit Activities</div>
                  <ul className="space-y-1.5 text-sm">
                    <li className="flex items-center gap-2"><span className="w-2 h-2 rounded-full bg-[#14B8A6]" />Reading Assignment</li>
                    <li className="flex items-center gap-2"><span className="w-2 h-2 rounded-full bg-[#14B8A6]" />Speaking Practice (AI)</li>
                    <li className="flex items-center gap-2"><span className="w-2 h-2 rounded-full bg-[#14B8A6]" />Discussion Forum</li>
                  </ul>
                </div>
              </div>
              <div className="mt-6 pt-4 border-t border-gray-100">
                <Link href={"/units/" + unit.id + "/speaking-ai"} className="block text-center py-2.5 px-3 rounded-full bg-[#0E7C86] hover:bg-[#14B8A6] text-white text-sm font-bold transition">Enter Unit</Link>
              </div>
            </article>
          ))}
        </section>

        <p className="text-center text-sm text-[#5B7F86] mt-10">Made by Isaac</p>
      </main>
    </div>
  );
}