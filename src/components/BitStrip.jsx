import { BIT_WEIGHTS } from '../lib/constants.js';
import { FOCUS_RING, HEADING, META } from './ui.js';

export default function BitStrip({ bits, prefix, onToggleBit }) {
  const octets = [0, 1, 2, 3].map((octetIdx) =>
    bits.slice(octetIdx * 8, octetIdx * 8 + 8)
  );

  return (
    <section aria-label="32-bit IPv4 network and host bit strip" className="space-y-3">
      <div>
        <h2 className={HEADING}>All 32 bits</h2>
        <p className={META}>Tap any bit to flip it between 0 and 1.</p>
        <p className="mt-1.5 flex flex-wrap gap-x-4 text-[13px] font-semibold">
          <span className="inline-flex items-center gap-1.5">
            <span className="bit-net h-3 w-3 rounded-sm" aria-hidden="true" />
            Network: {prefix} bits
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="bit-host h-3 w-3 rounded-sm" aria-hidden="true" />
            Host: {32 - prefix} bits
          </span>
        </p>
      </div>

      {/* One octet to a row on phones, so each bit is wide enough to tap. */}
      <div className="space-y-2">
        {octets.map((octetBits, octetIdx) => {
          const octetDecimal = octetBits.reduce(
            (acc, b, i) => acc + (b.bit === '1' ? BIT_WEIGHTS[i] : 0),
            0
          );
          return (
            <div key={octetIdx}>
              <div className="mb-1 flex items-center justify-between text-xs">
                <span className="text-muted">Octet {octetIdx + 1}</span>
                <span className="font-mono font-bold tabular-nums">{octetDecimal}</span>
              </div>
              <div className="grid grid-cols-8 gap-1">
                {octetBits.map((b) => {
                  const isNet = b.isNetwork;
                  return (
                    <button
                      key={b.index}
                      type="button"
                      onClick={() => onToggleBit(b.index)}
                      title={`Bit ${b.index + 1} (${isNet ? 'Network' : 'Host'}, weight ${BIT_WEIGHTS[b.bitInOctet]}) — tap to flip`}
                      aria-label={`Bit ${b.index + 1}, ${isNet ? 'network' : 'host'}, value ${b.bit}`}
                      className={`h-11 min-w-0 rounded-md font-mono text-sm font-bold ${FOCUS_RING} focus-visible:ring-offset-1 ${
                        isNet ? 'bit-net' : 'bit-host'
                      }`}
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
