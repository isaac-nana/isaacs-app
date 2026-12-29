'use client';
import { useState } from 'react';
import Link from 'next/link';

const UNITS = [
  { id: 1, title: 'Family', icon: '👨‍👩‍👧', desc: 'Relationships, household, and traditions.', words: ['close-knit', 'relative', 'generation'] },
  { id: 2, title: 'Leisure', icon: '🎨', desc: 'Hobbies, free time, and daily routines.', words: ['spare time', 'hobby', 'relax'] },
  { id: 3, title: 'Different Cultures', icon: '🌍', desc: 'Customs, festivals, and diversity.', words: ['custom', 'festival', 'tradition'] },
  { id: 4, title: 'Places to Live', icon: '🏠', desc: 'Homes, neighbourhoods, and cities.', words: ['neighbourhood', 'convenient', 'facilities'] },
  { id: 5, title: 'Entertainment Media', icon: '🎬', desc: 'Movies, music, and online media.', words: ['audience', 'programme', 'social media'] },
  { id: 6, title: 'The Natural World', icon: '🌿', desc: 'Nature, weather, and the environment.', words: ['environment', 'pollution', 'wildlife'] },
  { id: 7, title: 'Education', icon: '🎓', desc: 'School subjects, studying, and teachers.', words: ['subject', 'concentrate', 'qualification'] },
  { id: 8, title: 'Work', icon: '💼', desc: 'Jobs, colleagues, and workplace habits.', words: ['colleague', 'career', 'responsibility'] },
  { id: 9, title: 'Holidays and Travels', icon: '✈️', desc: 'Trips, destinations, and sightseeing.', words: ['destination', 'sightseeing', 'journey'] },
  { id: 10, title: 'Health', icon: '🏃', desc: 'Fitness, diet, and healthy routines.', words: ['balanced diet', 'exercise', 'well-being'] },
  { id: 11, title: 'Civic Responsibilities', icon: '🤝', desc: 'Community, volunteering, and citizenship.', words: ['community', 'volunteer', 'citizen'] },
  { id: 12, title: 'Money', icon: '💰', desc: 'Saving, spending, and budgeting.', words: ['save', 'spend', 'budget'] },
];

function youtubeLink(unit: typeof UNITS[0]) {
  const search = encodeURIComponent(`Collins IELTS Unit ${unit.id} ${unit.title} listening speaking`);
  return `https://www.youtube.com/results?search_query=${search}`;
}

export default function WatchAndPlayPage() {
  const [notes, setNotes] = useState('');
  const [watched, setWatched] = useState<number[]>([]);

  function markWatched(id: number) {
    if (!watched.includes(id)) setWatched([...watched, id]);
  }

  return (
    <div className="min-h-screen bg-[#F4F8FB] text-[#102A43] p-6">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-wrap justify-between items-center gap-3">
          <div>
            <p className="text-xs font-extrabold tracking-[0.3em] text-[#14B8A6]">ISAAC&apos;S APP • WATCH • NOTE • PLAY</p>
            <h1 className="text-3xl md:text-4xl font-extrabold mt-2">Watch &amp; Play: 12 Units</h1>
            <p className="text-[#5B7F86] mt-1">Choose your unit, click Watch on YouTube, take notes, learn the key words.</p>
            <p className="font-extrabold text-[#0E7C86] mt-2">Watched: {watched.length} / 12 units {watched.length === 12 ? '🎉' : ''}</p>
          </div>
          <Link href="/" className="bg-[#0B1F3A] text-white font-extrabold px-6 py-3 rounded-full shadow-[0_6px_0_#061426]">← Dashboard</Link>
        </div>

        <section className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mt-8">
          {UNITS.map(unit => (
            <article key={unit.id} className="group bg-white rounded-[28px] p-6 shadow-[0_18px_40px_rgba(11,31,58,0.12)] border-t-4 border-[#FACC15] transition hover:-translate-y-2 hover:shadow-[0_30px_60px_rgba(14,124,134,0.28)]">
              <div className="flex items-center justify-between">
                <span className="text-5xl bg-gradient-to-br from-[#EFFAFA] to-[#CCFBF1] w-16 h-16 rounded-2xl flex items-center justify-center group-hover:scale-110 transition">{unit.icon}</span>
                <span className="text-[11px] font-extrabold tracking-wider bg-[#EFFAFA] text-[#0E7C86] px-3 py-1.5 rounded-full">UNIT {unit.id}</span>
              </div>
              <h2 className="text-2xl font-extrabold mt-5">{unit.title}</h2>
              <p className="text-[#5B7F86] mt-1 min-h-[48px]">{unit.desc}</p>
              <div className="flex flex-wrap gap-2 mt-3">
                {unit.words.map(w => <span key={w} className="bg-[#F4F8FB] text-[#0E7C86] text-sm font-bold px-3 py-1 rounded-full">{w}</span>)}
              </div>
              <a href={youtubeLink(unit)} target="_blank" rel="noopener noreferrer" onClick={() => markWatched(unit.id)}
                className="mt-6 inline-flex items-center gap-2 bg-[#FF0000] text-white font-extrabold px-6 py-3.5 rounded-full shadow-[0_7px_0_#991B1B] active:translate-y-1 hover:brightness-110">
                ▶ Watch Unit {unit.id} on YouTube
              </a>
              {watched.includes(unit.id) && <p className="text-green-600 font-extrabold mt-3">✓ Opened</p>}
            </article>
          ))}
        </section>

        <section className="bg-white rounded-[28px] p-7 mt-8 shadow-[0_18px_40px_rgba(11,31,58,0.12)]">
          <h3 className="text-xl font-extrabold">📝 My Video Notes</h3>
          <p className="text-[#5B7F86] text-sm mt-1">While watching, write new words and useful sentences here.</p>
          <textarea value={notes} onChange={e => setNotes(e.target.value)} rows={5}
            placeholder="Unit: ... New words: ... Useful sentence: ..."
            className="w-full mt-3 border-2 border-teal-100 rounded-2xl p-4 outline-none focus:border-[#14B8A6]" />
        </section>

        <p className="text-center text-sm text-[#5B7F86] font-semibold mt-8 pb-8">Made by Isaac • Watch, note, play, repeat</p>
      </div>
    </div>
  );
}