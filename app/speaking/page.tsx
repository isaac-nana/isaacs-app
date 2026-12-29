'use client';
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { supabase } from '../../lib/supabase';
const PARTS=[
{title:'Part 1: Interview',minSeconds:30,prompt:'Answer all questions. Full sentences, add a reason.',
questions:['Where do you live?','Do you work or are you a student?','What do you enjoy doing in your free time?','Do you like reading? Why?'],
tips:'Answer + reason + example.'},
{title:'Part 2: Cue Card',minSeconds:60,prompt:'Describe a place you would like to visit. Say where it is, when you want to go, who with, and why.',
questions:['1 minute: think and plan','Speak 1 to 2 minutes','Cover all 4 points'],
tips:'Firstly... Also... In addition... Finally...'},
{title:'Part 3: Discussion',minSeconds:45,prompt:'Opinion + reason + example.',
questions:['Why do people like travelling?','Is tourism good for a country? Why?','Will people travel more in the future?','How has travel changed in your country?'],
tips:'In my opinion... This is because... For example...'}
];
const CHECKS=['I spoke in full sentences','I gave reasons (because...)','I gave an example','I spoke clearly and not too fast'];
export default function SpeakingPage(){
const[index,setIndex]=useState(0);const[doneParts,setDoneParts]=useState<number[]>([]);const[recording,setRecording]=useState(false);
const[recordSeconds,setRecordSeconds]=useState(0);const[audioUrl,setAudioUrl]=useState('');const[checks,setChecks]=useState<boolean[]>([]);
const[message,setMessage]=useState('');const[seconds,setSeconds]=useState(10*60);const[saving,setSaving]=useState(false);
const[review,setReview]=useState<null|{band:string}>(null);const recorder=useRef<MediaRecorder|null>(null);const chunks=useRef<Blob[]>([]);
const part=PARTS[index];const allDone=doneParts.length===3;
const time=`${String(Math.floor(seconds/60)).padStart(2,'0')}:${String(seconds%60).padStart(2,'0')}`;const checkedCount=checks.filter(Boolean).length;
useEffect(()=>{const student=(localStorage.getItem('isaac-student-name')||'guest').toLowerCase();
const saved:number[]=JSON.parse(localStorage.getItem(`isaac-speaking-${student}`)||'[]');setDoneParts(saved);
const first=PARTS.findIndex((_,i)=>!saved.includes(i));setIndex(first===-1?2:first);},[]);
useEffect(()=>{if(allDone||review)return;const id=setInterval(()=>setSeconds(s=>Math.max(0,s-1)),1000);return()=>clearInterval(id);},[index,allDone,review]);
useEffect(()=>{if(!recording)return;const id=setInterval(()=>setRecordSeconds(s=>s+1),1000);return()=>clearInterval(id);},[recording]);
async function startRecording(){try{const stream=await navigator.mediaDevices.getUserMedia({audio:true});chunks.current=[];
const rec=new MediaRecorder(stream);recorder.current=rec;rec.ondataavailable=e=>{if(e.data.size)chunks.current.push(e.data);};
rec.onstop=()=>{setAudioUrl(URL.createObjectURL(new Blob(chunks.current,{type:'audio/webm'})));stream.getTracks().forEach(t=>t.stop());};
setAudioUrl('');setRecordSeconds(0);setMessage('');rec.start();setRecording(true);}
catch{setMessage('Microphone blocked. Allow microphone in browser, try again.');}}
function stopRecording(){recorder.current?.stop();setRecording(false);}
async function saveThursday(student:string){const{data}=await supabase.from('isaac_student_progress').select('done_days').eq('student_name',student).eq('class_code','ISAAC2026').maybeSingle();
const done:number[]=data?.done_days||[];const next=done.includes(4)?done:[...done,4];
const{error}=await supabase.from('isaac_student_progress').upsert({student_name:student,class_code:'ISAAC2026',done_days:next,updated_at:new Date().toISOString()},{onConflict:'student_name,class_code'});return error;}
async function submitPart(){const student=(localStorage.getItem('isaac-student-name')||'').trim().toLowerCase();
if(!student){setMessage('Please log in on the Schedule page first.');return;}
if(recording){setMessage('Stop recording first.');return;}
if(!audioUrl){setMessage('Record your voice first.');return;}
if(recordSeconds<part.minSeconds){setMessage(`Too short: ${recordSeconds}s / ${part.minSeconds}s minimum. Record again.`);return;}
if(checkedCount<3){setMessage(`Tick at least 3 checklist boxes. (${checkedCount}/4)`);return;}
const nextDone=doneParts.includes(index)?doneParts:[...doneParts,index];setDoneParts(nextDone);
localStorage.setItem(`isaac-speaking-${student}`,JSON.stringify(nextDone));
if(nextDone.length===3){setSaving(true);const error=await saveThursday(student);setSaving(false);
if(error)setMessage(`Save error: ${error.message}`);setReview({band:checkedCount===4&&recordSeconds>=60?'6.0':'5.0'});}
else{setMessage(`Part ${index+1} complete. Opening next part...`);
setTimeout(()=>{setIndex(index+1);setSeconds(10*60);setAudioUrl('');setRecordSeconds(0);setChecks([]);setMessage('');},1000);}}
return(<div className="min-h-screen bg-[#F4F8FB] text-[#102A43]">
<header className="bg-[#F4F8FB] px-6 pt-6 pb-2 relative z-10"><div className="max-w-5xl mx-auto flex flex-wrap justify-between items-start gap-3">
<div className="min-w-0"><p className="text-xs font-extrabold tracking-[0.3em] text-[#14B8A6]">ISAAC&apos;S APP • IELTS SPEAKING</p>
<h1 className="text-3xl md:text-4xl font-extrabold mt-2 leading-tight">Speaking Fluency Practice</h1>
<p className="text-[#5B7F86] mt-1">Thursday • 3 parts in order • Record, listen, check yourself</p></div>
<div className="flex items-center gap-2 shrink-0"><span className={`font-extrabold px-5 py-3 rounded-full ${seconds<=60?'bg-red-500 text-white':'bg-white text-[#0B1F3A]'}`}>⏱ {time}</span>
<Link href="/schedule" className="bg-[#0B1F3A] text-white font-extrabold px-6 py-3 rounded-full">← Schedule</Link></div></div></header>
<main className="px-6 pb-10"><div className="max-w-5xl mx-auto">
<div className="bg-white rounded-[24px] p-5 mt-4 shadow"><div className="flex justify-between font-extrabold text-sm"><span>Progress</span><span>{doneParts.length} / 3 parts</span></div>
<div className="h-3 bg-teal-100 rounded-full mt-3 overflow-hidden"><div className="h-full bg-gradient-to-r from-[#0E7C86] to-[#14B8A6] transition-all" style={{width:`${(doneParts.length/3)*100}%`}}/></div>
<div className="grid md:grid-cols-3 gap-2 mt-4">{PARTS.map((p,i)=>{const done=doneParts.includes(i);const locked=i>0&&!doneParts.includes(i-1)&&!done;
return(<div key={p.title} className={`rounded-2xl px-4 py-3 font-bold text-sm ${done?'bg-green-500 text-white':i===index?'bg-[#14B8A6] text-white':'bg-gray-100 text-gray-500'}`}>{done?'✓ DONE':locked?'🔒 Locked':`▶ Part ${i+1}`} • {p.title}</div>);})}</div></div>
{review?(<section className="mt-6"><div className="bg-[#0B1F3A] text-white rounded-[28px] p-7 text-center shadow">
<p className="text-sm font-extrabold tracking-widest text-[#5EEAD4]">SPEAKING RESULT</p>
<h2 className="text-4xl font-extrabold mt-2">Estimated Band {review.band}</h2>
<p className="font-semibold mt-2">✓ DONE automatically ticked. Thursday complete, Friday unlocked.</p>
{message&&<p className="font-bold mt-2 text-red-300">{message}</p>}</div>
<div className="bg-white rounded-[24px] p-6 shadow mt-4 border-l-8 border-[#14B8A6]"><h3 className="font-extrabold">💡 Teacher feedback</h3>
<p className="text-[#334E68] font-semibold mt-2">Estimate from speaking time and checklist. Teacher checks fluency, vocabulary, grammar, pronunciation.</p></div>
<Link href="/schedule" className="inline-block bg-green-500 text-white font-extrabold px-7 py-3.5 rounded-full mt-6">{saving?'Saving...':'✓ DONE • Back to Schedule →'}</Link></section>)
:allDone?(<div className="bg-white rounded-[28px] p-10 mt-6 shadow text-center border-t-4 border-green-500">
<div className="w-20 h-20 mx-auto bg-green-500 text-white rounded-full flex items-center justify-center text-4xl font-extrabold">✓</div>
<h2 className="text-3xl font-extrabold mt-5">DONE</h2><p className="text-[#5B7F86] font-semibold mt-2">All 3 parts completed. Thursday ticked done.</p>
<Link href="/schedule" className="inline-block bg-[#0B1F3A] text-white font-extrabold px-7 py-3.5 rounded-full mt-6">Back to Schedule →</Link></div>)
:(<><article className="bg-white rounded-[28px] p-7 mt-6 shadow border-t-4 border-[#FACC15]">
<p className="text-xs font-extrabold tracking-widest text-[#14B8A6]">PART {index+1} OF 3 • ⏱ {time} • SPEAK MINIMUM {part.minSeconds} SECONDS</p>
<h2 className="text-2xl font-extrabold mt-1">🎤 {part.title}</h2><p className="font-semibold text-[#334E68] mt-3">{part.prompt}</p>
<div className="space-y-2 mt-4">{part.questions.map(q=><p key={q} className="bg-[#EFFAFA] rounded-2xl px-4 py-3 font-bold text-[#0E7C86]">{q}</p>)}</div>
<p className="font-semibold text-[#5B7F86] mt-4">💡 {part.tips}</p>
<div className="bg-[#0B1F3A] rounded-[24px] p-6 mt-6 text-center">
<p className={`text-4xl font-extrabold ${recording?'text-red-400':'text-white'}`}>{recording?'● ':''}{recordSeconds}s</p>
<p className="text-[#BFE3E8] font-semibold mt-1">{recording?'Recording... speak now':audioUrl?'Recording saved. Listen below.':'Press record when ready'}</p>
<div className="flex flex-wrap justify-center gap-3 mt-4">
{!recording?<button onClick={startRecording} className="bg-red-500 text-white font-extrabold px-7 py-3.5 rounded-full">● Start Recording</button>
:<button onClick={stopRecording} className="bg-white text-red-600 font-extrabold px-7 py-3.5 rounded-full">■ Stop Recording</button>}</div>
{audioUrl&&<audio controls src={audioUrl} className="w-full mt-5"/>}</div>
<h3 className="font-extrabold mt-6">Self-check after listening ({checkedCount}/4, need 3)</h3>
<div className="space-y-2 mt-3">{CHECKS.map((label,i)=>(<label key={label} className="flex items-center gap-3 bg-[#F4F8FB] rounded-2xl px-4 py-3 font-bold cursor-pointer">
<input type="checkbox" checked={!!checks[i]} onChange={e=>{const c=[...checks];c[i]=e.target.checked;setChecks(c);}} className="w-5 h-5 accent-[#14B8A6]"/>{label}</label>))}</div></article>
{message&&<div className="bg-[#0B1F3A] text-white rounded-[24px] p-5 mt-6 text-center font-bold">{message}</div>}
<button onClick={submitPart} className="bg-gradient-to-r from-[#0E7C86] to-[#14B8A6] text-white font-extrabold px-7 py-3.5 rounded-full mt-6">
{index===2?'Submit Final Part ✓':`Submit Part ${index+1} ✓`}</button>
<p className="text-sm text-[#5B7F86] font-semibold mt-3">Must record minimum time and tick checklist. No skipping.</p></>)}
</div></main></div>);}