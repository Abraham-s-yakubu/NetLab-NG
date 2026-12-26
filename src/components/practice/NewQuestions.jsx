import { useEffect, useState } from 'react';
import { praiseFor } from '../../lib/fun.js';
import { questionFromSeed, randomSeed } from '../../lib/practice.js';
import { readJson, writeJson } from '../../lib/storage.js';
import { recordResult } from '../../lib/results.js';
import { segment } from '../ui.js';
import QuestionCard from './QuestionCard.jsx';
import ScorePanel from './ScorePanel.jsx';
import WorkedSolution from './WorkedSolution.jsx';

const LEVELS = [
  { id: 'a', label: 'Level A', sub: 'Net / Bcast' },
  { id: 'b', label: 'Level B', sub: 'Hosts / Mask' },
  { id: 'c', label: 'Level C', sub: 'Subnets' }
];

// Kept for the browser session, so switching tabs does not wipe the score.
const SESSION_KEY = 'netlab-practice-session';
const EMPTY_SCORE = { answered: 0, correct: 0, streak: 0 };
const session = () => sessionStorage;

function loadSession() {
  const saved = readJson(session, SESSION_KEY, null);
  const known = (id) => LEVELS.some((item) => item.id === id);
  // Arriving from the progress page asks for a level.
  const asked = window.history.state?.level;
  let level = known(saved?.level) ? saved.level : 'a';
  if (known(asked)) level = asked;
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

  // The request is used once, so a reload keeps whatever level is picked later.
  useEffect(() => {
    if (window.history.state?.level) window.history.replaceState(null, '');
  }, []);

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
    recordResult(() => localStorage, `level-${question.level}`, checked.correct);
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
    <div className="mx-auto max-w-xl space-y-4">
      <div role="group" aria-label="Level" className="grid grid-cols-3 gap-2">
        {LEVELS.map((item) => {
          const active = level === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleSelectLevel(item.id)}
              aria-pressed={active}
              className={segment(active)}
            >
              {item.label}
              <span className={`text-xs font-medium ${active ? 'text-white' : 'text-muted'}`}>
                {item.sub}
              </span>
            </button>
          );
        })}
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

      <ScorePanel stats={stats} onReset={() => save({ level, stats: EMPTY_SCORE })} />
    </div>
  );
}
