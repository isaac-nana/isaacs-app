"use client";

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";

type Question = [string, string[], number, string];

export const UNITS: { label: string; title: string; questions: Question[] }[] = [
  { label: "Unit One", title: "Family", questions: [
    ["My mother's sister is my ____.", ["aunt", "cousin", "niece", "sister"], 0, "Mother's sister = aunt."],
    ["A child with no brothers or sisters is an ____ child.", ["only", "single", "alone", "one"], 0, "An only child."],
    ["My father's father is my ____.", ["uncle", "grandfather", "nephew", "brother"], 1, "Father's father = grandfather."],
  ]},
  { label: "Unit Two", title: "Education", questions: [
    ["You study for a degree at a ____.", ["school", "university", "library", "class"], 1, "Degree = university."],
    ["The person who teaches at university is a ____.", ["pupil", "student", "lecturer", "headteacher"], 2, "University teacher = lecturer."],
    ["You must ____ an exam to pass the course.", ["make", "do", "take", "write"], 2, "Take an exam."],
  ]},
  { label: "Unit Three", title: "Work", questions: [
    ["She applied ____ a job.", ["to", "for", "at", "with"], 1, "Apply for a job."],
    ["He was ____ because he was always late.", ["hired", "fired", "promoted", "retired"], 1, "Fired = lost job."],
    ["A person without a job is ____.", ["employed", "unemployed", "retired", "busy"], 1, "Unemployed."],
  ]},
  { label: "Unit Four", title: "Health", questions: [
    ["I have a ____ throat.", ["sore", "pain", "hurt", "ill"], 0, "A sore throat."],
    ["The doctor gave me a ____ for medicine.", ["recipe", "prescription", "receipt", "note"], 1, "Prescription."],
    ["You should ____ exercise every day.", ["make", "do", "play", "go"], 1, "Do exercise."],
  ]},
  { label: "Unit Five", title: "Travel", questions: [
    ["We stayed in a hotel and had ____ included.", ["breakfast", "luggage", "ticket", "passport"], 0, "Breakfast included."],
    ["The plane ____ at 9pm.", ["takes off", "gets off", "puts off", "turns off"], 0, "Plane takes off."],
    ["You need a ____ to travel abroad.", ["ticket", "passport", "bag", "map"], 1, "Passport."],
  ]},
  { label: "Unit Six", title: "Environment", questions: [
    ["We should ____ plastic bottles.", ["recycle", "pollute", "waste", "burn"], 0, "Recycle plastic."],
    ["Cars cause air ____.", ["pollution", "weather", "climate", "energy"], 0, "Air pollution."],
    ["Solar power is ____ energy.", ["fossil", "renewable", "dirty", "nuclear"], 1, "Renewable energy."],
  ]},
  { label: "Unit Seven", title: "Technology", questions: [
    ["Please ____ your phone, the battery is low.", ["charge", "load", "fill", "power"], 0, "Charge your phone."],
    ["I downloaded an ____ on my phone.", ["app", "web", "site", "file"], 0, "An app."],
    ["Click the ____ to open the website.", ["link", "key", "screen", "mouse"], 0, "Click the link."],
  ]},
  { label: "Unit Eight", title: "Food", questions: [
    ["She is a ____, she doesn't eat meat.", ["vegetarian", "vegan chef", "butcher", "baker"], 0, "Vegetarian."],
    ["Add a ____ of salt.", ["pinch", "piece", "slice", "loaf"], 0, "A pinch of salt."],
    ["We need to ____ the cake for 30 minutes.", ["bake", "boil", "fry", "grill"], 0, "Bake a cake."],
  ]},
  { label: "Unit Nine", title: "Sport", questions: [
    ["He ____ a goal in the final.", ["scored", "won", "beat", "played"], 0, "Score a goal."],
    ["She won a gold ____.", ["cup", "medal", "prize game", "match"], 1, "Gold medal."],
    ["They train at the ____ every day.", ["gym", "pitch only", "pool only", "court only"], 0, "Train at the gym."],
  ]},
  { label: "Unit Ten", title: "Crime", questions: [
    ["The ____ stole a car.", ["thief", "judge", "lawyer", "witness"], 0, "Thief steals."],
    ["He was arrested by the ____.", ["police", "court", "prison", "law"], 0, "Arrested by police."],
    ["Breaking the law is a ____.", ["crime", "fine", "rule", "case"], 0, "A crime."],
  ]},
  { label: "Unit Eleven", title: "Media", questions: [
    ["I read the news in a ____.", ["newspaper", "novel", "letter", "diary"], 0, "Newspaper."],
    ["The film got good ____.", ["reviews", "news", "ads", "shows"], 0, "Good reviews."],
    ["She works as a ____ for TV.", ["presenter", "viewer", "audience", "channel"], 0, "TV presenter."],
  ]},
  { label: "Unit Twelve", title: "Money", questions: [
    ["I need to ____ money from the bank.", ["borrow", "lend", "owe", "pay"], 0, "Borrow from bank."],
    ["Can you ____ me £10? I'll pay you back.", ["borrow", "lend", "owe", "spend"], 1, "Lend me money."],
    ["This bag is too ____, I can't afford it.", ["cheap", "expensive", "free", "rich"], 1, "Too expensive."],
  ]},
];

export default function QuizPage() {
  const params = useParams();
  const router = useRouter();
  const id = Number(params.id || 1);
  const unit = UNITS[id - 1] || UNITS[0];
  const questions = unit.questions;
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [submitted, setSubmitted] = useState(false);
  const answered = Object.keys(answers).length;
  const score = questions.filter((q, i) => answers[i] === q[2]).length;

  function done() {
    if (!submitted) { setSubmitted(true); window.scrollTo({ top: 0, behavior: "smooth" }); }
    else router.push(id < UNITS.length ? `/units/${id + 1}/quiz` : "/units");
  }

  return (
    <div className="min-h-screen bg-[#EFFAFA] text-[#073B3F] p-6 pb-28">
      <div className="max-w-2xl mx-auto">
        <div className="sticky top-4 z-10 bg-[#0E7C86] text-white rounded-full pl-5 pr-2 py-2 flex items-center justify-between font-bold">
          <span>{unit.label}: {unit.title}</span>
          <span>{answered}/{questions.length}</span>
          <button type="button" onClick={done} className="bg-[#14B8A6] text-white font-extrabold py-2.5 px-6 rounded-full">
            {submitted ? (id < UNITS.length ? `Next Unit ${id + 1} →` : "Done ✓ Units") : "Done ✓"}
          </button>
        </div>
        <h1 className="text-2xl font-bold mt-8 mb-6">Quiz: {unit.label} ({unit.title})</h1>
        {submitted && (
          <div className="p-6 rounded-3xl shadow bg-white text-center mb-6">
            <p className="text-4xl font-extrabold">{score} / {questions.length}</p>
            <button type="button" onClick={() => { setAnswers({}); setSubmitted(false); }} className="mt-4 bg-[#0E7C86] text-white font-semibold py-2.5 px-5 rounded-full">Retake</button>
          </div>
        )}
        {questions.map((q, qIdx) => (
          <div key={qIdx} className="mb-4 bg-white rounded-3xl p-6 shadow-sm">
            <p className="font-medium text-lg mb-3">{qIdx + 1}. {q[0]}</p>
            <div className="space-y-2">
              {q[1].map((opt, optIdx) => {
                const isSelected = answers[qIdx] === optIdx;
                const isCorrect = optIdx === q[2];
                let style = "bg-[#F4FEFE] border-[#BFE8E8]";
                if (submitted) style = isCorrect ? "bg-green-100 border-green-500 font-semibold" : isSelected ? "bg-red-100 border-red-500" : "bg-gray-50 border-gray-200 text-gray-400";
                else if (isSelected) style = "bg-[#D9F2F2] border-[#0E7C86] font-medium";
                return (
                  <button key={optIdx} type="button" disabled={submitted}
                    onClick={() => setAnswers((p) => ({ ...p, [qIdx]: optIdx }))}
                    className={`w-full p-3 rounded-xl border-2 text-left ${style}`}>{opt}</button>
                );
              })}
            </div>
            {submitted && <p className="mt-3 text-sm italic bg-[#EFFAFA] p-3 rounded-xl"><b>{answers[qIdx] === q[2] ? "Correct! " : `Correct answer: ${q[1][q[2]]}. `}</b>{q[3]}</p>}
          </div>
        ))}
      </div>
      <div className="fixed left-0 right-0 bottom-0 bg-white p-4 shadow text-center">
        <button type="button" onClick={done} className="w-full max-w-2xl bg-[#14B8A6] text-white font-extrabold py-4 rounded-full text-lg">
          {submitted ? (id < UNITS.length ? `Done ✓ Next Unit ${id + 1} →` : "Done ✓ Back to Units") : `Done ✓ · ${answered}/${questions.length} answered`}
        </button>
      </div>
    </div>
  );
}