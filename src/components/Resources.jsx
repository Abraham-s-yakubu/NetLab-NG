import { ExternalLink } from 'lucide-react';
import { CHECKED, GROUPS } from '../lib/resources.js';

const FOCUS_RING = 'focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-600';
const CHIP = 'rounded-full px-2 py-0.5 text-[10px] font-bold';

/** Links to free courses, practice and reading elsewhere on the web. */
export default function Resources({ isOnline }) {
  return (
    <div className="mx-auto max-w-xl space-y-3">
      <section className="bento-hero p-4 text-white">
        <h2 className="text-base font-bold">Free resources</h2>
        <p className="mt-1 text-xs leading-relaxed text-teal-50">
          Good places to go further. They open outside NetLab NG, and they are not part of it.
        </p>
      </section>

      {!isOnline && (
        <p role="status" className="bento-card-amber px-3.5 py-2.5 text-xs font-semibold text-amber-900">
          You are offline. These links need the internet; your lessons still work.
        </p>
      )}

      {GROUPS.map((group) => (
        <section key={group.id} aria-label={group.title} className="bento-card p-3">
          <div className="px-1 pb-1">
            <h3 className="text-sm font-bold text-slate-900">{group.title}</h3>
            <p className="text-[11px] text-slate-600">{group.note}</p>
          </div>
          <ul className="divide-y divide-slate-100">
            {group.items.map((item) => (
              <li key={item.url}>
                <a
                  href={item.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`block rounded-xl px-1 py-2.5 ${FOCUS_RING}`}
                >
                  <span className="flex items-start justify-between gap-2">
                    <span className="text-[13px] font-bold text-teal-900">{item.title}</span>
                    <ExternalLink className="mt-0.5 h-4 w-4 shrink-0 text-teal-800" aria-hidden="true" />
                  </span>
                  <span className="block text-[11px] font-semibold text-slate-600">{item.by}</span>
                  <span className="mt-1 block text-xs leading-relaxed text-slate-700">{item.about}</span>
                  <span className="mt-1.5 flex flex-wrap gap-1.5">
                    <span className={`${CHIP} bg-sky-100 text-sky-900`}>{item.level}</span>
                    {item.heavy && (
                      <span className={`${CHIP} bg-amber-100 text-amber-900`}>Uses much data</span>
                    )}
                    {item.account && (
                      <span className={`${CHIP} bg-slate-100 text-slate-700`}>Free account</span>
                    )}
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </section>
      ))}

      <p className="px-1 text-center text-[11px] leading-relaxed text-slate-600">
        Links collected in {CHECKED}. Prices and pages can change. NetLab NG is not connected with any
        of these sites.
      </p>
    </div>
  );
}
