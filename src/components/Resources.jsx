import { ExternalLink } from 'lucide-react';
import { CHECKED, GROUPS } from '../lib/resources.js';
import { BODY, FOCUS_RING, HEADING, META, TITLE } from './ui.js';

/** Links to free courses, practice and reading elsewhere on the web. */
export default function Resources({ isOnline }) {
  return (
    <div className="mx-auto max-w-xl space-y-6">
      <div className="space-y-1">
        <h2 className={TITLE}>Free resources</h2>
        <p className={BODY}>
          Good places to go further. They open outside NetLab NG, and they are not part of it.
        </p>
      </div>

      {!isOnline && (
        <p role="status" className="panel-warn px-4 py-3 text-[13px] font-semibold text-amber-900">
          You are offline. These links need the internet; your lessons still work.
        </p>
      )}

      {GROUPS.map((group) => (
        <section key={group.id} aria-label={group.title}>
          <h3 className={HEADING}>{group.title}</h3>
          <p className={META}>{group.note}</p>
          <ul className="mt-2 divide-y divide-line border-y border-line">
            {group.items.map((item) => (
              <li key={item.url}>
                <a
                  href={item.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`block rounded-control py-3 ${FOCUS_RING}`}
                >
                  <span className="flex items-start justify-between gap-2">
                    <span className="text-[15px] font-bold leading-snug text-brand-dark">
                      {item.title}
                    </span>
                    <ExternalLink className="mt-0.5 h-4 w-4 shrink-0 text-brand" aria-hidden="true" />
                  </span>
                  <span className={`block ${META}`}>{item.by}</span>
                  <span className="mt-1 block text-[13px] leading-relaxed">{item.about}</span>
                  <span className="mt-1 block text-xs font-semibold text-muted">
                    {[item.level, item.heavy && 'Uses much data', item.account && 'Free account']
                      .filter(Boolean)
                      .join(' · ')}
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </section>
      ))}

      <p className={META}>
        Links collected in {CHECKED}. Prices and pages can change. NetLab NG is not connected with any
        of these sites.
      </p>
    </div>
  );
}
