'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { supabase } from '../../lib/supabase';
const BAND: Record<number,string>={0:'3.0',1:'3.5',2:'4.0',3:'5.0',4:'6.0',5:'7.0'};
const TASKS=[
{title:'Library Membership',script:`Welcome to the university library. Student membership is completely free. Students can borrow up to six books at one time, and you can keep them for three weeks. Please remember, on Sundays the library closes at five o'clock. If you need a computer, you must book it online before you come.`,questions:[
{q:'How much is student membership?',options:['Free','£5','£10'],answer:0,why:'Student membership is completely free.'},
{q:'How many books can students borrow?',options:['Three','Six','Ten'],answer:1,why:'Up to six books at one time.'},
{q:'How long can they keep books?',options:['One week','Two weeks','Three weeks'],answer:2,why:'Keep them for three weeks.'},
{q:'When does the library close on Sundays?',options:['5:00','8:30','9:00'],answer:0,why:'Closes at five o\'clock on Sundays.'},
{q:'Where do you book a computer?',options:['Online','Front desk','Second floor'],answer:0,why:'Book it online before you come.'}]},
{title:'A Trip to the Museum',script:`Good morning everyone. Our school trip to the science museum is on Friday. The bus leaves school at eight thirty, so please arrive by eight fifteen. Tickets cost four pounds for students. You should bring a notebook and a pen, but you do not need to bring lunch because we will eat at the museum cafe. We will return to school at three o'clock.`,questions:[
{q:'The trip is on...',options:['Thursday','Friday','Saturday'],answer:1,why:'The trip is on Friday.'},
{q:'The bus leaves at...',options:['8:15','8:30','9:00'],answer:1,why:'Arrive 8:15, bus leaves 8:30.'},
{q:'Student tickets cost...',options:['£3','£4','£5'],answer:1,why:'Four pounds for students.'},
{q:'Students should bring...',options:['Lunch','A notebook','A camera'],answer:1,why:'Bring a notebook and pen, not lunch.'},
{q:'They return to school at...',options:['2:00','3:00','4:00'],answer:1,why:'Return at three o\'clock.'}]},
{title:'Booking a Hotel',script:`Hello, Green Park Hotel. How can I help you? I would like a double room for two nights, from the twelfth of May. Certainly. A double room is eighty pounds per night, and breakfast is included. The room has a view of the garden. Check-in is from two o'clock in the afternoon. Can I take your name, please? Yes, it is Sarah Wilson.`,questions:[
{q:'The woman wants a...',options:['Single room','Double room','Family room'],answer:1,why:'She asks for a double room.'},
{q:'She will stay for...',options:['One night','Two nights','Three nights'],answer:1,why:'For two nights.'},
{q:'The room costs... per night.',options:['£60','£70','£80'],answer:2,why:'Eighty pounds per night.'},
{q:'Breakfast is...',options:['Included','Extra','Not available'],answer:0,why:'Breakfast is included.'},
{q:'Check-in starts at...',options:['12:00','2:00','4:00'],answer:1,why:'From two o\'clock in the afternoon.'}]}
];
export default function ListeningPage(){
const[index,setIndex]=useState(0);const[answers,setAnswers]=useState<number[]>([]);const[message,setMessage]=useState('');
const[doneTasks,setDoneTasks]=useState<number[]>([]);const[plays,setPlays]=useState(0);const[playing,setPlaying]=useState(false);
const[review,setReview]=useState<null|{score:number;answers:number[]}>(null);const[seconds,setSeconds]=useState(10*60);const[saving,setSaving]=useState(false);
const task=TASKS[index];const answered=task.questions.filter((_,i)=>answers[i]!==undefined).length;const allDone=doneTasks.length===3;
const time=`${String(Math.floor(seconds/60)).padStart(2,'0')}:${String(seconds%60).padStart(2,'0')}`;
useEffect(()=>{const student=(localStorage.getItem('isaac-student-name')||'guest').toLowerCase();
const saved:number[]=JSON.parse(localStorage.getItem(`isaac-listening-${student}`)||'[]');setDoneTasks(saved);
const first=TASKS.findIndex((_,i)=>!saved.includes(i));setIndex(first===-1?2:first);return()=>window.speechSynthesis.cancel();},[]);
useEffect(()=>{if(allDone||review)return;const id=setInterval(()=>setSeconds(s=>Math.max(0,s-1)),1000);return()=>clearInterval(id);},[index,allDone,review]);
function play(){if(plays>=2||playing)return;window.speechSynthesis.cancel();const speech=new SpeechSynthesisUtterance(task.script);
speech.lang='en-GB';speech.rate=0.9;speech.onend=()=>setPlaying(false);speech.onerror=()=>setPlaying(false);
setPlays(plays+1);setPlaying(true);window.speechSynthesis.speak(speech);}
function stop(){window.speechSynthesis.cancel();setPlaying(false);}
async function saveTuesday(student:string){const{data}=await supabase.from('isaac_student_progress').select('done_days').eq('student_name',student).eq('class_code','ISAAC2026').maybeSingle();
const done:number[]=data?.done_days||[];const next=done.includes(2)?done:[...done,2];
const{error}=await supabase.from('isaac_student_progress').upsert({student_name:student,class_code:'ISAAC2026',done_days:next,updated_at:new Date().toISOString()},{onConflict:'student_name,class_code'});return error;}
async function check(){if(plays===0){setMessage('Listen first, then answer.');return;}
if(answered<5){setMessage(`Please answer all 5 questions. (${answered}/5)`);return;}
const student=(localStorage.getItem('isaac-student-name')||'').trim().toLowerCase();
if(!student){setMessage('Please log in on the Schedule page first.');return;}stop();
const score=task.questions.filter((q,i)=>answers[i]===q.answer).length;
if(score<3){setMessage(`Score ${score}/5 • Band ${BAND[score]}. Need 3/5 (Band 5.0). Listen again.`);setAnswers([]);setPlays(0);return;}
const nextDone=doneTasks.includes(index)?doneTasks:[...doneTasks,index];setDoneTasks(nextDone);
localStorage.setItem(`isaac-listening-${student}`,JSON.stringify(nextDone));setReview({score,answers:[...answers]});setMessage('');
if(nextDone.length===3){setSaving(true);const error=await saveTuesday(student);setSaving(false);if(error)setMessage(`Save error: ${error.message}`);}}
function continueNext(){setReview(null);setAnswers([]);setPlays(0);setSeconds(10*60);setMessage('');if(index<2)setIndex(index+1);}
return(<div className="min-h-screen bg-[#F4F8FB] text-[#102A43]">
<header className="bg-[#F4F8FB] px-6 pt-6 pb-2 relative z-10"><div className="max-w-5xl mx-auto flex flex-wrap justify-between items-start gap-3">
<div className="min-w-0"><p className="text-xs font-extrabold tracking-[0.3em] text-[#14B8A6]">ISAAC&apos;S APP • IELTS LISTENING</p>
<h1 className="text-3xl md:text-4xl font-extrabold mt-2 leading-tight">Listening Practice</h1>
<p className="text-[#5B7F86] mt-1">In order, max 2 plays, score at least 3/5 (Band 5.0).</p></div>
<div className="flex items-center gap-2 shrink-0"><span className={`font-extrabold px-5 py-3 rounded-full ${seconds<=60?'bg-red-500 text-white':'bg-white text-[#0B1F3A]'}`}>⏱ {time}</span>
<Link href="/schedule" className="bg-[#0B1F3A] text-white font-extrabold px-6 py-3 rounded-full">← Schedule</Link></div></div></header>
<main className="px-6 pb-10"><div className="max-w-5xl mx-auto">
<div className="bg-white rounded-[24px] p-5 mt-4 shadow"><div className="flex justify-between font-extrabold text-sm"><span>Progress</span><span>{doneTasks.length} / 3 tasks</span></div>
<div className="h-3 bg-teal-100 rounded-full mt-3 overflow-hidden"><div className="h-full bg-gradient-to-r from-[#0E7C86] to-[#14B8A6] transition-all" style={{width:`${(doneTasks.length/3)*100}%`}}/></div>
<div className="grid md:grid-cols-3 gap-2 mt-4">{TASKS.map((t,i)=>{const done=doneTasks.includes(i);const locked=i>0&&!doneTasks.includes(i-1)&&!done;
return(<div key={t.title} className={`rounded-2xl px-4 py-3 font-bold text-sm ${done?'bg-green-500 text-white':i===index?'bg-[#14B8A6] text-white':'bg-gray-100 text-gray-500'}`}>{done?'✓ DONE':locked?'🔒 Locked':`▶ Task ${i+1}`} • {t.title}</div>);})}</div></div>
{review?(<section className="mt-6"><div className="bg-[#0B1F3A] text-white rounded-[28px] p-7 text-center shadow">
<p className="text-sm font-extrabold tracking-widest text-[#5EEAD4]">TASK {index+1} RESULT</p>
<h2 className="text-4xl font-extrabold mt-2">{review.score} / 5 • Band {BAND[review.score]}</h2>
<p className="font-semibold mt-2">{allDone?'✓ DONE automatically ticked. Tuesday complete, Wednesday unlocked.':'Passed. Read explanations, then continue.'}</p>
{message&&<p className="font-bold mt-2 text-red-300">{message}</p>}</div>
<div className="space-y-4 mt-4">{task.questions.map((item,qi)=>{const correct=review.answers[qi]===item.answer;
return(<div key={qi} className={`bg-white rounded-[24px] p-6 shadow border-l-8 ${correct?'border-green-500':'border-red-500'}`}>
<h3 className="font-extrabold">{correct?'✓':'✗'} {qi+1}. {item.q}</h3>
<p className="font-bold mt-2">Your answer: <span className={correct?'text-green-600':'text-red-500'}>{item.options[review.answers[qi]]}</span>{!correct&&<> • Correct: <span className="text-green-600">{item.options[item.answer]}</span></>}</p>
<p className="text-[#334E68] font-semibold mt-2">💡 {item.why}</p></div>);})}</div>
{allDone?<Link href="/schedule" className="inline-block bg-green-500 text-white font-extrabold px-7 py-3.5 rounded-full mt-6">{saving?'Saving...':'✓ DONE • Back to Schedule →'}</Link>
:<button onClick={continueNext} className="bg-gradient-to-r from-[#0E7C86] to-[#14B8A6] text-white font-extrabold px-7 py-3.5 rounded-full mt-6">Continue to Task {index+2} →</button>}</section>)
:allDone?(<div className="bg-white rounded-[28px] p-10 mt-6 shadow text-center border-t-4 border-green-500">
<div className="w-20 h-20 mx-auto bg-green-500 text-white rounded-full flex items-center justify-center text-4xl font-extrabold">✓</div>
<h2 className="text-3xl font-extrabold mt-5">DONE</h2><p className="text-[#5B7F86] font-semibold mt-2">All 3 tasks completed. Tuesday ticked done, Wednesday unlocked.</p>
<Link href="/schedule" className="inline-block bg-[#0B1F3A] text-white font-extrabold px-7 py-3.5 rounded-full mt-6">Back to Schedule →</Link></div>)
:(<><article className="bg-white rounded-[28px] p-7 mt-6 shadow border-t-4 border-[#FACC15]">
<p className="text-xs font-extrabold tracking-widest text-[#14B8A6]">TASK {index+1} OF 3 • ⏱ {time}</p>
<h2 className="text-2xl font-extrabold mt-1">🎧 {task.title}</h2>
<p className="text-[#5B7F86] font-semibold mt-1">Plays used: {plays} / 2 • Read questions before play.</p>
<div className="flex flex-wrap gap-3 mt-5">
<button onClick={play} disabled={plays>=2||playing} className={`font-extrabold px-6 py-3 rounded-full ${plays>=2?'bg-gray-300 text-gray-500':'bg-gradient-to-r from-[#0E7C86] to-[#14B8A6] text-white'}`}>{playing?'▶ Playing...':plays===0?'▶ Play Listening':'▶ Play Again (last play)'}</button>
<button onClick={stop} className="bg-white border-2 border-teal-100 text-black font-extrabold px-6 py-3 rounded-full">Stop Audio</button></div></article>
<section className="space-y-4 mt-6">{task.questions.map((item,qi)=>(<div key={qi} className="bg-white rounded-[24px] p-6 shadow">
<h3 className="font-extrabold">{qi+1}. {item.q}</h3><div className="flex flex-wrap gap-2 mt-4">
{item.options.map((option,oi)=>(<button key={option} onClick={()=>{const a=[...answers];a[qi]=oi;setAnswers(a);}}
className={`px-5 py-2.5 rounded-full font-bold border-2 ${answers[qi]===oi?'bg-[#0E7C86] border-[#0E7C86] text-white':'bg-white border-teal-100 text-black hover:border-[#14B8A6]'}`}>{option}</button>))}
</div></div>))}</section>
{message&&<div className="bg-[#0B1F3A] text-white rounded-[24px] p-5 mt-6 text-center font-bold">{message}</div>}
<div className="mt-6"><button onClick={check} className="bg-gradient-to-r from-[#0E7C86] to-[#14B8A6] text-white font-extrabold px-7 py-3.5 rounded-full">
{index===2?`Submit Final Task ✓ (${answered}/5)`:`Check Answers ✓ (${answered}/5)`}</button>
<p className="text-sm text-[#5B7F86] font-semibold mt-3">Pass to see explanations and band score.</p></div></>)}
</div></main></div>);}