'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { supabase } from '../../lib/supabase';
const CONTENT={
1:{day:3,name:'Wednesday',title:'Writing Task 1',minutes:10,minWords:150,
prompt:'The chart shows the percentage of students who used a library in 2010, 2015 and 2020. Summarise the information by selecting and reporting the main features, and make comparisons where relevant.',
data:'Library use: 2010 = 40% • 2015 = 55% • 2020 = 70%. Girls: 2010 = 45%, 2020 = 75%. Boys: 2010 = 35%, 2020 = 65%.',
structure:['1. Paraphrase the question','2. Overview: main trend, no numbers','3. Main points with numbers','4. Comparisons: higher / lower / whereas'],
quiz:[{q:'Task 1 minimum words?',options:['100','150','250'],answer:1},{q:'Overview should contain...',options:['Every number','Main trend','Your opinion'],answer:1},{q:'Best comparison word?',options:['Whereas','Because I think','In my opinion'],answer:0}],
guided:'Write ONLY introduction + overview (40-80 words).',guidedMin:40,
model:`The chart illustrates the proportion of students who used a library in 2010, 2015 and 2020, divided by gender.\n\nOverall, library use increased steadily over the period. Girls were more likely to use the library than boys in both 2010 and 2020.\n\nIn 2010, 40% of students used the library. This figure rose to 55% in 2015, before reaching 70% in 2020.\n\nIn 2010, 45% of girls used the library, whereas the figure for boys was lower, at 35%. By 2020, both figures had risen significantly, to 75% for girls and 65% for boys.`},
2:{day:5,name:'Friday',title:'Writing Task 2',minutes:10,minWords:250,
prompt:'Some people believe students should study only subjects they enjoy. Others believe they should study a wide range of subjects. Discuss both views and give your own opinion.',
data:'View 1 = motivation, deeper learning. View 2 = useful skills, future jobs, discover interests. Opinion = choose one side clearly.',
structure:['1. Introduction: paraphrase + opinion','2. Body 1: first view + example','3. Body 2: second view + example','4. Conclusion: repeat opinion'],
quiz:[{q:'Task 2 minimum words?',options:['150','200','250'],answer:2},{q:'Discuss both views means...',options:['Only opinion','Both sides + opinion','Only one side'],answer:1},{q:'Every body paragraph needs...',options:['An example','A chart','A question'],answer:0}],
guided:'Write ONLY introduction + plan (50-80 words).',guidedMin:50,
model:`Some people argue that students should focus only on subjects they enjoy, while others believe a broad education is better. In my opinion, students should study a wide range of subjects.\n\nOn the one hand, studying favourite subjects can increase motivation. For example, a student who loves music may practise more and achieve higher results.\n\nOn the other hand, a wide range of subjects gives useful skills for future jobs and helps students discover new interests. For instance, a student may dislike science at first but later enjoy it.\n\nIn conclusion, although enjoyable subjects are motivating, I believe studying many subjects is more beneficial.`}
} as const;
const LINKERS=['however','therefore','for example','in addition','whereas','overall','firstly','secondly','in conclusion','as a result','on the other hand','in contrast'];
function bandFor(text:string,minWords:number){const words=text.trim().split(/\s+/).filter(Boolean).length;
const paras=text.split(/\n\s*\n/).filter(p=>p.trim()).length;const linkers=LINKERS.filter(l=>text.toLowerCase().includes(l)).length;
let score=4.0;if(words>=minWords)score+=1.0;if(words>=minWords+30)score+=0.5;if(paras>=3)score+=0.5;if(linkers>=3)score+=0.5;if(linkers>=5)score+=0.5;
return{words,paras,linkers,band:Math.min(7.0,score).toFixed(1)};}
export default function WritingPage(){
const[taskNo,setTaskNo]=useState<1|2>(1);const[step,setStep]=useState(0);const[doneSteps,setDoneSteps]=useState<number[]>([]);
const[quizAnswers,setQuizAnswers]=useState<number[]>([]);const[guided,setGuided]=useState('');const[essay,setEssay]=useState('');
const[message,setMessage]=useState('');const[review,setReview]=useState<null|{band:string;words:number;paras:number;linkers:number}>(null);
const[seconds,setSeconds]=useState(10*60);const[saving,setSaving]=useState(false);
const task=CONTENT[taskNo];const allDone=doneSteps.length===3;
const time=`${String(Math.floor(seconds/60)).padStart(2,'0')}:${String(seconds%60).padStart(2,'0')}`;
const guidedWords=guided.trim()?guided.trim().split(/\s+/).length:0;const essayWords=essay.trim()?essay.trim().split(/\s+/).length:0;
useEffect(()=>{const t=new URLSearchParams(window.location.search).get('task')==='2'?2:1;setTaskNo(t);setSeconds(10*60);
const student=(localStorage.getItem('isaac-student-name')||'guest').toLowerCase();
const saved:number[]=JSON.parse(localStorage.getItem(`isaac-writing${t}-${student}`)||'[]');setDoneSteps(saved);
const first=[0,1,2].find(i=>!saved.includes(i));setStep(first===undefined?2:first);
setGuided(localStorage.getItem(`isaac-writing${t}-guided-${student}`)||'');
setEssay(localStorage.getItem(`isaac-writing${t}-essay-${student}`)||'');},[]);
useEffect(()=>{if(allDone||review)return;const id=setInterval(()=>setSeconds(s=>Math.max(0,s-1)),1000);return()=>clearInterval(id);},[step,allDone,review]);
function studentName(){return(localStorage.getItem('isaac-student-name')||'').trim().toLowerCase();}
async function saveDay(student:string){const{data}=await supabase.from('isaac_student_progress').select('done_days').eq('student_name',student).eq('class_code','ISAAC2026').maybeSingle();
const done:number[]=data?.done_days||[];const next=done.includes(task.day)?done:[...done,task.day];
const{error}=await supabase.from('isaac_student_progress').upsert({student_name:student,class_code:'ISAAC2026',done_days:next,updated_at:new Date().toISOString()},{onConflict:'student_name,class_code'});return error;}
async function completeStep(current:number){const student=studentName();const nextDone=doneSteps.includes(current)?doneSteps:[...doneSteps,current];
setDoneSteps(nextDone);localStorage.setItem(`isaac-writing${taskNo}-${student}`,JSON.stringify(nextDone));
if(nextDone.length===3){setSaving(true);const error=await saveDay(student);setSaving(false);if(error)setMessage(`Save error: ${error.message}`);}return nextDone;}
async function checkQuiz(){if(!studentName()){setMessage('Please log in on the Schedule page first.');return;}
if(quizAnswers.filter(a=>a!==undefined).length<3){setMessage('Answer all 3 questions.');return;}
const score=task.quiz.filter((q,i)=>quizAnswers[i]===q.answer).length;
if(score<2){setMessage(`Score ${score}/3. Need 2/3. Read structure again.`);setQuizAnswers([]);return;}
await completeStep(0);setMessage(`Passed ${score}/3. Step 1 complete.`);setTimeout(()=>{setStep(1);setSeconds(10*60);setMessage('');},900);}
async function checkGuided(){if(!studentName()){setMessage('Please log in on the Schedule page first.');return;}
if(guidedWords<task.guidedMin){setMessage(`Too short: ${guidedWords}/${task.guidedMin} words minimum.`);return;}
if(guidedWords>80){setMessage(`Too long: ${guidedWords}/80 words maximum for guided practice.`);return;}
localStorage.setItem(`isaac-writing${taskNo}-guided-${studentName()}`,guided);await completeStep(1);
setMessage('Step 2 complete. Now full writing.');setTimeout(()=>{setStep(2);setSeconds(10*60);setMessage('');},900);}
async function submitEssay(){if(!studentName()){setMessage('Please log in on the Schedule page first.');return;}
if(essayWords<task.minWords){setMessage(`Too short: ${essayWords}/${task.minWords} words minimum.`);return;}
localStorage.setItem(`isaac-writing${taskNo}-essay-${studentName()}`,essay);
const result=bandFor(essay,task.minWords);await completeStep(2);setReview(result);setMessage('');}
const steps=['Learn + Quiz','Guided Practice',`Full ${task.title}`];
return(<div className="min-h-screen bg-[#F4F8FB] text-[#102A43]">
<header className="bg-[#F4F8FB] px-6 pt-6 pb-2 relative z-10"><div className="max-w-5xl mx-auto flex flex-wrap justify-between items-start gap-3">
<div className="min-w-0"><p className="text-xs font-extrabold tracking-[0.3em] text-[#14B8A6]">ISAAC&apos;S APP • IELTS WRITING</p>
<h1 className="text-3xl md:text-4xl font-extrabold mt-2 leading-tight">{task.title}: Learn + Practice</h1>
<p className="text-[#5B7F86] mt-1">{task.name} • 3 steps in order • Minimum {task.minWords} words</p></div>
<div className="flex items-center gap-2 shrink-0"><span className={`font-extrabold px-5 py-3 rounded-full ${seconds<=60?'bg-red-500 text-white':'bg-white text-[#0B1F3A]'}`}>⏱ {time}</span>
<Link href="/schedule" className="bg-[#0B1F3A] text-white font-extrabold px-6 py-3 rounded-full">← Schedule</Link></div></div></header>
<main className="px-6 pb-10"><div className="max-w-5xl mx-auto">
<div className="bg-white rounded-[24px] p-5 mt-4 shadow"><div className="flex justify-between font-extrabold text-sm"><span>Progress</span><span>{doneSteps.length} / 3 steps</span></div>
<div className="h-3 bg-teal-100 rounded-full mt-3 overflow-hidden"><div className="h-full bg-gradient-to-r from-[#0E7C86] to-[#14B8A6] transition-all" style={{width:`${(doneSteps.length/3)*100}%`}}/></div>
<div className="grid md:grid-cols-3 gap-2 mt-4">{steps.map((label,i)=>{const done=doneSteps.includes(i);const locked=i>0&&!doneSteps.includes(i-1)&&!done;
return(<div key={label} className={`rounded-2xl px-4 py-3 font-bold text-sm ${done?'bg-green-500 text-white':i===step?'bg-[#14B8A6] text-white':'bg-gray-100 text-gray-500'}`}>{done?'✓ DONE':locked?'🔒 Locked':`▶ Step ${i+1}`} • {label}</div>);})}</div></div>
{review?(<section className="mt-6"><div className="bg-[#0B1F3A] text-white rounded-[28px] p-7 text-center shadow">
<p className="text-sm font-extrabold tracking-widest text-[#5EEAD4]">{task.title.toUpperCase()} RESULT</p>
<h2 className="text-4xl font-extrabold mt-2">Estimated Band {review.band}</h2>
<p className="font-semibold mt-2">✓ DONE automatically ticked. {task.name} complete.</p>
{message&&<p className="font-bold mt-2 text-red-300">{message}</p>}</div>
<div className="grid md:grid-cols-3 gap-4 mt-4">
<div className="bg-white rounded-[24px] p-6 shadow"><h3 className="font-extrabold">✍️ Words</h3><p className="text-3xl font-extrabold mt-2">{review.words}</p><p className="text-[#5B7F86] font-semibold">Minimum {task.minWords} ✓</p></div>
<div className="bg-white rounded-[24px] p-6 shadow"><h3 className="font-extrabold">📄 Paragraphs</h3><p className="text-3xl font-extrabold mt-2">{review.paras}</p><p className="text-[#5B7F86] font-semibold">Aim for 4 paragraphs.</p></div>
<div className="bg-white rounded-[24px] p-6 shadow"><h3 className="font-extrabold">🔗 Linking words</h3><p className="text-3xl font-extrabold mt-2">{review.linkers}</p><p className="text-[#5B7F86] font-semibold">However, therefore, overall...</p></div></div>
<div className="bg-white rounded-[24px] p-6 shadow mt-4 border-l-8 border-[#14B8A6]"><h3 className="font-extrabold">💡 Teacher feedback</h3>
<p className="text-[#334E68] font-semibold mt-2">{review.paras<3?'Add clear paragraphs. ':'Good paragraph structure. '}{review.linkers<3?'Add linking words. ':'Good linking words. '}Band is an estimate. Teacher checks grammar and vocabulary.</p></div>
<div className="bg-white rounded-[24px] p-6 shadow mt-4"><h3 className="font-extrabold">⭐ Model Answer</h3>
<p className="text-[#334E68] font-medium leading-7 mt-3 whitespace-pre-line">{task.model}</p></div>
<Link href="/schedule" className="inline-block bg-green-500 text-white font-extrabold px-7 py-3.5 rounded-full mt-6">{saving?'Saving...':'✓ DONE • Back to Schedule →'}</Link></section>)
:allDone?(<div className="bg-white rounded-[28px] p-10 mt-6 shadow text-center border-t-4 border-green-500">
<div className="w-20 h-20 mx-auto bg-green-500 text-white rounded-full flex items-center justify-center text-4xl font-extrabold">✓</div>
<h2 className="text-3xl font-extrabold mt-5">DONE</h2><p className="text-[#5B7F86] font-semibold mt-2">{task.title} completed. {task.name} ticked done.</p>
<Link href="/schedule" className="inline-block bg-[#0B1F3A] text-white font-extrabold px-7 py-3.5 rounded-full mt-6">Back to Schedule →</Link></div>)
:step===0?(<><article className="bg-white rounded-[28px] p-7 mt-6 shadow border-t-4 border-[#FACC15]">
<p className="text-xs font-extrabold tracking-widest text-[#14B8A6]">STEP 1 OF 3 • LEARN</p>
<h2 className="text-2xl font-extrabold mt-1">{task.title} Structure</h2>
<div className="space-y-2 mt-4">{task.structure.map(s=><p key={s} className="bg-[#EFFAFA] rounded-2xl px-4 py-3 font-bold text-[#0E7C86]">{s}</p>)}</div>
<p className="font-semibold text-[#334E68] mt-4"><b>Question:</b> {task.prompt}</p>
<p className="font-semibold text-[#5B7F86] mt-2">{task.data}</p></article>
<section className="space-y-4 mt-6">{task.quiz.map((item,qi)=>(<div key={qi} className="bg-white rounded-[24px] p-6 shadow">
<h3 className="font-extrabold">{qi+1}. {item.q}</h3><div className="flex flex-wrap gap-2 mt-4">
{item.options.map((option,oi)=>(<button key={option} onClick={()=>{const a=[...quizAnswers];a[qi]=oi;setQuizAnswers(a);}}
className={`px-5 py-2.5 rounded-full font-bold border-2 ${quizAnswers[qi]===oi?'bg-[#0E7C86] border-[#0E7C86] text-white':'bg-white border-teal-100 text-black'}`}>{option}</button>))}
</div></div>))}</section>
{message&&<div className="bg-[#0B1F3A] text-white rounded-[24px] p-5 mt-6 text-center font-bold">{message}</div>}
<button onClick={checkQuiz} className="bg-gradient-to-r from-[#0E7C86] to-[#14B8A6] text-white font-extrabold px-7 py-3.5 rounded-full mt-6">Check Quiz ✓</button></>)
:step===1?(<><article className="bg-white rounded-[28px] p-7 mt-6 shadow border-t-4 border-[#FACC15]">
<p className="text-xs font-extrabold tracking-widest text-[#14B8A6]">STEP 2 OF 3 • GUIDED PRACTICE</p>
<h2 className="text-2xl font-extrabold mt-1">{task.guided}</h2>
<p className="font-semibold text-[#334E68] mt-3">{task.prompt}</p><p className="font-semibold text-[#5B7F86] mt-2">{task.data}</p>
<textarea value={guided} onChange={e=>setGuided(e.target.value)} rows={7} placeholder="Write here..."
className="w-full border-2 border-teal-100 rounded-[20px] p-4 mt-5 text-black bg-white font-medium leading-7"/>
<p className={`font-extrabold mt-2 ${guidedWords>=task.guidedMin&&guidedWords<=80?'text-green-600':'text-[#5B7F86]'}`}>Words: {guidedWords} / {task.guidedMin}-80</p></article>
{message&&<div className="bg-[#0B1F3A] text-white rounded-[24px] p-5 mt-6 text-center font-bold">{message}</div>}
<button onClick={checkGuided} className="bg-gradient-to-r from-[#0E7C86] to-[#14B8A6] text-white font-extrabold px-7 py-3.5 rounded-full mt-6">Submit Guided Practice ✓</button></>)
:(<><article className="bg-white rounded-[28px] p-7 mt-6 shadow border-t-4 border-[#FACC15]">
<p className="text-xs font-extrabold tracking-widest text-[#14B8A6]">STEP 3 OF 3 • FULL WRITING • ⏱ {time}</p>
<h2 className="text-2xl font-extrabold mt-1">{task.prompt}</h2><p className="font-semibold text-[#5B7F86] mt-3">{task.data}</p>
<p className="font-bold text-[#0E7C86] mt-2">Structure: {task.structure.join(' → ')}</p>
<textarea value={essay} onChange={e=>setEssay(e.target.value)} rows={14} placeholder="Write full answer here. Enter twice = new paragraph..."
className="w-full border-2 border-teal-100 rounded-[20px] p-4 mt-5 text-black bg-white font-medium leading-7"/>
<p className={`font-extrabold mt-2 ${essayWords>=task.minWords?'text-green-600':'text-[#5B7F86]'}`}>Words: {essayWords} / {task.minWords} minimum</p></article>
{message&&<div className="bg-[#0B1F3A] text-white rounded-[24px] p-5 mt-6 text-center font-bold">{message}</div>}
<button onClick={submitEssay} className="bg-gradient-to-r from-[#0E7C86] to-[#14B8A6] text-white font-extrabold px-7 py-3.5 rounded-full mt-6">Submit Final Writing ✓</button>
<p className="text-sm text-[#5B7F86] font-semibold mt-3">See estimated band, feedback and model answer. DONE ticks automatically.</p></>)}
</div></main></div>);}