"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";

export default function LoginPage(){
  const router=useRouter();
  const [email,setEmail]=useState("");
  const [password,setPassword]=useState("");
  const [msg,setMsg]=useState("");
  const [loading,setLoading]=useState(false);

  async function login(e:React.FormEvent){
    e.preventDefault(); setLoading(true); setMsg("");
    const {data,error}=await supabase.auth.signInWithPassword({email,password});
    if(error||!data.user){setMsg(error?.message||"Login failed");setLoading(false);return;}
    const {data:profile}=await supabase.from("profiles").select("*").eq("id",data.user.id).single();
    if(!profile){setMsg("No role assigned. Ask Isaac.");setLoading(false);return;}
    await supabase.from("activity_logs").insert({user_id:data.user.id,user_email:profile.email,role:profile.role,action:"login",details:"Logged in"});
    router.push(["owner","manager","staff"].includes(profile.role)?"/admin":"/");
  }
  return <div className="min-h-screen bg-[#EFFAFA] flex items-center justify-center p-6 text-[#073B3F]">
    <form onSubmit={login} className="bg-white rounded-3xl shadow-sm p-8 w-full max-w-md space-y-4">
      <p className="text-sm font-bold text-[#14B8A6]">ISAAC'S APP</p>
      <h1 className="text-3xl font-bold">Login</h1>
      <p className="text-[#5B7F86]">Owner, Manager, Staff, Parents & Students</p>
      <input className="w-full border-2 border-teal-100 rounded-2xl p-3" placeholder="Email" type="email" value={email} onChange={e=>setEmail(e.target.value)} required/>
      <input className="w-full border-2 border-teal-100 rounded-2xl p-3" placeholder="Password" type="password" value={password} onChange={e=>setPassword(e.target.value)} required/>
      {msg&&<p className="text-red-600 font-semibold">{msg}</p>}
      <button disabled={loading} className="w-full bg-[#0E7C86] text-white font-extrabold py-3 rounded-full">{loading?"Logging in...":"Login"}</button>
    </form></div>;
}
