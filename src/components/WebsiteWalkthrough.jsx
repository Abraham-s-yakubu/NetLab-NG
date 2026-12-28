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
import { BODY, FOCUS_RING, HEADING, META, OUTLINE, PRIMARY, TITLE, segment } from './ui.js';

const NODE_ICONS = { phone: Smartphone, dns: BookOpen, server: Server };

function Node({ id, alignRight = false }) {
  const Icon = NODE_ICONS[id];
  return (
    <div className={`flex items-center gap-2 ${alignRight ? 'flex-row-reverse text-right' : ''}`}>
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-control border border-edge bg-white text-brand">
        <Icon className="h-4 w-4" aria-hidden="true" />
      </span>
      <span>
        <span className="block text-[13px] font-bold">{NODES[id].name}</span>
        <span className="block font-mono text-xs text-muted">{NODES[id].address}</span>
      </span>
    </div>
  );
}

/** The phone stays on the left; the other side is whoever it is talking to. */
function PacketDiagram({ step, replayCount }) {
  const outbound = step.from === 'phone';
  const peer = outbound ? step.to : step.from;

  return (
    <div className="well p-3 space-y-2.5">
      <div className="flex items-start justify-between gap-2">
        <Node id="phone" />
        <Node id={peer} alignRight />
      </div>
      <p className="sr-only">
        {step.chip} sent from {NODES[step.from].name} to {NODES[step.to].name}
      </p>
      <div className="relative h-9 overflow-hidden" aria-hidden="true">
        <div className="absolute inset-x-0 top-1/2 border-t-2 border-dashed border-edge" />
        {/* A new key restarts the animation. */}
        <div
          key={`${step.id}-${replayCount}`}
          className={`packet-mover absolute inset-y-0 left-0 ${
            outbound ? 'packet-outbound' : 'packet-inbound'
          }`}
        >
          <span
            className={`flex h-9 w-32 items-center justify-center gap-1 rounded-full font-mono text-xs font-bold text-white ${
              outbound ? 'bg-brand' : 'bg-brand-dark'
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
    <div className="mx-auto max-w-xl space-y-5">
      <section aria-label="Walkthrough" className="space-y-3">
        <div>
          <h2 className={TITLE}>What happens when you open a website</h2>
          <p className={`mt-1 flex items-center gap-1.5 ${META}`}>
            You type
            <span className="inline-flex items-center gap-1 font-mono font-semibold text-ink">
              <Lock className="h-3.5 w-3.5 text-brand" aria-hidden="true" />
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
                className={segment(active)}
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
            className={`${OUTLINE} flex-1`}
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back
          </button>
          <button
            type="button"
            onClick={() => setReplayCount(replayCount + 1)}
            aria-label="Replay animation"
            className={`motion-only btn-outline inline-flex h-12 w-12 shrink-0 items-center justify-center ${FOCUS_RING}`}
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => setIndex(isLast ? 0 : index + 1)}
            className={`${PRIMARY} flex-1`}
          >
            {isLast ? 'Start again' : 'Next'}
            <ArrowRight className="h-[18px] w-[18px]" aria-hidden="true" />
          </button>
        </div>
      </section>

      <section aria-live="polite" className="space-y-3">
        <p className="text-[13px] font-semibold text-brand">
          Step {index + 1} of {STEPS.length}: {phase.title}
        </p>
        <h3 className={HEADING}>{step.title}</h3>
        <div className="well px-3 py-2">
          <p className="break-words font-mono text-[13px] font-semibold">{step.message}</p>
          <p className="mt-0.5 text-xs text-muted">{step.detail}</p>
        </div>
        <p className={BODY}>{step.explanation}</p>
        <div className="panel-warn p-4">
          <h4 className="flex items-center gap-1.5 text-[13px] font-bold text-amber-900">
            <TriangleAlert className="h-4 w-4" aria-hidden="true" />
            What can go wrong here
          </h4>
          <p className={`mt-1 ${BODY}`}>{step.canGoWrong}</p>
        </div>
      </section>

      <section aria-label="Messages so far" className="border-t border-line pt-4">
        <h2 className={HEADING}>The conversation so far</h2>
        <ol className="mt-2 space-y-1">
          {STEPS.slice(0, index + 1).map((item, i) => (
            <li key={item.id}>
              <button
                type="button"
                onClick={() => setIndex(i)}
                aria-current={i === index ? 'step' : undefined}
                className={`flex min-h-11 w-full items-center gap-2 rounded-control border px-2 py-1.5 text-left ${FOCUS_RING} ${
                  i === index ? 'border-brand/30 bg-brand-tint' : 'border-transparent'
                }`}
              >
                <span className="w-5 shrink-0 font-mono text-xs text-muted">{i + 1}</span>
                <span className="shrink-0 font-mono text-sm font-bold text-brand">
                  {item.from === 'phone' ? (
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                  )}
                  <span className="sr-only">{item.from === 'phone' ? 'Sent' : 'Received'}</span>
                </span>
                <span className="min-w-0 break-words font-mono text-xs font-semibold">
                  {item.message}
                </span>
              </button>
            </li>
          ))}
        </ol>
      </section>

      <p className={META}>
        Simplified: your router and provider also pass these messages along. Many sites now use
        HTTP/3, which runs over QUIC (UDP) and sets up the connection and encryption together.
      </p>
    </div>
  );
}
