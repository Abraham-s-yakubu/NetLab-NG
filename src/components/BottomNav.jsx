import { BookOpen, Calculator, ChartNoAxesColumn, GraduationCap, Target } from 'lucide-react';
import { SECTIONS } from '../lib/navigation.js';

const ICONS = {
  learn: GraduationCap,
  practice: Target,
  tools: Calculator,
  reference: BookOpen,
  progress: ChartNoAxesColumn
};

/** The five sections, fixed within thumb reach at the bottom of the screen. */
export default function BottomNav({ active, onSelect }) {
  return (
    <nav aria-label="Primary sections" className="bottom-nav fixed inset-x-0 bottom-0 z-30 px-3">
      <ul className="bento-card mx-auto grid max-w-md grid-cols-5 gap-0.5 p-1.5">
        {SECTIONS.map((section) => {
          const Icon = ICONS[section.id];
          const current = section.id === active;
          return (
            <li key={section.id}>
              <button
                type="button"
                onClick={() => onSelect(section)}
                aria-current={current ? 'page' : undefined}
                className={`flex min-h-14 w-full flex-col items-center justify-center gap-0.5 rounded-2xl text-[11px] font-bold transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 ${
                  current ? 'text-teal-900' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <span
                  className={`flex h-7 w-12 items-center justify-center rounded-full transition-colors ${
                    current ? 'clay-pill-active text-white' : ''
                  }`}
                >
                  <Icon className="h-4 w-4" aria-hidden="true" />
                </span>
                {section.label}
              </button>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
