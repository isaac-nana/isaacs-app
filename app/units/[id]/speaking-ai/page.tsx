'use client';

import React, { Suspense, useState, useEffect, useRef } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';

interface SpeakingTopic {
  title: string;
  part1Questions: string[];
  part2CueCard: string;
}

const SPEAKING_TOPICS: Record<string, SpeakingTopic> = {
  '1': {
    title: 'Unit 1: Family',
    part1Questions: [
      'Do you have a large or small family?',
      'What activities do you enjoy doing together?',
    ],
    part2CueCard: 'Describe a family member you admire most. You should say who they are, what they look like, and why you admire them.',
  },
  '2': {
    title: 'Unit 2: Leisure',
    part1Questions: [
      'What do you like to do in your free time?',
      'Do you prefer indoor or outdoor activities?',
    ],
    part2CueCard: 'Describe a hobby you started recently. You should say what it is, how you started, and why you enjoy it.',
  },
  '3': {
    title: 'Unit 3: Daily Routines',
    part1Questions: [
      'What is your typical morning routine?',
      'Is your routine the same on weekends?',
    ],
    part2CueCard: 'Describe a busy day you experienced recently. You should say when it was, what you had to do, and how you felt.',
  },
  '4': {
    title: 'Unit 4: Food',
    part1Questions: [
      'What is your favorite traditional meal?',
      'Do you prefer cooking at home or eating out?',
    ],
    part2CueCard: 'Describe a special meal you enjoyed. You should say who you were with, what you ate, and why it was special.',
  },
  '5': {
    title: 'Unit 5: Health',
    part1Questions: [
      'How do you stay healthy in your daily life?',
      'Do you think exercise is important?',
    ],
    part2CueCard: 'Describe a healthy habit you would like to develop. You should say what it is, how it would help you, and how you plan to start.',
  },
  '6': {
    title: 'Unit 6: Work/Study',
    part1Questions: [
      'Do you work or are you a student?',
      'What do you find most interesting about your daily tasks?',
    ],
    part2CueCard: 'Describe a project or task you found challenging. You should say what it was, why it was difficult, and how you completed it.',
  },
  '7': {
    title: 'Unit 7: Travel',
    part1Questions: [
      'What is the best way to travel around your city?',
      'Do you prefer traveling alone or with others?',
    ],
    part2CueCard: 'Describe a memorable trip you took. You should say where you went, how you traveled, and what made it memorable.',
  },
  '8': {
    title: 'Unit 8: Technology',
    part1Questions: [
      'How do you use technology to communicate?',
      'Do you think technology has improved daily life?',
    ],
    part2CueCard: 'Describe a piece of technology you use every day. You should say what it is, how you use it, and why it is important to you.',
  },
  '9': {
    title: 'Unit 9: Environment',
    part1Questions: [
      'What are some environmental issues in your community?',
      'How can individuals help protect the environment?',
    ],
    part2CueCard: 'Describe a natural place you have visited. You should say where it was, what it looked like, and how you felt being there.',
  },
  '10': {
    title: 'Unit 10: Education',
    part1Questions: [
      'What was your favorite subject in school?',
      'How do you prefer to learn new skills?',
    ],
    part2CueCard: 'Describe an influential teacher you had. You should say what they taught, what they were like, and how they helped you.',
  },
  '11': {
    title: 'Unit 11: Taking Responsibilities',
    part1Questions: [
      'What responsibilities do you have at home or work?',
      'Why is accountability important?',
    ],
    part2CueCard: 'Describe a responsibility you took on recently. You should say what it was, why you took it on, and how you managed it.',
  },
  '12': {
    title: 'Unit 12: Money',
    part1Questions: [
      'How do you manage your personal finances?',
      'Is it important to save money for the future?',
    ],
    part2CueCard: 'Describe a financial decision you had to make. You should say what the decision was, what options you had, and the outcome.',
  },
};

function SpeakingAIContent() {
  const params = useParams<{ id?: string }>();
  const router = useRouter();
  const unitId = params?.id ?? '1';
  const topic = SPEAKING_TOPICS[unitId] || SPEAKING_TOPICS['1'];

  const [currentPart, setCurrentPart] = useState<'part1' | 'part2'>('part1');
  const [questionIndex, setQuestionIndex] = useState(0);
  const [isRecording, setIsRecording] = useState(false);
  const [userTranscript, setUserTranscript] = useState('');
  const [feedback, setFeedback] = useState<string | null>(null);
  const [issuesDetected, setIssuesDetected] = useState<string[]>([]);
  const [improvementTip, setImprovementTip] = useState<string | null>(null);
  const [linkingWordCount, setLinkingWordCount] = useState(0);

  const storageKey = `unit-${unitId}-speaking-done`;
  const [isDone, setIsDone] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem(storageKey);
    setIsDone(saved === 'true');
  }, [storageKey]);

  const markCompleted = (value: boolean) => {
    setIsDone(value);
    localStorage.setItem(storageKey, String(value));
  };

  const toggleDone = () => {
    markCompleted(!isDone);
  };

  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    if (
      typeof window !== 'undefined' &&
      ('SpeechRecognition' in window || 'webkitSpeechRecognition' in window)
    ) {
      const SpeechRecognition =
        (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = false;
      recognition.lang = 'en-US';

      recognition.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        setUserTranscript(transcript);
        evaluateResponse(transcript);
        setIsRecording(false);
      };

      recognition.onerror = (event: any) => {
        console.error('Speech recognition error:', event.error);
        setIsRecording(false);
      };

      recognitionRef.current = recognition;
    }
  }, []);

  const evaluateResponse = (text: string) => {
    const linkingWords = [
      'because',
      'however',
      'therefore',
      'although',
      'furthermore',
      'for example',
      'in addition',
      'since',
    ];
    const fillerOrWeakPhrases = ['um', 'uh', 'like', 'gonna', 'wanna', 'idk', 'very good', 'a white teeth'];
    const lowerText = text.toLowerCase();
    const words = lowerText.split(/\s+/).filter((w) => w.length > 0);

    const count = linkingWords.filter((word) => lowerText.includes(word)).length;
    setLinkingWordCount(count);

    const issues: string[] = [];
    if (words.length < 12) {
      issues.push('Response is too short for a strong IELTS answer.');
    }
    if (count === 0) {
      issues.push('No linking words detected (e.g., because, however, for example).');
    }
    const foundFillers = fillerOrWeakPhrases.filter((phrase) => lowerText.includes(phrase));
    if (foundFillers.length > 0) {
      issues.push(`Informal/weak phrasing detected: ${foundFillers.join(', ')}.`);
    }
    if (/\b(a|an)\s+(teeth|shoes|trousers|information|advice)\b/.test(lowerText)) {
      issues.push('Article/plural agreement issue (uncountable or plural noun used with a/an).');
    }

    setIssuesDetected(issues);

    const isGoodResponse = words.length >= 12 && count >= 1 && issues.length <= 1;

    if (isGoodResponse) {
      setFeedback('Good response! Your answer has structure and connectors.');
      setImprovementTip('Upgrade basic adjectives (like "good" or "nice") to more precise band 5+ vocabulary.');
      markCompleted(true);
    } else {
      setFeedback('Needs work before moving on, though you can still override completion manually if needed.');
      setImprovementTip(
        'Give a full reason using "because", add an example, and avoid filler or grammar mismatches.'
      );
    }
  };

  const handleStartRecording = () => {
    setUserTranscript('');
    setFeedback(null);
    setIssuesDetected([]);
    setImprovementTip(null);
    setLinkingWordCount(0);
    setIsRecording(true);

    if (recognitionRef.current) {
      try {
        recognitionRef.current.start();
      } catch (err) {
        console.error('Failed to start recognition:', err);
        setIsRecording(false);
      }
    } else {
      setTimeout(() => {
        const fallbackTranscript =
          currentPart === 'part1'
            ? topic.part1Questions[questionIndex]
            : 'I think this topic is very important because it impacts our daily lives and helps us grow.';
        setUserTranscript(fallbackTranscript);
        evaluateResponse(fallbackTranscript);
        setIsRecording(false);
      }, 3000);
    }
  };

  const handleNextQuestion = () => {
    setUserTranscript('');
    setFeedback(null);
    setIssuesDetected([]);
    setImprovementTip(null);
    setLinkingWordCount(0);

    if (currentPart === 'part1') {
      if (questionIndex < topic.part1Questions.length - 1) {
        setQuestionIndex((prev) => prev + 1);
      } else {
        setCurrentPart('part2');
      }
    }
  };

  const handleReset = () => {
    setCurrentPart('part1');
    setQuestionIndex(0);
    setIsRecording(false);
    setUserTranscript('');
    setFeedback(null);
    setIssuesDetected([]);
    setImprovementTip(null);
    setLinkingWordCount(0);
  };

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900 pb-16">
      <header className="bg-blue-900 text-white shadow-sm">
        <div className="max-w-4xl mx-auto px-6 py-4 flex items-center justify-between">
          <Link href="/" className="text-sm font-medium text-blue-200 hover:text-white">
            ← Back to Dashboard
          </Link>
          <span className="text-xs uppercase tracking-wider text-blue-300">
            Unit {unitId} Speaking Practice (AI)
          </span>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-6 py-8 space-y-8">
        <div className="bg-white p-6 rounded border border-gray-200">
          <h1 className="text-xl font-bold text-gray-900">
            {topic ? topic.title : `Unit ${unitId}`} — AI Speaking Practice
          </h1>
          <p className="text-sm text-gray-600 mt-1">
            Target: Collins Pre-Intermediate IELTS (Band 3.5 – 4.5). Practice responding with full sentences and linking words.
          </p>
        </div>

        <div className="bg-white p-6 rounded border border-gray-200 shadow-sm space-y-6">
          <div className="flex items-center justify-between border-b border-gray-100 pb-4">
            <h2 className="text-base font-bold text-gray-900">
              {currentPart === 'part1'
                ? `Part 1: Short Answers (Question ${questionIndex + 1})`
                : 'Part 2: Long Turn (Cue Card)'}
            </h2>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={handleReset}
                className="px-3 py-1.5 rounded border border-gray-300 text-xs font-semibold text-gray-700 hover:bg-gray-50"
              >
                Reset Practice
              </button>
              <button
                type="button"
                onClick={toggleDone}
                className={`px-3 py-1.5 rounded text-xs font-semibold transition ${
                  isDone
                    ? 'bg-green-600 text-white'
                    : 'border border-gray-300 text-gray-700 hover:bg-gray-50'
                }`}
              >
                {isDone ? '✓ Completed' : 'Mark as Completed'}
              </button>
            </div>
          </div>

          <div className="p-4 rounded-lg bg-blue-50 border border-blue-200">
            <p className="text-sm font-semibold text-blue-900">
              {currentPart === 'part1'
                ? topic.part1Questions[questionIndex]
                : topic.part2CueCard}
            </p>
          </div>

          <div className="flex flex-col items-center gap-4 py-4">
            <button
              type="button"
              onClick={handleStartRecording}
              disabled={isRecording}
              className={`px-6 py-3 rounded-full text-sm font-semibold transition flex items-center gap-2 ${
                isRecording
                  ? 'bg-red-600 text-white animate-pulse'
                  : 'bg-blue-600 text-white hover:bg-blue-700'
              }`}
            >
              <span className="w-2.5 h-2.5 rounded-full bg-white" />
              {isRecording ? 'Listening...' : 'Tap to Speak'}
            </button>

            {userTranscript && (
              <div className="w-full bg-gray-50 p-4 rounded border border-gray-200 text-sm text-gray-700 space-y-2">
                <p className="font-semibold text-gray-900">Your Response:</p>
                <p className="italic">&ldquo;{userTranscript}&rdquo;</p>
              </div>
            )}

            {feedback && (
              <div className="w-full bg-green-50 p-4 rounded border border-green-200 text-sm text-green-900 space-y-2">
                <p className="font-semibold">AI Examination Feedback:</p>
                <p>{feedback}</p>
                <p className="text-xs text-green-800">
                  Linking words detected: <span className="font-bold">{linkingWordCount}</span>
                </p>

                {issuesDetected.length > 0 && (
                  <div className="pt-2 border-t border-green-200 text-amber-900">
                    <p className="text-xs font-semibold">Issues to Fix:</p>
                    <ul className="list-disc list-inside text-xs space-y-1 mt-1">
                      {issuesDetected.map((issue, idx) => (
                        <li key={idx}>{issue}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {improvementTip && (
                  <p className="text-xs text-green-800 pt-2 border-t border-green-200">
                    <strong>How to Improve:</strong> {improvementTip}
                  </p>
                )}
              </div>
            )}
          </div>

          {currentPart === 'part1' && (
            <div className="flex justify-end pt-4 border-t border-gray-100">
              <button
                type="button"
                onClick={handleNextQuestion}
                className="px-5 py-2 rounded bg-gray-900 text-white text-sm font-semibold hover:bg-gray-800"
              >
                Next Question →
              </button>
            </div>
          )}
        </div>

        {/* Sequential Skill Footer */}
        <div className="bg-white p-6 rounded border border-gray-200 flex items-center justify-between gap-4">
          <div>
            <h3 className="text-sm font-bold text-gray-900">Next in Unit {unitId}</h3>
            <p className="text-xs text-gray-600">
              {isDone
                ? 'Speaking is marked completed. Continue straight to the Discussion Forum.'
                : 'Complete the speaking check (or toggle Completed) to unlock the next skill.'}
            </p>
          </div>
          <button
            type="button"
            onClick={() => router.push(`/units/${unitId}/discussion`)}
            disabled={!isDone}
            className={`px-5 py-2.5 rounded text-sm font-semibold transition ${
              isDone
                ? 'bg-blue-600 text-white hover:bg-blue-700 cursor-pointer'
                : 'bg-gray-200 text-gray-400 cursor-not-allowed'
            }`}
          >
            Next Skill: Discussion Forum →
          </button>
        </div>
      </main>
    </div>
  );
}

export default function SpeakingAIPage() {
  return (
    <Suspense fallback={<div className="p-8 text-center text-gray-600">Loading AI Speaking Practice...</div>}>
      <SpeakingAIContent />
    </Suspense>
  );
}