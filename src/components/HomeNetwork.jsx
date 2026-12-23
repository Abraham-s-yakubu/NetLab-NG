import { Fragment, useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, Pause, Play, RadioTower, Router, Server, Smartphone } from 'lucide-react';
import { HOPS, LINKS, PARTS, hopRoute } from '../lib/homeNetwork.js';

const ICONS = { phone: Smartphone, router: Router, provider: RadioTower, website: Server };

// Long enough to read a step before the next one.
const PLAY_DELAY = 4500;

const FOCUS_RING = 'focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-600';
const PRIMARY = `clay-pill-active inline-flex min-h-11 items-center gap-1.5 px-4 text-xs font-bold text-white ${FOCUS_RING}`;
const SECONDARY = `clay-pill inline-flex min-h-11 items-center gap-1.5 px-4 text-xs font-semibold text-slate-700 disabled:opacity-50 ${FOCUS_RING}`;

/** The dashed line between two parts, with the data on it during a hop. */
function Link({ label, outbound, hopKey }) {
  const active = outbound !== undefined;
  return (
    <span className="relative mt-6 min-w-0 flex-1" aria-hidden="true">
      <span
        className={`block border-t-2 border-dashed ${active ? 'border-teal-600' : 'border-slate-300'}`}
      />
      {active && (
        // A new key restarts the movement.
        <span
          key={hopKey}
          className={`absolute -top-[5px] left-0 block w-[calc(100%-0.75rem)] ${outbound ? 'packet-outbound' : 'packet-inbound'}`}
        >
          <span className="block h-3 w-3 rounded-full bg-amber-500 ring-2 ring-white" />
        </span>
      )}
      <span className="mt-2 hidden justify-center whitespace-nowrap text-[10px] font-semibold text-slate-500 min-[360px]:flex">
        {label}
      </span>
    </span>
  );
}

export default function HomeNetwork() {
  const [selected, setSelected] = useState('phone');
  const [hopIndex, setHopIndex] = useState(null);
  const [playing, setPlaying] = useState(false);
  const hop = HOPS[hopIndex];
  const route = hop && hopRoute(hop);
  const part = PARTS.find((item) => item.id === selected);
  const isLast = hopIndex === HOPS.length - 1;

  useEffect(() => {
    if (!playing) return undefined;
    if (isLast) {
      setPlaying(false);
      return undefined;
    }
    const timer = setTimeout(() => setHopIndex(hopIndex + 1), PLAY_DELAY);
    return () => clearTimeout(timer);
  }, [playing, hopIndex, isLast]);

  const choose = (id) => {
    setSelected(id);
    setHopIndex(null);
    setPlaying(false);
  };

  const goTo = (index) => {
    setHopIndex(index);
    setPlaying(false);
  };

  const togglePlay = () => {
    if (isLast) setHopIndex(0);
    setPlaying(!playing);
  };

  return (
    <div className="mx-auto max-w-xl space-y-3">
      <section aria-label="Network diagram" className="bento-card p-3 space-y-3">
        <div className="px-1">
          <h2 className="text-sm font-bold text-slate-900">A home network</h2>
          <p className="text-xs text-slate-600">Tap a part to see what it does.</p>
        </div>

        <div className="flex items-start">
          {PARTS.map((item, index) => {
            const Icon = ICONS[item.id];
            const involved = hop ? item.id === hop.from || item.id === hop.to : item.id === selected;
            return (
              <Fragment key={item.id}>
                {index > 0 && (
                  <Link
                    label={LINKS[index - 1]}
                    outbound={route?.link === index - 1 ? route.outbound : undefined}
                    hopKey={hopIndex}
                  />
                )}
                <button
                  type="button"
                  onClick={() => choose(item.id)}
                  aria-pressed={!hop && item.id === selected}
                  className={`flex w-14 shrink-0 flex-col items-center gap-1 rounded-2xl py-1 ${FOCUS_RING}`}
                >
                  <span
                    className={`flex h-11 w-11 items-center justify-center rounded-2xl border ${
                      involved
                        ? 'clay-bit-net'
                        : 'border-slate-200 bg-white text-teal-800'
                    }`}
                  >
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <span className="text-[11px] font-bold text-slate-800">{item.label}</span>
                </button>
              </Fragment>
            );
          })}
        </div>
      </section>

      {hop ? (
        <section aria-label="Data on its way" className="bento-card p-4 space-y-3">
          <div aria-live="polite" className="space-y-2">
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
              Step {hopIndex + 1} of {HOPS.length} · {route.outbound ? 'Request' : 'Reply'}
            </p>
            <h3 className="text-sm font-bold text-slate-900">{hop.title}</h3>
            <p className="text-[13px] leading-relaxed text-slate-800">{hop.text}</p>
            <dl className="clay-well grid grid-cols-[auto,1fr] gap-x-3 gap-y-0.5 px-3 py-2 text-xs">
              <dt className="font-semibold text-slate-600">From</dt>
              <dd className="font-mono font-bold text-slate-900">{hop.source}</dd>
              <dt className="font-semibold text-slate-600">To</dt>
              <dd className="font-mono font-bold text-slate-900">{hop.destination}</dd>
            </dl>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => goTo(hopIndex - 1)}
              disabled={hopIndex === 0}
              className={SECONDARY}
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              Back
            </button>
            {isLast ? (
              <button type="button" onClick={() => choose('phone')} className={PRIMARY}>
                Done
              </button>
            ) : (
              <button type="button" onClick={() => goTo(hopIndex + 1)} className={PRIMARY}>
                Next
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            )}
            <button type="button" onClick={togglePlay} className={SECONDARY}>
              {playing ? (
                <Pause className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                <Play className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              {playing ? 'Pause' : 'Play'}
            </button>
          </div>
        </section>
      ) : (
        <>
          <section aria-label="About this part" aria-live="polite" className="bento-card p-4 space-y-2">
            <h3 className="text-sm font-bold text-slate-900">{part.name}</h3>
            <p className="font-mono text-[11px] font-semibold text-teal-800">{part.address}</p>
            <p className="text-[13px] leading-relaxed text-slate-800">{part.does}</p>
            <p className="bento-card-amber px-3 py-2 text-xs leading-relaxed text-slate-800">
              <strong className="text-amber-900">If it goes wrong: </strong>
              {part.fails}
            </p>
          </section>
          <div className="text-center">
            <button
              type="button"
              onClick={() => {
                setHopIndex(0);
                setPlaying(true);
              }}
              className={PRIMARY}
            >
              <Play className="h-3.5 w-3.5" aria-hidden="true" />
              Watch a website request
            </button>
          </div>
        </>
      )}

      <p className="px-2 text-center text-[11px] leading-relaxed text-slate-600">
        Simplified: a real trip passes many more routers, and some providers change the address
        again. On mobile data there is no home router.
      </p>
    </div>
  );
}
