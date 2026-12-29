'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { supabase } from '../../../../lib/supabase';

const PASSAGES = [
  {
    title: 'The History of Tea',
    text: `Tea was first discovered in China more than 4,000 years ago. For centuries, tea was used as medicine before it became a daily drink. In the 17th century, Dutch and British traders brought tea to Europe, where it was expensive and only rich families could afford it. Later, the British began growing tea in India, which made it cheaper and popular with ordinary workers. Today, tea is the second most popular drink in the world after water. Tea contains caffeine, so drinking too much strong tea can affect sleep.`,
    questions: [
      { q: 'Tea was first used as a daily drink.', options: ['True', 'False', 'Not Given'], answer: 1 },
      { q: 'Tea became cheaper when it was grown in...', options: ['China', 'India', 'Europe'], answer: 1 },
      { q: 'Tea is the most popular drink in the world.', options: ['True', 'False', 'Not Given'], answer: 1 },
      { q: 'Strong tea can affect sleep because of...', options: ['Sugar', 'Caffeine', 'Milk'], answer: 1 },
      { q: 'British traders drank tea every morning.', options: ['True', 'False', 'Not Given'], answer: 2 },
    ],
  },
  {
    title: 'Why Cities Need Trees',
    text: `Cities are planting more trees along streets and in parks. Trees provide shade, which can reduce street temperatures on hot days. They also absorb carbon dioxide and release oxygen, improving air quality. People who live near green spaces often feel less stressed and exercise more. However, roots can damage pavements, and young trees need water and care for several years. City planners must choose the right type of tree for each place.`,
    questions: [
      { q: 'Trees can make streets cooler.', options: ['True', 'False', 'Not Given'], answer: 0 },
      { q: 'People near green spaces feel...', options: ['More stressed', 'Less stressed', 'More tired'], answer: 1 },
      { q: 'All trees are suitable for cities.', options: ['True', 'False', 'Not Given'], answer: 1 },
      { q: 'Young trees need water and care.', options: ['True', 'False', 'Not Given'], answer: 0 },
      { q: 'Trees are cheaper than parks.', options: ['True', 'False', 'Not Given'], answer: 2 },
    ],
  },
  {
    title: 'Sleep and Memory',
    text: `Sleep is essential for learning. During sleep, the brain organises information from the day and moves important memories into long-term storage. Students who sleep well after studying usually remember more than students who stay awake all night. Experts recommend that teenagers sleep for eight to ten hours each night. Using phones late at night can make sleep worse because bright light tells the brain that it is still daytime.`,
    questions: [
      { q: 'The brain organises information during sleep.', options: ['True', 'False', 'Not Given'], answer: 0 },
      { q: 'Teenagers should sleep...', options: ['5-6 hours', '8-10 hours', '12 hours'], answer: 1 },
      { q: 'Phones can make sleep worse.', options: ['True', 'False', 'Not Given'], answer: 0 },
      { q: 'Staying awake all night improves memory.', options: ['True', 'False', 'Not Given'], answer: 1 },
      { q: 'Coffee improves concentration.', options: ['True', 'False', 'Not Given'], answer: 2 },
    ],
  },
];

export default function ReadingPage() {
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<number[]>([]);
  const [message, setMessage] = useState('');
  const [donePassages, setDonePassages] = useState<number[]>([]);
  const [saving, setSaving] = useState(false);
  const passage = PASSAGES[index];
  const answered = passage.questions.filter((_, i) => answers[i] !== undefined).length;
  const allDone = donePassages.length === 3;

  useEffect(() => {
    const student = (localStorage.getItem('isaac-student-name') || 'guest').toLowerCase();
    const saved: number[] = JSON.parse(localStorage.getItem(`isaac-reading-${student}`) || '[]');
    setDonePassages(saved);
    const first = PASSAGES.findIndex((_, i) => !saved.includes(i));
    setIndex(first === -1 ? 2 : first);
  }, []);

  async function saveMonday(student: string) {
    const { data } = await supabase.from('isaac_student_progress')
      .select('done_days').eq('student_name', student).eq('class_code', 'ISAAC2026').maybeSingle();
    const done: number[] = data?.done_days || [];
    const next = done.includes(1) ? done : [...done, 1];
    const { error } = await supabase.from('isaac_student_progress').upsert(
      { student_name: student, class_code: 'ISAAC2026', done_days: next, updated_at: new Date().toISOString() },
      { onConflict: 'student_name,class_code' }
    );
    return error;
  }

  async function check() {
    if (answered < 5) { setMessage(`Please answer all 5 questions. (${answered}/5)`); return; }
    const student = (localStorage.getItem('isaac-student-name') || '').trim().toLowerCase();
    if (!student) { setMessage('Please log in on the Schedule page first.'); return; }

    const score = passage.questions.filter((q, i) => answers[i] === q.answer).length;
    if (score < 3) {
      setMessage(`Score ${score}/5. You need at least 3/5 to continue. Read the passage again and try again.`);
      setAnswers([]);
      return;
    }

    const nextDone = donePassages.includes(index) ? donePassages : [...donePassages, index];
    setDonePassages(nextDone);
    localStorage.setItem(`isaac-reading-${student}`, JSON.stringify(nextDone));

    if (nextDone.length === 3) {
      setSaving(true);
      const error = await saveMonday(student);
      setSaving(false);
      setMessage(error ? `Save error: ${error.message}` : 'All 3 passages completed. Monday has been marked DONE automatically.');
    } else {
      setMessage(`Passed ${score}/5. Passage ${index + 1} complete. Opening next passage...`);
      setTimeout(() => { setIndex(index + 1); setAnswers([]); setMessage(''); }, 1200);
    }
  }

  return (
    <div className="min-h-screen bg-[#F4F8FB] text-[#102A43] p-6">
      <div className="max-w-5xl mx-auto">
        <div className="flex flex-wrap justify-between items-center gap-3">
          <div>
            <p className="text-xs font-extrabold tracking-[0.3em] text-[#14B8A6]">ISAAC&apos;S APP • IELTS READING</p>
            <h1 className="text-3xl md:text-4xl font-extrabold mt-2">Reading Comprehension</h1>
            <p className="text-[#5B7F86] mt-1">Complete each passage in order. Score at least 3/5 to continue.</p>
          </div>
          <Link href="/schedule" className="bg-[#0B1F3A] text-white font-extrabold px-6 py-3 rounded-full">← Schedule</Link>
        </div>

        <div className="bg-white rounded-[24px] p-5 mt-6 shadow">
          <div className="flex justify-between font-extrabold text-sm"><span>Progress</span><span>{donePassages.length} / 3 passages</span></div>
          <div className="h-3 bg-teal-100 rounded-full mt-3 overflow-hidden">
            <div className="h-full bg-gradient-to-r from-[#0E7C86] to-[#14B8A6] transition-all" style={{ width: `${(donePassages.length / 3) * 100}%` }} />
          </div>
          <div className="grid md:grid-cols-3 gap-2 mt-4">
            {PASSAGES.map((p, i) => {
              const done = donePassages.includes(i);
              const locked = i > 0 && !donePassages.includes(i - 1) && !done;
              return (
                <div key={p.title} className={`rounded-2xl px-4 py-3 font-bold text-sm ${done ? 'bg-green-500 text-white' : i === index ? 'bg-[#14B8A6] text-white' : 'bg-gray-100 text-gray-500'}`}>
                  {done ? '✓ DONE' : locked ? '🔒 Locked' : `▶ Passage ${i + 1}`} • {p.title}
                </div>
              );
            })}
          </div>
        </div>

        {allDone ? (
          <div className="bg-white rounded-[28px] p-10 mt-6 shadow text-center border-t-4 border-green-500">
            <div className="w-20 h-20 mx-auto bg-green-500 text-white rounded-full flex items-center justify-center text-4xl font-extrabold">✓</div>
            <h2 className="text-3xl font-extrabold mt-5">DONE</h2>
            <p className="text-[#5B7F86] font-semibold mt-2">All 3 reading passages completed. Monday is automatically ticked done and Tuesday is unlocked.</p>
            {message && <p className="font-bold mt-3">{message}</p>}
            <Link href="/schedule" className="inline-block bg-[#0B1F3A] text-white font-extrabold px-7 py-3.5 rounded-full mt-6">Back to Schedule →</Link>
          </div>
        ) : (
          <>
            <article className="bg-white rounded-[28px] p-7 mt-6 shadow border-t-4 border-[#FACC15]">
              <p className="text-xs font-extrabold tracking-widest text-[#14B8A6]">PASSAGE {index + 1} OF 3</p>
              <h2 className="text-2xl font-extrabold mt-1">{passage.title}</h2>
              <p className="text-lg leading-8 mt-4 text-[#334E68]">{passage.text}</p>
            </article>

            <section className="space-y-4 mt-6">
              {passage.questions.map((item, qi) => (
                <div key={qi} className="bg-white rounded-[24px] p-6 shadow">
                  <h3 className="font-extrabold">{qi + 1}. {item.q}</h3>
                  <div className="flex flex-wrap gap-2 mt-4">
                    {item.options.map((option, oi) => (
                      <button key={option} onClick={() => { const a = [...answers]; a[qi] = oi; setAnswers(a); }}
                        className={`px-5 py-2.5 rounded-full font-bold border-2 ${answers[qi] === oi ? 'bg-[#0E7C86] border-[#0E7C86] text-white' : 'bg-white border-teal-100 text-black hover:border-[#14B8A6]'}`}>{option}</button>
                    ))}
                  </div>
                </div>
              ))}
            </section>

            {message && <div className="bg-[#0B1F3A] text-white rounded-[24px] p-5 mt-6 text-center font-bold">{message}</div>}

            <div className="mt-6 pb-10">
              <button onClick={check} disabled={saving} className="bg-gradient-to-r from-[#0E7C86] to-[#14B8A6] text-white font-extrabold px-7 py-3.5 rounded-full">
                {saving ? 'Saving...' : index === 2 ? `Submit Final Passage ✓ (${answered}/5)` : `Check Answers ✓ (${answered}/5)`}
              </button>
              <p className="text-sm text-[#5B7F86] font-semibold mt-3">
                {index === 2 ? 'Pass this final passage and DONE will tick automatically.' : 'Pass to unlock the next passage automatically.'}
              </p>
            </div>
          </>
        )}
      </div>
    </div>
  );
}