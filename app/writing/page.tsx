"use client";
import { Suspense, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";

const TASK1 = [
  "You should spend about 20 minutes on this task. The pie charts below compare household spending in 1990 and 2020. Summarise the information by selecting and reporting the main features, and make comparisons where relevant. Write at least 150 words.",
  "You should spend about 20 minutes on this task. The line graph below shows population growth in a city between 2000 and 2020. Summarise the information by selecting and reporting the main features, and make comparisons where relevant. Write at least 150 words.",
  "You should spend about 20 minutes on this task. The bar chart below compares how people travelled to work in four countries in 2020. Summarise the information by selecting and reporting the main features, and make comparisons where relevant. Write at least 150 words.",
  "You should spend about 20 minutes on this task. The table below shows how many students studied different subjects in 2015 and 2025. Summarise the information by selecting and reporting the main features, and make comparisons where relevant. Write at least 150 words.",
  "You should spend about 20 minutes on this task. The diagram below shows how recycled paper is produced. Summarise the information by selecting and reporting the main features. Write at least 150 words.",
  "You should spend about 20 minutes on this task. The maps below show a town in 1995 and the same town today. Summarise the information by selecting and reporting the main features, and make comparisons where relevant. Write at least 150 words.",
  "You should spend about 20 minutes on this task. The line graph below shows changes in unemployment in one country between 2005 and 2025. Summarise the information by selecting and reporting the main features, and make comparisons where relevant. Write at least 150 words.",
  "You should spend about 20 minutes on this task. The bar chart below shows electricity production in one country between 1980 and 2010. Summarise the information by selecting and reporting the main features, and make comparisons where relevant. Write at least 150 words.",
];
const TASK2 = [
  "You should spend about 40 minutes on this task. Write about the following topic: Some people think university education should be free for all students. To what extent do you agree or disagree? Give reasons for your answer and include any relevant examples from your own knowledge or experience. Write at least 250 words.",
  "You should spend about 40 minutes on this task. Write about the following topic: Many people now work from home instead of going to an office. What are the advantages and disadvantages of this development? Give reasons for your answer and include any relevant examples. Write at least 250 words.",
  "You should spend about 40 minutes on this task. Write about the following topic: Children today spend too much time using mobile phones. What problems does this cause, and what solutions can you suggest? Give reasons for your answer and include any relevant examples. Write at least 250 words.",
  "You should spend about 40 minutes on this task. Write about the following topic: Some people believe cars should be banned from city centres. Others think people should be free to drive where they want. Discuss both views and give your own opinion. Write at least 250 words.",
  "You should spend about 40 minutes on this task. Write about the following topic: Some people prefer to live in a city, while others prefer to live in the countryside. Discuss both views and give your own opinion. Write at least 250 words.",
  "You should spend about 40 minutes on this task. Write about the following topic: Technology has made people less social than they were in the past. To what extent do you agree or disagree? Give reasons for your answer and include any relevant examples. Write at least 250 words.",
  "You should spend about 40 minutes on this task. Write about the following topic: Governments should spend more money on public transport and less money on building roads. To what extent do you agree or disagree? Give reasons for your answer and include any relevant examples. Write at least 250 words.",
  "You should spend about 40 minutes on this task. Write about the following topic: Schools should teach students practical skills, such as cooking and managing money, as well as academic subjects. Discuss both views and give your own opinion. Write at least 250 words.",
];
const HINTS1 = [
  "Pie charts: compare 1990 and 2020. Biggest in 1990 was Food 30%. Biggest in 2020 is Housing 35%. What fell most?",
  "Line graph: population rose every period, 2 to 8 million. Was growth faster after 2010?",
  "Bar chart: Vietnam highest at 80%, UK lowest at 30%. Group high countries and low countries.",
  "Table: Science doubled 300 to 600. History fell. Which subject stayed most popular?",
  "Process: use passive voice, first, then, after that, finally. No opinion, no overview numbers.",
  "Maps: what disappeared, what was built, what stayed the same? Park and fields changed most.",
  "Line graph: unemployment went up and down, peaked at 11% in 2020. Do not describe every year only.",
  "Bar chart: electricity rose in every period, 40 to 110. Compare start and end.",
];
const HINTS2 = [
  "Free university: decide agree, disagree, or partly agree. Reasons: opportunity, cost to government, quality.",
  "Working from home: advantages for workers and companies, disadvantages for teamwork and health.",
  "Phones and children: problems first, solutions second. Match each solution to a problem.",
  "Ban cars: view 1 cleaner and safer, view 2 freedom and business. Give your opinion clearly.",
  "City vs countryside: jobs and services vs space and quiet. Discuss both, then opinion.",
  "Technology and social life: online contact vs face-to-face contact. How strong is your opinion?",
  "Public transport vs roads: environment, traffic, cost. Who benefits most?",
  "Practical skills: useful for life vs time for academic subjects. Discuss both, then opinion.",
];
const LESSON1 = ["1. Paraphrase the question, do not copy it.","2. Overview: biggest trend, highest, lowest. No numbers here.","3. Main points: group data, compare, select key numbers.","4. Write 150+ words, 4 paragraphs.","5. No opinion in Task 1."];
const LESSON2 = ["1. Paraphrase + give your opinion clearly.","2. Main idea 1: topic sentence, explain why, give example.","3. Main idea 2: topic sentence, explain why, give example.","4. Conclusion: restate opinion, no new ideas.","5. Write 250+ words, 4 paragraphs."];

function PieChart({ title, values }: { title: string; values: number[] }) {
  const labels = ["Housing","Food","Transport","Leisure","Other"];
  const colors = ["#0E7C86","#14B8A6","#F59E0B","#3B82F6","#94A3B8"];
  let start = 0;
  const gradient = values.map((value, i) => {
    const end = start + value;
    const part = colors[i] + " " + start + "% " + end + "%";
    start = end;
    return part;
  }).join(", ");
  return (
    <div className="text-center">
      <h3 className="font-bold mb-3">{title}</h3>
      <div className="mx-auto w-52 h-52 rounded-full shadow" style={{ background: "conic-gradient(" + gradient + ")" }} />
      <ul className="mt-4 text-left text-sm space-y-1">
        {labels.map((label, i) => (
          <li key={label} className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-sm" style={{ background: colors[i] }} />
            {label}: <b>{values[i]}%</b>
          </li>
        ))}
      </ul>
    </div>
  );
}
function Bars({ title, labels, values }: { title: string; labels: string[]; values: number[] }) {
  const max = Math.max(...values);
  return (
    <div className="mt-4 bg-white border border-teal-100 rounded-2xl p-5">
      <h3 className="font-bold text-center mb-4">{title}</h3>
      <div className="flex items-end justify-around h-52 border-b-2 border-slate-300">
        {values.map((v, i) => (
          <div key={i} className="flex flex-col items-center gap-2 w-16">
            <b className="text-sm">{v}</b>
            <div className="w-10 bg-[#14B8A6] rounded-t-lg" style={{ height: (v / max) * 150 + "px" }} />
            <span className="text-xs text-center">{labels[i]}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
function LineChart({ title, labels, values }: { title: string; labels: string[]; values: number[] }) {
  const max = Math.max(...values);
  const points = values.map((v, i) => (40 + i * 90) + "," + (180 - (v / max) * 140)).join(" ");
  return (
    <div className="mt-4 bg-white border border-teal-100 rounded-2xl p-5">
      <h3 className="font-bold text-center mb-2">{title}</h3>
      <svg viewBox="0 0 500 220" className="w-full">
        <line x1="30" y1="180" x2="480" y2="180" stroke="#94A3B8" strokeWidth="2" />
        <polyline points={points} fill="none" stroke="#0E7C86" strokeWidth="4" />
        {values.map((v, i) => (
          <g key={i}>
            <circle cx={40 + i * 90} cy={180 - (v / max) * 140} r="6" fill="#14B8A6" />
            <text x={40 + i * 90} y={165 - (v / max) * 140} textAnchor="middle" fontSize="13" fontWeight="bold">{v}</text>
            <text x={40 + i * 90} y="205" textAnchor="middle" fontSize="12">{labels[i]}</text>
          </g>
        ))}
      </svg>
    </div>
  );
}
function Task1Visual({ index }: { index: number }) {
  if (index === 0) return (
    <div className="mt-4 bg-white border border-teal-100 rounded-2xl p-5">
      <h3 className="font-bold text-center mb-4">Household Spending</h3>
      <div className="grid sm:grid-cols-2 gap-8">
        <PieChart title="1990" values={[25,30,15,10,20]} />
        <PieChart title="2020" values={[35,20,20,15,10]} />
      </div>
    </div>
  );
  if (index === 1) return <LineChart title="Population (millions)" labels={["2000","2005","2010","2015","2020"]} values={[2,3,4,6,8]} />;
  if (index === 2) return <Bars title="Travel to Work by Car %" labels={["UK","USA","Japan","Vietnam"]} values={[30,70,45,80]} />;
  if (index === 3) return (
    <div className="mt-4 bg-white border border-teal-100 rounded-2xl p-5 overflow-auto">
      <h3 className="font-bold text-center mb-4">Students by Subject</h3>
      <table className="w-full text-center">
        <thead><tr className="bg-[#EFFAFA]"><th className="p-2">Subject</th><th className="p-2">2015</th><th className="p-2">2025</th></tr></thead>
        <tbody>
          <tr className="border-t"><td className="p-2 font-bold">English</td><td className="p-2">500</td><td className="p-2">650</td></tr>
          <tr className="border-t"><td className="p-2 font-bold">Maths</td><td className="p-2">400</td><td className="p-2">550</td></tr>
          <tr className="border-t"><td className="p-2 font-bold">Science</td><td className="p-2">300</td><td className="p-2">600</td></tr>
          <tr className="border-t"><td className="p-2 font-bold">History</td><td className="p-2">200</td><td className="p-2">150</td></tr>
        </tbody>
      </table>
    </div>
  );
  if (index === 4) return (
    <div className="mt-4 bg-white border border-teal-100 rounded-2xl p-5">
      <h3 className="font-bold text-center mb-4">How Recycled Paper Is Produced</h3>
      <div className="flex flex-wrap items-center justify-center gap-2 font-bold text-sm">
        {["Collect paper","Sort","Clean","Make pulp","Dry","New paper"].map((s, i) => (
          <span key={s} className="flex items-center gap-2">
            <span className="bg-[#EFFAFA] px-3 py-2 rounded-xl">{i + 1}. {s}</span>
            {i < 5 && <span>→</span>}
          </span>
        ))}
      </div>
    </div>
  );
  if (index === 5) return (
    <div className="mt-4 bg-white border border-teal-100 rounded-2xl p-5">
      <h3 className="font-bold text-center mb-4">Town Maps</h3>
      <div className="grid sm:grid-cols-2 gap-4 text-center font-bold">
        <div className="bg-[#EFFAFA] rounded-2xl p-5">1995<br /><br />🌳 Park &nbsp; 🏠 Houses<br />🏫 School &nbsp; 🌾 Fields</div>
        <div className="bg-[#EFFAFA] rounded-2xl p-5">Today<br /><br />🏢 Flats &nbsp; 🏠 Houses<br />🏫 School &nbsp; 🛍️ Shopping centre</div>
      </div>
    </div>
  );
  if (index === 6) return <LineChart title="Unemployment %" labels={["2005","2010","2015","2020","2025"]} values={[5,9,7,11,6]} />;
  return <Bars title="Electricity Production" labels={["1980","1990","2000","2010"]} values={[40,60,85,110]} />;
}

function Writing() {
  const params = useSearchParams();
  const [task, setTask] = useState(params.get("task") === "2" ? 2 : 1);
  const [promptIdx, setPromptIdx] = useState(0);
  const [essay, setEssay] = useState("");
  const [chat, setChat] = useState<{ from: string; text: string }[]>([
    { from: "AI Tutor", text: "Hi, I teach step by step and check your writing. I will not write your essay. Press 1. Plan to start." },
  ]);
  const [input, setInput] = useState("");
  const prompts = task === 1 ? TASK1 : TASK2;
  const hint = task === 1 ? HINTS1[promptIdx] : HINTS2[promptIdx];
  const words = essay.trim() ? essay.trim().split(/\s+/).length : 0;
  const target = task === 1 ? 150 : 250;

  function reply(text: string) {
    setChat((c) => [...c, { from: "AI Tutor", text }]);
  }
  function step(name: string) {
    setChat((c) => [...c, { from: "You", text: name }]);
    if (name.includes("Plan")) reply("For this question: " + hint + " Now write your plan in short notes, not full sentences. What are your 2 main points?");
    else if (name.includes("Introduction")) reply(task === 1 ? "Introduction: paraphrase only, 1 sentence. Change key words and sentence structure. Do not copy the question. Write it, then press Check My Writing." : "Introduction: paraphrase the topic in sentence 1, give your clear opinion in sentence 2. Write it, then press Check My Writing.");
    else if (name.includes("Overview") || name.includes("Main")) reply(task === 1 ? "Overview: start with Overall, give biggest trend and highest/lowest, NO numbers. Hint: " + hint : "Main paragraph: topic sentence, explain why, give a real example, link back to question. What is your first main idea?");
    else if (name.includes("Conclusion")) reply(task === 1 ? "Task 1 does not need a conclusion if you have a strong overview. Check: did you compare and select key numbers?" : "Conclusion: restate your opinion in different words, summarise main reasons, no new ideas.");
    else if (name.includes("Vocabulary")) reply(task === 1 ? "Useful words: increased, decreased, remained stable, peaked at, accounted for, in contrast, overall. Which trend do you want to describe?" : "Useful words: firstly, however, on the other hand, for example, therefore, in conclusion. Which paragraph are you writing?");
    else if (name.includes("Check")) checkEssay();
  }
  function checkEssay() {
    if (words < 20) { reply("Write at least your introduction first, then I can check it. Start with Step 2. Introduction."); return; }
    const lower = essay.toLowerCase();
    const paragraphs = essay.trim().split(/\n\s*\n/).filter(Boolean).length;
    const linking = ["however","overall","firstly","secondly","therefore","for example","in contrast","in conclusion","on the other hand"].filter((w) => lower.includes(w));
    const feedback: string[] = [];
    feedback.push("Words: " + words + "/" + target + (words >= target ? " ✓ good length." : ", need " + (target - words) + " more words."));
    feedback.push("Paragraphs: " + paragraphs + (paragraphs >= 4 ? " ✓ good structure." : ", aim for 4 paragraphs. Press Enter twice between paragraphs."));
    if (task === 1) {
      feedback.push(lower.includes("overall") ? "Overview: ✓ I can see Overall." : "Overview: ✗ missing. Add a paragraph starting Overall, with no numbers.");
      feedback.push(/\d/.test(essay) ? "Data: ✓ you used numbers." : "Data: ✗ add key numbers from the chart to support main points.");
      feedback.push(lower.includes("i think") || lower.includes("i believe") ? "Opinion: ✗ remove I think, Task 1 has no opinion." : "Opinion: ✓ no personal opinion, good for Task 1.");
    } else {
      feedback.push(lower.includes("i agree") || lower.includes("i disagree") || lower.includes("i believe") || lower.includes("in my opinion") ? "Opinion: ✓ clear opinion found." : "Opinion: ✗ add clear opinion in introduction, for example I agree / I believe.");
      feedback.push(lower.includes("for example") || lower.includes("for instance") ? "Example: ✓ example found." : "Example: ✗ add For example with a real example.");
      feedback.push(lower.includes("in conclusion") ? "Conclusion: ✓ found." : "Conclusion: ✗ add final paragraph starting In conclusion.");
    }
    feedback.push(linking.length >= 3 ? "Linking words: ✓ " + linking.join(", ") + "." : "Linking words: add more, for example however, therefore, overall.");
    feedback.push("Next step: fix ONE ✗ above, then check again. I will not rewrite it for you.");
    reply(feedback.join(" "));
  }
  function ask() {
    if (!input.trim()) return;
    const q = input.toLowerCase();
    setChat((c) => [...c, { from: "You", text: input }]);
    setInput("");
    if (q.includes("check") || q.includes("correct") || q.includes("mark") || q.includes("band")) checkEssay();
    else if (q.includes("plan") || q.includes("idea") || q.includes("think")) step("1. Plan");
    else if (q.includes("start") || q.includes("begin") || q.includes("introduction") || q.includes("paraphrase")) step("2. Introduction");
    else if (q.includes("overview") || q.includes("main") || q.includes("body")) step(task === 1 ? "3. Overview" : "3. Main Ideas");
    else if (q.includes("conclusion") || q.includes("finish") || q.includes("end")) step("4. Conclusion");
    else if (q.includes("vocabulary") || q.includes("word") || q.includes("linking")) step("Vocabulary");
    else if (q.includes("answer") || q.includes("write for me") || q.includes("model")) reply("I cannot write it for you, that lowers your learning. Press 1. Plan, I will guide you for this exact question: " + hint);
    else reply("For this question: " + hint + " Tell me which step you are on: plan, introduction, main points, or conclusion?");
  }

  return (
    <div className="min-h-screen bg-[#EFFAFA] text-[#073B3F] p-6">
      <div className="max-w-6xl mx-auto space-y-6">
        <div className="flex flex-wrap justify-between gap-3 items-center">
          <div>
            <p className="text-sm font-bold text-[#14B8A6]">ISAAC&apos;S APP</p>
            <h1 className="text-3xl font-bold">IELTS Writing Task 1 &amp; Task 2</h1>
            <p className="text-[#5B7F86]">Learn step by step, practise, AI Tutor checks your writing.</p>
          </div>
          <div className="flex gap-2">
            <Link href="/schedule" className="bg-white border border-[#0E7C86] text-[#0E7C86] font-bold px-5 py-2.5 rounded-full">Schedule ✓</Link>
            <Link href="/" className="bg-[#0E7C86] text-white font-bold px-5 py-2.5 rounded-full">Dashboard</Link>
          </div>
        </div>

        <div className="flex gap-2">
          {[1,2].map((t) => (
            <button key={t} onClick={() => { setTask(t); setPromptIdx(0); setEssay(""); }} className={task === t ? "px-6 py-3 rounded-full font-extrabold bg-[#14B8A6] text-white" : "px-6 py-3 rounded-full font-extrabold bg-white"}>
              Task {t} {t === 1 ? "(150+ words)" : "(250+ words)"}
            </button>
          ))}
        </div>

        <div className="grid lg:grid-cols-2 gap-6">
          <div className="space-y-6">
            <section className="bg-white rounded-3xl p-6 shadow-sm">
              <h2 className="text-xl font-bold mb-3">How to answer Task {task} the IELTS way</h2>
              <ol className="space-y-2">
                {(task === 1 ? LESSON1 : LESSON2).map((x) => <li key={x} className="bg-[#EFFAFA] rounded-xl p-3">{x}</li>)}
              </ol>
            </section>

            <section className="bg-white rounded-3xl p-6 shadow-sm">
              <div className="flex justify-between items-center">
                <h2 className="text-xl font-bold">Practice Question {promptIdx + 1}/{prompts.length}</h2>
                <button onClick={() => { setPromptIdx((promptIdx + 1) % prompts.length); setEssay(""); }} className="bg-[#0E7C86] text-white px-4 py-2 rounded-full font-bold text-sm">Next Question →</button>
              </div>
              <div className="mt-4 bg-[#EFFAFA] p-5 rounded-2xl space-y-3 leading-relaxed">
                {prompts[promptIdx].split(". ").map((sentence, i) => (
                  <p key={i} className={i === 1 ? "text-lg font-semibold" : ""}>{sentence}{sentence.endsWith(".") ? "" : "."}</p>
                ))}
              </div>
              {task === 1 && <Task1Visual index={promptIdx} />}
              <textarea value={essay} onChange={(e) => setEssay(e.target.value)} rows={12} placeholder={"Write here. Press Enter twice for a new paragraph.\n\nIntroduction...\n\nOverview / Main idea 1...\n\nMain points / Main idea 2...\n\nConclusion..."} className="w-full mt-4 border-2 border-teal-100 rounded-2xl p-4 outline-none focus:border-[#14B8A6]" />
              <div className="flex justify-between mt-2 font-bold">
                <span className={words >= target ? "text-green-600" : "text-[#5B7F86]"}>{words} / {target}+ words {words >= target ? "✓" : ""}</span>
                <button onClick={() => setEssay("")} className="text-[#0E7C86]">Clear</button>
              </div>
            </section>
          </div>

          <section className="bg-white rounded-3xl p-6 shadow-sm h-fit lg:sticky lg:top-6">
            <h2 className="text-xl font-bold">🤖 AI Writing Tutor</h2>
            <p className="text-sm text-[#5B7F86] mb-4">Knows this question. Teaches and checks, never writes the answer.</p>
            <div className="grid grid-cols-2 gap-2 mb-4">
              {["1. Plan","2. Introduction", task === 1 ? "3. Overview" : "3. Main Ideas","4. Conclusion","Vocabulary","✓ Check My Writing"].map((x) => (
                <button key={x} onClick={() => step(x)} className={x.includes("Check") ? "bg-[#0E7C86] text-white px-3 py-2.5 rounded-full text-sm font-extrabold" : "bg-[#EFFAFA] px-3 py-2.5 rounded-full text-sm font-bold"}>{x}</button>
              ))}
            </div>
            <div className="space-y-3 max-h-[420px] overflow-auto">
              {chat.map((m, i) => (
                <div key={i} className={m.from === "You" ? "p-3 rounded-2xl bg-[#D9F2F2] ml-8" : "p-3 rounded-2xl bg-[#EFFAFA] mr-8"}>
                  <b>{m.from}: </b>{m.text}
                </div>
              ))}
            </div>
            <div className="flex gap-2 mt-3">
              <input value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={(e) => e.key === "Enter" && ask()} placeholder="Ask for a hint..." className="flex-1 border-2 border-teal-100 rounded-full px-4 py-2.5 outline-none" />
              <button onClick={ask} className="bg-[#14B8A6] text-white font-extrabold px-5 rounded-full">Ask</button>
            </div>
          </section>
        </div>
        <p className="text-center text-sm text-[#5B7F86]">Made by Isaac</p>
      </div>
    </div>
  );
}

export default function WritingPage() {
  return <Suspense><Writing /></Suspense>;
}