import { useEffect } from 'react';
import { CheckCircle2, XCircle } from 'lucide-react';
import { buzz, celebrate } from '../../lib/motion.js';
import ArrowText from '../ArrowText.jsx';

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
        className={`${result.correct ? 'panel-tint pop-in' : 'panel-warn shake'} space-y-3.5 p-4`}
      >
        <div className="flex items-start gap-2.5">
          {result.correct ? (
            <CheckCircle2 className="h-5 w-5 shrink-0 text-brand mt-0.5" aria-hidden="true" />
          ) : (
            <XCircle className="h-5 w-5 shrink-0 text-amber-800 mt-0.5" aria-hidden="true" />
          )}
          <div className="min-w-0">
            <h3 className="text-[15px] font-bold">
              {result.correct
                ? 'Correct! Here is the worked breakdown:'
                : result.invalidFormat
                  ? 'Check your format — here is the worked answer:'
                  : 'Not quite — review the worked steps below:'}
            </h3>
            <p className="mt-1 break-words font-mono text-[13px] font-semibold">
              Expected: {result.expectedDisplay}
            </p>
            {note && <p className="mt-1 text-[13px] font-semibold">{note}</p>}
          </div>
        </div>

        <ol className="space-y-3">
          {question.steps.map((step, idx) => (
            <li
              key={idx}
              className="flex items-start gap-2.5 text-[15px] leading-relaxed"
            >
              <span className="flex h-5 w-5 shrink-0 items-center justify-center mt-0.5 rounded-full bg-brand font-mono text-xs font-bold text-white">
                {idx + 1}
              </span>
              <span className="min-w-0 break-words">
                <ArrowText text={step} />
              </span>
            </li>
          ))}
        </ol>

        {question.meta?.equalResult && (
          <div className="overflow-x-auto rounded-control border border-line bg-white p-2.5">
            <table className="w-full min-w-[24rem] text-left font-mono text-xs">
              <thead>
                <tr className="border-b border-line text-muted">
                  <th className="py-1 pr-3 font-bold">#</th>
                  <th className="py-1 pr-3 font-bold">Subnet CIDR</th>
                  <th className="py-1 pr-3 font-bold">First–Last Host</th>
                  <th className="py-1 font-bold">Broadcast</th>
                </tr>
              </thead>
              <tbody>
                {question.meta.equalResult.subnets.slice(0, 8).map((s, idx) => (
                  <tr key={s.cidr} className="border-b border-line last:border-0">
                    <td className="py-1 pr-3 text-muted">{idx + 1}</td>
                    <td className="py-1 pr-3 font-bold text-brand-dark">{s.cidr}</td>
                    <td className="py-1 pr-3">
                      {s.firstHost} – {s.lastHost}
                    </td>
                    <td className="py-1">{s.broadcast}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {question.meta.equalResult.actualSubnetCount > 8 && (
              <p className="mt-1.5 text-xs text-muted">
                Showing first 8 of {question.meta.equalResult.actualSubnetCount} equal subnets.
              </p>
            )}
          </div>
        )}

        {question.kind === 'vlsm' && (
          <div className="overflow-x-auto rounded-control border border-line bg-white p-2.5">
            <table className="w-full min-w-[28rem] text-left font-mono text-xs">
              <thead>
                <tr className="border-b border-line text-muted">
                  <th className="py-1 pr-3 font-bold">Site</th>
                  <th className="py-1 pr-3 font-bold">Req</th>
                  <th className="py-1 pr-3 font-bold">Assigned CIDR</th>
                  <th className="py-1 pr-3 font-bold">Usable Range</th>
                  <th className="py-1 font-bold">Bcast</th>
                </tr>
              </thead>
              <tbody>
                {question.vlsm.allocations.map((alloc) => (
                  <tr key={alloc.name} className="border-b border-line last:border-0">
                    <td className="py-1 pr-3 font-sans font-semibold whitespace-nowrap">
                      {alloc.name}
                    </td>
                    <td className="py-1 pr-3">{alloc.requestedHosts}</td>
                    <td className="py-1 pr-3 font-bold text-brand-dark">{alloc.subnet.cidr}</td>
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
