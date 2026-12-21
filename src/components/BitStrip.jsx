import { BIT_WEIGHTS } from '../lib/constants.js';

export default function BitStrip({ bits, prefix, onToggleBit }) {
  const octets = [0, 1, 2, 3].map((octetIdx) =>
    bits.slice(octetIdx * 8, octetIdx * 8 + 8)
  );

  return (
    <section
      aria-label="32-bit IPv4 network and host bit strip"
      className="rounded-xl border border-slate-200 bg-white p-3 sm:p-4 shadow-sm"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
        <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-600">
          32-Bit Visual Strip
        </h2>
        <div className="flex items-center gap-3 text-xs">
          <span className="inline-flex items-center gap-1.5 text-slate-700">
            <span className="h-2.5 w-2.5 rounded-sm bg-teal-700" aria-hidden="true" />
            Network ({prefix}b)
          </span>
          <span className="inline-flex items-center gap-1.5 text-slate-700">
            <span className="h-2.5 w-2.5 rounded-sm bg-amber-200 border border-amber-400" aria-hidden="true" />
            Host ({32 - prefix}b)
          </span>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
        {octets.map((octetBits, octetIdx) => {
          const octetDecimal = octetBits.reduce(
            (acc, b, i) => acc + (b.bit === '1' ? BIT_WEIGHTS[i] : 0),
            0
          );
          return (
            <div
              key={octetIdx}
              className="rounded-lg border border-slate-200 bg-slate-50 p-2"
            >
              <div className="flex items-center justify-between text-[11px] text-slate-500 mb-1.5">
                <span>Octet {octetIdx + 1}</span>
                <span className="font-mono font-semibold text-slate-800">
                  {octetDecimal}
                </span>
              </div>
              <div className="grid grid-cols-8 gap-0.5">
                {octetBits.map((b) => {
                  const isNet = b.isNetwork;
                  const baseClass = isNet
                    ? 'bg-teal-700 text-white hover:bg-teal-800 border-teal-800'
                    : 'bg-amber-100 text-amber-950 hover:bg-amber-200 border-amber-300';
                  return (
                    <button
                      key={b.index}
                      type="button"
                      onClick={() => onToggleBit(b.index)}
                      title={`Bit ${b.index + 1} (${isNet ? 'Network' : 'Host'}, weight ${BIT_WEIGHTS[b.bitInOctet]}) — tap to flip`}
                      aria-label={`Bit ${b.index + 1}, ${isNet ? 'network' : 'host'}, value ${b.bit}`}
                      className={`h-7 rounded border font-mono text-xs font-semibold transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 ${baseClass}`}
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

      <p className="mt-2.5 text-[11px] text-slate-500">
        Tip: Tap any bit above to flip between 0 and 1 and watch the IPv4 address recalculate.
      </p>
    </section>
  );
}
