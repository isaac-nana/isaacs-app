'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';

const UNITS = [
  { id: 1, title: 'Family', icon: '👨‍👩‍👧', desc: 'Relationships, household, and traditions.', words: ['close-knit','relative','generation','household','supportive','responsibility','tradition'] },
  { id: 2, title: 'Leisure', icon: '🎨', desc: 'Hobbies, free time, and daily routines.', words: ['spare time','hobby','relax','routine','enjoyable','outdoor','socialise'] },
  { id: 3, title: 'Different Cultures', icon: '🌍', desc: 'Customs, festivals, and diversity.', words: ['custom','festival','tradition','culture','celebrate','diversity','respect'] },
  { id: 4, title: 'Places to Live', icon: '🏠', desc: 'Homes, neighbourhoods, and cities.', words: ['neighbourhood','convenient','facilities','apartment','peaceful','transport','location'] },
  { id: 5, title: 'Entertainment Media', icon: '🎬', desc: 'Movies, music, and online media.', words: ['audience','programme','social media','entertainment','advertisement','channel','online'] },
  { id: 6, title: 'The Natural World', icon: '🌿', desc: 'Nature, weather, and the environment.', words: ['environment','pollution','wildlife','climate','protect','nature','recycle'] },
  { id: 7, title: 'Education', icon: '🎓', desc: 'School subjects, studying, and teachers.', words: ['subject','concentrate','qualification','knowledge','encourage','exam','skill'] },
  { id: 8, title: 'Work', icon: '💼', desc: 'Jobs, colleagues, and workplace habits.', words: ['colleague','career','responsibility','salary','experience','teamwork','office'] },
  { id: 9, title: 'Holidays and Travels', icon: '✈️', desc: 'Trips, destinations, and sightseeing.', words: ['destination','sightseeing','journey','tourist','hotel','flight','memorable'] },
  { id: 10, title: 'Health', icon: '🏃', desc: 'Fitness, diet, and healthy routines.', words: ['balanced diet','exercise','well-being','fitness','habit','stress','sleep'] },
  { id: 11, title: 'Civic Responsibilities', icon: '🤝', desc: 'Community, volunteering, and citizenship.', words: ['community','volunteer','citizen','responsibility','help','local','society'] },
  { id: 12, title: 'Money', icon: '💰', desc: 'Saving, spending, and budgeting.', words: ['save','spend','budget','expensive','cheap','bank','price'] },
];

type Note = { vocab: string; summary: string };

function youtubeLink(unit: typeof UNITS[0]) {
  const search = encodeURIComponent(`Collins IELTS Unit ${unit.id} ${unit.title} listening speaking`);
  return `https://www.youtube.com/results?search_query=${search}`;
}
function countWords(text: string) { return text.trim() ? text.trim().split(/\s+/).length : 0; }
function countVocab(text: string) { return text.split(/[\n,]+/).map(x => x.trim()).filter(Boolean).length; }

export default function WatchAndPlayPage() {
  const [selected, setSelected] = useState(1);
  const [notes, setNotes] = useState<Record<number, Note>>({});
  const [watched, setWatched] = useState<number[]>([]);

  useEffect(() => {
    try {
      setNotes(JSON.parse(localStorage.getItem('isaac-watch-notes-v2') || '{}'));
      setWatched(JSON.parse(localStorage.getItem('isaac-watch-watched') || '[]'));
    } catch {}
  }, []);

  const isDone = (id: number) => {
    const n = notes[id];
    return !!n && countVocab(n.vocab) >= 7 && countWords(n.summary) >= 60;
  };
  const isLocked = (id: number) => id > 1 && !isDone(id - 1) && !isDone(id);
  const doneCount = UNITS.filter(u => isDone(u.id)).length;

  const unit = UNITS[selected - 1];
  const note = notes[selected] || { vocab: '', summary: '' };
  const vocabCount = countVocab(note.vocab);
  const summaryWords = countWords(note.summary);
  const vocabDone = vocabCount >= 7;
  const summaryDone = summaryWords >= 60;
  const done = vocabDone && summaryDone;
  const percent = Math.round(((Math.min(vocabCount, 7) / 7) + (Math.min(summaryWords, 60) / 60)) / 2 * 100);

  function updateNote(field: keyof Note, text: string) {
    if (isLocked(selected)) return;
    const next = { ...notes, [selected]: { ...note, [field]: text } };
    setNotes(next);
    localStorage.setItem('isaac-watch-notes-v2', JSON.stringify(next));
  }

  function markWatched(id: number) {
    setSelected(id);
    if (!watched.includes(id)) {
      const next = [...watched, id];
      setWatched(next);
      localStorage.setItem('isaac-watch-watched', JSON.stringify(next));
    }
  }

  return (
    <div className="min-h-screen bg-[#F4F8FB] text-[#102A43] p-6">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-wrap justify-between items-center gap-3">
          <div>
            <p className="text-xs font-extrabold tracking-[0.3em] text-[#14B8A6]">ISAAC&apos;S APP • WATCH • NOTE • PLAY</p>
            <h1 className="text-3xl md:text-4xl font-extrabold mt-2">Watch &amp; Play: 12 Units</h1>
            <p className="text-[#5B7F86] mt-1">Step by step: finish one unit to unlock the next. 7 words + 60+ word summary.</p>
            <p className="font-extrabold text-[#0E7C86] mt-2">Units Done: {doneCount} / 12 {doneCount === 12 ? '🎉' : ''}</p>
          </div>
          <Link href="/" className="bg-[#0B1F3A] text-white font-extrabold px-6 py-3 rounded-full shadow-[0_6px_0_#061426]">← Dashboard</Link>
        </div>

        <section className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mt-8">
          {UNITS.map(u => {
            const unitDone = isDone(u.id);
            const locked = isLocked(u.id);
            const n = notes[u.id] || { vocab: '', summary: '' };
            return (
              <article key={u.id} className={`group rounded-[28px] p-6 shadow-[0_18px_40px_rgba(11,31,58,0.12)] border-t-4 transition ${locked ? 'bg-gray-100 border-gray-300 opacity-75' : unitDone ? 'bg-green-50 border-green-500 hover:-translate-y-2' : selected === u.id ? 'bg-white border-[#14B8A6] hover:-translate-y-2' : 'bg-white border-[#FACC15] hover:-translate-y-2'}`}>
                <div className="flex items-center justify-between">
                  <span className="text-5xl bg-gradient-to-br from-[#EFFAFA] to-[#CCFBF1] w-16 h-16 rounded-2xl flex items-center justify-center">{locked ? '🔒' : u.icon}</span>
                  <span className={`text-[11px] font-extrabold tracking-wider px-3 py-1.5 rounded-full ${unitDone ? 'bg-green-500 text-white' : locked ? 'bg-gray-300 text-gray-600' : 'bg-[#EFFAFA] text-[#0E7C86]'}`}>{unitDone ? '✓ DONE' : locked ? '🔒 LOCKED' : `UNIT ${u.id}`}</span>
                </div>
                <h2 className="text-2xl font-extrabold mt-5">{u.title}</h2>
                <p className="text-[#5B7F86] mt-1 min-h-[48px]">{locked ? `Finish Unit ${u.id - 1} notes to unlock this unit.` : u.desc}</p>
                <div className="flex flex-wrap gap-2 mt-3">
                  {u.words.map(w => <span key={w} className="bg-[#F4F8FB] text-[#0E7C86] text-sm font-bold px-3 py-1 rounded-full">{w}</span>)}
                </div>
                <p className="font-bold text-sm mt-4">
                  {unitDone
                    ? <span className="text-green-600">✓ 7 words + 60+ word summary completed</span>
                    : locked
                      ? <span className="text-gray-500">🔒 Locked, complete Unit {u.id - 1} first</span>
                      : <span className="text-[#5B7F86]">Words: {Math.min(countVocab(n.vocab), 7)}/7 • Summary: {countWords(n.summary)}/60+ words</span>}
                </p>
                <div className="flex flex-wrap gap-2 mt-4">
                  {locked ? (
                    <>
                      <span className="inline-flex items-center gap-2 bg-gray-300 text-gray-600 font-extrabold px-5 py-3 rounded-full cursor-not-allowed">🔒 Watch on YouTube</span>
                      <span className="inline-flex items-center bg-gray-200 text-gray-500 font-extrabold px-5 py-3 rounded-full cursor-not-allowed">🔒 Write Notes</span>
                    </>
                  ) : (
                    <>
                      <a href={youtubeLink(u)} target="_blank" rel="noopener noreferrer" onClick={() => markWatched(u.id)}
                        className="inline-flex items-center gap-2 bg-[#FF0000] text-white font-extrabold px-5 py-3 rounded-full shadow-[0_6px_0_#991B1B] active:translate-y-1">▶ Watch on YouTube</a>
                      <button onClick={() => setSelected(u.id)} className={`font-extrabold px-5 py-3 rounded-full ${selected === u.id ? 'bg-[#0B1F3A] text-white shadow-[0_6px_0_#061426]' : 'bg-[#EFFAFA] text-[#0E7C86]'}`}>📝 Write Notes</button>
                    </>
                  )}
                </div>
                {watched.includes(u.id) && !locked && <p className="text-[#0E7C86] font-bold text-sm mt-3">▶ Video opened</p>}
              </article>
            );
          })}
        </section>

        <section className={`rounded-[28px] p-7 mt-8 shadow-[0_18px_40px_rgba(11,31,58,0.12)] border-t-4 ${done ? 'bg-green-50 border-green-500' : 'bg-white border-[#FACC15]'}`}>
          <div className="flex flex-wrap justify-between items-center gap-3">
            <div>
              <h3 className="text-2xl font-extrabold">📝 Notes: Unit {unit.id} {unit.title}</h3>
              <p className="text-[#5B7F86] text-sm mt-1">Finish both parts to auto-tick ✓ Done and unlock Unit {unit.id < 12 ? unit.id + 1 : '🎉'}.</p>
            </div>
            <span className={`px-5 py-2.5 rounded-full font-extrabold ${done ? 'bg-green-500 text-white shadow-[0_5px_0_#15803D]' : 'bg-gray-200 text-gray-600'}`}>{done ? '✓ Done' : 'Not Done Yet'}</span>
          </div>

          <div className="grid lg:grid-cols-2 gap-6 mt-7">
            <div>
              <div className="flex justify-between items-center">
                <h4 className="font-extrabold text-lg">Part A: 7 New Words</h4>
                <span className={`font-extrabold ${vocabDone ? 'text-green-600' : 'text-[#5B7F86]'}`}>{Math.min(vocabCount, 7)} / 7 {vocabDone ? '✓' : ''}</span>
              </div>
              <p className="text-sm text-[#5B7F86] mt-1">One word on each line, or separate with commas.</p>
              <textarea value={note.vocab} onChange={e => updateNote('vocab', e.target.value)} rows={8}
                placeholder={'Example:\nclose-knit\nrelative\ngeneration\n...'}
                className="w-full mt-3 border-2 border-teal-100 rounded-2xl p-5 outline-none focus:border-[#14B8A6] bg-white text-lg leading-relaxed" />
              <p className="text-sm font-semibold mt-2">{vocabDone ? <span className="text-green-600">✓ 7 words completed</span> : <span className="text-[#5B7F86]">{7 - vocabCount} more needed</span>}</p>
            </div>
            <div>
              <div className="flex justify-between items-center">
                <h4 className="font-extrabold text-lg">Part B: What I Learned</h4>
                <span className={`font-extrabold ${summaryDone ? 'text-green-600' : 'text-[#5B7F86]'}`}>{summaryWords} / 60+ words {summaryDone ? '✓' : ''}</span>
              </div>
              <p className="text-sm text-[#5B7F86] mt-1">In your own words, minimum 60 words.</p>
              <textarea value={note.summary} onChange={e => updateNote('summary', e.target.value)} rows={8}
                placeholder={`In this video about ${unit.title}, I learned...`}
                className="w-full mt-3 border-2 border-teal-100 rounded-2xl p-5 outline-none focus:border-[#14B8A6] bg-white text-lg leading-relaxed" />
              <p className="text-sm font-semibold mt-2">{summaryDone ? <span className="text-green-600">✓ 60+ words completed</span> : <span className="text-[#5B7F86]">{60 - summaryWords} more words needed</span>}</p>
            </div>
          </div>

          <div className="h-3 bg-teal-100 rounded-full mt-6 overflow-hidden">
            <div className={`h-full transition-all ${done ? 'bg-green-500' : 'bg-gradient-to-r from-[#0E7C86] to-[#14B8A6]'}`} style={{ width: `${percent}%` }} />
          </div>
          <div className="flex flex-wrap justify-between items-center gap-3 mt-4">
            <p className="text-sm text-[#5B7F86] font-semibold">{percent}% complete • Notes save automatically.</p>
            <button disabled={!done} className={`px-7 py-3.5 rounded-full font-extrabold ${done ? 'bg-green-500 text-white shadow-[0_7px_0_#15803D]' : 'bg-gray-200 text-gray-400 cursor-not-allowed'}`}>
              {done ? `✓ Done, Unit ${unit.id < 12 ? unit.id + 1 : ''} Unlocked` : 'Finish Both Parts to Unlock Next'}
            </button>
          </div>
        </section>

        <p className="text-center text-sm text-[#5B7F86] font-semibold mt-8 pb-8">Made by Isaac • Watch, note, play, repeat</p>
      </div>
    </div>
  );
}