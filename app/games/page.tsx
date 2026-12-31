"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { supabase } from "../../lib/supabase";

const PLANS=[
{name:"Free Trial",price:"0k / 7 days",plays:15,players:10,templates:30},
{name:"Starter",price:"79k / month",plays:100,players:30,templates:100},
{name:"Basic",price:"129k / month",plays:500,players:50,templates:200},
{name:"Pro ⭐",price:"249k / month",plays:2000,players:100,templates:300},
{name:"School",price:"499k / month",plays:999999,players:300,templates:300},
];

const TEMPLATES=[
{name:"Quiz",plan:"free",cat:"Quiz"},{name:"Match Up",plan:"free",cat:"Quiz"},
{name:"Anagram",plan:"free",cat:"Word"},{name:"Missing Word",plan:"free",cat:"Word"},
{name:"Spin Wheel",plan:"free",cat:"Class"},{name:"Flashcards",plan:"free",cat:"Study"},
{name:"True or False",plan:"free",cat:"Quiz"},{name:"Hangman",plan:"free",cat:"Word"},
{name:"Memory Pairs",plan:"free",cat:"Study"},{name:"Odd One Out",plan:"free",cat:"Thinking"},
{name:"Group Sort",plan:"starter",cat:"Thinking"},{name:"Word Search",plan:"starter",cat:"Word"},
{name:"Balloon Pop",plan:"starter",cat:"Arcade"},{name:"Whack-a-Mole",plan:"starter",cat:"Arcade"},
{name:"Fruit Slice",plan:"starter",cat:"Arcade"},{name:"Egg Catch",plan:"starter",cat:"Arcade"},
{name:"Crossword",plan:"starter",cat:"Word"},{name:"Sentence Order",plan:"starter",cat:"Grammar"},
{name:"Bingo",plan:"starter",cat:"Class"},{name:"Dice Board Race",plan:"starter",cat:"Board"},
{name:"Listen and Tap",plan:"starter",cat:"Listening"},{name:"Picture Quiz",plan:"starter",cat:"Quiz"},
{name:"Team Tiles",plan:"basic",cat:"Team"},{name:"Jeopardy Grid",plan:"basic",cat:"Team"},
{name:"Tug of War",plan:"basic",cat:"Team"},{name:"Mystery Box",plan:"basic",cat:"Team"},
{name:"Hot Seat",plan:"basic",cat:"No-Prep"},{name:"Board Race",plan:"basic",cat:"No-Prep"},
{name:"Name Five",plan:"basic",cat:"No-Prep"},{name:"Categories",plan:"basic",cat:"No-Prep"},
{name:"Word Chain",plan:"basic",cat:"No-Prep"},{name:"Simon Says",plan:"basic",cat:"Movement"},
{name:"Four Corners",plan:"basic",cat:"Movement"},{name:"Slap the Board",plan:"basic",cat:"Movement"},
{name:"Snakes and Ladders",plan:"basic",cat:"Board"},{name:"Connect 4 Quiz",plan:"basic",cat:"Board"},
{name:"Dictation",plan:"basic",cat:"Listening"},{name:"Say It Pronunciation",plan:"basic",cat:"Speaking"},
{name:"Phonics Match",plan:"basic",cat:"Kids"},{name:"CVC Builder",plan:"basic",cat:"Kids"},
{name:"Grammar Battle",plan:"basic",cat:"Grammar"},{name:"Tense Time Machine",plan:"basic",cat:"Grammar"},
{name:"Live Race",plan:"pro",cat:"Live"},{name:"Trashball",plan:"pro",cat:"Team"},
{name:"Millionaire",plan:"pro",cat:"TV Show"},{name:"Family Feud",plan:"pro",cat:"TV Show"},
{name:"The Chase",plan:"pro",cat:"TV Show"},{name:"Auction Quiz",plan:"pro",cat:"Team"},
{name:"Escape Room",plan:"pro",cat:"Adventure"},{name:"Treasure Hunt",plan:"pro",cat:"Adventure"},
{name:"Space Shooter",plan:"pro",cat:"Arcade"},{name:"Zombie Defense",plan:"pro",cat:"Arcade"},
{name:"Penalty Kick",plan:"pro",cat:"Sports"},{name:"Car Race Quiz",plan:"pro",cat:"Sports"},
{name:"Taboo",plan:"pro",cat:"Speaking"},{name:"Charades",plan:"pro",cat:"Speaking"},
{name:"Pictionary",plan:"pro",cat:"Speaking"},{name:"20 Questions",plan:"pro",cat:"Speaking"},
{name:"Desert Island",plan:"pro",cat:"Discussion"},{name:"Moral Dilemmas",plan:"pro",cat:"Discussion"},
{name:"IELTS Listening",plan:"pro",cat:"IELTS"},{name:"IELTS Speaking",plan:"pro",cat:"IELTS"},
{name:"IELTS Writing Builder",plan:"pro",cat:"IELTS"},{name:"True False Not Given",plan:"pro",cat:"IELTS"},
{name:"AI Create Game",plan:"pro",cat:"AI"},{name:"Template Designer",plan:"pro",cat:"AI"},
];
const RANK:any={free:0,starter:1,basic:2,pro:3,school:4};

export default function GamesPage(){
 const [user,setUser]=useState<any>(null);
 const [plan,setPlan]=useState<any>(null);
 const [games,setGames]=useState<any[]>([]);
 const [title,setTitle]=useState("");
 const [template,setTemplate]=useState("Quiz");
 const [book,setBook]=useState("");
 const [unit,setUnit]=useState("");
 const [topic,setTopic]=useState("");
 const [text,setText]=useState("What is the capital of Vietnam?|Hanoi|Hue|Da Nang|1\nWhich animal is big?|Cat|Elephant|Dog|2");
 const [msg,setMsg]=useState("");

 async function load(){
  const {data}=await supabase.auth.getUser();
  if(!data.user){setUser(null);return;}
  setUser(data.user);
  let {data:p}=await supabase.from("teacher_plans").select("*").eq("user_id",data.user.id).maybeSingle();
  if(!p){
   const {data:np}=await supabase.from("teacher_plans")
    .insert({user_id:data.user.id,email:data.user.email}).select().single();
   p=np;
  }
  setPlan(p);
  const {data:g}=await supabase.from("games").select("*")
   .eq("owner_id",data.user.id).order("created_at",{ascending:false});
  setGames(g||[]);
 }
 useEffect(()=>{load();},[]);

 async function createGame(){
  if(!user)return setMsg("Please login first.");
  if(!title.trim())return setMsg("Type game title.");
  const content=text.split("\n").filter(Boolean).map(line=>{
   const parts=line.split("|").map(x=>x.trim());
   return {question:parts[0],options:parts.slice(1,-1),answer:Number(parts[parts.length-1])-1};
  });
  const {error}=await supabase.from("games").insert({
   owner_id:user.id,owner_email:user.email,title,template,book,unit,topic,content
  });
  if(error)return setMsg(error.message);
  setMsg("Game created ✓ Copy share link below.");
  setTitle("");load();
 }

 if(!user)return(
  <div className="min-h-screen bg-[#EFFAFA] text-[#073B3F] p-6 grid place-items-center">
   <div className="bg-white rounded-3xl p-8 max-w-md w-full text-center shadow-sm">
    <h1 className="text-3xl font-extrabold">🎮 Games</h1>
    <p className="text-[#5B7F86] mt-2">Create games, share link to students. 7 days free, 15 plays.</p>
    <Link href="/login" className="block bg-[#0E7C86] text-white font-extrabold py-3.5 rounded-full mt-6">Login / Sign Up</Link>
   </div>
  </div>
 );

 const left=plan?Math.max(0,plan.plays_limit-plan.plays_used):0;

 return(
  <div className="min-h-screen bg-[#EFFAFA] text-[#073B3F] p-5">
   <div className="max-w-6xl mx-auto space-y-6">
    <div className="flex flex-wrap justify-between gap-3 items-center">
     <div><p className="text-sm font-bold text-[#14B8A6]">ISAAC'S APP</p>
     <h1 className="text-3xl font-extrabold">🎮 Create Games</h1>
     <p className="text-[#5B7F86]">66 templates: Quiz, Arcade, Team, Board, IELTS, AI and more.</p></div>
     <Link href="/" className="bg-[#0E7C86] text-white font-bold px-5 py-2.5 rounded-full">Dashboard</Link>
    </div>

    {plan&&<div className="bg-white rounded-3xl p-5 shadow-sm">
     <div className="flex flex-wrap justify-between font-extrabold gap-2">
      <span>Your plan: {plan.plan.toUpperCase()}</span>
      <span>Plays left: {left} / {plan.plays_limit}</span>
      <span>{plan.players_per_game} players per live game</span>
     </div>
     <div className="h-3 bg-teal-100 rounded-full mt-3 overflow-hidden">
      <div className="h-full bg-[#14B8A6]" style={{width:`${plan.plays_limit?plan.plays_used/plan.plays_limit*100:0}%`}}/>
     </div>
    </div>}

    <div className="grid md:grid-cols-5 gap-3">
     {PLANS.map(p=>(
      <div key={p.name} className={`rounded-3xl p-5 shadow-sm ${p.name.includes("Pro")?"bg-[#0E7C86] text-white":"bg-white"}`}>
       <h3 className="font-extrabold">{p.name}</h3>
       <p className="text-2xl font-extrabold mt-2">{p.price}</p>
       <p className="text-sm mt-2">{p.plays>900000?"Unlimited":p.plays.toLocaleString()} plays</p>
       <p className="text-sm">{p.players} players / live game</p>
       <p className="text-sm">{p.templates} templates</p>
      </div>))}
    </div>

    <div className="bg-white rounded-3xl p-6 shadow-sm space-y-4">
     <h2 className="text-xl font-extrabold">Create New Game</h2>
     <div className="grid md:grid-cols-2 gap-3">
      <input value={title} onChange={e=>setTitle(e.target.value)} placeholder="Game title, example Animals Quiz" className="border-2 border-teal-100 rounded-2xl p-3"/>
      <select value={template} onChange={e=>setTemplate(e.target.value)} className="border-2 border-teal-100 rounded-2xl p-3 bg-white">
       {TEMPLATES.map(t=>{
        const locked=RANK[plan?.plan||"free"]<RANK[t.plan];
        return <option key={t.name} value={t.name} disabled={locked}>
         {locked?"🔒 ":""}{t.cat}: {t.name} ({t.plan})
        </option>;
       })}
      </select>
      <input value={book} onChange={e=>setBook(e.target.value)} placeholder="Book, example Family and Friends" className="border-2 border-teal-100 rounded-2xl p-3"/>
      <input value={unit} onChange={e=>setUnit(e.target.value)} placeholder="Unit, example Unit 3" className="border-2 border-teal-100 rounded-2xl p-3"/>
      <input value={topic} onChange={e=>setTopic(e.target.value)} placeholder="Topic, example Animals" className="border-2 border-teal-100 rounded-2xl p-3 md:col-span-2"/>
     </div>
     <div>
      <p className="font-bold text-sm mb-1">Questions, one per line: Question|Answer1|Answer2|Answer3|Correct number</p>
      <textarea value={text} onChange={e=>setText(e.target.value)} rows={6} className="w-full border-2 border-teal-100 rounded-2xl p-3"/>
     </div>
     {msg&&<p className="font-bold text-[#0E7C86]">{msg}</p>}
     <button onClick={createGame} className="bg-[#14B8A6] text-white font-extrabold px-8 py-3.5 rounded-full">Create Game ✓</button>
    </div>

    <div className="space-y-3">
     <h2 className="text-xl font-extrabold">My Games ({games.length})</h2>
     {games.map(g=>(
      <div key={g.id} className="bg-white rounded-3xl p-5 shadow-sm flex flex-wrap justify-between gap-3 items-center">
       <div><h3 className="font-extrabold">{g.title}</h3>
       <p className="text-sm text-[#5B7F86]">{g.template} · {g.book} {g.unit} {g.topic}</p></div>
       <button onClick={()=>{navigator.clipboard.writeText(`${window.location.origin}/play/${g.share_code}`);setMsg("Share link copied ✓ Send to students.");}}
        className="bg-[#0E7C86] text-white font-bold px-5 py-2.5 rounded-full">Copy Share Link</button>
      </div>))}
     {!games.length&&<p className="text-[#5B7F86]">No games yet. Create your first above.</p>}
    </div>
   </div>
  </div>
 );
}