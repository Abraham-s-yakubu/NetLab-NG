import { Fragment, useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, Pause, Play, RadioTower, Router, Server, Smartphone } from 'lucide-react';
import { HOPS, LINKS, PARTS, hopRoute } from '../lib/homeNetwork.js';
import { BODY, FOCUS_RING, HEADING, META, OUTLINE, PRIMARY, TITLE } from './ui.js';

const ICONS = { phone: Smartphone, router: Router, provider: RadioTower, website: Server };

// Long enough to read a step before the next one.
const PLAY_DELAY = 4500;

/** The dashed line between two parts, with the data on it during a hop. */
function Link({ label, outbound, hopKey }) {
  const active = outbound !== undefined;
  return (
    <span className="relative mt-6 min-w-0 flex-1" aria-hidden="true">
      <span
        className={`block border-t-2 border-dashed ${active ? 'border-brand' : 'border-edge'}`}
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
      <span className="mt-2 hidden justify-center whitespace-nowrap text-xs text-muted min-[400px]:flex">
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
    <div className="mx-auto max-w-xl space-y-4">
      <div>
        <h2 className={TITLE}>A home network</h2>
        <p className={`mt-1 ${META}`}>Tap a part to see what it does.</p>
      </div>

      <section aria-label="Network diagram" className="flex items-start border-y border-line py-3">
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
                className={`flex w-16 shrink-0 flex-col items-center gap-1 rounded-control py-1 ${FOCUS_RING}`}
              >
                <span
                  className={`flex h-11 w-11 items-center justify-center rounded-control border ${
                    involved ? 'bit-net' : 'border-edge bg-white text-brand'
                  }`}
                >
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <span className="text-[13px] font-bold">{item.label}</span>
              </button>
            </Fragment>
          );
        })}
      </section>

      {hop ? (
        <section aria-label="Data on its way" className="space-y-3">
          <div aria-live="polite" className="space-y-2">
            <p className="text-[13px] font-semibold text-brand">
              Step {hopIndex + 1} of {HOPS.length} · {route.outbound ? 'Request' : 'Reply'}
            </p>
            <h3 className={HEADING}>{hop.title}</h3>
            <p className={BODY}>{hop.text}</p>
            <dl className="well grid grid-cols-[auto,1fr] gap-x-3 gap-y-0.5 px-3 py-2 text-[13px]">
              <dt className="text-muted">From</dt>
              <dd className="font-mono font-bold">{hop.source}</dd>
              <dt className="text-muted">To</dt>
              <dd className="font-mono font-bold">{hop.destination}</dd>
            </dl>
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => goTo(hopIndex - 1)}
              disabled={hopIndex === 0}
              className={OUTLINE}
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Back
            </button>
            {isLast ? (
              <button type="button" onClick={() => choose('phone')} className={`${PRIMARY} flex-1`}>
                Done
              </button>
            ) : (
              <button type="button" onClick={() => goTo(hopIndex + 1)} className={`${PRIMARY} flex-1`}>
                Next
                <ArrowRight className="h-[18px] w-[18px]" aria-hidden="true" />
              </button>
            )}
            <button type="button" onClick={togglePlay} className={OUTLINE}>
              {playing ? (
                <Pause className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Play className="h-4 w-4" aria-hidden="true" />
              )}
              {playing ? 'Pause' : 'Play'}
            </button>
          </div>
        </section>
      ) : (
        <>
          <section aria-label="About this part" aria-live="polite" className="space-y-2">
            <h3 className={HEADING}>{part.name}</h3>
            <p className="font-mono text-[13px] font-semibold text-brand">{part.address}</p>
            <p className={BODY}>{part.does}</p>
            <p className="panel-warn px-4 py-3 text-[13px] leading-relaxed">
              <strong className="text-amber-900">If it goes wrong: </strong>
              {part.fails}
            </p>
          </section>
          <button
            type="button"
            onClick={() => {
              setHopIndex(0);
              setPlaying(true);
            }}
            className={`${PRIMARY} w-full`}
          >
            <Play className="h-[18px] w-[18px]" aria-hidden="true" />
            Watch a website request
          </button>
        </>
      )}

      <p className={META}>
        Simplified: a real trip passes many more routers, and some providers change the address
        again. On mobile data there is no home router.
      </p>
    </div>
  );
}
