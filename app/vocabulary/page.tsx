"use client";
import React, { useEffect, useState } from "react";
import Link from "next/link";

type Q = [string, string[], number, string];
const make = (unit:number, rows:Q[]) => rows.map((r,i)=>({id:`u${unit}-${i+1}`,question:r[0],options:r[1],answer:r[2],explanation:r[3]}));

const UNITS = [
{id:1,title:"Unit 1",topic:"Friendship",questions:make(1,[
["A close friend is someone you can ___ on.",["rely","ignore","avoid","complain"],0,"Rely on = trust."],
["Antonym for loyal?",["Faithful","Devoted","Treacherous","Supportive"],2,"Treacherous = betraying."],
["We have known each other ___ childhood.",["since","for","from","at"],0,"Since childhood."],
["A friend who helps is ___.",["supportive","selfish","rude","distant"],0,"Supportive."],
["They fell ___ and stopped talking.",["out","in","up","off"],0,"Fall out = argue."],
["Make ___ after an argument.",["up","out","in","off"],0,"Make up = become friends again."],
["She confides ___ her best friend.",["in","to","with","at"],0,"Confide in."],
["A person you know slightly is an ___.",["acquaintance","enemy","relative","partner"],0,"Acquaintance."],
["True friends ___ each other.",["trust","betray","ignore","avoid"],0,"Trust."],
["He is always there ___ me.",["for","to","with","at"],0,"There for me."],
])},
{id:2,title:"Unit 2",topic:"Body and Mind",questions:make(2,[
["Cardiovascular exercise?",["Weightlifting","Running","Chess","Yoga"],1,"Running."],
["Brain is part of the ___ system.",["nervous","digestive","skeletal","muscular"],0,"Nervous system."],
["Feeling worried is ___.",["anxious","relaxed","confident","calm"],0,"Anxious."],
["Sleep helps ___ memory.",["improve","damage","forget","lose"],0,"Improve."],
["Heart pumps ___.",["blood","air","food","water"],0,"Blood."],
["Mind and body are ___.",["connected","separate always","unrelated","opposite"],0,"Connected."],
["Exercise releases ___ that improve mood.",["endorphins","toxins","germs","hormones bad"],0,"Endorphins."],
["A healthy diet is ___.",["balanced","only sugar","no vegetables","fast food"],0,"Balanced."],
["Stress can ___ health.",["harm","help always","cure","improve always"],0,"Harm."],
["Meditation helps you ___.",["relax","panic","worry","rush"],0,"Relax."],
])},
{id:3,title:"Unit 3",topic:"Studying Abroad",questions:make(3,[
["Adapt to a new culture means ___.",["reject it","adjust to it","ignore it","leave"],1,"Adjust."],
["Money for studying abroad is a ___.",["scholarship","salary","wage","rent"],0,"Scholarship."],
["Feeling sad missing home is ___.",["homesick","jet lag","culture shock","lonely only"],0,"Homesick."],
["You need a student ___.",["visa","ticket only","passport only","degree"],0,"Visa."],
["Living with a local family is a ___.",["homestay","hotel","dormitory","hostel"],0,"Homestay."],
["University accommodation is ___.",["halls of residence","homestay","hotel","flat only"],0,"Halls."],
["Culture ___ is confusion in new culture.",["shock","change","difference","custom"],0,"Culture shock."],
["Study abroad improves ___ skills.",["language","only maths","driving","cooking only"],0,"Language."],
["Apply ___ a university.",["to","for place","at study","in"],0,"Apply to."],
["Tuition ___ are course costs.",["fees","bills study","prices","rent"],0,"Fees."],
])},
{id:4,title:"Unit 4",topic:"Science and Technology",questions:make(4,[
["Making improvements is ___.",["stagnation","innovation","regression","obsolescence"],1,"Innovation."],
["A scientist does an ___.",["experiment","invention only","theory only","result"],0,"Experiment."],
["AI means artificial ___.",["intelligence","internet","invention","information"],0,"Intelligence."],
["Renewable energy is ___.",["solar","coal","oil","gas"],0,"Solar."],
["Data is ___ information.",["collected","deleted","hidden","false"],0,"Collected."],
["A device becoming old is ___.",["obsolete","innovative","modern","advanced"],0,"Obsolete."],
["Scientists ___ a theory.",["test","prove always","ignore","invent fact"],0,"Test."],
["Technology can ___ communication.",["improve","stop","prevent always","harm only"],0,"Improve."],
["A robot is a ___.",["machine","human","animal","computer only"],0,"Machine."],
["Internet changed how we ___ information.",["access","hide","lose","forget"],0,"Access."],
])},
{id:5,title:"Unit 5",topic:"Back to Nature",questions:make(5,[
["Biodiversity is ___.",["variety of life","study of rocks","factories","pollution"],0,"Variety of life."],
["Protect endangered ___.",["species","rocks","cities","roads"],0,"Species."],
["Trees produce ___.",["oxygen","carbon only","plastic","smoke"],0,"Oxygen."],
["Cutting forests is ___.",["deforestation","recycling","conservation","planting"],0,"Deforestation."],
["Natural home of animal is ___.",["habitat","cage","zoo","house"],0,"Habitat."],
["Pollution harms ___.",["wildlife","only humans","buildings","cars"],0,"Wildlife."],
["We should ___ nature.",["conserve","destroy","pollute","waste"],0,"Conserve."],
["A species no longer existing is ___.",["extinct","endangered","rare","common"],0,"Extinct."],
["Climate ___ is long-term change.",["change","weather day","season","temperature day"],0,"Climate change."],
["Recycling reduces ___.",["waste","oxygen","trees","water only"],0,"Waste."],
])},
{id:6,title:"Unit 6",topic:"Communication",questions:make(6,[
["Barrier to communication?",["Listening","Clear speaking","Noise","Shared language"],2,"Noise."],
["Body language is ___ communication.",["non-verbal","written","spoken","digital"],0,"Non-verbal."],
["Listen carefully is ___ listening.",["active","passive","silent only","bad"],0,"Active listening."],
["Misunderstanding causes ___.",["confusion","clarity","agreement","trust always"],0,"Confusion."],
["Eye contact shows ___.",["attention","rudeness always","anger","fear only"],0,"Attention."],
["Formal email starts Dear ___.",["Sir/Madam","Hey","Hi mate","Yo"],0,"Formal."],
["Tone of voice shows ___.",["emotion","only words","grammar","spelling"],0,"Emotion."],
["Give ___ to help improve.",["feedback","criticism only","silence","orders"],0,"Feedback."],
["Communicate ___ clearly.",["ideas","noise","confusion","secrets only"],0,"Ideas."],
["Social media is ___ communication.",["online","face to face","written letter","spoken only"],0,"Online."],
])},
{id:7,title:"Unit 7",topic:"Business Management",questions:make(7,[
["Task vs deadline?",["Same","Task is work, deadline is time","Deadline is work","Neither"],1,"Task/deadline."],
["Manager leads a ___.",["team","product","office","meeting only"],0,"Team."],
["Profit is money ___.",["earned","lost","spent","owed"],0,"Earned."],
["Customer ___ is important.",["satisfaction","anger","complaint only","price only"],0,"Satisfaction."],
["Set a business ___.",["goal","dream only","wish","hope"],0,"Goal."],
["Marketing promotes a ___.",["product","manager","office","staff only"],0,"Product."],
["Deadline must be ___.",["met","missed","ignored","forgotten"],0,"Met deadline."],
["Good leader ___ staff.",["motivates","ignores","confuses","punishes only"],0,"Motivates."],
["Budget is plan for ___.",["money","time only","staff","meetings"],0,"Money."],
["Meeting ___ lists topics.",["agenda","minutes after","report","email"],0,"Agenda."],
])},
{id:8,title:"Unit 8",topic:"Young People's Rights",questions:make(8,[
["Obligation means ___.",["do nothing","required duty","free choice","restricted"],1,"Duty."],
["Children have right to ___.",["education","work full-time","vote age 5","drive"],0,"Education."],
["Right to be ___ from harm.",["protected","ignored","punished","silenced"],0,"Protected."],
["Young people should have a ___.",["voice","silence","no opinion","no rights"],0,"Voice."],
["Discrimination is ___.",["unfair treatment","equality","kindness","respect"],0,"Unfair."],
["Freedom of ___ is speaking opinions.",["expression","movement only","religion only","press only"],0,"Expression."],
["Adults must ___ children's rights.",["respect","ignore","remove","deny"],0,"Respect."],
["Child labour is ___.",["harmful work","school","play","volunteering"],0,"Harmful."],
["Every child deserves ___.",["safety","punishment","work","silence"],0,"Safety."],
["Rights come with ___.",["responsibilities","no duties","freedom only","power"],0,"Responsibilities."],
])},
{id:9,title:"Unit 9",topic:"Community Matters",questions:make(9,[
["Volunteer works without ___.",["supervision","payment","purpose","preparation"],1,"Payment."],
["Community is people living ___.",["in an area","alone","abroad","online only"],0,"In area."],
["Help neighbours builds ___.",["trust","conflict","distance","fear"],0,"Trust."],
["Local council provides ___.",["services","only taxes","shops","schools only"],0,"Services."],
["Charity helps people in ___.",["need","business","power","office"],0,"Need."],
["Clean-up day improves ___.",["environment","pollution","waste","traffic"],0,"Environment."],
["Community centre is for ___.",["activities","only offices","shopping","parking"],0,"Activities."],
["Good citizen ___ laws.",["obeys","breaks","ignores","changes"],0,"Obeys."],
["Donate money to ___.",["charity","bank only","shop","company profit"],0,"Charity."],
["Working together is ___.",["cooperation","competition only","conflict","isolation"],0,"Cooperation."],
])},
{id:10,title:"Unit 10",topic:"British Culture",questions:make(10,[
["Custom passed down is ___.",["innovation","trend","tradition","experiment"],2,"Tradition."],
["Capital of UK is ___.",["London","Edinburgh","Cardiff","Belfast"],0,"London."],
["British people queue means ___.",["wait in line","push","run","shout"],0,"Wait in line."],
["Afternoon ___ is British tradition.",["tea","coffee only","lunch late","dinner"],0,"Tea."],
["UK currency is ___.",["pound","euro","dollar","yen"],0,"Pound."],
["Scotland capital is ___.",["Edinburgh","Glasgow","London","Cardiff"],0,"Edinburgh."],
["Wales capital is ___.",["Cardiff","Swansea","London","Belfast"],0,"Cardiff."],
["Politeness: say please and ___.",["thank you","sorry only","hello","goodbye"],0,"Thank you."],
["British weather is often ___.",["changeable","always sunny","always snow","hot"],0,"Changeable."],
["Fish and ___ is traditional food.",["chips","rice","pasta","salad"],0,"Chips."],
])},
{id:11,title:"Unit 11",topic:"Crime Detection",questions:make(11,[
["Evidence is used to ___.",["confuse","establish truth","delay trial","hide facts"],1,"Truth."],
["Detective investigates ___.",["crime","school","business","health"],0,"Crime."],
["Fingerprint is ___.",["evidence","weapon","suspect","victim"],0,"Evidence."],
["Person suspected is ___.",["suspect","witness","judge","victim"],0,"Suspect."],
["Saw crime is ___.",["witness","suspect","criminal","judge"],0,"Witness."],
["DNA can ___ a person.",["identify","hide","protect criminal","confuse always"],0,"Identify."],
["Police collect ___ at scene.",["evidence","money","food","reports only"],0,"Evidence."],
["Camera footage is ___.",["CCTV","DNA","fingerprint","alibi"],0,"CCTV."],
["Alibi proves you were ___.",["elsewhere","guilty","at scene","lying"],0,"Elsewhere."],
["Solve a ___ case.",["crime","school","business","health"],0,"Crime case."],
])},
{id:12,title:"Unit 12",topic:"Travel",questions:make(12,[
["Itinerary is ___.",["hotel cost","planned route","passport control","language"],1,"Planned route."],
["Book a ___ in advance.",["flight","passport","luggage","map"],0,"Flight."],
["Tourist ___ famous places.",["visits","avoids","ignores","misses"],0,"Visits."],
["Luggage is your ___.",["bags","ticket","passport","money"],0,"Bags."],
["Check in at ___.",["airport","hotel only","station only","home"],0,"Airport."],
["Souvenir is thing to ___.",["remember trip","eat","wear only","read"],0,"Remember."],
["Travel ___ protects if ill abroad.",["insurance","ticket","visa","passport"],0,"Insurance."],
["Destination is place you ___ to.",["travel","leave","live only","work"],0,"Travel to."],
["Journey by plane is a ___.",["flight","voyage sea","trip car","tour walk"],0,"Flight."],
["Go sightseeing to see ___.",["attractions","hotels only","airports","shops only"],0,"Attractions."],
])},
];

export default function QuizzesPage() {
  const [selectedUnitId,setSelectedUnitId]=useState(1);
  const [idx,setIdx]=useState(0);
  const [answers,setAnswers]=useState<Record<string,number>>({});
  const [completed,setCompleted]=useState<number[]>([]);

  useEffect(()=>{ try{ setCompleted(JSON.parse(localStorage.getItem("isaac-completed-units")||"[]")); }catch{} },[]);
  const isUnlocked=(id:number)=> id===1 || completed.includes(id-1) || completed.includes(id);
  const unit=UNITS.find(u=>u.id===selectedUnitId)||UNITS[0];
  const q=unit.questions[idx];
  const selected=answers[q.id];
  const answered=selected!==undefined;
  const answeredCount=unit.questions.filter(x=>answers[x.id]!==undefined).length;
  const score=unit.questions.filter(x=>answers[x.id]===x.answer).length;
  const allAnswered=answeredCount===unit.questions.length;
  const percent=Math.round(answeredCount/unit.questions.length*100);

  function selectUnit(id:number){ if(!isUnlocked(id)) return; setSelectedUnitId(id); setIdx(0); }
  function chooseAnswer(i:number){
    if(answered) return;
    setAnswers(p=>({...p,[q.id]:i}));
  }
  function finishUnit(){
    if(!allAnswered) return;
    const next=[...new Set([...completed,unit.id])];
    setCompleted(next); localStorage.setItem("isaac-completed-units",JSON.stringify(next));
    if(unit.id<12){ setSelectedUnitId(unit.id+1); setIdx(0); }
  }

  return (
    <div className="min-h-screen bg-[#F4F8FB] text-[#102A43] p-6">
      <div className="mx-auto max-w-5xl space-y-8">
        <div className="flex flex-wrap justify-between items-center gap-3">
          <div>
            <p className="text-xs font-extrabold tracking-[0.3em] text-[#14B8A6]">ISAAC&apos;S APP</p>
            <h1 className="text-3xl md:text-4xl font-extrabold mt-2">Practice Quizzes</h1>
            <p className="mt-2 text-[#5B7F86]">Step by step: finish a unit to unlock the next. Choose carefully, answers lock once clicked.</p>
            <p className="font-extrabold text-[#0E7C86] mt-2">Units Done: {completed.length} / 12 {completed.length===12?"🎉":""}</p>
          </div>
          <Link href="/" className="bg-[#0B1F3A] text-white font-extrabold px-6 py-3 rounded-full shadow-[0_6px_0_#061426] active:translate-y-1">← Dashboard</Link>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-6">
          {UNITS.map(u=>{ const unlocked=isUnlocked(u.id); const done=completed.includes(u.id);
            return <button key={u.id} onClick={()=>selectUnit(u.id)} disabled={!unlocked}
              className={`rounded-[20px] border-t-4 p-4 text-left shadow-[0_10px_25px_rgba(11,31,58,0.10)] transition ${done?"bg-green-50 border-green-500":selectedUnitId===u.id?"bg-white border-[#14B8A6] -translate-y-1":unlocked?"bg-white border-[#FACC15] hover:-translate-y-1":"bg-gray-100 border-gray-300 opacity-70 cursor-not-allowed"}`}>
              <div className={`text-xs font-extrabold ${done?"text-green-600":unlocked?"text-[#0E7C86]":"text-gray-500"}`}>{u.title} {done?"✓ Done":unlocked?"":"🔒 Locked"}</div>
              <div className="mt-1 text-sm font-bold">{unlocked?u.topic:"🔒 Locked"}</div>
              <div className="mt-2 text-xs text-gray-500">Week {u.id} · 10 questions</div>
            </button>})}
        </div>

        <div className="rounded-[28px] bg-white p-7 shadow-[0_18px_40px_rgba(11,31,58,0.12)] border-t-4 border-[#FACC15] space-y-6">
          <div className="flex flex-wrap justify-between gap-3 border-b pb-4">
            <div>
              <span className="font-extrabold text-[#0E7C86] bg-[#EFFAFA] px-3 py-1 rounded-full text-sm">{unit.title}: {unit.topic}</span>
              <h2 className="text-2xl font-extrabold mt-3">Question {idx+1} of 10</h2>
            </div>
            <span className="font-extrabold bg-[#0B1F3A] text-white px-5 py-2.5 rounded-full h-fit">Score {score}/10</span>
          </div>

          <div>
            <div className="flex justify-between text-sm font-bold text-[#5B7F86]"><span>Progress</span><span>{answeredCount}/10 answered • {percent}%</span></div>
            <div className="h-3 bg-teal-100 rounded-full mt-2 overflow-hidden">
              <div className="h-full bg-gradient-to-r from-[#0E7C86] to-[#14B8A6] transition-all" style={{width:`${percent}%`}} />
            </div>
          </div>

          <p className="text-xl font-semibold leading-relaxed">{q.question}</p>
          {!answered && <p className="text-sm font-bold text-amber-600 bg-amber-50 rounded-xl px-4 py-2 inline-block">⚠️ Choose carefully. Once you click, your answer locks and cannot be changed.</p>}

          <div className="space-y-3">
            {q.options.map((option,i)=>{
              let style="border-teal-100 bg-[#F4FEFE] hover:border-[#14B8A6] hover:-translate-y-0.5";
              if(answered) style=i===q.answer?"border-green-500 bg-green-50 font-bold text-green-800":i===selected?"border-red-500 bg-red-50 text-red-700 line-through":"border-gray-200 bg-gray-50 text-gray-400";
              return <button key={i} disabled={answered} onClick={()=>chooseAnswer(i)}
                className={`w-full rounded-2xl border-2 p-4 text-left transition ${answered?"cursor-not-allowed":""} ${style}`}>
                <b>{String.fromCharCode(65+i)}.</b> {option}
                {answered && i===q.answer ? " ✓" : answered && i===selected ? " ✗ Locked" : ""}
              </button>})}
          </div>

          {answered && <div className={`rounded-2xl p-5 ${selected===q.answer?"bg-green-50 border border-green-200":"bg-amber-50 border border-amber-200"}`}>
            <b>{selected===q.answer?"✓ Correct! Answer locked.":"✗ Not quite. Answer locked, you cannot change it."}</b>
            <p className="mt-1">{q.explanation}</p>
          </div>}

          <div className="flex flex-wrap justify-between items-center gap-3 pt-4 border-t">
            <Link href="/" className="rounded-full border-2 border-[#0E7C86] text-[#0E7C86] font-extrabold px-5 py-2.5 hover:bg-[#EFFAFA]">← Dashboard</Link>
            {idx<9
              ? <button onClick={()=>setIdx(idx+1)} disabled={!answered} className={`rounded-full px-7 py-3 font-extrabold ${answered?"bg-gradient-to-r from-[#0E7C86] to-[#14B8A6] text-white shadow-[0_6px_0_#0B5563]":"bg-gray-200 text-gray-400 cursor-not-allowed"}`}>Next Question →</button>
              : <button onClick={finishUnit} disabled={!allAnswered} className={`rounded-full px-7 py-3 font-extrabold ${allAnswered?"bg-[#FACC15] text-[#0B1F3A] shadow-[0_6px_0_#A16207]":"bg-gray-200 text-gray-400 cursor-not-allowed"}`}>
                  {unit.id<12?`Done ✓ Finish Unit ${unit.id}, Unlock Unit ${unit.id+1}`:"Done ✓ Finish Final Unit"}</button>}
          </div>
          {completed.includes(12) && <p className="text-center font-extrabold text-[#0E7C86] text-lg">🎉 All 12 units completed. Well done!</p>}
        </div>
        <p className="text-center text-sm text-[#5B7F86] font-semibold pb-6">Made by Isaac</p>
      </div>
    </div>
  );
}