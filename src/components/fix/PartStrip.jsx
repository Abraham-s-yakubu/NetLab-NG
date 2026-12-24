import { Fragment } from 'react';
import { Check, Laptop, RadioTower, Router, Server, Smartphone, TriangleAlert } from 'lucide-react';
import { STORY_PARTS } from '../../lib/stories.js';

const ICONS = { phone: Smartphone, laptop: Laptop, router: Router, provider: RadioTower, website: Server };

const LOOK = {
  ok: { box: 'clay-bit-net', said: 'working', Badge: Check, badge: 'bg-teal-700' },
  fault: {
    box: 'border-2 border-amber-500 bg-amber-100 text-amber-900',
    said: 'the problem is here',
    Badge: TriangleAlert,
    badge: 'bg-amber-600'
  },
  unknown: { box: 'border border-slate-200 bg-white text-slate-500', said: 'not checked yet' }
};

/** The four parts of the network, filling in as the learner narrows it down. */
export default function PartStrip({ device, marks }) {
  return (
    <ul aria-label="What you know so far" className="flex items-start">
      {STORY_PARTS.map((part, index) => {
        const Icon = ICONS[part.id === 'device' ? device : part.id];
        const { box, said, Badge, badge } = LOOK[marks[part.id] ?? 'unknown'];
        return (
          <Fragment key={part.id}>
            {index > 0 && (
              <li aria-hidden="true" className="mt-[22px] min-w-0 flex-1 border-t-2 border-dashed border-slate-300" />
            )}
            <li className="flex w-14 shrink-0 flex-col items-center gap-1">
              {/* A new key when the mark changes replays the pop. */}
              <span
                key={said}
                className={`pop-in relative flex h-11 w-11 items-center justify-center rounded-2xl ${box}`}
              >
                <Icon className="h-5 w-5" aria-hidden="true" />
                {Badge && (
                  <span
                    className={`absolute -right-1.5 -top-1.5 flex h-4 w-4 items-center justify-center rounded-full text-white ${badge}`}
                  >
                    <Badge className="h-2.5 w-2.5" aria-hidden="true" />
                  </span>
                )}
              </span>
              <span className="text-[11px] font-bold text-slate-800">{part.label}</span>
              <span className="sr-only">: {said}</span>
            </li>
          </Fragment>
        );
      })}
    </ul>
  );
}
