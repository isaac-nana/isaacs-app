"use client";

import React, { Suspense, useState, useEffect } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";

type Topic = { title: string; subtopic: string; question: string; help: string };

const TOPICS: Record<string, Topic> = {
  "1": { title: "Family", subtopic: "Relationships & Household Life", question: "How important is family in your life? Describe your family, who you are closest to, and one tradition your family does together. Do you think families today spend enough time together? Why or why not?", help: "Write about: your family members, a tradition, your opinion with a reason and example." },
  "2": { title: "Leisure", subtopic: "Hobbies & Free Time", question: "What do you like to do in your free time, and why do you enjoy it? Do you prefer indoor or outdoor activities? How much free time should students have every week?", help: "Write about: your hobby, indoor or outdoor, how often you do it, your opinion." },
  "3": { title: "Different Cultures", subtopic: "Customs, Festivals & Diversity", question: "Describe a festival or custom from your culture. When does it happen, what do people do, and why is it important? Would you like to learn about another culture? Which one and why?", help: "Write about: name of festival, food, clothes, activities, why it matters." },
  "4": { title: "Places to Live", subtopic: "Homes, Neighbourhoods & Cities", question: "Describe the place where you live. Is it a house or flat, what rooms does it have, and what is your neighbourhood like? Would you prefer to live in a city or in the countryside in the future? Why?", help: "Write about: your home, your neighbourhood, good and bad points, future choice." },
  "5": { title: "Entertainment Media", subtopic: "Movies, Music & Online Media", question: "What kind of movies or music do you enjoy, and why? How has the internet changed the way people watch films and listen to music? Do you think people spend too much time on entertainment media today?", help: "Write about: favourite movie or music, internet changes, your opinion with example." },
  "6": { title: "The Natural World", subtopic: "Nature, Weather & Environment", question: "Describe a place in nature that you like, for example a park, beach, forest or mountain. What can people do there? What can we do to protect the natural world for the future?", help: "Write about: the place, animals or weather, activities, how to protect nature." },
  "7": { title: "Education", subtopic: "School Subjects, Studying & Teachers", question: "What is your favourite subject at school, and why do you like it? Describe a teacher who helped you learn. Do you think students learn better in a classroom or online? Give reasons.", help: "Write about: favourite subject, a good teacher, classroom or online opinion." },
  "8": { title: "Work", subtopic: "Jobs, Colleagues & Workplace Habits", question: "What job would you like to do in the future, and why? What skills do you need for that job? Is it more important to earn a lot of money or to enjoy your work? Explain your answer.", help: "Write about: future job, skills needed, money or happiness opinion." },
  "9": { title: "Holidays and Travel", subtopic: "Trips, Destinations & Sightseeing", question: "Describe a holiday or trip you enjoyed. Where did you go, who did you go with, and what did you do there? Where would you like to travel next, and why?", help: "Write about: place, people, activities, best memory, next destination." },
  "10": { title: "Health", subtopic: "Fitness, Diet & Healthy Routines", question: "What do you do to stay healthy every day? Talk about your food, exercise and sleep. Do you think young people today have a healthy lifestyle? What should they change?", help: "Write about: food, exercise, sleep, one healthy change for young people." },
  "11": { title: "Civic Responsibilities", subtopic: "Community, Volunteering & Citizenship", question: "How can people help their community? Give examples, for example volunteering, cleaning public places, or helping neighbours. Have you ever helped someone in your community? What did you do?", help: "Write about: ways to help, your experience, why community help is important." },
  "12": { title: "Money", subtopic: "Saving, Spending & Budgeting", question: "Are you good at saving money, or do you spend it quickly? What do you usually spend money on? Should children learn about money and budgeting at school? Why or why not?", help: "Write about: saving or spending, what you buy, money lessons at school opinion." },
};

type Reply = { id: string; author: string; timeAgo: string; text: string };
type DiscussionPost = { id: string; author: string; timeAgo: string; title: string; content: string; replies: Reply[] };

function peerPosts(unitId: string): DiscussionPost[] {
  return [
    { id: "peer1-" + unitId, author: "Alex Morgan", timeAgo: "2 hours ago", title: "My Answer", content: "I think this topic is important because it is part of our daily life. In my experience, small habits every day make a big difference, and I would like to hear what other students think.", replies: [] },
    { id: "peer2-" + unitId, author: "Jordan Lee", timeAgo: "1 hour ago", title: "My Opinion", content: "For me, the most important thing is to give a clear opinion and an example. Some people may disagree, but I believe we can learn from different ideas in this discussion.", replies: [] },
  ];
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

  const hasInitialPost = posts.some((p) => p.author === "You");
  const replyCount = posts.filter((p) => p.author !== "You" && p.replies.some((r) => r.author === "You")).length;
  const words = newPostContent.trim() ? newPostContent.trim().split(/\s+/).length : 0;

  function toggleDone() {
    if (!isDone && (!hasInitialPost || replyCount < 2)) {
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
    setPosts((prev) => [{ id: "p-" + Date.now(), author: "You", timeAgo: "Just now", title: newPostTitle, content: newPostContent, replies: [] }, ...prev]);
    setNewPostTitle("");
    setNewPostContent("");
    setMessage("✓ Main post submitted. Now reply to 2 classmates.");
  }

  function handleAddReply(postId: string) {
    const text = (replyText[postId] || "").trim();
    if (text.split(/\s+/).filter(Boolean).length < 10) {
      setMessage("Reply must be at least 10 words. Agree or disagree and give a reason.");
      return;
    }
    setPosts((prev) => prev.map((post) => post.id === postId ? { ...post, replies: [...post.replies, { id: "r-" + Date.now(), author: "You", timeAgo: "Just now", text }] } : post));
    setReplyText((prev) => ({ ...prev, [postId]: "" }));
    setMessage("✓ Reply submitted.");
  }

  return (
    <div className="min-h-screen bg-[#EFFAFA] text-[#073B3F]">
      <header className="bg-[#0E7C86] text-white shadow-sm">
        <div className="max-w-4xl mx-auto px-6 py-4 flex flex-wrap items-center justify-between gap-2">
          <Link href="/" className="text-sm font-bold text-teal-50 hover:text-white">← Back to Dashboard</Link>
          <span className="text-xs uppercase tracking-wider text-teal-100">Unit {unitId}: {topic.title} — Discussion Forum</span>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-6 py-8 space-y-6">
        <section className="bg-white p-6 rounded-3xl border border-teal-100 shadow-sm">
          <p className="text-sm font-bold text-[#14B8A6]">ISAAC&apos;S APP · UNIT {unitId}</p>
          <h1 className="text-2xl font-bold mt-1">{topic.title}</h1>
          <p className="text-sm font-semibold text-[#0E7C86] mt-1">{topic.subtopic}</p>
          <div className="mt-5 bg-[#EFFAFA] rounded-2xl p-5 space-y-3 leading-relaxed">
            <p className="font-extrabold">💬 Discussion Question</p>
            {topic.question.split("? ").map((part, i) => (
              <p key={i} className="text-lg font-semibold">{part}{part.endsWith("?") ? "" : "?"}</p>
            ))}
            <p className="text-sm text-[#5B7F86]">{topic.help}</p>
            <p className="text-sm font-bold">Write at least 50 words. Give your opinion, reasons and examples.</p>
          </div>
        </section>

        <section className="bg-white p-5 rounded-3xl border border-teal-100 shadow-sm flex flex-wrap gap-4 items-center justify-between">
          <div>
            <p className="font-bold">Unit Requirements:</p>
            <p className="text-sm text-[#5B7F86] mt-1">
              {hasInitialPost ? "✓" : "•"} Submit 1 main post &nbsp;·&nbsp; {replyCount}/2 peer replies submitted
            </p>
            {message && <p className="text-sm font-bold text-[#0E7C86] mt-2">{message}</p>}
          </div>
          <button type="button" onClick={toggleDone} className={isDone ? "px-5 py-2.5 rounded-full text-sm font-extrabold bg-green-600 text-white" : "px-5 py-2.5 rounded-full text-sm font-extrabold bg-[#0E7C86] text-white"}>
            {isDone ? "✓ Completed" : "Mark as Done"}
          </button>
        </section>

        <section className="bg-white p-6 rounded-3xl border border-teal-100 shadow-sm space-y-4">
          <h2 className="text-lg font-bold">Start a New Discussion Thread</h2>
          <form onSubmit={handleCreatePost} className="space-y-4">
            <input type="text" placeholder="Post Title, for example: My Family and Our Tradition" value={newPostTitle} onChange={(e) => setNewPostTitle(e.target.value)} className="w-full p-3 rounded-2xl border-2 border-teal-100 text-sm outline-none focus:border-[#14B8A6]" />
            <textarea placeholder="Answer the discussion question here. Give your opinion, reasons and examples..." rows={6} value={newPostContent} onChange={(e) => setNewPostContent(e.target.value)} className="w-full p-3 rounded-2xl border-2 border-teal-100 text-sm outline-none focus:border-[#14B8A6]" />
            <div className="flex justify-between items-center">
              <span className={words >= 50 ? "font-bold text-green-600" : "font-bold text-[#5B7F86]"}>{words} / 50+ words {words >= 50 ? "✓" : ""}</span>
              <button type="submit" className="px-6 py-2.5 bg-[#14B8A6] text-white text-sm font-extrabold rounded-full">Post to Forum</button>
            </div>
          </form>
        </section>

        <section className="space-y-4">
          <h3 className="text-lg font-bold">Class Discussion Threads ({posts.length})</h3>
          {posts.map((post) => (
            <article key={post.id} className="bg-white p-6 rounded-3xl border border-teal-100 shadow-sm space-y-4">
              <div>
                <h4 className="font-bold">{post.title}</h4>
                <p className="text-xs text-[#5B7F86] mt-1">By {post.author} • {post.timeAgo}</p>
              </div>
              <p className="text-sm leading-relaxed">{post.content}</p>
              {post.replies.length > 0 && (
                <div className="pl-4 border-l-4 border-teal-100 space-y-3">
                  {post.replies.map((reply) => (
                    <div key={reply.id} className="text-sm">
                      <span className="font-bold">{reply.author}</span> <span className="text-[#5B7F86]">({reply.timeAgo})</span>
                      <p className="mt-1">{reply.text}</p>
                    </div>
                  ))}
                </div>
              )}
              {post.author !== "You" && (
                <div className="flex flex-col sm:flex-row gap-2 pt-2 border-t border-teal-50">
                  <input type="text" placeholder="Reply: I agree / disagree because..." value={replyText[post.id] || ""} onChange={(e) => setReplyText({ ...replyText, [post.id]: e.target.value })} className="flex-1 p-2.5 rounded-full border-2 border-teal-100 text-sm outline-none focus:border-[#14B8A6]" />
                  <button type="button" onClick={() => handleAddReply(post.id)} className="px-5 py-2.5 bg-[#0E7C86] text-white text-sm font-extrabold rounded-full">Reply</button>
                </div>
              )}
            </article>
          ))}
        </section>

        <p className="text-center text-sm text-[#5B7F86]">Made by Isaac</p>
      </main>
    </div>
  );
}

export default function DiscussionForumPage() {
  return (
    <Suspense fallback={<div className="p-8 text-center">Loading Discussion Forum...</div>}>
      <DiscussionContent />
    </Suspense>
  );
}