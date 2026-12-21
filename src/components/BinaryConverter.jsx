import { useState } from 'react';
import {
  binaryToIpv4,
  binaryToOctet,
  ipv4ToBinary,
  octetToBinary
} from '../lib/subnetting.js';
import { BIT_WEIGHTS } from '../lib/constants.js';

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
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
      <section className="lg:col-span-7 bento-card p-4 sm:p-5 space-y-4">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h2 className="text-sm font-bold text-slate-900">
              8-Bit Octet Trainer
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Tap bit weights to see how powers of 2 build an octet (0–255).
            </p>
          </div>
          <div className="clay-pill-active px-3 py-1 font-mono text-sm font-bold tabular-nums text-white shrink-0">
            {octet}
          </div>
        </div>

        <div className="grid grid-cols-4 sm:grid-cols-8 gap-2">
          {BIT_WEIGHTS.map((weight, idx) => {
            const isOn = binString[idx] === '1';
            return (
              <button
                key={weight}
                type="button"
                onClick={() => toggleOctetBit(idx)}
                aria-pressed={isOn}
                className={`flex flex-col items-center rounded-2xl py-2.5 transition-all active:translate-y-px focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 focus-visible:ring-offset-1 ${
                  isOn ? 'clay-bit-net' : 'clay-bit-off hover:bg-slate-50'
                }`}
              >
                <span className={`font-mono text-[10px] font-semibold ${isOn ? 'text-teal-100' : 'text-slate-400'}`}>
                  {weight}
                </span>
                <span className="font-mono text-base font-bold mt-0.5 tabular-nums">
                  {binString[idx]}
                </span>
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label
              htmlFor="octet-decimal"
              className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1.5"
            >
              Decimal (0–255)
            </label>
            <input
              id="octet-decimal"
              type="number"
              min={0}
              max={255}
              value={octet}
              onChange={(e) => handleDecimalChange(e.target.value)}
              className="clay-input w-full px-3.5 py-2.5 font-mono text-sm font-semibold tabular-nums text-slate-900 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
            />
          </div>
          <div>
            <label
              htmlFor="octet-binary"
              className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1.5"
            >
              Binary (8 bits)
            </label>
            <input
              id="octet-binary"
              type="text"
              inputMode="numeric"
              spellCheck="false"
              value={octetBinInput}
              onChange={(e) => handleOctetBinaryChange(e.target.value)}
              className="clay-input w-full px-3.5 py-2.5 font-mono text-sm font-semibold tabular-nums text-slate-900 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
            />
          </div>
        </div>

        <div className="bento-card-mint px-3.5 py-2.5 font-mono text-xs text-slate-800">
          <span className="text-slate-500">Sum: </span>
          <span className="font-semibold">
            {activeWeights.length > 0 ? activeWeights.join(' + ') : '0'}
          </span>
          <span className="text-slate-500"> = </span>
          <strong className="text-teal-800 text-sm tabular-nums">{octet}</strong>
        </div>
      </section>

      <section className="lg:col-span-5 bento-card p-4 sm:p-5 flex flex-col justify-between gap-4">
        <div className="space-y-3.5">
          <div>
            <h2 className="text-sm font-bold text-slate-900">
              Full 32-Bit IPv4 Converter
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Convert between dotted-decimal IPv4 and 32-bit binary notation.
            </p>
          </div>

          <div>
            <label
              htmlFor="full-ip-decimal"
              className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1.5"
            >
              Dotted-Decimal IPv4
            </label>
            <input
              id="full-ip-decimal"
              type="text"
              inputMode="decimal"
              spellCheck="false"
              value={ipText}
              onChange={(e) => handleIpChange(e.target.value)}
              className="clay-input w-full px-3.5 py-2.5 font-mono text-sm font-semibold tabular-nums text-slate-900 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
            />
          </div>

          <div>
            <label
              htmlFor="full-ip-binary"
              className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1.5"
            >
              32-Bit Binary
            </label>
            <input
              id="full-ip-binary"
              type="text"
              spellCheck="false"
              value={ipBinText}
              onChange={(e) => handleIpBinaryChange(e.target.value)}
              className="clay-input w-full px-3.5 py-2.5 font-mono text-xs font-semibold tabular-nums text-slate-900 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
            />
          </div>

          {ipError && <p className="text-xs font-medium text-rose-700">{ipError}</p>}
        </div>

        <div className="bento-card-amber p-3 text-[11px] text-amber-950 leading-relaxed">
          <strong>Study tip:</strong> Every octet has a max value of{' '}
          <span className="font-mono font-bold">255</span> (all 8 bits ={' '}
          <span className="font-mono font-bold">11111111</span>). Notice how{' '}
          <span className="font-mono font-bold">128, 192, 224, 240, 248, 252, 254, 255</span>{' '}
          are the only valid mask octet values!
        </div>
      </section>
    </div>
  );
}
