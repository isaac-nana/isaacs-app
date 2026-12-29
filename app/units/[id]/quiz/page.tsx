'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';

const UNIT_NAMES = ['Family','Leisure','Different Cultures','Places to Live','Entertainment Media','The Natural World','Education','Work','Holidays and Travels','Health','Civic Responsibilities','Money'];

const QUIZZES = [
  [
    { q: 'My mother’s brother is my...', options: ['Cousin', 'Uncle', 'Nephew'], answer: 1 },
    { q: 'Choose correct: She ___ to school every day.', options: ['go', 'goes', 'going'], answer: 1 },
    { q: 'A close-knit family means...', options: ['A large family', 'A family that supports each other', 'A rich family'], answer: 1 },
    { q: 'Choose correct: I have lived here ___ 2020.', options: ['for', 'since', 'from'], answer: 1 },
    { q: 'Responsibility means...', options: ['A duty', 'A hobby', 'A holiday'], answer: 0 },
  ],
  [
    { q: 'In my spare time means...', options: ['At work', 'In my free time', 'At school'], answer: 1 },
    { q: 'Choose correct: He is interested ___ music.', options: ['in', 'on', 'at'], answer: 0 },
    { q: 'Take up a hobby means...', options: ['Stop a hobby', 'Start a hobby', 'Teach a hobby'], answer: 1 },
    { q: 'Choose correct: They ___ football yesterday.', options: ['play', 'played', 'plays'], answer: 1 },
    { q: 'Relaxing is closest to...', options: ['Stressful', 'Calming', 'Boring'], answer: 1 },
  ],
  [
    { q: 'A neighbourhood is...', options: ['The area around your home', 'A school subject', 'A type of job'], answer: 0 },
    { q: 'Choose correct: This city is ___ than my town.', options: ['big', 'bigger', 'biggest'], answer: 1 },
    { q: 'Convenient means...', options: ['Easy and useful', 'Expensive', 'Dangerous'], answer: 0 },
    { q: 'Choose correct: There ___ many parks here.', options: ['is', 'are', 'be'], answer: 1 },
    { q: 'Facilities are...', options: ['Buildings and services for people', 'Family members', 'Weather'], answer: 0 },
  ],
  [
    { q: 'A balanced diet means...', options: ['Only fruit', 'Different healthy foods', 'No breakfast'], answer: 1 },
    { q: 'Choose correct: You should ___ more water.', options: ['drink', 'drinks', 'drinking'], answer: 0 },
    { q: 'Stay active means...', options: ['Sleep more', 'Exercise regularly', 'Sit all day'], answer: 1 },
    { q: 'Choose correct: She has ___ her homework.', options: ['finish', 'finished', 'finishing'], answer: 1 },
    { q: 'Reduce stress means...', options: ['Feel less worried', 'Work harder', 'Eat faster'], answer: 0 },
  ],
];

export default function UnitQuizPage() {
  const params = useParams();
  const unitId = Number(params.id) || 1;
  const unitName = UNIT_NAMES[unitId - 1] || 'IELTS';
  const questions = QUIZZES[(unitId - 1) % QUIZZES.length];
  const [answers, setAnswers] = useState<number[]>([]);
  const [checked, setChecked] = useState(false);
  const [quizDone, setQuizDone] = useState<number[]>([]);
  const [loaded, setLoaded] = useState(false);
  const score = questions.filter((q, i) => answers[i] === q.answer).length;
  const allAnswered = questions.every((_, i) => answers[i] !== undefined);
  const locked = loaded && unitId > 1 && !quizDone.includes(unitId - 1) && !quizDone.includes(unitId);

  useEffect(() => {
    try { setQuizDone(JSON.parse(localStorage.getItem('isaac-quiz-done') || '[]')); } catch {}
    setLoaded(true);
  }, []);

  function checkAnswers() {
    if (!allAnswered) return;
    setChecked(true);
    if (!quizDone.includes(unitId)) {
      const next = [...quizDone, unitId];
      setQuizDone(next);
      localStorage.setItem('isaac-quiz-done', JSON.stringify(next));
    }
  }

  if (locked) {
    return (
      <div className="min-h-screen bg-[#F4F8FB] text-[#102A43] p-6 flex items-center justify-center">
        <div className="bg-white rounded-[28px] p-10 text-center shadow-[0_18px_40px_rgba(11,31,58,0.12)] max-w-md">
          <div className="text-6xl">🔒</div>
          <h1 className="text-3xl font-extrabold mt-4">Unit {unitId} Quiz Locked</h1>
          <p className="text-[#5B7F86] mt-2">Finish Unit {unitId - 1} Quiz first. Then this quiz opens automatically.</p>
          <Link href={`/units/${unitId - 1}/quiz`} className="inline-block mt-6 bg-gradient-to-r from-[#0E7C86] to-[#14B8A6] text-white font-extrabold px-7 py-3.5 rounded-full shadow-[0_7px_0_#0B5563]">Go to Unit {unitId - 1} Quiz →</Link>
          <div><Link href="/" className="inline-block mt-4 font-bold text-[#0E7C86]">← Dashboard</Link></div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F4F8FB] text-[#102A43] p-6">
      <div className="max-w-4xl mx-auto">
        <div className="flex flex-wrap justify-between items-center gap-3">
          <div>
            <p className="text-xs font-extrabold tracking-[0.3em] text-[#14B8A6]">ISAAC&apos;S APP • UNIT {unitId} QUIZ</p>
            <h1 className="text-3xl md:text-4xl font-extrabold mt-2">{unitName} Quiz</h1>
            <p className="text-[#5B7F86] mt-1">Answer all {questions.length} questions, then check answers to unlock Unit {unitId + 1 > 12 ? '🎉' : unitId + 1}.</p>
          </div>
          <Link href="/" className="bg-[#0B1F3A] text-white font-extrabold px-6 py-3 rounded-full shadow-[0_6px_0_#061426]">← Dashboard</Link>
        </div>

        <section className="space-y-4 mt-6">
          {questions.map((item, qi) => (
            <div key={qi} className="bg-white rounded-[24px] p-6 shadow-[0_12px_30px_rgba(11,31,58,0.10)] border-t-4 border-[#FACC15]">
              <h3 className="font-extrabold text-lg">{qi + 1}. {item.q}</h3>
              <div className="flex flex-wrap gap-2 mt-4">
                {item.options.map((option, oi) => {
                  const selected = answers[qi] === oi;
                  const correct = checked && oi === item.answer;
                  const wrong = checked && selected && oi !== item.answer;
                  return (
                    <button key={option} onClick={() => { const a = [...answers]; a[qi] = oi; setAnswers(a); }}
                      className={`px-5 py-2.5 rounded-full font-bold border-2 ${correct ? 'bg-green-500 border-green-500 text-white' : wrong ? 'bg-red-500 border-red-500 text-white' : selected ? 'bg-[#0E7C86] border-[#0E7C86] text-white' : 'bg-white border-teal-100'}`}>{option}</button>
                  );
                })}
              </div>
              {checked && <p className="mt-3 font-bold text-sm">{answers[qi] === item.answer ? '✓ Correct' : `✗ Correct answer: ${item.options[item.answer]}`}</p>}
            </div>
          ))}
        </section>

        {checked && (
          <div className="bg-[#0B1F3A] text-white rounded-[24px] p-6 mt-6 text-center">
            <p className="text-2xl font-extrabold">Unit {unitId} Score: {score} / {questions.length} ✓</p>
            <p className="text-teal-100 mt-1">{unitId < 12 ? `Unit ${unitId + 1} Quiz is now unlocked automatically.` : '🎉 All 12 unit quizzes completed!'}</p>
          </div>
        )}

        <div className="flex flex-wrap gap-3 mt-6 pb-10">
          <button onClick={checkAnswers} disabled={!allAnswered}
            className={`font-extrabold px-7 py-3.5 rounded-full ${allAnswered ? 'bg-gradient-to-r from-[#0E7C86] to-[#14B8A6] text-white shadow-[0_7px_0_#0B5563]' : 'bg-gray-200 text-gray-400 cursor-not-allowed'}`}>
            {allAnswered ? 'Check Answers ✓ Unlock Next' : `Answer All ${questions.length} Questions First`}
          </button>
          <button onClick={() => { setAnswers([]); setChecked(false); }} className="bg-white border-2 border-teal-100 font-extrabold px-7 py-3.5 rounded-full">Try Again</button>
          {checked && unitId < 12 && <Link href={`/units/${unitId + 1}/quiz`} className="bg-[#FACC15] text-[#0B1F3A] font-extrabold px-7 py-3.5 rounded-full shadow-[0_7px_0_#A16207]">Next Unit {unitId + 1} Quiz →</Link>}
        </div>
      </div>
    </div>
  );
}