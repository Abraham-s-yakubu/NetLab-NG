import { useEffect } from 'react';
import { CheckCircle2, XCircle } from 'lucide-react';
import { buzz, celebrate } from '../../lib/motion.js';

/** Feedback and worked steps, shown after every answer. */
export default function WorkedSolution({ question, result, note, praise }) {
  // Runs once when the answer is marked; this panel closes before the next one.
  useEffect(() => {
    if (!result.correct) {
      buzz([20, 40, 20]);
      return undefined;
    }
    buzz(40);
    return praise ? celebrate(praise) : undefined;
  }, []);

  return (
      <section
        aria-live="polite"
        className={`${result.correct ? 'bento-card-mint pop-in' : 'bento-card-amber shake'} p-4 sm:p-5 space-y-3.5`}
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
            {note && <p className="mt-1 text-xs font-semibold text-slate-700">{note}</p>}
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
  );
}
