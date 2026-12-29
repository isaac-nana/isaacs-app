"use client";

import React, { Suspense, useState, useEffect } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";

type Topic = { title: string; icon: string; subtopic: string; question: string; help: string };

const TOPICS: Record<string, Topic> = {
  "1": { title: "Family", icon: "👨‍👩‍👧", subtopic: "Relationships & Household Life", question: "How important is family in your life? Describe your family, who you are closest to, and one tradition your family does together. Do you think families today spend enough time together? Why or why not?", help: "Write about: your family members, a tradition, your opinion with a reason and example." },
  "2": { title: "Leisure", icon: "🎨", subtopic: "Hobbies & Free Time", question: "What do you like to do in your free time, and why do you enjoy it? Do you prefer indoor or outdoor activities? How much free time should students have every week?", help: "Write about: your hobby, indoor or outdoor, how often you do it, your opinion." },
  "3": { title: "Different Cultures", icon: "🌍", subtopic: "Customs, Festivals & Diversity", question: "Describe a festival or custom from your culture. When does it happen, what do people do, and why is it important? Would you like to learn about another culture? Which one and why?", help: "Write about: name of festival, food, clothes, activities, why it matters." },
  "4": { title: "Places to Live", icon: "🏠", subtopic: "Homes, Neighbourhoods & Cities", question: "Describe the place where you live. Is it a house or flat, what rooms does it have, and what is your neighbourhood like? Would you prefer to live in a city or in the countryside in the future? Why?", help: "Write about: your home, your neighbourhood, good and bad points, future choice." },
  "5": { title: "Entertainment Media", icon: "🎬", subtopic: "Movies, Music & Online Media", question: "What kind of movies or music do you enjoy, and why? How has the internet changed the way people watch films and listen to music? Do you think people spend too much time on entertainment media today?", help: "Write about: favourite movie or music, internet changes, your opinion with example." },
  "6": { title: "The Natural World", icon: "🌿", subtopic: "Nature, Weather & Environment", question: "Describe a place in nature that you like, for example a park, beach, forest or mountain. What can people do there? What can we do to protect the natural world for the future?", help: "Write about: the place, animals or weather, activities, how to protect nature." },
  "7": { title: "Education", icon: "🎓", subtopic: "School Subjects, Studying & Teachers", question: "What is your favourite subject at school, and why do you like it? Describe a teacher who helped you learn. Do you think students learn better in a classroom or online? Give reasons.", help: "Write about: favourite subject, a good teacher, classroom or online opinion." },
  "8": { title: "Work", icon: "💼", subtopic: "Jobs, Colleagues & Workplace Habits", question: "What job would you like to do in the future, and why? What skills do you need for that job? Is it more important to earn a lot of money or to enjoy your work? Explain your answer.", help: "Write about: future job, skills needed, money or happiness opinion." },
  "9": { title: "Holidays and Travel", icon: "✈️", subtopic: "Trips, Destinations & Sightseeing", question: "Describe a holiday or trip you enjoyed. Where did you go, who did you go with, and what did you do there? Where would you like to travel next, and why?", help: "Write about: place, people, activities, best memory, next destination." },
  "10": { title: "Health", icon: "🏃", subtopic: "Fitness, Diet & Healthy Routines", question: "What do you do to stay healthy every day? Talk about your food, exercise and sleep. Do you think young people today have a healthy lifestyle? What should they change?", help: "Write about: food, exercise, sleep, one healthy change for young people." },
  "11": { title: "Civic Responsibilities", icon: "🤝", subtopic: "Community, Volunteering & Citizenship", question: "How can people help their community? Give examples, for example volunteering, cleaning public places, or helping neighbours. Have you ever helped someone in your community? What did you do?", help: "Write about: ways to help, your experience, why community help is important." },
  "12": { title: "Money", icon: "💰", subtopic: "Saving, Spending & Budgeting", question: "Are you good at saving money, or do you spend it quickly? What do you usually spend money on? Should children learn about money and budgeting at school? Why or why not?", help: "Write about: saving or spending, what you buy, money lessons at school opinion." },
};

type Reply = { id: string; author: string; timeAgo: string; text: string };
type DiscussionPost = { id: string; author: string; timeAgo: string; title: string; content: string; replies: Reply[] };

function peerPosts(unitId: string): DiscussionPost[] {
  return [
    { id: "peer1-" + unitId, author: "Alex Morgan", timeAgo: "2 hours ago", title: "My Answer", content: "I think this topic is important because it is part of our daily life. In my experience, small habits every day make a big difference, and I would like to hear what other students think.", replies: [] },
    { id: "peer2-" + unitId, author: "Jordan Lee", timeAgo: "1 hour ago", title: "My Opinion", content: "For me, the most important thing is to give a clear opinion and an example. Some people may disagree, but I believe we can learn from different ideas in this discussion.", replies: [] },
  ];
}

function initials(name: string) {
  return name.split(" ").map(x => x[0]).join("").slice(0, 2).toUpperCase();
}
function countWords(text: string) {
  return text.trim() ? text.trim().split(/\s+/).length : 0;
}

function DiscussionContent() {
  const params = useParams<{ id?: string }>();
  const unitId = params?.id ?? "1";
  const topic = TOPICS[unitId] || TOPICS["1"];
  const storageKey = "ielts-discussion-done-" + unitId;

  const [posts, setPosts] = useState<DiscussionPost[]>(() => peerPosts(unitId));
  const [newPostTitle, setNewPostTitle] = useState("");
  const [newPostContent, setNewPostContent] = useState("");
  const [replyText, setReplyText] = useState<Record<string, string>>({});
  const [isDone, setIsDone] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    setPosts(peerPosts(unitId));
    setIsDone(localStorage.getItem(storageKey) === "true");
  }, [unitId, storageKey]);

  const hasInitialPost = posts.some(p => p.author === "You");
  const replyCount = posts.filter(p => p.author !== "You" && p.replies.some(r => r.author === "You")).length;
  const words = countWords(newPostContent);
  const requirementsDone = hasInitialPost && replyCount >= 2;
  const requirementPercent = Math.round(((hasInitialPost ? 1 : 0) + Math.min(replyCount, 2)) / 3 * 100);
  const wordPercent = Math.min(100, Math.round(words / 50 * 100));

  function toggleDone() {
    if (!isDone && !requirementsDone) {
      setMessage("Finish first: submit 1 main post and reply to 2 classmates.");
      return;
    }
    const next = !isDone;
    setIsDone(next);
    localStorage.setItem(storageKey, String(next));
    setMessage(next ? "✓ Discussion completed." : "");
  }

  function handleCreatePost(e: React.FormEvent) {
    e.preventDefault();
    if (!newPostTitle.trim() || words < 50) {
      setMessage("Write a title and at least 50 words answering the question.");
      return;
    }
    setPosts(prev => [{ id: "p-" + Date.now(), author: "You", timeAgo: "Just now", title: newPostTitle, content: newPostContent, replies: [] }, ...prev]);
    setNewPostTitle(""); setNewPostContent("");
    setMessage("✓ Main post submitted. Now reply to 2 classmates.");
  }

  function handleAddReply(postId: string) {
    const text = (replyText[postId] || "").trim();
    if (countWords(text) < 10) {
      setMessage("Reply must be at least 10 words. Agree or disagree and give a reason.");
      return;
    }
    setPosts(prev => prev.map(post => post.id === postId ? { ...post, replies: [...post.replies, { id: "r-" + Date.now(), author: "You", timeAgo: "Just now", text }] } : post));
    setReplyText(prev => ({ ...prev, [postId]: "" }));
    setMessage("✓ Reply submitted.");
  }

  return (
    <div className="min-h-screen bg-[#F4F8FB] text-[#102A43] pb-16">
      <header className="bg-gradient-to-r from-[#0B1F3A] via-[#0E7C86] to-[#14B8A6] text-white shadow-[0_20px_50px_rgba(11,31,58,0.35)] border-b-4 border-[#FACC15]">
        <div className="max-w-5xl mx-auto px-6 py-6 flex flex-wrap items-center justify-between gap-3">
          <Link href="/" className="bg-white/15 hover:bg-white/25 font-extrabold px-5 py-2.5 rounded-full">← Dashboard</Link>
          <span className="text-xs font-extrabold uppercase tracking-[0.25em] text-[#99F6E4]">Isaac&apos;s App • Unit {unitId} Discussion</span>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-6 py-8 space-y-6">
        <section className="bg-white rounded-[28px] p-7 border-t-4 border-[#FACC15] shadow-[0_18px_40px_rgba(11,31,58,0.12)]">
          <div className="flex flex-wrap items-center gap-5">
            <span className="text-6xl bg-gradient-to-br from-[#EFFAFA] to-[#CCFBF1] w-24 h-24 rounded-[24px] flex items-center justify-center shadow-inner">{topic.icon}</span>
            <div className="flex-1 min-w-[240px]">
              <p className="text-xs font-extrabold tracking-[0.3em] text-[#14B8A6]">💬 DISCUSSION FORUM • UNIT {unitId}</p>
              <h1 className="text-3xl md:text-4xl font-extrabold mt-2">{topic.title}</h1>
              <p className="font-bold text-[#0E7C86] mt-1">{topic.subtopic}</p>
            </div>
            <span className={`px-5 py-2.5 rounded-full font-extrabold ${isDone ? "bg-green-500 text-white shadow-[0_5px_0_#15803D]" : "bg-[#EFFAFA] text-[#0E7C86]"}`}>{isDone ? "✓ Completed" : "Not Completed Yet"}</span>
          </div>

          <div className="mt-7 bg-gradient-to-br from-[#EFFAFA] to-[#CCFBF1] rounded-[24px] p-7 border-2 border-teal-100 shadow-inner space-y-3">
            <p className="text-xs font-extrabold tracking-wider text-[#0E7C86]">DISCUSSION QUESTION</p>
            {topic.question.split("? ").map((part, i) => (
              <p key={i} className="text-xl md:text-2xl font-extrabold leading-snug">{part}{part.endsWith("?") ? "" : "?"}</p>
            ))}
            <p className="text-sm font-semibold text-[#5B7F86] pt-2">💡 {topic.help}</p>
            <p className="text-sm font-extrabold bg-white/70 rounded-full px-4 py-2 inline-block">Write 50+ words • Opinion + reasons + examples</p>
          </div>
        </section>

        <section className={`rounded-[28px] p-7 shadow-[0_18px_40px_rgba(11,31,58,0.12)] border-t-4 ${isDone ? "bg-green-50 border-green-500" : "bg-white border-[#14B8A6]"}`}>
          <div className="flex flex-wrap gap-4 items-center justify-between">
            <div className="flex-1 min-w-[260px]">
              <h2 className="text-xl font-extrabold">✅ Unit Requirements</h2>
              <div className="flex flex-wrap gap-2 mt-3">
                <span className={`px-4 py-2 rounded-full font-extrabold text-sm ${hasInitialPost ? "bg-green-500 text-white" : "bg-[#F4F8FB] text-[#5B7F86]"}`}>{hasInitialPost ? "✓" : "1"} Main Post 50+ Words</span>
                <span className={`px-4 py-2 rounded-full font-extrabold text-sm ${replyCount >= 2 ? "bg-green-500 text-white" : "bg-[#F4F8FB] text-[#5B7F86]"}`}>{replyCount >= 2 ? "✓" : "2"} Reply to 2 Classmates ({Math.min(replyCount,2)}/2)</span>
              </div>
              <div className="h-3 bg-teal-100 rounded-full mt-4 overflow-hidden">
                <div className={`h-full transition-all ${requirementsDone ? "bg-green-500" : "bg-gradient-to-r from-[#0E7C86] to-[#14B8A6]"}`} style={{ width: `${requirementPercent}%` }} />
              </div>
              {message && <p className="text-sm font-extrabold text-[#0E7C86] bg-[#EFFAFA] rounded-2xl px-4 py-3 mt-4">{message}</p>}
            </div>
            <button type="button" onClick={toggleDone} className={`px-7 py-3.5 rounded-full font-extrabold ${isDone ? "bg-green-500 text-white shadow-[0_7px_0_#15803D]" : requirementsDone ? "bg-[#FACC15] text-[#0B1F3A] shadow-[0_7px_0_#A16207]" : "bg-gray-200 text-gray-500"}`}>
              {isDone ? "✓ Completed" : "Mark as Done"}
            </button>
          </div>
        </section>

        <section className="bg-white rounded-[28px] p-7 border-t-4 border-[#FACC15] shadow-[0_18px_40px_rgba(11,31,58,0.12)] space-y-5">
          <div>
            <p className="text-xs font-extrabold tracking-wider text-[#14B8A6]">✍️ YOUR POST</p>
            <h2 className="text-2xl font-extrabold mt-1">Start a New Discussion Thread</h2>
          </div>
          <form onSubmit={handleCreatePost} className="space-y-4">
            <input type="text" placeholder="Post Title, for example: My Family and Our Tradition" value={newPostTitle} onChange={e => setNewPostTitle(e.target.value)}
              className="w-full p-4 rounded-2xl border-2 border-teal-100 outline-none focus:border-[#14B8A6] font-semibold" />
            <textarea placeholder="Answer the discussion question here. Give your opinion, reasons and examples..." rows={7} value={newPostContent} onChange={e => setNewPostContent(e.target.value)}
              className="w-full p-5 rounded-2xl border-2 border-teal-100 outline-none focus:border-[#14B8A6] text-lg leading-relaxed" />
            <div>
              <div className="flex justify-between font-extrabold text-sm">
                <span className={words >= 50 ? "text-green-600" : "text-[#5B7F86]"}>{words} / 50+ words {words >= 50 ? "✓" : `• ${50-words} more needed`}</span>
                <span>{wordPercent}%</span>
              </div>
              <div className="h-3 bg-teal-100 rounded-full mt-2 overflow-hidden">
                <div className={`h-full transition-all ${words >= 50 ? "bg-green-500" : "bg-gradient-to-r from-[#0E7C86] to-[#14B8A6]"}`} style={{ width: `${wordPercent}%` }} />
              </div>
            </div>
            <div className="flex justify-end">
              <button type="submit" disabled={!newPostTitle.trim() || words < 50}
                className={`px-8 py-3.5 rounded-full font-extrabold ${newPostTitle.trim() && words >= 50 ? "bg-gradient-to-r from-[#0E7C86] to-[#14B8A6] text-white shadow-[0_7px_0_#0B5563] active:translate-y-1" : "bg-gray-200 text-gray-400 cursor-not-allowed"}`}>
                {words >= 50 ? "Post to Forum →" : "🔒 Write 50+ Words First"}
              </button>
            </div>
          </form>
        </section>

        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-2xl font-extrabold">👥 Class Discussion Threads</h3>
            <span className="bg-[#0B1F3A] text-white font-extrabold px-4 py-1.5 rounded-full text-sm">{posts.length} Posts</span>
          </div>
          {posts.map(post => {
            const replyWords = countWords(replyText[post.id] || "");
            const alreadyReplied = post.replies.some(r => r.author === "You");
            return (
              <article key={post.id} className={`bg-white p-7 rounded-[28px] shadow-[0_18px_40px_rgba(11,31,58,0.12)] border-t-4 space-y-4 ${post.author === "You" ? "border-green-500" : "border-[#14B8A6]"}`}>
                <div className="flex items-center gap-4">
                  <span className={`w-14 h-14 rounded-2xl flex items-center justify-center font-extrabold text-lg ${post.author === "You" ? "bg-green-500 text-white" : "bg-gradient-to-br from-[#EFFAFA] to-[#CCFBF1] text-[#0E7C86]"}`}>{initials(post.author)}</span>
                  <div>
                    <h4 className="text-xl font-extrabold">{post.title}</h4>
                    <p className="text-sm font-semibold text-[#5B7F86]">By {post.author} • {post.timeAgo} {post.author === "You" ? "• ✓ Your Post" : ""}</p>
                  </div>
                </div>
                <p className="leading-relaxed text-[17px]">{post.content}</p>

                {post.replies.length > 0 && (
                  <div className="pl-5 border-l-4 border-teal-100 space-y-3">
                    {post.replies.map(reply => (
                      <div key={reply.id} className="bg-[#F4F8FB] rounded-2xl p-4">
                        <span className="font-extrabold">{reply.author}</span> <span className="text-sm text-[#5B7F86] font-semibold">({reply.timeAgo})</span>
                        <p className="mt-1 leading-relaxed">{reply.text}</p>
                      </div>
                    ))}
                  </div>
                )}

                {post.author !== "You" && (
                  <div className="pt-4 border-t border-teal-50 space-y-2">
                    <div className="flex flex-col sm:flex-row gap-2">
                      <input type="text" placeholder="Reply: I agree / disagree because..." value={replyText[post.id] || ""}
                        onChange={e => setReplyText({ ...replyText, [post.id]: e.target.value })}
                        className="flex-1 p-3.5 rounded-full border-2 border-teal-100 outline-none focus:border-[#14B8A6] font-medium" />
                      <button type="button" onClick={() => handleAddReply(post.id)} disabled={replyWords < 10}
                        className={`px-6 py-3.5 rounded-full font-extrabold ${replyWords >= 10 ? "bg-gradient-to-r from-[#0E7C86] to-[#14B8A6] text-white shadow-[0_6px_0_#0B5563]" : "bg-gray-200 text-gray-400 cursor-not-allowed"}`}>
                        Reply
                      </button>
                    </div>
                    <p className={`text-sm font-bold ${replyWords >= 10 ? "text-green-600" : "text-[#5B7F86]"}`}>
                      {alreadyReplied ? "✓ You replied to this classmate • " : ""}{replyWords} / 10+ words {replyWords >= 10 ? "✓" : ""}
                    </p>
                  </div>
                )}
              </article>
            );
          })}
        </section>

        <section className={`rounded-[28px] p-7 shadow-[0_18px_40px_rgba(11,31,58,0.12)] border-t-4 flex flex-wrap items-center justify-between gap-4 ${isDone ? "bg-green-50 border-green-500" : "bg-white border-[#FACC15]"}`}>
          <div>
            <p className="text-xs font-extrabold tracking-wider text-[#14B8A6]">NEXT SKILL</p>
            <h3 className="text-2xl font-extrabold mt-1">📝 Unit {unitId} Quiz</h3>
            <p className="text-[#5B7F86] font-medium mt-1">{isDone ? "Discussion completed. Continue to the quiz." : "🔒 Finish discussion and Mark as Done to unlock quiz."}</p>
          </div>
          {isDone ? (
            <Link href={`/units/${unitId}/quiz`} className="px-7 py-3.5 rounded-full bg-[#FACC15] text-[#0B1F3A] font-extrabold shadow-[0_7px_0_#A16207]">Next Skill: Quiz →</Link>
          ) : (
            <span className="px-7 py-3.5 rounded-full bg-gray-200 text-gray-400 font-extrabold cursor-not-allowed">🔒 Quiz</span>
          )}
        </section>

        <p className="text-center text-sm text-[#5B7F86] font-semibold">Made by Isaac • Discuss, reply, learn together</p>
      </main>
    </div>
  );
}

export default function DiscussionForumPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#F4F8FB] p-8 text-center font-bold text-[#0E7C86]">Loading Discussion Forum...</div>}>
      <DiscussionContent />
    </Suspense>
  );
}