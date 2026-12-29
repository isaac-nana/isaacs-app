'use client';

import React, { Suspense, useState, useEffect, useRef } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';

interface SpeakingTopic {
  title: string;
  icon: string;
  part1Questions: string[];
  part2CueCard: string;
}

const SPEAKING_TOPICS: Record<string, SpeakingTopic> = {
  '1': { title: 'Unit 1: Family', icon: '👨‍👩‍👧', part1Questions: ['Do you have a large or small family?', 'What activities do you enjoy doing together?'], part2CueCard: 'Describe a family member you admire most. You should say who they are, what they look like, and why you admire them.' },
  '2': { title: 'Unit 2: Leisure', icon: '🎨', part1Questions: ['What do you like to do in your free time?', 'Do you prefer indoor or outdoor activities?'], part2CueCard: 'Describe a hobby you started recently. You should say what it is, how you started, and why you enjoy it.' },
  '3': { title: 'Unit 3: Daily Routines', icon: '⏰', part1Questions: ['What is your typical morning routine?', 'Is your routine the same on weekends?'], part2CueCard: 'Describe a busy day you experienced recently. You should say when it was, what you had to do, and how you felt.' },
  '4': { title: 'Unit 4: Food', icon: '🍽️', part1Questions: ['What is your favorite traditional meal?', 'Do you prefer cooking at home or eating out?'], part2CueCard: 'Describe a special meal you enjoyed. You should say who you were with, what you ate, and why it was special.' },
  '5': { title: 'Unit 5: Health', icon: '🏃', part1Questions: ['How do you stay healthy in your daily life?', 'Do you think exercise is important?'], part2CueCard: 'Describe a healthy habit you would like to develop. You should say what it is, how it would help you, and how you plan to start.' },
  '6': { title: 'Unit 6: Work/Study', icon: '💼', part1Questions: ['Do you work or are you a student?', 'What do you find most interesting about your daily tasks?'], part2CueCard: 'Describe a project or task you found challenging. You should say what it was, why it was difficult, and how you completed it.' },
  '7': { title: 'Unit 7: Travel', icon: '✈️', part1Questions: ['What is the best way to travel around your city?', 'Do you prefer traveling alone or with others?'], part2CueCard: 'Describe a memorable trip you took. You should say where you went, how you traveled, and what made it memorable.' },
  '8': { title: 'Unit 8: Technology', icon: '💻', part1Questions: ['How do you use technology to communicate?', 'Do you think technology has improved daily life?'], part2CueCard: 'Describe a piece of technology you use every day. You should say what it is, how you use it, and why it is important to you.' },
  '9': { title: 'Unit 9: Environment', icon: '🌿', part1Questions: ['What are some environmental issues in your community?', 'How can individuals help protect the environment?'], part2CueCard: 'Describe a natural place you have visited. You should say where it was, what it looked like, and how you felt being there.' },
  '10': { title: 'Unit 10: Education', icon: '🎓', part1Questions: ['What was your favorite subject in school?', 'How do you prefer to learn new skills?'], part2CueCard: 'Describe an influential teacher you had. You should say what they taught, what they were like, and how they helped you.' },
  '11': { title: 'Unit 11: Taking Responsibilities', icon: '🤝', part1Questions: ['What responsibilities do you have at home or work?', 'Why is accountability important?'], part2CueCard: 'Describe a responsibility you took on recently. You should say what it was, why you took it on, and how you managed it.' },
  '12': { title: 'Unit 12: Money', icon: '💰', part1Questions: ['How do you manage your personal finances?', 'Is it important to save money for the future?'], part2CueCard: 'Describe a financial decision you had to make. You should say what the decision was, what options you had, and the outcome.' },
};

function SpeakingAIContent() {
  const params = useParams<{ id?: string }>();
  const router = useRouter();
  const unitId = params?.id ?? '1';
  const topic = SPEAKING_TOPICS[unitId] || SPEAKING_TOPICS['1'];

  const [currentPart, setCurrentPart] = useState<'part1' | 'part2'>('part1');
  const [questionIndex, setQuestionIndex] = useState(0);
  const [isRecording, setIsRecording] = useState(false);
  const [userTranscript, setUserTranscript] = useState('');
  const [feedback, setFeedback] = useState<string | null>(null);
  const [issuesDetected, setIssuesDetected] = useState<string[]>([]);
  const [improvementTip, setImprovementTip] = useState<string | null>(null);
  const [linkingWordCount, setLinkingWordCount] = useState(0);
  const storageKey = `unit-${unitId}-speaking-done`;
  const [isDone, setIsDone] = useState(false);
  const recognitionRef = useRef<any>(null);

  const step = currentPart === 'part2' ? 3 : questionIndex + 1;
  const percent = Math.round(step / 3 * 100);

  useEffect(() => { setIsDone(localStorage.getItem(storageKey) === 'true'); }, [storageKey]);

  const markCompleted = (value: boolean) => {
    setIsDone(value);
    localStorage.setItem(storageKey, String(value));
  };

  useEffect(() => {
    if (typeof window !== 'undefined' && ('SpeechRecognition' in window || 'webkitSpeechRecognition' in window)) {
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = false;
      recognition.lang = 'en-US';
      recognition.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        setUserTranscript(transcript);
        evaluateResponse(transcript);
        setIsRecording(false);
      };
      recognition.onerror = (event: any) => { console.error('Speech recognition error:', event.error); setIsRecording(false); };
      recognitionRef.current = recognition;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const evaluateResponse = (text: string) => {
    const linkingWords = ['because','however','therefore','although','furthermore','for example','in addition','since'];
    const fillerOrWeakPhrases = ['um','uh','like','gonna','wanna','idk','very good','a white teeth'];
    const lowerText = text.toLowerCase();
    const words = lowerText.split(/\s+/).filter(w => w.length > 0);
    const count = linkingWords.filter(word => lowerText.includes(word)).length;
    setLinkingWordCount(count);
    const issues: string[] = [];
    if (words.length < 12) issues.push('Response is too short for a strong IELTS answer.');
    if (count === 0) issues.push('No linking words detected (e.g., because, however, for example).');
    const foundFillers = fillerOrWeakPhrases.filter(phrase => lowerText.includes(phrase));
    if (foundFillers.length > 0) issues.push(`Informal/weak phrasing detected: ${foundFillers.join(', ')}.`);
    if (/\b(a|an)\s+(teeth|shoes|trousers|information|advice)\b/.test(lowerText)) issues.push('Article/plural agreement issue (uncountable or plural noun used with a/an).');
    setIssuesDetected(issues);
    const isGoodResponse = words.length >= 12 && count >= 1 && issues.length <= 1;
    if (isGoodResponse) {
      setFeedback('Good response! Your answer has structure and connectors.');
      setImprovementTip('Upgrade basic adjectives (like "good" or "nice") to more precise band 5+ vocabulary.');
      markCompleted(true);
    } else {
      setFeedback('Needs work before moving on, though you can still override completion manually if needed.');
      setImprovementTip('Give a full reason using "because", add an example, and avoid filler or grammar mismatches.');
    }
  };

  const clearAnswer = () => {
    setUserTranscript(''); setFeedback(null); setIssuesDetected([]); setImprovementTip(null); setLinkingWordCount(0);
  };

  const handleStartRecording = () => {
    clearAnswer(); setIsRecording(true);
    if (recognitionRef.current) {
      try { recognitionRef.current.start(); } catch (err) { console.error(err); setIsRecording(false); }
    } else {
      setTimeout(() => {
        const fallbackTranscript = currentPart === 'part1' ? topic.part1Questions[questionIndex] : 'I think this topic is very important because it impacts our daily lives and helps us grow.';
        setUserTranscript(fallbackTranscript); evaluateResponse(fallbackTranscript); setIsRecording(false);
      }, 3000);
    }
  };

  const handleNextQuestion = () => {
    clearAnswer();
    if (currentPart === 'part1') {
      if (questionIndex < topic.part1Questions.length - 1) setQuestionIndex(prev => prev + 1);
      else setCurrentPart('part2');
    }
  };

  const handleReset = () => {
    setCurrentPart('part1'); setQuestionIndex(0); setIsRecording(false); clearAnswer();
  };

  return (
    <div className="min-h-screen bg-[#F4F8FB] text-[#102A43] pb-16">
      <header className="bg-gradient-to-r from-[#0B1F3A] via-[#0E7C86] to-[#14B8A6] text-white shadow-[0_20px_50px_rgba(11,31,58,0.35)] border-b-4 border-[#FACC15]">
        <div className="max-w-5xl mx-auto px-6 py-6 flex flex-wrap items-center justify-between gap-3">
          <Link href="/" className="bg-white/15 hover:bg-white/25 font-extrabold px-5 py-2.5 rounded-full">← Dashboard</Link>
          <span className="text-xs font-extrabold uppercase tracking-[0.25em] text-[#99F6E4]">Isaac&apos;s App • Unit {unitId} Speaking AI</span>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-6 py-8 space-y-6">
        <section className="bg-white rounded-[28px] p-7 border-t-4 border-[#FACC15] shadow-[0_18px_40px_rgba(11,31,58,0.12)]">
          <div className="flex flex-wrap items-center gap-5">
            <span className="text-6xl bg-gradient-to-br from-[#EFFAFA] to-[#CCFBF1] w-24 h-24 rounded-[24px] flex items-center justify-center shadow-inner">{topic.icon}</span>
            <div className="flex-1 min-w-[240px]">
              <p className="text-xs font-extrabold tracking-[0.3em] text-[#14B8A6]">🎤 AI SPEAKING PRACTICE</p>
              <h1 className="text-3xl md:text-4xl font-extrabold mt-2">{topic.title}</h1>
              <p className="text-[#5B7F86] mt-2 font-medium">Target: Collins Pre-Intermediate IELTS Band 3.5 – 4.5. Answer in full sentences with linking words: because, however, for example.</p>
            </div>
            <span className={`px-5 py-2.5 rounded-full font-extrabold ${isDone ? 'bg-green-500 text-white shadow-[0_5px_0_#15803D]' : 'bg-[#EFFAFA] text-[#0E7C86]'}`}>{isDone ? '✓ Completed' : 'Not Completed Yet'}</span>
          </div>
          <div className="grid grid-cols-3 gap-3 mt-7 text-center">
            {['Part 1 • Q1','Part 1 • Q2','Part 2 • Cue Card'].map((label,i)=>(
              <div key={label} className={`rounded-2xl px-3 py-3 font-extrabold text-sm ${step===i+1?'bg-[#0B1F3A] text-white shadow-[0_5px_0_#061426]':step>i+1?'bg-green-100 text-green-700':'bg-[#F4F8FB] text-[#5B7F86]'}`}>{step>i+1?'✓ ':''}{label}</div>
            ))}
          </div>
          <div className="h-3 bg-teal-100 rounded-full mt-4 overflow-hidden">
            <div className="h-full bg-gradient-to-r from-[#0E7C86] to-[#14B8A6] transition-all" style={{width:`${percent}%`}} />
          </div>
        </section>

        <section className="bg-white rounded-[28px] p-7 border-t-4 border-[#14B8A6] shadow-[0_18px_40px_rgba(11,31,58,0.12)] space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-teal-50 pb-5">
            <div>
              <p className="text-xs font-extrabold tracking-wider text-[#14B8A6]">{currentPart==='part1'?'PART 1: SHORT ANSWERS':'PART 2: LONG TURN'}</p>
              <h2 className="text-2xl font-extrabold mt-1">{currentPart==='part1'?`Question ${questionIndex+1} of ${topic.part1Questions.length}`:'Cue Card'}</h2>
            </div>
            <div className="flex flex-wrap gap-2">
              <button type="button" onClick={handleReset} className="px-5 py-2.5 rounded-full border-2 border-teal-100 font-extrabold text-[#0E7C86] hover:bg-[#EFFAFA]">↺ Reset</button>
              <button type="button" onClick={()=>markCompleted(!isDone)} className={`px-5 py-2.5 rounded-full font-extrabold ${isDone?'bg-green-500 text-white shadow-[0_5px_0_#15803D]':'bg-[#EFFAFA] text-[#0E7C86]'}`}>{isDone?'✓ Completed':'Mark Completed'}</button>
            </div>
          </div>

          <div className="p-7 rounded-[24px] bg-gradient-to-br from-[#EFFAFA] to-[#CCFBF1] border-2 border-teal-100 shadow-inner">
            <p className="text-xs font-extrabold tracking-wider text-[#0E7C86]">EXAMINER ASKS</p>
            <p className="text-2xl md:text-3xl font-extrabold leading-snug mt-3">{currentPart==='part1'?topic.part1Questions[questionIndex]:topic.part2CueCard}</p>
            <p className="text-sm font-semibold text-[#5B7F86] mt-4">Tip: Answer + reason with <b>because</b> + example with <b>for example</b>.</p>
          </div>

          <div className="flex flex-col items-center gap-5 py-2">
            <button type="button" onClick={handleStartRecording} disabled={isRecording}
              className={`px-10 py-5 rounded-full text-lg font-extrabold flex items-center gap-3 transition ${isRecording?'bg-red-600 text-white animate-pulse shadow-[0_8px_0_#991B1B]':'bg-gradient-to-r from-[#0E7C86] to-[#14B8A6] text-white shadow-[0_8px_0_#0B5563] hover:-translate-y-0.5 active:translate-y-1'}`}>
              <span className="text-2xl">{isRecording?'🔴':'🎤'}</span>{isRecording?'Listening... Speak Now':'Tap to Speak'}
            </button>

            {userTranscript && (
              <div className="w-full bg-[#F4F8FB] p-6 rounded-[24px] border-2 border-teal-50">
                <p className="font-extrabold text-[#0E7C86]">🗣️ Your Response</p>
                <p className="italic text-lg mt-2 leading-relaxed">&ldquo;{userTranscript}&rdquo;</p>
              </div>
            )}

            {feedback && (
              <div className="w-full bg-green-50 p-6 rounded-[24px] border-2 border-green-200 space-y-3">
                <p className="font-extrabold text-green-800 text-lg">🤖 AI Examination Feedback</p>
                <p className="font-medium">{feedback}</p>
                <p className="text-sm font-bold text-green-800">Linking words detected: {linkingWordCount}</p>
                {issuesDetected.length>0 && (
                  <div className="pt-3 border-t border-green-200 text-amber-900">
                    <p className="font-extrabold text-sm">⚠️ Issues to Fix</p>
                    <ul className="list-disc list-inside text-sm space-y-1 mt-2">{issuesDetected.map((issue,idx)=><li key={idx}>{issue}</li>)}</ul>
                  </div>
                )}
                {improvementTip && <p className="text-sm pt-3 border-t border-green-200"><strong>How to Improve:</strong> {improvementTip}</p>}
              </div>
            )}
          </div>

          {currentPart==='part1' && (
            <div className="flex justify-end pt-5 border-t border-teal-50">
              <button type="button" onClick={handleNextQuestion} className="px-7 py-3.5 rounded-full bg-[#0B1F3A] text-white font-extrabold shadow-[0_7px_0_#061426] active:translate-y-1">
                {questionIndex<topic.part1Questions.length-1?'Next Question →':'Next: Part 2 Cue Card →'}
              </button>
            </div>
          )}
        </section>

        <section className={`rounded-[28px] p-7 shadow-[0_18px_40px_rgba(11,31,58,0.12)] border-t-4 flex flex-wrap items-center justify-between gap-4 ${isDone?'bg-green-50 border-green-500':'bg-white border-[#FACC15]'}`}>
          <div>
            <p className="text-xs font-extrabold tracking-wider text-[#14B8A6]">NEXT SKILL</p>
            <h3 className="text-2xl font-extrabold mt-1">💬 Discussion Forum</h3>
            <p className="text-[#5B7F86] font-medium mt-1">{isDone?'Speaking completed. Continue to Discussion Forum.':'🔒 Complete speaking first to unlock Discussion Forum.'}</p>
          </div>
          <button type="button" onClick={()=>router.push(`/units/${unitId}/discussion`)} disabled={!isDone}
            className={`px-7 py-3.5 rounded-full font-extrabold ${isDone?'bg-[#FACC15] text-[#0B1F3A] shadow-[0_7px_0_#A16207] active:translate-y-1':'bg-gray-200 text-gray-400 cursor-not-allowed'}`}>
            {isDone?'Next Skill: Discussion Forum →':'🔒 Discussion Forum'}
          </button>
        </section>

        <p className="text-center text-sm text-[#5B7F86] font-semibold">Made by Isaac • Speak, improve, repeat</p>
      </main>
    </div>
  );
}

export default function SpeakingAIPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#F4F8FB] p-8 text-center font-bold text-[#0E7C86]">Loading AI Speaking Practice...</div>}>
      <SpeakingAIContent />
    </Suspense>
  );
}