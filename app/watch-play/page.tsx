"use client";
import { useEffect, useState } from "react";
import Link from "next/link";

const UNITS = [
  { id: 1, title: "Family", video: "Family Life: Daily Conversation", link: "https://www.youtube.com/results?search_query=%22Family+Life+-+English+Speaking+Practice+with+Daily+Conversation%22", word: "relative", meaning: "a family member", options: ["a family member", "a neighbour", "a teacher"] },
  { id: 2, title: "Leisure", video: "Talking About Hobbies: David & Lilly", link: "https://www.youtube.com/results?search_query=%22Talking+About+Hobbies+in+English%22+%22David+%26+Lilly%22", word: "leisure", meaning: "free time", options: ["work time", "free time", "sleep time"] },
  { id: 3, title: "Different Cultures", video: "Conversation: Cultures & Festivals", link: "https://www.youtube.com/results?search_query=english+conversation+different+cultures+festivals+ESL", word: "custom", meaning: "a traditional way of doing something", options: ["a traditional way of doing something", "a new invention", "a school subject"] },
  { id: 4, title: "Places to Live", video: "Describe Your House: Emily & Paul", link: "https://www.youtube.com/results?search_query=%22How+to+Describe+Your+House+Like+a+Native+Speaker%22+Emily+Paul", word: "neighbourhood", meaning: "the area around your home", options: ["a big city", "the area around your home", "a bedroom"] },
  { id: 5, title: "Entertainment Media", video: "Conversation: Movies & Music", link: "https://www.youtube.com/results?search_query=english+conversation+talking+about+movies+music+ESL", word: "audience", meaning: "people watching a film or show", options: ["people watching a film or show", "actors only", "a camera"] },
  { id: 6, title: "The Natural World", video: "Conversation: Nature, Animals & Weather", link: "https://www.youtube.com/results?search_query=english+conversation+nature+animals+weather+ESL", word: "environment", meaning: "nature around us", options: ["a building", "nature around us", "a computer"] },
  { id: 7, title: "Education", video: "Conversation: Teacher & Student", link: "https://www.youtube.com/results?search_query=english+conversation+teacher+student+school+subjects+ESL", word: "subject", meaning: "something you study, like maths", options: ["something you study, like maths", "a holiday", "a job"] },
  { id: 8, title: "Work", video: "Conversation: Job Interview & Colleagues", link: "https://www.youtube.com/results?search_query=english+conversation+job+interview+colleagues+work+ESL", word: "colleague", meaning: "a person you work with", options: ["your boss only", "a person you work with", "a customer"] },
  { id: 9, title: "Holidays and Travel", video: "At the Hotel: Tom & Nina Conversation", link: "https://www.youtube.com/results?search_query=%22At+the+Hotel+in+English%22+Tom+Nina+conversation", word: "destination", meaning: "the place you are travelling to", options: ["the place you are travelling to", "a suitcase", "a ticket price"] },
  { id: 10, title: "Health", video: "Conversation: Doctor, Food & Exercise", link: "https://www.youtube.com/results?search_query=english+conversation+doctor+patient+healthy+food+exercise+ESL", word: "diet", meaning: "the food you usually eat", options: ["exercise only", "the food you usually eat", "a hospital"] },
  { id: 11, title: "Civic Responsibilities", video: "Conversation: Volunteering & Community", link: "https://www.youtube.com/results?search_query=english+conversation+volunteering+helping+community+ESL", word: "volunteer", meaning: "help without being paid", options: ["help without being paid", "work for money", "watch TV"] },
  { id: 12, title: "Money", video: "Money, Saving & Spending: Tom & Emma", link: "https://www.youtube.com/results?search_query=%22Money%2C+Saving+%26+Spending%22+Tom+Emma+english+conversation", word: "budget", meaning: "a plan for spending money", options: ["a bank card", "a plan for spending money", "a shop"] },
];

export default function WatchPlayPage() {
  const [selected, setSelected] = useState(1);
  const [done, setDone] = useState<number[]>([]);
  const [notes, setNotes] = useState("");
  const [answer, setAnswer] = useState("");
  const [message, setMessage] = useState("");

  const unit = UNITS[selected - 1];
  const currentId = UNITS.find((u) => !done.includes(u.id))?.id;
  const percent = Math.round((done.length / UNITS.length) * 100);

  useEffect(() => {
    try {
      const saved: number[] = JSON.parse(localStorage.getItem("isaac-watch-play-done") || "[]");
      const ordered: number[] = [];
      for (const u of UNITS) {
        if (saved.includes(u.id)) ordered.push(u.id);
        else break;
      }
      setDone(ordered);
      setSelected(Math.min(ordered.length + 1, 12));
    } catch {}
  }, []);

  useEffect(() => {
    setNotes(localStorage.getItem("isaac-notes-" + selected) || "");
    setAnswer("");
    setMessage("");
  }, [selected]);

  function saveNotes(value: string) {
    setNotes(value);
    localStorage.setItem("isaac-notes-" + selected, value);
  }

  function checkGame() {
    if (!answer) { setMessage("Choose an answer first."); return; }
    if (answer !== unit.meaning) { setMessage("❌ Try again. Think about the conversation and unit words."); return; }
    if (notes.trim().split(/\s+/).filter(Boolean).length < 10) { setMessage("✓ Game correct. Now write notes, at least 10 words, then check again."); return; }
    const next = done.includes(unit.id) ? done : [...done, unit.id].sort((a, b) => a - b);
    setDone(next);
    localStorage.setItem("isaac-watch-play-done", JSON.stringify(next));
    setMessage("🎉 Correct. Unit " + unit.id + " completed ✓ Next unit unlocked.");
    if (unit.id < 12) setTimeout(() => setSelected(unit.id + 1), 1200);
  }

  return (
    <div className="min-h-screen bg-[#EFFAFA] text-[#073B3F] p-6">
      <div className="max-w-6xl mx-auto space-y-6">
        <div className="flex flex-wrap justify-between items-center gap-3">
          <div>
            <p className="text-sm font-bold text-[#14B8A6]">ISAAC&apos;S APP</p>
            <h1 className="text-3xl font-bold">🎬 Watch &amp; Play</h1>
            <p className="text-[#5B7F86] mt-1">Watch an English conversation, take notes, play the word game. Finish one unit, unlock the next.</p>
          </div>
          <Link href="/" className="bg-[#0E7C86] text-white font-bold px-5 py-2.5 rounded-full">← Dashboard</Link>
        </div>

        <div className="bg-white rounded-3xl p-5 shadow-sm">
          <div className="flex justify-between font-bold"><span>Progress</span><span>{done.length}/12 · {percent}%</span></div>
          <div className="h-3 bg-teal-100 rounded-full mt-3 overflow-hidden">
            <div className="h-full bg-[#14B8A6] transition-all" style={{ width: percent + "%" }} />
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          <section className="bg-white rounded-3xl p-5 shadow-sm h-fit">
            <h2 className="font-bold text-lg mb-3">Collins Units</h2>
            <div className="space-y-2">
              {UNITS.map((u) => {
                const completed = done.includes(u.id);
                const locked = !completed && u.id !== currentId;
                return (
                  <button key={u.id} disabled={locked} onClick={() => setSelected(u.id)}
                    className={"w-full text-left px-4 py-3 rounded-2xl font-semibold flex justify-between " + (selected === u.id ? "bg-[#14B8A6] text-white" : completed ? "bg-green-50" : locked ? "bg-slate-100 text-slate-400 cursor-not-allowed" : "bg-[#EFFAFA]")}>
                    <span>Unit {u.id}: {u.title}</span>
                    <span>{completed ? "✓" : locked ? "🔒" : "▶"}</span>
                  </button>
                );
              })}
            </div>
          </section>

          <section className="lg:col-span-2 space-y-6">
            <div className="bg-white rounded-3xl p-6 shadow-sm">
              <h2 className="text-xl font-bold">1. 🎬 Watch Conversation: Unit {unit.id} {unit.title}</h2>
              <p className="mt-2 font-semibold text-[#0E7C86]">{unit.video}</p>
              <p className="text-[#5B7F86] mt-2">Click Watch, open the first video, watch 3 to 5 minutes with English subtitles. Listen for unit words.</p>
              <a href={unit.link} target="_blank" rel="noreferrer" className="inline-block mt-4 bg-red-600 text-white font-extrabold px-6 py-3 rounded-full">
                ▶ Watch Conversation on YouTube
              </a>
            </div>

            <div className="bg-white rounded-3xl p-6 shadow-sm">
              <h2 className="text-xl font-bold">2. 📝 Take Notes</h2>
              <p className="text-[#5B7F86] mt-2">Write: 5 new words, 1 sentence you heard, what did they talk about?</p>
              <textarea value={notes} onChange={(e) => saveNotes(e.target.value)} rows={7}
                placeholder={"New words:\n1.\n2.\n3.\n4.\n5.\n\nSentence I heard:\n\nThey talked about:"}
                className="w-full mt-4 border-2 border-teal-100 rounded-2xl p-4 outline-none focus:border-[#14B8A6]" />
              <p className="text-sm font-bold text-[#5B7F86] mt-2">{notes.trim() ? notes.trim().split(/\s+/).length : 0} words · notes saved automatically ✓</p>
            </div>

            <div className="bg-white rounded-3xl p-6 shadow-sm">
              <h2 className="text-xl font-bold">3. 🎮 Play: Word Game</h2>
              <p className="mt-3 text-lg">What does <b className="text-[#0E7C86]">{unit.word}</b> mean?</p>
              <div className="grid gap-2 mt-4">
                {unit.options.map((option) => (
                  <button key={option} onClick={() => setAnswer(option)}
                    className={"text-left px-4 py-3 rounded-2xl font-semibold border-2 " + (answer === option ? "border-[#14B8A6] bg-[#EFFAFA]" : "border-teal-100 bg-white")}>
                    {answer === option ? "● " : "○ "}{option}
                  </button>
                ))}
              </div>
              <button onClick={checkGame} className="mt-4 bg-[#0E7C86] text-white font-extrabold px-6 py-3 rounded-full">Check Answer ✓</button>
              {message && <p className="mt-3 font-bold">{message}</p>}
            </div>
          </section>
        </div>

        <p className="text-center text-sm text-[#5B7F86]">Made by Isaac</p>
      </div>
    </div>
  );
}