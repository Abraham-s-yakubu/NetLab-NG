import { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Lock,
  RotateCcw,
  Server,
  Smartphone,
  TriangleAlert
} from 'lucide-react';
import {
  NODES,
  PHASES,
  SITE_HOST,
  STEPS,
  firstStepOfPhase
} from '../lib/websiteWalkthrough.js';

const NODE_ICONS = { phone: Smartphone, dns: BookOpen, server: Server };

const FOCUS_RING = 'focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-600';

function Node({ id, alignRight = false }) {
  const Icon = NODE_ICONS[id];
  return (
    <div className={`flex items-center gap-2 ${alignRight ? 'flex-row-reverse text-right' : ''}`}>
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white border border-slate-200 text-teal-800">
        <Icon className="h-4 w-4" aria-hidden="true" />
      </span>
      <span>
        <span className="block text-xs font-bold text-slate-900">{NODES[id].name}</span>
        <span className="block font-mono text-[10px] text-slate-500">{NODES[id].address}</span>
      </span>
    </div>
  );
}

/** The phone stays on the left; the other side is whoever it is talking to. */
function PacketDiagram({ step, replayCount }) {
  const outbound = step.from === 'phone';
  const peer = outbound ? step.to : step.from;

  return (
    <div className="clay-well p-3 space-y-2.5">
      <div className="flex items-start justify-between gap-2">
        <Node id="phone" />
        <Node id={peer} alignRight />
      </div>
      <p className="sr-only">
        {step.chip} sent from {NODES[step.from].name} to {NODES[step.to].name}
      </p>
      <div className="relative h-9 overflow-hidden" aria-hidden="true">
        <div className="absolute inset-x-0 top-1/2 border-t-2 border-dashed border-slate-300" />
        {/* A new key restarts the animation. */}
        <div
          key={`${step.id}-${replayCount}`}
          className={`packet-mover absolute inset-y-0 left-0 ${
            outbound ? 'packet-outbound' : 'packet-inbound'
          }`}
        >
          <span
            className={`flex h-9 w-32 items-center justify-center gap-1 rounded-full font-mono text-[11px] font-bold text-white ${
              outbound ? 'bg-teal-700' : 'bg-sky-700'
            }`}
          >
            {!outbound && <ArrowLeft className="h-3 w-3" />}
            {step.encrypted && <Lock className="h-3 w-3" />}
            {step.chip}
            {outbound && <ArrowRight className="h-3 w-3" />}
          </span>
        </div>
      </div>
    </div>
  );
}

export default function WebsiteWalkthrough() {
  const [index, setIndex] = useState(0);
  const [replayCount, setReplayCount] = useState(0);
  const step = STEPS[index];
  const phase = PHASES.find((item) => item.id === step.phase);
  const isLast = index === STEPS.length - 1;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
      <div className="lg:col-span-7 space-y-4">
        <section aria-label="Walkthrough" className="bento-card p-4 sm:p-5 space-y-3">
          <div>
            <h2 className="text-sm font-bold text-slate-900">
              What happens when you open a website
            </h2>
            <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-600">
              You type
              <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 border border-slate-200 px-2 py-0.5 font-mono text-[11px] font-semibold text-slate-800">
                <Lock className="h-3 w-3 text-teal-700" aria-hidden="true" />
                {SITE_HOST}
              </span>
            </p>
          </div>

          <div className="grid grid-cols-4 gap-1.5" aria-label="Jump to a stage" role="group">
            {PHASES.map((item) => {
              const active = item.id === step.phase;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setIndex(firstStepOfPhase(item.id))}
                  aria-pressed={active}
                  className={`min-h-11 text-xs font-bold ${FOCUS_RING} ${
                    active ? 'clay-pill-active text-white' : 'clay-pill text-slate-700'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>

          <PacketDiagram step={step} replayCount={replayCount} />

          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setIndex(index - 1)}
              disabled={index === 0}
              className={`clay-pill min-h-11 flex-1 inline-flex items-center justify-center gap-1.5 text-xs font-semibold text-slate-700 disabled:opacity-40 ${FOCUS_RING}`}
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              Back
            </button>
            <button
              type="button"
              onClick={() => setReplayCount(replayCount + 1)}
              aria-label="Replay animation"
              className={`motion-only clay-pill h-11 w-11 shrink-0 inline-flex items-center justify-center text-slate-700 ${FOCUS_RING}`}
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => setIndex(isLast ? 0 : index + 1)}
              className={`clay-pill-active min-h-11 flex-1 inline-flex items-center justify-center gap-1.5 text-xs font-bold text-white ${FOCUS_RING}`}
            >
              {isLast ? 'Start again' : 'Next'}
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </section>

        <section aria-live="polite" className="bento-card p-4 sm:p-5 space-y-3">
          <p className="text-[11px] font-bold uppercase tracking-wider text-teal-800">
            Step {index + 1} of {STEPS.length}: {phase.title}
          </p>
          <h3 className="text-sm font-bold text-slate-900">{step.title}</h3>
          <div className="clay-well px-3 py-2">
            <p className="font-mono text-xs font-semibold text-slate-900 break-words">
              {step.message}
            </p>
            <p className="mt-0.5 text-[11px] text-slate-500">{step.detail}</p>
          </div>
          <p className="text-[13px] leading-relaxed text-slate-700">{step.explanation}</p>
          <div className="bento-card-amber p-3.5">
            <h4 className="flex items-center gap-1.5 text-xs font-bold text-amber-900">
              <TriangleAlert className="h-3.5 w-3.5" aria-hidden="true" />
              What can go wrong here
            </h4>
            <p className="mt-1 text-[13px] leading-relaxed text-slate-800">{step.canGoWrong}</p>
          </div>
        </section>
      </div>

      <div className="lg:col-span-5 space-y-4">
        <section aria-label="Messages so far" className="bento-card p-4 sm:p-5">
          <h2 className="text-xs font-bold uppercase tracking-wider text-slate-700">
            The conversation so far
          </h2>
          <ol className="mt-2 space-y-1">
            {STEPS.slice(0, index + 1).map((item, i) => (
              <li key={item.id}>
                <button
                  type="button"
                  onClick={() => setIndex(i)}
                  aria-current={i === index ? 'step' : undefined}
                  className={`flex min-h-11 w-full items-center gap-2 rounded-xl px-2.5 py-1.5 text-left ${FOCUS_RING} ${
                    i === index ? 'bg-teal-50 border border-teal-200' : 'border border-transparent'
                  }`}
                >
                  <span className="w-5 shrink-0 font-mono text-[11px] text-slate-500">{i + 1}</span>
                  <span className="shrink-0 font-mono text-sm font-bold text-teal-800">
                    <span aria-hidden="true">{item.from === 'phone' ? '→' : '←'}</span>
                    <span className="sr-only">
                      {item.from === 'phone' ? 'Sent' : 'Received'}
                    </span>
                  </span>
                  <span className="min-w-0 break-words font-mono text-[11px] font-semibold text-slate-800">
                    {item.message}
                  </span>
                </button>
              </li>
            ))}
          </ol>
        </section>

        <p className="px-2 text-[11px] leading-relaxed text-slate-500">
          Simplified: your router and provider also pass these messages along. Many sites now use
          HTTP/3, which runs over QUIC (UDP) and sets up the connection and encryption together.
        </p>
      </div>
    </div>
  );
}
