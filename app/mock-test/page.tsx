'use client';
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { supabase } from '../../lib/supabase';
const BAND:Record<number,string>={0:'3.0',1:'3.5',2:'4.0',3:'5.0',4:'6.0',5:'7.0'};
const READING={text:`Online learning has grown rapidly in recent years. Students can study at home and watch lessons again if they do not understand. However, some students feel lonely and miss talking to classmates. Teachers say online learning works best when students are disciplined and ask questions regularly.`,
questions:[
{q:'Online learning has grown slowly.',options:['True','False','Not Given'],answer:1,why:'FALSE: grown rapidly.'},
{q:'Students can watch lessons again.',options:['True','False','Not Given'],answer:0,why:'TRUE: watch again if they do not understand.'},
{q:'All students feel lonely online.',options:['True','False','Not Given'],answer:1,why:'FALSE: some students, not all.'},
{q:'Online learning is cheaper than school.',options:['True','False','Not Given'],answer:2,why:'NOT GIVEN: price never mentioned.'},
{q:'Disciplined students do better online.',options:['True','False','Not Given'],answer:0,why:'TRUE: works best when disciplined.'}]};
const LISTENING={script:`Hello, this is City Sports Centre. Our swimming pool opens at six in the morning and closes at nine in the evening. A student ticket is three pounds. Swimming lessons are on Tuesday and Thursday. Please bring a towel, but you can buy a swimming cap at reception for two pounds.`,
questions:[
{q:'Pool opens at...',options:['5:00','6:00','7:00'],answer:1,why:'Opens at six in the morning.'},
{q:'Pool closes at...',options:['8:00','9:00','10:00'],answer:1,why:'Closes at nine in the evening.'},
{q:'Student ticket is...',options:['£2','£3','£5'],answer:1,why:'Three pounds.'},
{q:'Lessons are on...',options:['Monday and Wednesday','Tuesday and Thursday','Friday and Saturday'],answer:1,why:'Tuesday and Thursday.'},
{q:'A swimming cap costs...',options:['£2','£3','£4'],answer:0,why:'Two pounds at reception.'}]};
const SECTIONS=['Reading','Listening','Writing','Speaking'];
export default function MockTestPage(){
const[step,setStep]=useState(0);const[doneSteps,setDoneSteps]=useState<number[]>([]);const[answers,setAnswers]=useState<number[]>([]);
const[message,setMessage]=useState('');const[seconds,setSeconds]=useState(15*60);const[plays,setPlays]=useState(0);const[playing,setPlaying]=useState(false);
const[essay,setEssay]=useState('');const[recording,setRecording]=useState(false);const[recordSeconds,setRecordSeconds]=useState(0);const[audioUrl,setAudioUrl]=useState('');
const[scores,setScores]=useState<number[]>([]);const[review,setReview]=useState<null|{score:number;answers:number[]}>(null);const[saving,setSaving]=useState(false);
const recorder=useRef<MediaRecorder|null>(null);const chunks=useRef<Blob[]>([]);
const allDone=doneSteps.length===4;const time=`${String(Math.floor(seconds/60)).padStart(2,'0')}:${String(seconds%60).padStart(2,'0')}`;
const essayWords=essay.trim()?essay.trim().split(/\s+/).length:0;
const overall=scores.length?(scores.reduce((a,b)=>a+b,0)/scores.length).toFixed(1):'0.0';
useEffect(()=>{const student=(localStorage.getItem('isaac-student-name')||'guest').toLowerCase();
const saved:number[]=JSON.parse(localStorage.getItem(`isaac-mock-${student}`)||'[]');setDoneSteps(saved);
setScores(JSON.parse(localStorage.getItem(`isaac-mock-scores-${student}`)||'[]'));
const first=[0,1,2,3].find(i=>!saved.includes(i));setStep(first===undefined?3:first);
return()=>window.speechSynthesis.cancel();},[]);
useEffect(()=>{if(allDone&&!review)return;if(review)return;const id=setInterval(()=>setSeconds(s=>Math.max(0,s-1)),1000);return()=>clearInterval(id);},[step,allDone,review]);
useEffect(()=>{if(!recording)return;const id=setInterval(()=>setRecordSeconds(s=>s+1),1000);return()=>clearInterval(id);},[recording]);
function studentName(){return(localStorage.getItem('isaac-student-name')||'').trim().toLowerCase();}
async function saveSaturday(student:string){const{data}=await supabase.from('isaac_student_progress').select('done_days').eq('student_name',student).eq('class_code','ISAAC2026').maybeSingle();
const done:number[]=data?.done_days||[];const next=done.includes(6)?done:[...done,6];
const{error}=await supabase.from('isaac_student_progress').upsert({student_name:student,class_code:'ISAAC2026',done_days:next,updated_at:new Date().toISOString()},{onConflict:'student_name,class_code'});return error;}
async function complete(current:number,band:number){const student=studentName();
const nextDone=doneSteps.includes(current)?doneSteps:[...doneSteps,current];setDoneSteps(nextDone);
const nextScores=[...scores];nextScores[current]=band;setScores(nextScores);
localStorage.setItem(`isaac-mock-${student}`,JSON.stringify(nextDone));
localStorage.setItem(`isaac-mock-scores-${student}`,JSON.stringify(nextScores));
if(nextDone.length===4){setSaving(true);const error=await saveSaturday(student);setSaving(false);if(error)setMessage(`Save error: ${error.message}`);}}
function play(){if(plays>=2||playing)return;window.speechSynthesis.cancel();const s=new SpeechSynthesisUtterance(LISTENING.script);
s.lang='en-GB';s.rate=0.9;s.onend=()=>setPlaying(false);s.onerror=()=>setPlaying(false);setPlays(plays+1);setPlaying(true);window.speechSynthesis.speak(s);}
async function startRecording(){try{const stream=await navigator.mediaDevices.getUserMedia({audio:true});chunks.current=[];
const rec=new MediaRecorder(stream);recorder.current=rec;rec.ondataavailable=e=>{if(e.data.size)chunks.current.push(e.data);};
rec.onstop=()=>{setAudioUrl(URL.createObjectURL(new Blob(chunks.current,{type:'audio/webm'})));stream.getTracks().forEach(t=>t.stop());};
setAudioUrl('');setRecordSeconds(0);rec.start();setRecording(true);}catch{setMessage('Microphone blocked. Allow microphone, try again.');}}
async function checkQuiz(){if(!studentName()){setMessage('Log in on Schedule first.');return;}
const data=step===0?READING:LISTENING;
if(step===1&&plays===0){setMessage('Listen first.');return;}
if(answers.filter(a=>a!==undefined).length<5){setMessage('Answer all 5 questions.');return;}
window.speechSynthesis.cancel();setPlaying(false);
const score=data.questions.filter((q,i)=>answers[i]===q.answer).length;
await complete(step,Number(BAND[score]));setReview({score,answers:[...answers]});setMessage('');}
async function submitWriting(){if(!studentName()){setMessage('Log in on Schedule first.');return;}
if(essayWords<150){setMessage(`Too short: ${essayWords}/150 words minimum.`);return;}
const paras=essay.split(/\n\s*\n/).filter(p=>p.trim()).length;const band=essayWords>=180&&paras>=3?6.0:5.0;
localStorage.setItem(`isaac-mock-essay-${studentName()}`,essay);await complete(2,band);
setMessage('Writing complete. Opening Speaking...');setTimeout(()=>{setStep(3);setSeconds(15*60);setMessage('');},1000);}
async function submitSpeaking(){if(!studentName()){setMessage('Log in on Schedule first.');return;}
if(recording){setMessage('Stop recording first.');return;}
if(!audioUrl){setMessage('Record first.');return;}
if(recordSeconds<45){setMessage(`Too short: ${recordSeconds}s / 45s minimum.`);return;}
await complete(3,recordSeconds>=60?6.0:5.0);}
function continueNext(){setReview(null);setAnswers([]);setPlays(0);setSeconds(15*60);setMessage('');if(step<3)setStep(step+1);}
const quiz=step===0?READING:LISTENING;
return(<div className="min-h-screen bg-[#F4F8FB] text-[#102A43]">
<header className="bg-[#F4F8FB] px-6 pt-6 pb-2 relative z-10"><div className="max-w-5xl mx-auto flex flex-wrap justify-between items-start gap-3">
<div className="min-w-0"><p className="text-xs font-extrabold tracking-[0.3em] text-[#14B8A6]">ISAAC&apos;S APP • SATURDAY MOCK TEST</p>
<h1 className="text-3xl md:text-4xl font-extrabold mt-2 leading-tight">Full Mock Test &amp; Review</h1>
<p className="text-[#5B7F86] mt-1">4 sections in order • No skipping • Final overall band</p></div>
<div className="flex items-center gap-2 shrink-0"><span className={`font-extrabold px-5 py-3 rounded-full ${seconds<=60?'bg-red-500 text-white':'bg-white text-[#0B1F3A]'}`}>⏱ {time}</span>
<Link href="/schedule" className="bg-[#0B1F3A] text-white font-extrabold px-6 py-3 rounded-full">← Schedule</Link></div></div></header>
<main className="px-6 pb-10"><div className="max-w-5xl mx-auto">
<div className="bg-white rounded-[24px] p-5 mt-4 shadow"><div className="flex justify-between font-extrabold text-sm"><span>Progress</span><span>{doneSteps.length} / 4 sections</span></div>
<div className="h-3 bg-teal-100 rounded-full mt-3 overflow-hidden"><div className="h-full bg-gradient-to-r from-[#0E7C86] to-[#14B8A6] transition-all" style={{width:`${(doneSteps.length/4)*100}%`}}/></div>
<div className="grid md:grid-cols-4 gap-2 mt-4">{SECTIONS.map((label,i)=>{const done=doneSteps.includes(i);const locked=i>0&&!doneSteps.includes(i-1)&&!done;
return(<div key={label} className={`rounded-2xl px-4 py-3 font-bold text-sm ${done?'bg-green-500 text-white':i===step?'bg-[#14B8A6] text-white':'bg-gray-100 text-gray-500'}`}>
{done?`✓ Band ${scores[i]?.toFixed(1)||''}`:locked?'🔒 Locked':`▶ ${i+1}`} • {label}</div>);})}</div></div>
{allDone&&!review?(<section className="mt-6"><div className="bg-[#0B1F3A] text-white rounded-[28px] p-8 text-center shadow">
<div className="w-20 h-20 mx-auto bg-green-500 text-white rounded-full flex items-center justify-center text-4xl font-extrabold">✓</div>
<h2 className="text-4xl font-extrabold mt-4">DONE • Overall Band {overall}</h2>
<p className="font-semibold mt-2">Saturday automatically ticked. Week complete 🎉</p>
{message&&<p className="font-bold mt-2 text-red-300">{message}</p>}</div>
<div className="grid md:grid-cols-4 gap-4 mt-4">{SECTIONS.map((label,i)=>(<div key={label} className="bg-white rounded-[24px] p-6 shadow text-center">
<h3 className="font-extrabold">{label}</h3><p className="text-3xl font-extrabold mt-2">{scores[i]?.toFixed(1)||'-'}</p></div>))}</div>
<Link href="/schedule" className="inline-block bg-green-500 text-white font-extrabold px-7 py-3.5 rounded-full mt-6">{saving?'Saving...':'✓ DONE • Back to Schedule →'}</Link></section>)
:review?(<section className="mt-6"><div className="bg-[#0B1F3A] text-white rounded-[28px] p-7 text-center shadow">
<p className="text-sm font-extrabold tracking-widest text-[#5EEAD4]">{SECTIONS[step].toUpperCase()} RESULT</p>
<h2 className="text-4xl font-extrabold mt-2">{review.score} / 5 • Band {BAND[review.score]}</h2></div>
<div className="space-y-4 mt-4">{quiz.questions.map((item,qi)=>{const correct=review.answers[qi]===item.answer;
return(<div key={qi} className={`bg-white rounded-[24px] p-6 shadow border-l-8 ${correct?'border-green-500':'border-red-500'}`}>
<h3 className="font-extrabold">{correct?'✓':'✗'} {qi+1}. {item.q}</h3>
<p className="font-bold mt-2">Your answer: <span className={correct?'text-green-600':'text-red-500'}>{item.options[review.answers[qi]]}</span>
{!correct&&<> • Correct: <span className="text-green-600">{item.options[item.answer]}</span></>}</p>
<p className="text-[#334E68] font-semibold mt-2">💡 {item.why}</p></div>);})}</div>
<button onClick={continueNext} className="bg-gradient-to-r from-[#0E7C86] to-[#14B8A6] text-white font-extrabold px-7 py-3.5 rounded-full mt-6">Continue to {SECTIONS[step+1]} →</button></section>)
:step<2?(<><article className="bg-white rounded-[28px] p-7 mt-6 shadow border-t-4 border-[#FACC15]">
<p className="text-xs font-extrabold tracking-widest text-[#14B8A6]">SECTION {step+1} OF 4 • {SECTIONS[step].toUpperCase()} • ⏱ {time}</p>
{step===0?<><h2 className="text-2xl font-extrabold mt-1">Online Learning</h2><p className="text-lg leading-8 mt-4 text-[#334E68]">{READING.text}</p></>
:<><h2 className="text-2xl font-extrabold mt-1">🎧 City Sports Centre</h2>
<p className="text-[#5B7F86] font-semibold mt-1">Plays used: {plays} / 2</p>
<button onClick={play} disabled={plays>=2||playing} className={`font-extrabold px-6 py-3 rounded-full mt-4 ${plays>=2?'bg-gray-300 text-gray-500':'bg-gradient-to-r from-[#0E7C86] to-[#14B8A6] text-white'}`}>
{playing?'▶ Playing...':plays===0?'▶ Play Listening':'▶ Play Again (last play)'}</button></>}</article>
<section className="space-y-4 mt-6">{quiz.questions.map((item,qi)=>(<div key={qi} className="bg-white rounded-[24px] p-6 shadow">
<h3 className="font-extrabold">{qi+1}. {item.q}</h3><div className="flex flex-wrap gap-2 mt-4">
{item.options.map((option,oi)=>(<button key={option} onClick={()=>{const a=[...answers];a[qi]=oi;setAnswers(a);}}
className={`px-5 py-2.5 rounded-full font-bold border-2 ${answers[qi]===oi?'bg-[#0E7C86] border-[#0E7C86] text-white':'bg-white border-teal-100 text-black'}`}>{option}</button>))}
</div></div>))}</section>
{message&&<div className="bg-[#0B1F3A] text-white rounded-[24px] p-5 mt-6 text-center font-bold">{message}</div>}
<button onClick={checkQuiz} className="bg-gradient-to-r from-[#0E7C86] to-[#14B8A6] text-white font-extrabold px-7 py-3.5 rounded-full mt-6">Submit {SECTIONS[step]} ✓</button></>)
:step===2?(<><article className="bg-white rounded-[28px] p-7 mt-6 shadow border-t-4 border-[#FACC15]">
<p className="text-xs font-extrabold tracking-widest text-[#14B8A6]">SECTION 3 OF 4 • WRITING • ⏱ {time}</p>
<h2 className="text-2xl font-extrabold mt-1">Some people think children should learn to compete, while others think cooperation is more important. Discuss both views and give your opinion.</h2>
<textarea value={essay} onChange={e=>setEssay(e.target.value)} rows={12} placeholder="Write here. Enter twice = new paragraph..."
className="w-full border-2 border-teal-100 rounded-[20px] p-4 mt-5 text-black bg-white font-medium leading-7"/>
<p className={`font-extrabold mt-2 ${essayWords>=150?'text-green-600':'text-[#5B7F86]'}`}>Words: {essayWords} / 150 minimum</p></article>
{message&&<div className="bg-[#0B1F3A] text-white rounded-[24px] p-5 mt-6 text-center font-bold">{message}</div>}
<button onClick={submitWriting} className="bg-gradient-to-r from-[#0E7C86] to-[#14B8A6] text-white font-extrabold px-7 py-3.5 rounded-full mt-6">Submit Writing ✓</button></>)
:(<><article className="bg-white rounded-[28px] p-7 mt-6 shadow border-t-4 border-[#FACC15]">
<p className="text-xs font-extrabold tracking-widest text-[#14B8A6]">SECTION 4 OF 4 • SPEAKING • ⏱ {time}</p>
<h2 className="text-2xl font-extrabold mt-1">🎤 Describe a skill you would like to learn.</h2>
<p className="font-semibold text-[#334E68] mt-3">Say what it is, why you want to learn it, how you will learn it, and how it will help you. Speak minimum 45 seconds.</p>
<div className="bg-[#0B1F3A] rounded-[24px] p-6 mt-6 text-center">
<p className={`text-4xl font-extrabold ${recording?'text-red-400':'text-white'}`}>{recording?'● ':''}{recordSeconds}s</p>
<div className="mt-4">{!recording?<button onClick={startRecording} className="bg-red-500 text-white font-extrabold px-7 py-3.5 rounded-full">● Start Recording</button>
:<button onClick={()=>{recorder.current?.stop();setRecording(false);}} className="bg-white text-red-600 font-extrabold px-7 py-3.5 rounded-full">■ Stop Recording</button>}</div>
{audioUrl&&<audio controls src={audioUrl} className="w-full mt-5"/>}</div></article>
{message&&<div className="bg-[#0B1F3A] text-white rounded-[24px] p-5 mt-6 text-center font-bold">{message}</div>}
<button onClick={submitSpeaking} className="bg-gradient-to-r from-[#0E7C86] to-[#14B8A6] text-white font-extrabold px-7 py-3.5 rounded-full mt-6">Submit Final Section ✓</button></>)}
</div></main></div>);}