'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { supabase } from '../../lib/supabase';
const BAND: Record<number,string>={0:'3.0',1:'3.5',2:'4.0',3:'5.0',4:'6.0',5:'7.0'};
const PASSAGES=[
{title:'The History of Tea',text:`Tea was first discovered in China more than 4,000 years ago. For centuries, tea was used as medicine before it became a daily drink. In the 17th century, Dutch and British traders brought tea to Europe, where it was expensive and only rich families could afford it. Later, the British began growing tea in India, which made it cheaper and popular with ordinary workers. Today, tea is the second most popular drink in the world after water. Tea contains caffeine, so drinking too much strong tea can affect sleep.`,questions:[
{q:'Tea was first used as a daily drink.',options:['True','False','Not Given'],answer:1,why:'FALSE: tea was first used as medicine, before it became a daily drink.'},
{q:'Tea became cheaper when it was grown in...',options:['China','India','Europe'],answer:1,why:'The British grew tea in India, and this made it cheaper.'},
{q:'Tea is the most popular drink in the world.',options:['True','False','Not Given'],answer:1,why:'FALSE: tea is second. Water is first.'},
{q:'Strong tea can affect sleep because of...',options:['Sugar','Caffeine','Milk'],answer:1,why:'Tea contains caffeine, so it can affect sleep.'},
{q:'British traders drank tea every morning.',options:['True','False','Not Given'],answer:2,why:'NOT GIVEN: the text never says when they drank it.'}]},
{title:'Why Cities Need Trees',text:`Cities are planting more trees along streets and in parks. Trees provide shade, which can reduce street temperatures on hot days. They also absorb carbon dioxide and release oxygen, improving air quality. People who live near green spaces often feel less stressed and exercise more. However, roots can damage pavements, and young trees need water and care for several years. City planners must choose the right type of tree for each place.`,questions:[
{q:'Trees can make streets cooler.',options:['True','False','Not Given'],answer:0,why:'TRUE: shade can reduce street temperatures.'},
{q:'People near green spaces feel...',options:['More stressed','Less stressed','More tired'],answer:1,why:'They often feel less stressed.'},
{q:'All trees are suitable for cities.',options:['True','False','Not Given'],answer:1,why:'FALSE: planners must choose the right type for each place.'},
{q:'Young trees need water and care.',options:['True','False','Not Given'],answer:0,why:'TRUE: for several years.'},
{q:'Trees are cheaper than parks.',options:['True','False','Not Given'],answer:2,why:'NOT GIVEN: no prices in the text.'}]},
{title:'Sleep and Memory',text:`Sleep is essential for learning. During sleep, the brain organises information from the day and moves important memories into long-term storage. Students who sleep well after studying usually remember more than students who stay awake all night. Experts recommend that teenagers sleep for eight to ten hours each night. Using phones late at night can make sleep worse because bright light tells the brain that it is still daytime.`,questions:[
{q:'The brain organises information during sleep.',options:['True','False','Not Given'],answer:0,why:'TRUE: the brain organises information from the day.'},
{q:'Teenagers should sleep...',options:['5-6 hours','8-10 hours','12 hours'],answer:1,why:'Experts recommend eight to ten hours.'},
{q:'Phones can make sleep worse.',options:['True','False','Not Given'],answer:0,why:'TRUE: bright light tells the brain it is daytime.'},
{q:'Staying awake all night improves memory.',options:['True','False','Not Given'],answer:1,why:'FALSE: students who sleep well remember more.'},
{q:'Coffee improves concentration.',options:['True','False','Not Given'],answer:2,why:'NOT GIVEN: coffee is never mentioned.'}]}
];
export default function ReadingPage(){
const[index,setIndex]=useState(0);const[answers,setAnswers]=useState<number[]>([]);const[message,setMessage]=useState('');
const[donePassages,setDonePassages]=useState<number[]>([]);const[review,setReview]=useState<null|{score:number;answers:number[]}>(null);
const[seconds,setSeconds]=useState(10*60);const[saving,setSaving]=useState(false);
const passage=PASSAGES[index];const answered=passage.questions.filter((_,i)=>answers[i]!==undefined).length;
const allDone=donePassages.length===3;const time=`${String(Math.floor(seconds/60)).padStart(2,'0')}:${String(seconds%60).padStart(2,'0')}`;
useEffect(()=>{const student=(localStorage.getItem('isaac-student-name')||'guest').toLowerCase();
const saved:number[]=JSON.parse(localStorage.getItem(`isaac-reading-${student}`)||'[]');setDonePassages(saved);
const first=PASSAGES.findIndex((_,i)=>!saved.includes(i));setIndex(first===-1?2:first);},[]);
useEffect(()=>{if(allDone||review)return;const id=setInterval(()=>setSeconds(s=>Math.max(0,s-1)),1000);return()=>clearInterval(id);},[index,allDone,review]);
async function saveMonday(student:string){const{data}=await supabase.from('isaac_student_progress').select('done_days').eq('student_name',student).eq('class_code','ISAAC2026').maybeSingle();
const done:number[]=data?.done_days||[];const next=done.includes(1)?done:[...done,1];
const{error}=await supabase.from('isaac_student_progress').upsert({student_name:student,class_code:'ISAAC2026',done_days:next,updated_at:new Date().toISOString()},{onConflict:'student_name,class_code'});return error;}
async function check(){if(answered<5){setMessage(`Please answer all 5 questions. (${answered}/5)`);return;}
const student=(localStorage.getItem('isaac-student-name')||'').trim().toLowerCase();
if(!student){setMessage('Please log in on the Schedule page first.');return;}
const score=passage.questions.filter((q,i)=>answers[i]===q.answer).length;
if(score<3){setMessage(`Score ${score}/5 • Band ${BAND[score]}. Need 3/5 (Band 5.0). Read again.`);setAnswers([]);return;}
const nextDone=donePassages.includes(index)?donePassages:[...donePassages,index];setDonePassages(nextDone);
localStorage.setItem(`isaac-reading-${student}`,JSON.stringify(nextDone));setReview({score,answers:[...answers]});setMessage('');
if(nextDone.length===3){setSaving(true);const error=await saveMonday(student);setSaving(false);if(error)setMessage(`Save error: ${error.message}`);}}
function continueNext(){setReview(null);setAnswers([]);setSeconds(10*60);setMessage('');if(index<2)setIndex(index+1);}
return(<div className="min-h-screen bg-[#F4F8FB] text-[#102A43]">
<header className="bg-[#F4F8FB] px-6 pt-6 pb-2 relative z-10"><div className="max-w-5xl mx-auto flex flex-wrap justify-between items-start gap-3">
<div className="min-w-0"><p className="text-xs font-extrabold tracking-[0.3em] text-[#14B8A6]">ISAAC&apos;S APP • IELTS READING</p>
<h1 className="text-3xl md:text-4xl font-extrabold mt-2 leading-tight">Reading Comprehension</h1>
<p className="text-[#5B7F86] mt-1">Complete each passage in order. Score at least 3/5 (Band 5.0).</p></div>
<div className="flex items-center gap-2 shrink-0"><span className={`font-extrabold px-5 py-3 rounded-full ${seconds<=60?'bg-red-500 text-white':'bg-white text-[#0B1F3A]'}`}>⏱ {time}</span>
<Link href="/schedule" className="bg-[#0B1F3A] text-white font-extrabold px-6 py-3 rounded-full">← Schedule</Link></div></div></header>
<main className="px-6 pb-10"><div className="max-w-5xl mx-auto">
<div className="bg-white rounded-[24px] p-5 mt-4 shadow"><div className="flex justify-between font-extrabold text-sm"><span>Progress</span><span>{donePassages.length} / 3 passages</span></div>
<div className="h-3 bg-teal-100 rounded-full mt-3 overflow-hidden"><div className="h-full bg-gradient-to-r from-[#0E7C86] to-[#14B8A6] transition-all" style={{width:`${(donePassages.length/3)*100}%`}}/></div>
<div className="grid md:grid-cols-3 gap-2 mt-4">{PASSAGES.map((p,i)=>{const done=donePassages.includes(i);const locked=i>0&&!donePassages.includes(i-1)&&!done;
return(<div key={p.title} className={`rounded-2xl px-4 py-3 font-bold text-sm ${done?'bg-green-500 text-white':i===index?'bg-[#14B8A6] text-white':'bg-gray-100 text-gray-500'}`}>{done?'✓ DONE':locked?'🔒 Locked':`▶ Passage ${i+1}`} • {p.title}</div>);})}</div></div>
{review?(<section className="mt-6"><div className="bg-[#0B1F3A] text-white rounded-[28px] p-7 text-center shadow">
<p className="text-sm font-extrabold tracking-widest text-[#5EEAD4]">PASSAGE {index+1} RESULT</p>
<h2 className="text-4xl font-extrabold mt-2">{review.score} / 5 • Band {BAND[review.score]}</h2>
<p className="font-semibold mt-2">{allDone?'✓ DONE automatically ticked. Monday complete, Tuesday unlocked.':'Passed. Read explanations, then continue.'}</p>
{message&&<p className="font-bold mt-2 text-red-300">{message}</p>}</div>
<div className="space-y-4 mt-4">{passage.questions.map((item,qi)=>{const correct=review.answers[qi]===item.answer;
return(<div key={qi} className={`bg-white rounded-[24px] p-6 shadow border-l-8 ${correct?'border-green-500':'border-red-500'}`}>
<h3 className="font-extrabold">{correct?'✓':'✗'} {qi+1}. {item.q}</h3>
<p className="font-bold mt-2">Your answer: <span className={correct?'text-green-600':'text-red-500'}>{item.options[review.answers[qi]]}</span>{!correct&&<> • Correct: <span className="text-green-600">{item.options[item.answer]}</span></>}</p>
<p className="text-[#334E68] font-semibold mt-2">💡 {item.why}</p></div>);})}</div>
{allDone?<Link href="/schedule" className="inline-block bg-green-500 text-white font-extrabold px-7 py-3.5 rounded-full mt-6">{saving?'Saving...':'✓ DONE • Back to Schedule →'}</Link>
:<button onClick={continueNext} className="bg-gradient-to-r from-[#0E7C86] to-[#14B8A6] text-white font-extrabold px-7 py-3.5 rounded-full mt-6">Continue to Passage {index+2} →</button>}</section>)
:allDone?(<div className="bg-white rounded-[28px] p-10 mt-6 shadow text-center border-t-4 border-green-500">
<div className="w-20 h-20 mx-auto bg-green-500 text-white rounded-full flex items-center justify-center text-4xl font-extrabold">✓</div>
<h2 className="text-3xl font-extrabold mt-5">DONE</h2><p className="text-[#5B7F86] font-semibold mt-2">All 3 passages completed. Monday ticked done, Tuesday unlocked.</p>
<Link href="/schedule" className="inline-block bg-[#0B1F3A] text-white font-extrabold px-7 py-3.5 rounded-full mt-6">Back to Schedule →</Link></div>)
:(<><article className="bg-white rounded-[28px] p-7 mt-6 shadow border-t-4 border-[#FACC15]">
<p className="text-xs font-extrabold tracking-widest text-[#14B8A6]">PASSAGE {index+1} OF 3 • ⏱ {time}</p>
<h2 className="text-2xl font-extrabold mt-1">{passage.title}</h2><p className="text-lg leading-8 mt-4 text-[#334E68]">{passage.text}</p></article>
<section className="space-y-4 mt-6">{passage.questions.map((item,qi)=>(<div key={qi} className="bg-white rounded-[24px] p-6 shadow">
<h3 className="font-extrabold">{qi+1}. {item.q}</h3><div className="flex flex-wrap gap-2 mt-4">
{item.options.map((option,oi)=>(<button key={option} onClick={()=>{const a=[...answers];a[qi]=oi;setAnswers(a);}}
className={`px-5 py-2.5 rounded-full font-bold border-2 ${answers[qi]===oi?'bg-[#0E7C86] border-[#0E7C86] text-white':'bg-white border-teal-100 text-black hover:border-[#14B8A6]'}`}>{option}</button>))}
</div></div>))}</section>
{message&&<div className="bg-[#0B1F3A] text-white rounded-[24px] p-5 mt-6 text-center font-bold">{message}</div>}
<div className="mt-6"><button onClick={check} className="bg-gradient-to-r from-[#0E7C86] to-[#14B8A6] text-white font-extrabold px-7 py-3.5 rounded-full">
{index===2?`Submit Final Passage ✓ (${answered}/5)`:`Check Answers ✓ (${answered}/5)`}</button>
<p className="text-sm text-[#5B7F86] font-semibold mt-3">Pass to see explanations and band score.</p></div></>)}
</div></main></div>);}