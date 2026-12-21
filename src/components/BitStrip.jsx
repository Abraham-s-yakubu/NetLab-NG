import { BIT_WEIGHTS } from '../lib/constants.js';

export default function BitStrip({ bits, prefix, onToggleBit }) {
  const octets = [0, 1, 2, 3].map((octetIdx) =>
    bits.slice(octetIdx * 8, octetIdx * 8 + 8)
  );

  return (
    <section
      aria-label="32-bit IPv4 network and host bit strip"
      className="bento-card p-4 sm:p-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3.5">
        <div>
          <h2 className="text-xs font-bold uppercase tracking-wider text-slate-700">
            32-Bit Visual Strip
          </h2>
          <p className="text-[11px] text-slate-500 mt-0.5">
            Tap any bit to flip 0 / 1 and recalculate live.
          </p>
        </div>
        <div className="flex items-center gap-2 text-[11px] font-semibold">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-teal-50 border border-teal-200/80 px-2.5 py-1 text-teal-900">
            <span className="h-2.5 w-2.5 rounded-full clay-bit-net" aria-hidden="true" />
            Network {prefix}b
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 border border-amber-200/90 px-2.5 py-1 text-amber-900">
            <span className="h-2.5 w-2.5 rounded-full clay-bit-host" aria-hidden="true" />
            Host {32 - prefix}b
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 min-[400px]:grid-cols-2 lg:grid-cols-4 gap-2.5">
        {octets.map((octetBits, octetIdx) => {
          const octetDecimal = octetBits.reduce(
            (acc, b, i) => acc + (b.bit === '1' ? BIT_WEIGHTS[i] : 0),
            0
          );
          return (
            <div
              key={octetIdx}
              className="clay-well p-2.5"
            >
              <div className="flex items-center justify-between text-[11px] mb-2">
                <span className="font-semibold text-slate-500">Octet {octetIdx + 1}</span>
                <span className="font-mono font-bold tabular-nums text-slate-900 bg-white/80 rounded-full px-2 py-0.5 border border-slate-200/70">
                  {octetDecimal}
                </span>
              </div>
              <div className="grid grid-cols-8 gap-[3px]">
                {octetBits.map((b) => {
                  const isNet = b.isNetwork;
                  const bitClass = isNet
                    ? 'clay-bit-net hover:brightness-105'
                    : 'clay-bit-host hover:brightness-95';
                  return (
                    <button
                      key={b.index}
                      type="button"
                      onClick={() => onToggleBit(b.index)}
                      title={`Bit ${b.index + 1} (${isNet ? 'Network' : 'Host'}, weight ${BIT_WEIGHTS[b.bitInOctet]}) — tap to flip`}
                      aria-label={`Bit ${b.index + 1}, ${isNet ? 'network' : 'host'}, value ${b.bit}`}
                      className={`h-8 min-w-0 rounded-[7px] font-mono text-[11px] font-bold transition-transform active:translate-y-px focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 focus-visible:ring-offset-1 ${bitClass}`}
                    >
                      {b.bit}
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
