"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";

type Session = { id: number; day: string; topic: string; duration: string; href: string; label: string };

const DEFAULT: Session[] = [
  { id: 1, day: "Monday", topic: "Reading Comprehension & Vocabulary", duration: "60 mins", href: "/units/1/quiz", label: "Start Reading" },
  { id: 2, day: "Tuesday", topic: "Listening Practice & Note-taking", duration: "45 mins", href: "/quizzes", label: "Start Listening" },
  { id: 3, day: "Wednesday", topic: "Writing Task 1: Learn + Practice", duration: "60 mins", href: "/writing?task=1", label: "Learn Task 1" },
  { id: 4, day: "Thursday", topic: "Speaking Fluency Practice", duration: "30 mins", href: "/units/1/speaking-ai", label: "Start Speaking" },
  { id: 5, day: "Friday", topic: "Writing Task 2: Learn + Practice", duration: "60 mins", href: "/writing?task=2", label: "Learn Task 2" },
  { id: 6, day: "Saturday", topic: "Full Mock Test & Review", duration: "120 mins", href: "/quizzes", label: "Start Mock Test" },
];

export default function SchedulePage() {
  const [done, setDone] = useState<number[]>([]);
  const refs = useRef<{ [key: number]: HTMLDivElement | null }>({});

  useEffect(() => {
    try {
      const saved: number[] = JSON.parse(localStorage.getItem("isaac-schedule-done") || "[]");
      // Keep only in order: 1, then 2, then 3...
      const ordered: number[] = [];
      for (const s of DEFAULT) {
        if (saved.includes(s.id)) ordered.push(s.id);
        else break;
      }
      setDone(ordered);
    } catch {}
  }, []);

  const currentId = DEFAULT.find((s) => !done.includes(s.id))?.id;

  function save(next: number[]) {
    setDone(next);
    localStorage.setItem("isaac-schedule-done", JSON.stringify(next));
  }

  function complete(id: number) {
    if (id !== currentId) return;
    const next = [...done, id];
    save(next);
    const nextSession = DEFAULT.find((s) => !next.includes(s.id));
    if (nextSession) {
      setTimeout(() => {
        refs.current[nextSession.id]?.scrollIntoView({ behavior: "smooth", block: "center" });
      }, 300);
    }
  }

  function undo(id: number) {
    // Undo this one and lock everything after it again
    save(done.filter((x) => x < id));
  }

  function resetWeek() {
    save([]);
    setTimeout(() => refs.current[1]?.scrollIntoView({ behavior: "smooth", block: "center" }), 300);
  }

  const percent = Math.round((done.length / DEFAULT.length) * 100);

  return (
    <div className="min-h-screen bg-[#EFFAFA] text-[#073B3F] p-6">
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="flex flex-wrap justify-between items-center gap-3">
          <div>
            <p className="text-sm font-bold text-[#14B8A6]">ISAAC&apos;S APP</p>
            <h1 className="text-3xl font-bold">Study Schedule</h1>
            <p className="text-[#5B7F86] mt-1">Finish one, unlock the next. Bit by bit.</p>
          </div>
          <Link href="/" className="bg-[#0E7C86] text-white font-bold px-5 py-2.5 rounded-full">← Dashboard</Link>
        </div>

        <div className="bg-white rounded-3xl p-5 shadow-sm">
          <div className="flex justify-between font-bold">
            <span>Weekly Progress</span>
            <span>{done.length}/6 · {percent}%</span>
          </div>
          <div className="h-3 bg-teal-100 rounded-full mt-3 overflow-hidden">
            <div className="h-full bg-[#14B8A6] transition-all" style={{ width: percent + "%" }} />
          </div>
          {percent === 100 ? (
            <div className="mt-3 flex flex-wrap justify-between items-center gap-2">
              <p className="font-bold text-[#0E7C86]">🎉 Week completed. Well done!</p>
              <button onClick={resetWeek} className="bg-[#14B8A6] text-white font-bold px-4 py-2 rounded-full text-sm">Start New Week</button>
            </div>
          ) : (
            <p className="mt-3 text-sm text-[#5B7F86]">Now: <b>{DEFAULT.find((s) => s.id === currentId)?.day}</b>. Finish it to unlock the next day.</p>
          )}
        </div>

        <div className="grid gap-4">
          {DEFAULT.map((s) => {
            const completed = done.includes(s.id);
            const isCurrent = s.id === currentId;
            const locked = !completed && !isCurrent;
            return (
              <div
                key={s.id}
                ref={(el) => { refs.current[s.id] = el; }}
                className={
                  "flex flex-wrap items-center justify-between gap-4 rounded-3xl border p-5 shadow-sm " +
                  (completed
                    ? "border-green-300 bg-green-50"
                    : isCurrent
                    ? "border-[#14B8A6] bg-white ring-4 ring-teal-100"
                    : "border-slate-200 bg-slate-100 opacity-60")
                }
              >
                <div className="flex items-center gap-4">
                  <span className={completed ? "w-10 h-10 rounded-full bg-green-500 text-white flex items-center justify-center text-xl font-extrabold" : isCurrent ? "w-10 h-10 rounded-full bg-[#14B8A6] text-white flex items-center justify-center font-extrabold" : "w-10 h-10 rounded-full bg-slate-300 flex items-center justify-center"}>
                    {completed ? "✓" : locked ? "🔒" : s.id}
                  </span>
                  <div>
                    <div className="flex flex-wrap gap-2 items-center">
                      <span className="bg-[#EFFAFA] text-[#0E7C86] px-2.5 py-1 rounded-full text-xs font-bold">{s.day}</span>
                      <span className="text-sm text-[#5B7F86]">{s.duration}</span>
                      {completed && <span className="text-green-600 font-bold text-sm">✓ Completed</span>}
                      {isCurrent && <span className="text-[#0E7C86] font-bold text-sm">▶ Do this now</span>}
                      {locked && <span className="text-slate-500 font-bold text-sm">🔒 Locked, finish previous first</span>}
                    </div>
                    <h3 className={completed ? "mt-2 text-lg font-semibold line-through text-gray-400" : "mt-2 text-lg font-semibold"}>{s.topic}</h3>
                  </div>
                </div>

                <div className="flex gap-2">
                  {locked ? (
                    <button disabled className="bg-slate-300 text-slate-600 px-4 py-2 rounded-full text-sm font-bold cursor-not-allowed">🔒 Locked</button>
                  ) : (
                    <>
                      <Link href={s.href} className="bg-[#14B8A6] text-white px-4 py-2 rounded-full text-sm font-bold">{s.label} →</Link>
                      {completed ? (
                        <button onClick={() => undo(s.id)} className="bg-gray-200 px-4 py-2 rounded-full text-sm font-bold">Undo</button>
                      ) : (
                        <button onClick={() => complete(s.id)} className="bg-[#0E7C86] text-white px-4 py-2 rounded-full text-sm font-bold">Mark Done ✓</button>
                      )}
                    </>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        <p className="text-center text-sm text-[#5B7F86]">Made by Isaac</p>
      </div>
    </div>
  );
}