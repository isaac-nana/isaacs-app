"use client";
import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";

const roles=["student","parent","staff","manager","owner"];
const personalRoles=["staff","manager","owner"];

export default function LoginPage(){
  const router=useRouter();
  const [name,setName]=useState("");
  const [role,setRole]=useState("student");
  const [code,setCode]=useState("");
  const [msg,setMsg]=useState("");
  const [loading,setLoading]=useState(false);

  async function enter(e:FormEvent<HTMLFormElement>){
    e.preventDefault(); setLoading(true); setMsg("");
    try {
      const res=await fetch("/api/access",{method:"POST",headers:{"Content-Type":"application/json"},
        body:JSON.stringify({name,role,code})});
      const data=await res.json();
      if(!data.ok){setMsg(data.error||"Unable to enter");return;}
      if(personalRoles.includes(data.role)){
        localStorage.removeItem("isaac_user");
      }else{
        localStorage.setItem("isaac_user",JSON.stringify({name:data.name,role:data.role}));
      }
      router.push(["owner","manager","staff"].includes(data.role)?"/admin":"/");
    } catch {
      setMsg("Unable to enter. Try again.");
    } finally {
      setLoading(false);
    }
  }

  return <div className="min-h-screen bg-[#EFFAFA] flex items-center justify-center p-6 text-[#073B3F]">
    <form onSubmit={enter} className="bg-white w-full max-w-md rounded-[2rem] p-8 shadow-sm space-y-5">
      <div><p className="text-sm font-bold text-[#14B8A6]">ISAAC&apos;S APP</p>
      <h1 className="text-3xl font-extrabold">Enter</h1>
      <p className="text-[#5B7F86]">Your name and your PIN or code. No email.</p></div>
      <input value={name} onChange={e=>setName(e.target.value)} placeholder="Your name" required
        className="w-full border-2 border-[#D7ECEC] rounded-2xl px-4 py-3 outline-none focus:border-[#14B8A6]"/>
      <div className="grid grid-cols-3 gap-2">
        {roles.map(r=><button type="button" key={r} onClick={()=>setRole(r)}
          className={`capitalize font-bold rounded-full py-2.5 ${role===r?"bg-[#0E7C86] text-white":"bg-[#EFFAFA] text-[#0E7C86]"}`}>{r}</button>)}
      </div>
      <input value={code} onChange={e=>setCode(e.target.value)}
        placeholder={personalRoles.includes(role)?"6-digit PIN":"Access code"}
        inputMode={personalRoles.includes(role)?"numeric":"text"}
        maxLength={personalRoles.includes(role)?6:undefined}
        pattern={personalRoles.includes(role)?"[0-9]{6}":undefined}
        required
        className="w-full border-2 border-[#D7ECEC] rounded-2xl px-4 py-3 outline-none focus:border-[#14B8A6]"/>
      {msg&&<p className="text-red-600 font-bold">{msg}</p>}
      <button disabled={loading} className="w-full bg-[#0E7C86] text-white font-extrabold py-3.5 rounded-full">
        {loading?"Checking...":"Enter App"}</button>
    </form></div>;
}
