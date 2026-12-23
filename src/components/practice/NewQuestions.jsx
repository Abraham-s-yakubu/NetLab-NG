import { useState } from 'react';
import { praiseFor } from '../../lib/fun.js';
import { questionFromSeed, randomSeed } from '../../lib/practice.js';
import { readJson, writeJson } from '../../lib/storage.js';
import QuestionCard from './QuestionCard.jsx';
import ScorePanel from './ScorePanel.jsx';
import WorkedSolution from './WorkedSolution.jsx';

const LEVELS = [
  { id: 'a', label: 'Level A', sub: 'Net / Bcast' },
  { id: 'b', label: 'Level B', sub: 'Hosts / Mask' },
  { id: 'c', label: 'Level C', sub: 'Subnets & VLSM' }
];

// Kept for the browser session, so switching tabs does not wipe the score.
const SESSION_KEY = 'netlab-practice-session';
const EMPTY_SCORE = { answered: 0, correct: 0, streak: 0 };
const session = () => sessionStorage;

function loadSession() {
  const saved = readJson(session, SESSION_KEY, null);
  const level = LEVELS.some((item) => item.id === saved?.level) ? saved.level : 'a';
  const stats = ['answered', 'correct', 'streak'].every((k) => Number.isInteger(saved?.stats?.[k]))
    ? saved.stats
    : EMPTY_SCORE;
  return { level, stats };
}

export default function NewQuestions({ onMiss }) {
  const [{ level, stats }, setSession] = useState(loadSession);
  const [question, setQuestion] = useState(() => questionFromSeed(level, randomSeed()));
  const [result, setResult] = useState(null);
  const [praise, setPraise] = useState(null);

  const save = (next) => {
    setSession(next);
    writeJson(session, SESSION_KEY, next);
  };

  const loadNewQuestion = (targetLevel = level) => {
    setQuestion(questionFromSeed(targetLevel, randomSeed()));
    setResult(null);
  };

  const handleSelectLevel = (nextLevel) => {
    save({ level: nextLevel, stats });
    loadNewQuestion(nextLevel);
  };

  const handleAnswer = (checked) => {
    setResult(checked);
    setPraise(checked.correct ? praiseFor(stats.streak + 1) : null);
    save({
      level,
      stats: {
        answered: stats.answered + 1,
        correct: stats.correct + (checked.correct ? 1 : 0),
        streak: checked.correct ? stats.streak + 1 : 0
      }
    });
    if (!checked.correct) onMiss(question);
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        <section
          aria-label="Practice difficulty levels"
          className="lg:col-span-7 bento-card p-4 sm:p-5 flex flex-col justify-between gap-3"
        >
          <div>
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Choose Difficulty
            </h2>
            <p className="text-xs text-slate-600 mt-0.5">
              Original questions with step-by-step worked math after every answer.
            </p>
          </div>
          <div className="grid grid-cols-3 gap-2">
            {LEVELS.map((item) => {
              const active = level === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelectLevel(item.id)}
                  aria-pressed={active}
                  className={`flex flex-col items-center justify-center rounded-2xl px-2 py-2.5 text-center transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 ${
                    active
                      ? 'clay-pill-active text-white'
                      : 'clay-control text-slate-700 hover:text-teal-900'
                  }`}
                >
                  <span className="text-xs font-bold leading-tight">{item.label}</span>
                  <span
                    className={`text-[10px] mt-0.5 leading-tight ${
                      active ? 'text-teal-100' : 'text-slate-500'
                    }`}
                  >
                    {item.sub}
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        <ScorePanel stats={stats} onReset={() => save({ level, stats: EMPTY_SCORE })} />
      </div>

      <QuestionCard
        key={question.seed}
        question={question}
        result={result}
        onAnswer={handleAnswer}
        onNext={() => loadNewQuestion()}
        onSkip={() => loadNewQuestion()}
      />

      {result && (
        <WorkedSolution
          question={question}
          result={result}
          praise={praise}
          note={result.correct ? null : 'Saved to Review so you can try it again.'}
        />
      )}
    </div>
  );
}
