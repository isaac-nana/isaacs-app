"use client";
import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";

const input = {display:"block",width:"100%",padding:12,margin:"8px 0",color:"#111",background:"#fff",borderRadius:8,border:"none"} as const;

export default function HomeworkPage() {
  const [user, setUser] = useState<any>(null);
  const [profile, setProfile] = useState<any>(null);
  const [items, setItems] = useState<any[]>([]);
  const [subs, setSubs] = useState<any[]>([]);
  const [names, setNames] = useState<any>({});
  const [classes, setClasses] = useState<any[]>([]);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [title, setTitle] = useState("");
  const [instructions, setInstructions] = useState("");
  const [due, setDue] = useState("");
  const [classId, setClassId] = useState("");
  const [answers, setAnswers] = useState<any>({});
  const [feedbacks, setFeedbacks] = useState<any>({});
  const [scores, setScores] = useState<any>({});
  const [msg, setMsg] = useState("");
  const isTeacher = ["teacher","super_owner","admin"].includes(profile?.role);

  async function load() {
    const { data: { user } } = await supabase.auth.getUser();
    setUser(user);
    if (!user) return;
    const p = await supabase.from("profiles").select("*").eq("id", user.id).single();
    setProfile(p.data);
    const all = await supabase.from("profiles").select("id,name_en,username");
    const map: any = {};
    (all.data || []).forEach((x:any)=>{ map[x.id]=x.name_en || x.username; });
    setNames(map);
    const a = await supabase.from("homework").select("*, classes(name)").order("due_at");
    if (a.error) setMsg(a.error.message); else setItems(a.data || []);
    const s = await supabase.from("submissions").select("*");
    if (s.error) setMsg(s.error.message);
    else setSubs((s.data || []).sort((x:any,y:any)=>String(y.created_at||"").localeCompare(String(x.created_at||""))));
    const c = await supabase.from("classes").select("*");
    setClasses(c.data || []);
    if (c.data?.[0]) setClassId(c.data[0].id);
  }
  useEffect(() => { load(); }, []);

  async function login() {
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) setMsg("Login error: " + error.message); else load();
  }
  async function signup() {
    if (!name || !email || !password) { setMsg("Fill Name, Email, Password"); return; }
    const { data, error } = await supabase.auth.signUp({ email, password });
    if (error) { setMsg("Signup error: " + error.message); return; }
    if (data.user) {
      const r = await supabase.from("profiles").upsert({
        id: data.user.id,
        username: email.split("@")[0] + "-" + data.user.id.slice(0,6),
        name_en: name,
        role: "student",
        status: "active"
      });
      if (r.error) setMsg("Profile error: " + r.error.message);
    }
    load();
  }
  async function add() {
    if (!isTeacher) { setMsg("Only teacher can add homework"); return; }
    if (!title || !due) { setMsg("Fill Title and Date first"); return; }
    const { error } = await supabase.from("homework").insert({
      class_id: classId || null, title, instructions,
      due_at: new Date(due).toISOString(), created_by: user.id
    });
    if (error) setMsg(error.message);
    else { setMsg(""); setTitle(""); setInstructions(""); setDue(""); load(); }
  }
  async function remove(id: string) {
    if (!isTeacher || !confirm("Delete this homework?")) return;
    const { error } = await supabase.from("homework").delete().eq("id", id);
    if (error) setMsg(error.message); else load();
  }
  async function grade(id: string) {
    if (!isTeacher) return;
    const raw = scores[id];
    const { error } = await supabase.from("submissions").update({
      feedback: feedbacks[id] || "",
      score: raw === "" || raw == null ? null : parseFloat(raw)
    }).eq("id", id);
    if (error) setMsg(error.message); else { setMsg("Feedback saved ✓"); load(); }
  }
  async function submit(id: string) {
    if (!answers[id]) { setMsg("Write your answer first"); return; }
    const { error } = await supabase.from("submissions").insert({
      homework_id: id, student_id: user.id, answer_text: answers[id]
    });
    if (error) setMsg(error.message);
    else { setMsg(""); setAnswers({...answers, [id]:""}); load(); }
  }

  if (!user) return (
    <main style={{maxWidth:520,margin:"40px auto",fontFamily:"sans-serif",padding:20}}>
      <h1>Homework / Bài tập</h1>
      {msg && <p style={{color:"red"}}>{msg}</p>}
      <input placeholder="Full name (new student only)" value={name} onChange={e=>setName(e.target.value)} style={input} />
      <input placeholder="Email" value={email} onChange={e=>setEmail(e.target.value)} style={input} />
      <input type="password" placeholder="Password" value={password} onChange={e=>setPassword(e.target.value)} style={input} />
      <button onClick={login} style={{width:"100%",padding:12}}>Login</button>
      <button onClick={signup} style={{width:"100%",padding:12,marginTop:8}}>Create student account</button>
    </main>
  );

  return (
    <main style={{maxWidth:720,margin:"40px auto",fontFamily:"sans-serif",padding:20}}>
      <h1>Homework / Bài tập</h1>
      <p>{profile?.name_en || profile?.username} ({profile?.role})</p>
      {msg && <p style={{color:"red"}}>{msg}</p>}
      {items.map(x => (
        <div key={x.id} style={{background:"#1f2937",padding:16,margin:"10px 0",borderRadius:12}}>
          <b>{x.title}</b><div>{x.instructions}</div>
          <small>{x.classes?.name} · Due: {x.due_at ? new Date(x.due_at).toLocaleString() : "-"}</small>
          {isTeacher && <button onClick={()=>remove(x.id)} style={{display:"block",marginTop:8,padding:"8px 12px",background:"#dc2626",color:"#fff",border:"none",borderRadius:8}}>Delete homework</button>}
          {!isTeacher && (<>
            <textarea placeholder="Your answer / Bài làm" value={answers[x.id]||""} onChange={e=>setAnswers({...answers,[x.id]:e.target.value})} style={input} />
            <button onClick={()=>submit(x.id)} style={{width:"100%",padding:12}}>Submit / Nộp bài</button>
          </>)}
          {subs.filter(s=>s.homework_id===x.id).map(s=>(
            <div key={s.id} style={{background:"#111827",padding:10,marginTop:8,borderRadius:8}}>
              <b>{names[s.student_id] || "Student"}</b>: {s.answer_text}
              <div><small>{s.created_at ? new Date(s.created_at).toLocaleString() : ""}</small></div>
              {s.score != null && <div>Score: <b>{s.score}</b></div>}
              {s.feedback && <div>Teacher feedback: {s.feedback}</div>}
              {isTeacher && (<>
                <input placeholder="Score e.g. 7.0" value={scores[s.id] ?? s.score ?? ""} onChange={e=>setScores({...scores,[s.id]:e.target.value})} style={input} />
                <input placeholder="Feedback" value={feedbacks[s.id] ?? s.feedback ?? ""} onChange={e=>setFeedbacks({...feedbacks,[s.id]:e.target.value})} style={input} />
                <button onClick={()=>grade(s.id)} style={{width:"100%",padding:10}}>Save feedback</button>
              </>)}
            </div>
          ))}
        </div>
      ))}
      {isTeacher && (
        <div style={{background:"#1f2937",padding:16,borderRadius:12}}>
          <h3>Add homework</h3>
          <select value={classId} onChange={e=>setClassId(e.target.value)} style={input}>
            {classes.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
          <input placeholder="Title" value={title} onChange={e=>setTitle(e.target.value)} style={input} />
          <input placeholder="Instructions" value={instructions} onChange={e=>setInstructions(e.target.value)} style={input} />
          <input type="datetime-local" value={due} onChange={e=>setDue(e.target.value)} style={input} />
          <button onClick={add} style={{width:"100%",padding:12}}>Add</button>
        </div>
      )}
      <button onClick={async()=>{await supabase.auth.signOut(); location.reload();}} style={{marginTop:16}}>Logout</button>
    </main>
  );
}