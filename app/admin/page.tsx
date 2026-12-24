"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { supabase } from "@/lib/supabase";

export default function AdminPage(){
  const router=useRouter();
  const [me,setMe]=useState<any>(null);
  const [people,setPeople]=useState<any[]>([]);
  const [logs,setLogs]=useState<any[]>([]);
  const [msg,setMsg]=useState("Loading...");

  useEffect(()=>{(async()=>{
    const {data:{user}}=await supabase.auth.getUser();
    if(!user){router.push("/login");return;}
    const {data:profile}=await supabase.from("profiles").select("*").eq("id",user.id).single();
    if(!profile||!["owner","manager","staff"].includes(profile.role)){setMsg("No admin access");return;}
    setMe(profile);
    const p=await supabase.from("profiles").select("*").order("role");
    const l=await supabase.from("activity_logs").select("*").order("created_at",{ascending:false}).limit(200);
    setPeople(p.data||[]); setLogs(l.data||[]); setMsg("");
  })();},[router]);

  async function logout(){await supabase.auth.signOut();router.push("/login");}
  if(msg) return <div className="min-h-screen bg-[#EFFAFA] p-8 font-bold text-[#073B3F]">{msg}</div>;
  return <div className="min-h-screen bg-[#EFFAFA] text-[#073B3F] p-6">
    <div className="max-w-6xl mx-auto space-y-6">
      <div className="flex flex-wrap justify-between gap-3 items-center">
        <div><p className="text-sm font-bold text-[#14B8A6]">ISAAC'S APP</p>
        <h1 className="text-3xl font-bold">{me?.role==="owner"?"Owner Dashboard":"Admin Dashboard"}</h1>
        <p className="text-[#5B7F86]">{me?.name} · {me?.role} · {me?.email}</p></div>
        <div className="flex gap-2"><Link href="/" className="bg-white border border-[#0E7C86] text-[#0E7C86] font-bold px-5 py-2.5 rounded-full">App</Link>
        <button onClick={logout} className="bg-[#0E7C86] text-white font-bold px-5 py-2.5 rounded-full">Logout</button></div>
      </div>
      <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
        {["owner","manager","staff","parent","student"].map(r=><div key={r} className="bg-white rounded-3xl p-5 shadow-sm">
          <p className="capitalize text-[#5B7F86] font-bold">{r}s</p><p className="text-3xl font-extrabold">{people.filter(x=>x.role===r).length}</p></div>)}
      </div>
      <section className="bg-white rounded-3xl p-6 shadow-sm"><h2 className="text-xl font-bold mb-4">People</h2>
        <div className="space-y-2">{people.map(p=><div key={p.id} className="flex flex-wrap justify-between bg-[#EFFAFA] rounded-2xl p-3">
          <span><b>{p.name||"No name"}</b> · {p.email}</span><span className="capitalize font-bold text-[#0E7C86]">{p.role}</span></div>)}
        {people.length===0&&<p>No people yet</p>}</div></section>
      <section className="bg-white rounded-3xl p-6 shadow-sm"><h2 className="text-xl font-bold mb-4">Recent Activity: everything they do</h2>
        <div className="space-y-2">{logs.map(l=><div key={l.id} className="bg-[#EFFAFA] rounded-2xl p-3">
          <b>{l.user_email}</b> <span className="capitalize text-[#0E7C86] font-bold">({l.role})</span> · {l.action} {l.details?`- ${l.details}`:""}
          <div className="text-sm text-[#5B7F86]">{new Date(l.created_at).toLocaleString()}</div></div>)}
        {logs.length===0&&<p>No activity yet. Logins will show here.</p>}</div></section>
    </div></div>;
}
