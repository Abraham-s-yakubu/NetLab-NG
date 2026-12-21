import { useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Lightbulb,
  RefreshCw,
  RotateCcw,
  XCircle
} from 'lucide-react';
import { checkAnswer, generateQuestion } from '../lib/practice.js';

const LEVELS = [
  { id: 'a', label: 'Level A', sub: 'Net / Bcast' },
  { id: 'b', label: 'Level B', sub: 'Hosts / Mask' },
  { id: 'c', label: 'Level C', sub: 'Subnets & VLSM' }
];

export default function PracticeTrainer() {
  const [level, setLevel] = useState('a');
  const [question, setQuestion] = useState(() => generateQuestion('a'));
  const [inputValue, setInputValue] = useState('');
  const [vlsmInputs, setVlsmInputs] = useState({});
  const [showHint, setShowHint] = useState(false);
  const [result, setResult] = useState(null);
  const [stats, setStats] = useState({ answered: 0, correct: 0, streak: 0 });

  const loadNewQuestion = (targetLevel = level) => {
    setQuestion(generateQuestion(targetLevel));
    setInputValue('');
    setVlsmInputs({});
    setShowHint(false);
    setResult(null);
  };

  const handleSelectLevel = (nextLevel) => {
    setLevel(nextLevel);
    loadNewQuestion(nextLevel);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (result) {
      loadNewQuestion();
      return;
    }

    const payload = question.kind === 'vlsm' ? vlsmInputs : inputValue;
    const checked = checkAnswer(question, payload);
    setResult(checked);
    setStats((prev) => ({
      answered: prev.answered + 1,
      correct: prev.correct + (checked.correct ? 1 : 0),
      streak: checked.correct ? prev.streak + 1 : 0
    }));
  };

  const handleResetStats = () => {
    setStats({ answered: 0, correct: 0, streak: 0 });
  };

  const accuracy =
    stats.answered > 0 ? Math.round((stats.correct / stats.answered) * 100) : 0;

  return (
    <div className="space-y-4">
      {/* Row 1: Level Selector + Session Score Bento Row */}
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

        <section
          aria-label="Practice session progress"
          className="lg:col-span-5 bento-hero p-4 sm:p-5 text-white flex flex-col justify-between gap-3"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-teal-100/90">
              Session Score
            </span>
            <button
              type="button"
              onClick={handleResetStats}
              aria-label="Reset session score"
              className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-white/15 border border-white/20 text-white hover:bg-white/25 focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
          <div className="grid grid-cols-3 gap-2">
            <div className="rounded-2xl bg-white/14 border border-white/20 px-2.5 py-2 text-center">
              <div className="text-[10px] font-bold uppercase text-teal-100/90">Score</div>
              <div className="font-mono text-base font-bold tabular-nums">
                {stats.correct}/{stats.answered}
              </div>
            </div>
            <div className="rounded-2xl bg-white/14 border border-white/20 px-2.5 py-2 text-center">
              <div className="text-[10px] font-bold uppercase text-teal-100/90">Accuracy</div>
              <div className="font-mono text-base font-bold tabular-nums">{accuracy}%</div>
            </div>
            <div className="rounded-2xl bg-white/14 border border-white/20 px-2.5 py-2 text-center">
              <div className="text-[10px] font-bold uppercase text-teal-100/90">Streak</div>
              <div className="font-mono text-base font-bold tabular-nums">{stats.streak}</div>
            </div>
          </div>
        </section>
      </div>

      {/* Row 2: Active Question Bento Card */}
      <form onSubmit={handleSubmit} className="bento-card p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center rounded-full bg-teal-50 border border-teal-200 px-2.5 py-0.5 text-[11px] font-bold text-teal-800">
              Level {question.level.toUpperCase()}
            </span>
            <span className="inline-flex items-center rounded-full bg-slate-100 border border-slate-200 px-2.5 py-0.5 text-[11px] font-semibold text-slate-700">
              {question.topic}
            </span>
          </div>

          <button
            type="button"
            onClick={() => setShowHint((v) => !v)}
            aria-expanded={showHint}
            className="clay-pill inline-flex items-center gap-1.5 px-3 py-1 text-[11px] font-semibold text-slate-700 hover:text-amber-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-600"
          >
            <Lightbulb className="h-3.5 w-3.5 text-amber-600" aria-hidden="true" />
            {showHint ? 'Hide Hint' : 'Hint'}
          </button>
        </div>

        <p className="text-sm sm:text-[15px] font-semibold text-slate-900 leading-relaxed">
          {question.prompt}
        </p>

        {showHint && (
          <div className="bento-card-sky px-3.5 py-2.5 text-xs text-slate-800 leading-relaxed">
            <strong className="text-sky-900">Hint: </strong>
            {question.hint}
          </div>
        )}

        {question.kind === 'vlsm' ? (
          <div className="space-y-2.5">
            {question.requirements.map((req) => {
              const detail = result?.details?.find((d) => d.name === req.name);
              return (
                <div
                  key={req.name}
                  className={`clay-well p-3 flex flex-col sm:flex-row sm:items-center gap-2 sm:justify-between ${
                    detail
                      ? detail.correct
                        ? 'border-teal-300 bg-teal-50/50'
                        : 'border-amber-300 bg-amber-50/50'
                      : ''
                  }`}
                >
                  <div className="flex items-center justify-between sm:justify-start gap-2.5 min-w-0">
                    <span className="text-xs font-bold text-slate-900 truncate">
                      {req.name}
                    </span>
                    <span className="rounded-full bg-white border border-slate-200 px-2 py-0.5 font-mono text-[11px] font-semibold text-slate-700 shrink-0">
                      {req.hosts} hosts
                    </span>
                  </div>
                  <div className="flex items-center gap-2 sm:w-56">
                    <input
                      type="text"
                      spellCheck="false"
                      autoComplete="off"
                      aria-label={`CIDR block for ${req.name}`}
                      placeholder={`e.g. ${question.vlsm.base.network}/26`}
                      value={vlsmInputs[req.name] ?? ''}
                      onChange={(e) =>
                        setVlsmInputs((prev) => ({
                          ...prev,
                          [req.name]: e.target.value
                        }))
                      }
                      disabled={Boolean(result)}
                      className="clay-input w-full px-3 py-2 font-mono text-xs font-semibold text-slate-900 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20 disabled:opacity-75"
                    />
                    {detail &&
                      (detail.correct ? (
                        <CheckCircle2 className="h-5 w-5 shrink-0 text-teal-700" aria-hidden="true" />
                      ) : (
                        <XCircle className="h-5 w-5 shrink-0 text-amber-700" aria-hidden="true" />
                      ))}
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div>
            <label
              htmlFor="practice-answer-input"
              className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1.5"
            >
              Your Answer
            </label>
            <input
              id="practice-answer-input"
              type="text"
              spellCheck="false"
              autoComplete="off"
              placeholder={question.placeholder}
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              disabled={Boolean(result)}
              className="clay-input w-full px-3.5 py-2.5 font-mono text-sm font-semibold text-slate-900 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20 disabled:opacity-75"
            />
          </div>
        )}

        <div className="flex flex-wrap items-center gap-2.5 pt-1">
          {!result ? (
            <button
              type="submit"
              className="clay-pill-active inline-flex items-center justify-center gap-1.5 px-5 py-2.5 text-xs font-bold text-white transition-transform active:translate-y-px focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 focus-visible:ring-offset-2"
            >
              Check Answer
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          ) : (
            <button
              type="submit"
              className="clay-pill-active inline-flex items-center justify-center gap-1.5 px-5 py-2.5 text-xs font-bold text-white transition-transform active:translate-y-px focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 focus-visible:ring-offset-2"
            >
              Next Question
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          )}

          <button
            type="button"
            onClick={() => loadNewQuestion()}
            className="clay-pill inline-flex items-center justify-center gap-1.5 px-4 py-2.5 text-xs font-semibold text-slate-700 hover:text-teal-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-600"
          >
            <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
            {result ? 'Another One' : 'Skip'}
          </button>
        </div>
      </form>

      {/* Row 3: Worked Steps Feedback Bento Card (shown after every answer) */}
      {result && (
        <section
          aria-live="polite"
          className={`${result.correct ? 'bento-card-mint' : 'bento-card-amber'} p-4 sm:p-5 space-y-3.5`}
        >
          <div className="flex items-start gap-2.5">
            {result.correct ? (
              <CheckCircle2 className="h-5 w-5 shrink-0 text-teal-700 mt-0.5" aria-hidden="true" />
            ) : (
              <XCircle className="h-5 w-5 shrink-0 text-amber-800 mt-0.5" aria-hidden="true" />
            )}
            <div className="min-w-0">
              <h3 className="text-sm font-bold text-slate-900">
                {result.correct
                  ? 'Correct! Here is the worked breakdown:'
                  : result.invalidFormat
                    ? 'Check your format — here is the worked answer:'
                    : 'Not quite — review the worked steps below:'}
              </h3>
              <p className="mt-1 font-mono text-xs font-semibold text-slate-800 break-words">
                Expected: {result.expectedDisplay}
              </p>
            </div>
          </div>

          <ol className="space-y-2">
            {question.steps.map((step, idx) => (
              <li
                key={idx}
                className="flex items-start gap-2.5 rounded-2xl bg-white/80 border border-white px-3 py-2 text-xs text-slate-800 leading-relaxed"
              >
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-teal-700 text-white font-mono text-[10px] font-bold mt-0.5">
                  {idx + 1}
                </span>
                <span className="min-w-0 break-words">{step}</span>
              </li>
            ))}
          </ol>

          {question.meta?.equalResult && (
            <div className="clay-well p-2.5 overflow-x-auto">
              <table className="w-full min-w-[24rem] text-left font-mono text-[11px]">
                <thead>
                  <tr className="text-slate-500 border-b border-slate-200">
                    <th className="py-1 pr-3 font-bold">#</th>
                    <th className="py-1 pr-3 font-bold">Subnet CIDR</th>
                    <th className="py-1 pr-3 font-bold">First–Last Host</th>
                    <th className="py-1 font-bold">Broadcast</th>
                  </tr>
                </thead>
                <tbody className="text-slate-800">
                  {question.meta.equalResult.subnets.slice(0, 8).map((s, idx) => (
                    <tr key={s.cidr} className="border-b border-slate-200/60 last:border-0">
                      <td className="py-1 pr-3 text-slate-500">{idx + 1}</td>
                      <td className="py-1 pr-3 font-bold text-teal-900">{s.cidr}</td>
                      <td className="py-1 pr-3">
                        {s.firstHost} – {s.lastHost}
                      </td>
                      <td className="py-1">{s.broadcast}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {question.meta.equalResult.actualSubnetCount > 8 && (
                <p className="mt-1.5 text-[10px] text-slate-500">
                  Showing first 8 of {question.meta.equalResult.actualSubnetCount} equal subnets.
                </p>
              )}
            </div>
          )}

          {question.kind === 'vlsm' && (
            <div className="clay-well p-2.5 overflow-x-auto">
              <table className="w-full min-w-[28rem] text-left font-mono text-[11px]">
                <thead>
                  <tr className="text-slate-500 border-b border-slate-200">
                    <th className="py-1 pr-3 font-bold">Site</th>
                    <th className="py-1 pr-3 font-bold">Req</th>
                    <th className="py-1 pr-3 font-bold">Assigned CIDR</th>
                    <th className="py-1 pr-3 font-bold">Usable Range</th>
                    <th className="py-1 font-bold">Bcast</th>
                  </tr>
                </thead>
                <tbody className="text-slate-800">
                  {question.vlsm.allocations.map((alloc) => (
                    <tr key={alloc.name} className="border-b border-slate-200/60 last:border-0">
                      <td className="py-1 pr-3 font-sans font-semibold text-slate-900 whitespace-nowrap">
                        {alloc.name}
                      </td>
                      <td className="py-1 pr-3">{alloc.requestedHosts}</td>
                      <td className="py-1 pr-3 font-bold text-teal-900">{alloc.subnet.cidr}</td>
                      <td className="py-1 pr-3 whitespace-nowrap">
                        {alloc.subnet.firstHost}–{alloc.subnet.lastHost}
                      </td>
                      <td className="py-1">{alloc.subnet.broadcast}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}
    </div>
  );
}
