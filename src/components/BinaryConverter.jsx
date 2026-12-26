import { useState } from 'react';
import {
  binaryToIpv4,
  binaryToOctet,
  ipv4ToBinary,
  octetToBinary
} from '../lib/subnetting.js';
import { BIT_WEIGHTS } from '../lib/constants.js';
import { FIELD, FOCUS_RING, HEADING, LABEL, META } from './ui.js';

export default function BinaryConverter() {
  const [octet, setOctet] = useState(192);
  const [octetBinInput, setOctetBinInput] = useState('11000000');
  const [ipText, setIpText] = useState('192.168.1.10');
  const [ipBinText, setIpBinText] = useState('11000000.10101000.00000001.00001010');
  const [ipError, setIpError] = useState('');

  const binString = octetToBinary(octet);

  const toggleOctetBit = (idx) => {
    const next = octet ^ BIT_WEIGHTS[idx];
    setOctet(next);
    setOctetBinInput(octetToBinary(next));
  };

  const handleDecimalChange = (raw) => {
    if (raw === '') {
      setOctet(0);
      setOctetBinInput('00000000');
      return;
    }
    const num = Number(raw);
    if (Number.isInteger(num) && num >= 0 && num <= 255) {
      setOctet(num);
      setOctetBinInput(octetToBinary(num));
    }
  };

  const handleOctetBinaryChange = (raw) => {
    const cleaned = raw.replace(/[^01]/g, '').slice(0, 8);
    setOctetBinInput(cleaned);
    if (cleaned.length > 0) {
      const val = binaryToOctet(cleaned);
      if (val !== null) setOctet(val);
    }
  };

  const handleIpChange = (raw) => {
    setIpText(raw);
    const bin = ipv4ToBinary(raw);
    if (bin === null) {
      setIpError('Enter a valid IPv4 address (e.g. 192.168.1.10).');
    } else {
      setIpBinText(bin);
      setIpError('');
    }
  };

  const handleIpBinaryChange = (raw) => {
    setIpBinText(raw);
    const ip = binaryToIpv4(raw);
    if (ip === null) {
      setIpError('Enter 32 binary bits (0s and 1s, dots optional).');
    } else {
      setIpText(ip);
      setIpError('');
    }
  };

  const activeWeights = BIT_WEIGHTS.filter((_, idx) => binString[idx] === '1');

  return (
    <div className="mx-auto max-w-xl space-y-6">
      <section aria-label="One octet" className="space-y-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className={HEADING}>One octet: 8 bits</h2>
            <p className={META}>Tap the bit values to see how they add up (0 to 255).</p>
          </div>
          <p className="shrink-0 font-mono text-2xl font-bold tabular-nums text-brand">{octet}</p>
        </div>

        <div className="grid grid-cols-4 gap-2 sm:grid-cols-8">
          {BIT_WEIGHTS.map((weight, idx) => {
            const isOn = binString[idx] === '1';
            return (
              <button
                key={weight}
                type="button"
                onClick={() => toggleOctetBit(idx)}
                aria-pressed={isOn}
                className={`flex h-16 flex-col items-center justify-center rounded-control ${FOCUS_RING} focus-visible:ring-offset-1 ${
                  isOn ? 'bit-net' : 'bit-off'
                }`}
              >
                <span className="font-mono text-xs font-semibold">{weight}</span>
                <span className="font-mono text-lg font-bold tabular-nums">{binString[idx]}</span>
              </button>
            );
          })}
        </div>

        <p className="panel-tint px-4 py-3 font-mono text-[13px]">
          Sum: {activeWeights.length > 0 ? activeWeights.join(' + ') : '0'} ={' '}
          <strong className="text-brand-dark">{octet}</strong>
        </p>

        <div className="grid grid-cols-2 gap-2">
          <div>
            <label htmlFor="octet-decimal" className={LABEL}>
              Decimal (0–255)
            </label>
            <input
              id="octet-decimal"
              type="number"
              min={0}
              max={255}
              value={octet}
              onChange={(e) => handleDecimalChange(e.target.value)}
              className={FIELD}
            />
          </div>
          <div>
            <label htmlFor="octet-binary" className={LABEL}>
              Binary (8 bits)
            </label>
            <input
              id="octet-binary"
              type="text"
              inputMode="numeric"
              spellCheck="false"
              value={octetBinInput}
              onChange={(e) => handleOctetBinaryChange(e.target.value)}
              className={FIELD}
            />
          </div>
        </div>
      </section>

      <section aria-label="Whole address" className="space-y-3 border-t border-line pt-5">
        <div>
          <h2 className={HEADING}>A whole IPv4 address</h2>
          <p className={META}>Change either box and the other follows.</p>
        </div>

        <div>
          <label htmlFor="full-ip-decimal" className={LABEL}>
            Dotted decimal
          </label>
          <input
            id="full-ip-decimal"
            type="text"
            inputMode="decimal"
            spellCheck="false"
            value={ipText}
            onChange={(e) => handleIpChange(e.target.value)}
            className={FIELD}
          />
        </div>

        <div>
          <label htmlFor="full-ip-binary" className={LABEL}>
            32-bit binary
          </label>
          {/* Two lines on a phone, so all 32 bits stay in view. */}
          <textarea
            id="full-ip-binary"
            rows={2}
            spellCheck="false"
            value={ipBinText}
            onChange={(e) => handleIpBinaryChange(e.target.value.replace(/\n/g, ''))}
            className={`${FIELD} resize-none break-all !text-[15px]`}
          />
        </div>

        {ipError && <p className="text-[13px] font-medium text-rose-700">{ipError}</p>}
      </section>

      <p className="border-t border-line pt-4 text-[13px] leading-relaxed">
        <strong>Study tip:</strong> an octet is at most{' '}
        <span className="font-mono font-bold">255</span> (all 8 bits on,{' '}
        <span className="font-mono font-bold">11111111</span>). The only values a mask octet can take
        are <span className="font-mono font-bold">0, 128, 192, 224, 240, 248, 252, 254, 255</span>.
      </p>
    </div>
  );
}
