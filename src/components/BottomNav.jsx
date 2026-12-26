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
    <nav
      aria-label="Primary sections"
      className="bottom-nav fixed inset-x-0 bottom-0 z-30 border-t border-line bg-white"
    >
      <ul className="mx-auto grid max-w-md grid-cols-5">
        {SECTIONS.map((section) => {
          const Icon = ICONS[section.id];
          const current = section.id === active;
          return (
            <li key={section.id}>
              <button
                type="button"
                onClick={() => onSelect(section)}
                aria-current={current ? 'page' : undefined}
                className={`flex min-h-16 w-full flex-col items-center justify-center gap-1 border-t-[3px] text-xs font-semibold focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-brand ${
                  current ? 'border-brand text-brand' : 'border-transparent text-muted'
                }`}
              >
                <Icon className="h-[22px] w-[22px]" aria-hidden="true" />
                {section.label}
              </button>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
