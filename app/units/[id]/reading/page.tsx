"use client";
'use client';

import React, { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';

interface ReadingContent {
  title: string;
  passage: string;
  questions: string[];
}

const READING_CONTENTS: Record<string, ReadingContent> = {
  '1': {
    title: 'Unit 1: Family',
    passage: 'Family structures have evolved significantly over the past few decades. While multi-generational households remain common in many parts of the world, nuclear families and single-parent households are increasingly prevalent in urban areas. Despite these changes, the fundamental role of the family in providing emotional and financial support remains unchanged.',
    questions: [
      'What are two modern family structures mentioned in the text?',
      'How has the role of the family changed or stayed the same?',
    ],
  },
  '2': {
    title: 'Unit 2: Leisure',
    passage: 'Engaging in regular leisure activities is vital for maintaining a healthy work-life balance. Whether through physical exercise, creative hobbies, or passive relaxation, these activities reduce stress and enhance cognitive function. Establishing a consistent routine allows individuals to recharge effectively.',
    questions: [
      'Why is leisure important for work-life balance?',
      'What are some examples of activities that help reduce stress?',
    ],
  },
  '3': {
    title: 'Unit 3: Different Cultures',
    passage: 'Globalization has facilitated unprecedented levels of cultural exchange. Through international travel, digital media, and language learning, individuals are exposed to diverse traditions and perspectives. This exposure fosters empathy and reduces cultural barriers.',
    questions: [
      'What factors have contributed to increased cultural exchange?',
      'What is one benefit of being exposed to diverse traditions?',
    ],
  },
  '4': {
    title: 'Unit 4: Places to Live',
    passage: 'Rapid urbanization has reshaped modern living environments. High-density apartment complexes offer convenience and proximity to services, though they often lack the private green spaces found in suburban areas. Urban planners must balance density with livability.',
    questions: [
      'What are the advantages of high-density apartment living?',
      'What challenge do urban planners face regarding urban spaces?',
    ],
  },
  '5': {
    title: 'Unit 5: Arts and Media',
    passage: 'Digital streaming and on-demand platforms have revolutionized how audiences consume entertainment and art forms. Viewers no longer rely on rigid broadcast schedules, enabling personalized viewing habits. However, this shift has also raised concerns regarding screen time and attention spans.',
    questions: [
      'How has digital streaming changed viewing habits?',
      'What concern has arisen from increased screen time?',
    ],
  },
  '6': {
    title: 'Unit 6: The Natural World',
    passage: 'Biodiversity loss and climate change require concerted global efforts toward environmental conservation. Protecting natural habitats, reducing plastic waste, and transitioning to renewable energy sources are critical steps in safeguarding ecosystems for future generations.',
    questions: [
      'What are three critical steps mentioned for conservation?',
      'Why is protecting natural habitats important?',
    ],
  },
  '7': {
    title: 'Unit 7: Education',
    passage: 'Educational technology has transformed traditional classrooms into interactive learning environments. Blended learning models combine face-to-face instruction with online resources, allowing students to learn at their own pace while maintaining social collaboration.',
    questions: [
      'What characterizes a blended learning model?',
      'What benefit do students gain from online resources?',
    ],
  },
  '8': {
    title: 'Unit 8: Work',
    passage: 'Effective collaboration in the workplace relies on clear communication, shared goals, and mutual respect among colleagues. The rise of remote work has necessitated new digital tools to maintain team cohesion and project accountability.',
    questions: [
      'What elements are essential for workplace collaboration?',
      'How has remote work impacted team communication?',
    ],
  },
  '9': {
    title: 'Unit 9: Holidays and Travels',
    passage: 'While tourism drives economic growth in many regions, over-tourism can degrade local environments and cultures. Sustainable tourism aims to minimize negative impacts by encouraging eco-friendly travel practices and supporting local communities.',
    questions: [
      'What is the negative consequence of over-tourism?',
      'What is the goal of sustainable tourism?',
    ],
  },
  '10': {
    title: 'Unit 10: Taking Responsibilities',
    passage: 'Personal and civic accountability are cornerstones of a functioning community. Taking responsibility for one’s actions, commitments, and contributions to society ensures mutual trust and collective progress across neighborhoods and organizations.',
    questions: [
      'What are the cornerstones of a functioning community?',
      'Why is accountability important for societal progress?',
    ],
  },
  '11': {
    title: 'Unit 11: Civic Responsibilities',
    passage: 'Active participation in community life strengthens social cohesion. Volunteering, participating in local governance, and practicing environmental responsibility are key indicators of engaged citizenship that benefit the broader society.',
    questions: [
      'How does civic engagement affect communities?',
      'What are two examples of engaged citizenship?',
    ],
  },
  '12': {
    title: 'Unit 12: Money',
    passage: 'Financial literacy is an essential life skill. Creating a budget, tracking expenditures, and setting aside savings for emergencies provide financial stability and reduce stress, enabling individuals to make informed long-term decisions.',
    questions: [
      'Why is financial literacy considered an essential skill?',
      'What are the benefits of creating a budget?',
    ],
  },
};

export default function ReadingPage() {
  const params = useParams<{ id: string }>();
  const unitId = params?.id ?? '1';
  const content = READING_CONTENTS[unitId] ?? READING_CONTENTS['1'];

  const [isCompleted, setIsCompleted] = useState(false);
  const [answers, setAnswers] = useState<Record<number, string>>({});

  useEffect(() => {
    const saved = localStorage.getItem(`unit-${unitId}-reading-done`);
    if (saved === 'true') setIsCompleted(true);
  }, [unitId]);

  const handleMarkDone = () => {
    setIsCompleted(true);
    localStorage.setItem(`unit-${unitId}-reading-done`, 'true');
  };

  const handleAnswerChange = (index: number, value: string) => {
    setAnswers((prev) => ({ ...prev, [index]: value }));
  };

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900">
      <header className="bg-blue-900 text-white shadow">
        <div className="max-w-4xl mx-auto px-6 py-4 flex items-center justify-between">
          <Link href="/" className="text-sm font-medium text-blue-200 hover:text-white">
            ← Back to Dashboard
          </Link>
          <span className="text-xs uppercase tracking-wider text-blue-300">
            Unit {unitId} Reading Assignment
          </span>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-6 py-8 space-y-6">
        <article className="bg-white rounded border border-gray-200 shadow-sm p-8 space-y-4">
          <h1 className="text-2xl font-bold text-gray-900">{content.title}</h1>
          <div className="prose max-w-none text-gray-700 leading-relaxed">
            <p>{content.passage}</p>
          </div>
        </article>

        <section className="bg-white rounded border border-gray-200 shadow-sm p-8 space-y-4">
          <h2 className="text-lg font-bold text-gray-900">Comprehension Questions</h2>
          <div className="space-y-4">
            {content.questions.map((question, index) => (
              <div key={index} className="space-y-1.5">
                <label className="block text-sm font-medium text-gray-700">
                  {index + 1}. {question}
                </label>
                <textarea
                  rows={2}
                  value={answers[index] || ''}
                  onChange={(e) => handleAnswerChange(index, e.target.value)}
                  placeholder="Type your answer here..."
                  className="w-full rounded border border-gray-300 p-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            ))}
          </div>

          <div className="pt-4 border-t border-gray-100 flex items-center justify-between">
            <button
              onClick={handleMarkDone}
              className={`px-6 py-2.5 rounded text-sm font-semibold transition ${
                isCompleted
                  ? 'bg-green-600 text-white cursor-default'
                  : 'bg-blue-600 hover:bg-blue-700 text-white'
              }`}
            >
              {isCompleted ? '✓ Marked as Done' : 'Mark as Done'}
            </button>

            {isCompleted && (
              <Link
                href={`/units/${unitId}/speaking-ai`}
                className="text-sm font-semibold text-blue-600 hover:underline"
              >
                Proceed to Speaking Practice →
              </Link>
            )}
          </div>
        </section>
      </main>
    </div>
  );
}