import { useState, useMemo } from 'react';
import { Check, Copy, Info, Minus, Plus } from 'lucide-react';
import {
  calculateSubnet,
  formatIpv4,
  maskToPrefix,
  parseCidr,
  parseIpv4,
  prefixToMaskInt
} from '../lib/subnetting.js';
import { CIDR_PRESETS } from '../lib/constants.js';
import BitStrip from './BitStrip.jsx';

function CopyButton({ value, label, tone = 'light' }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(String(value));
      setCopied(true);
      setTimeout(() => setCopied(false), 1400);
    } catch {
      // Clipboard API may be unavailable in some contexts
    }
  };

  const classes =
    tone === 'hero'
      ? 'inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/15 text-white border border-white/25 hover:bg-white/25 focus:outline-none focus-visible:ring-2 focus-visible:ring-white'
      : 'clay-control inline-flex h-8 w-8 shrink-0 items-center justify-center text-slate-500 hover:text-teal-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-600';

  return (
    <button
      type="button"
      onClick={handleCopy}
      aria-label={`Copy ${label}`}
      className={classes}
    >
      {copied ? (
        <Check
          className={`h-3.5 w-3.5 ${tone === 'hero' ? 'text-teal-100' : 'text-teal-700'}`}
          aria-hidden="true"
        />
      ) : (
        <Copy className="h-3.5 w-3.5" aria-hidden="true" />
      )}
    </button>
  );
}

export default function CidrCalculator() {
  const [ipInput, setIpInput] = useState('192.168.10.130');
  const [prefix, setPrefix] = useState(25);
  const [maskInput, setMaskInput] = useState('255.255.255.128');
  const [maskError, setMaskError] = useState('');

  const parsedIp = useMemo(() => parseIpv4(ipInput), [ipInput]);
  const subnet = useMemo(() => {
    if (parsedIp === null) return null;
    return calculateSubnet(ipInput, prefix);
  }, [ipInput, parsedIp, prefix]);

  const handleIpChange = (raw) => {
    if (raw.includes('/')) {
      const cidr = parseCidr(raw);
      if (cidr) {
        setIpInput(cidr.ip);
        updatePrefix(cidr.prefix);
        return;
      }
    }
    setIpInput(raw);
  };

  const updatePrefix = (nextPrefix) => {
    const clamped = Math.max(0, Math.min(32, nextPrefix));
    setPrefix(clamped);
    setMaskInput(formatIpv4(prefixToMaskInt(clamped)));
    setMaskError('');
  };

  const handleMaskChange = (raw) => {
    setMaskInput(raw);
    const detected = maskToPrefix(raw);
    if (detected === null) {
      setMaskError('Enter a valid contiguous subnet mask (e.g. 255.255.255.0).');
    } else {
      setPrefix(detected);
      setMaskError('');
    }
  };

  const handleToggleBit = (bitIndex) => {
    if (parsedIp === null) return;
    const bitMask = (1 << (31 - bitIndex)) >>> 0;
    const nextIpInt = (parsedIp ^ bitMask) >>> 0;
    setIpInput(formatIpv4(nextIpInt));
  };

  const applyPreset = (preset) => {
    setIpInput(preset.ip);
    updatePrefix(preset.prefix);
  };

  const isActivePreset = (preset) =>
    parsedIp !== null && ipInput.trim() === preset.ip && prefix === preset.prefix;

  return (
    <div className="space-y-4">
      {/* Row 1: Asymmetric Bento Hero + Inputs */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        {/* Controls Bento Card */}
        <section className="lg:col-span-7 bento-card p-4 sm:p-5 flex flex-col justify-between gap-4">
          <div className="space-y-3.5">
            <div className="flex flex-wrap gap-1.5" aria-label="Quick example addresses">
              {CIDR_PRESETS.map((preset) => {
                const active = isActivePreset(preset);
                return (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={() => applyPreset(preset)}
                    className={`px-2.5 py-1 font-mono text-[11px] font-semibold transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 ${
                      active
                        ? 'clay-pill-active text-white'
                        : 'clay-pill text-slate-700 hover:text-teal-900'
                    }`}
                  >
                    {preset.label}
                  </button>
                );
              })}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="cidr-ip-input"
                  className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1.5"
                >
                  IPv4 Address (or CIDR)
                </label>
                <input
                  id="cidr-ip-input"
                  type="text"
                  inputMode="decimal"
                  spellCheck="false"
                  autoComplete="off"
                  value={ipInput}
                  onChange={(e) => handleIpChange(e.target.value)}
                  placeholder="e.g. 192.168.10.130"
                  className={`clay-input w-full px-3.5 py-2.5 font-mono text-sm font-semibold focus:outline-none focus:ring-2 ${
                    parsedIp === null
                      ? 'border-rose-400 bg-rose-50 text-rose-900 focus:ring-rose-500'
                      : 'text-slate-900 focus:border-teal-600 focus:ring-teal-600/20'
                  }`}
                />
                {parsedIp === null && (
                  <p className="mt-1.5 text-xs font-medium text-rose-700">
                    Enter a valid IPv4 address (four octets from 0 to 255).
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="cidr-mask-input"
                  className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1.5"
                >
                  Subnet Mask
                </label>
                <input
                  id="cidr-mask-input"
                  type="text"
                  inputMode="decimal"
                  spellCheck="false"
                  autoComplete="off"
                  value={maskInput}
                  onChange={(e) => handleMaskChange(e.target.value)}
                  placeholder="255.255.255.0"
                  className={`clay-input w-full px-3.5 py-2.5 font-mono text-sm font-semibold focus:outline-none focus:ring-2 ${
                    maskError
                      ? 'border-rose-400 bg-rose-50 text-rose-900 focus:ring-rose-500'
                      : 'text-slate-900 focus:border-teal-600 focus:ring-teal-600/20'
                  }`}
                />
                {maskError && (
                  <p className="mt-1.5 text-xs font-medium text-rose-700">{maskError}</p>
                )}
              </div>
            </div>
          </div>

          <div className="pt-1">
            <div className="flex items-center justify-between mb-2">
              <label
                htmlFor="cidr-prefix-range"
                className="text-[11px] font-bold uppercase tracking-wider text-slate-500"
              >
                CIDR Prefix Length
              </label>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => updatePrefix(prefix - 1)}
                  disabled={prefix <= 0}
                  aria-label="Decrease CIDR prefix"
                  className="clay-control inline-flex h-8 w-8 items-center justify-center text-slate-700 disabled:opacity-40 focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-600"
                >
                  <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
                <span className="clay-pill-active min-w-[3.5rem] text-center font-mono text-sm font-bold tabular-nums text-white px-2.5 py-1">
                  /{prefix}
                </span>
                <button
                  type="button"
                  onClick={() => updatePrefix(prefix + 1)}
                  disabled={prefix >= 32}
                  aria-label="Increase CIDR prefix"
                  className="clay-control inline-flex h-8 w-8 items-center justify-center text-slate-700 disabled:opacity-40 focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-600"
                >
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>
            <input
              id="cidr-prefix-range"
              type="range"
              min={0}
              max={32}
              value={prefix}
              onChange={(e) => updatePrefix(Number(e.target.value))}
              className="clay-slider w-full"
            />
            <div className="mt-1.5 flex justify-between font-mono text-[10px] font-semibold text-slate-400">
              <span>/0</span>
              <span>/8</span>
              <span>/16</span>
              <span>/24</span>
              <span>/32</span>
            </div>
          </div>
        </section>

        {/* Focal Clay Hero Bento Card */}
        {subnet ? (
          <section
            aria-label="Primary subnet summary"
            className="lg:col-span-5 bento-hero p-5 text-white flex flex-col justify-between gap-4"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <div className="text-[11px] font-bold uppercase tracking-wider text-teal-100/90">
                  Network Block (CIDR)
                </div>
                <div className="mt-1 font-mono text-2xl sm:text-[26px] font-bold tracking-tight tabular-nums break-all leading-tight">
                  {subnet.cidr}
                </div>
              </div>
              <CopyButton value={subnet.cidr} label="Network CIDR" tone="hero" />
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div className="rounded-2xl bg-white/14 border border-white/20 px-3.5 py-3">
                <div className="text-[10px] font-bold uppercase tracking-wider text-teal-100/90">
                  Usable Hosts
                </div>
                <div className="mt-0.5 font-mono text-lg sm:text-xl font-bold tabular-nums truncate">
                  {subnet.usableHosts.toLocaleString('en-US')}
                </div>
                <div className="text-[10px] text-teal-100/80 truncate">
                  {subnet.totalAddresses.toLocaleString('en-US')} total IPs
                </div>
              </div>

              <div className="rounded-2xl bg-white/14 border border-white/20 px-3.5 py-3">
                <div className="text-[10px] font-bold uppercase tracking-wider text-teal-100/90">
                  Scope
                </div>
                <div className="mt-0.5 text-sm sm:text-[15px] font-bold leading-snug">
                  Class {subnet.ipClass}
                </div>
                <div className="text-[10px] text-teal-100/80 truncate">
                  {subnet.scope}
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between text-[11px] font-semibold text-teal-50/95 border-t border-white/15 pt-2.5">
              <span>{subnet.networkBits} Network bits</span>
              <span>•</span>
              <span>{subnet.hostBits} Host bits</span>
            </div>
          </section>
        ) : (
          <section className="lg:col-span-5 bento-card p-5 flex items-center justify-center text-center text-xs text-slate-500">
            Enter a valid IPv4 address to compute its subnet summary.
          </section>
        )}
      </div>

      {subnet && (
        <>
          {(subnet.note || subnet.isNetworkAddress || subnet.isBroadcastAddress) && (
            <div className="bento-card-sky px-4 py-3 text-xs text-slate-800 flex items-start gap-2.5">
              <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-sky-600/10 text-sky-700 mt-0.5">
                <Info className="h-3.5 w-3.5" aria-hidden="true" />
              </div>
              <div className="space-y-0.5 leading-relaxed">
                {subnet.note && <p className="font-semibold text-slate-900">{subnet.note}</p>}
                {subnet.isNetworkAddress && prefix < 31 && (
                  <p>
                    The entered IP is the <strong>network address</strong> for this block.
                  </p>
                )}
                {subnet.isBroadcastAddress && (
                  <p>
                    The entered IP is the <strong>broadcast address</strong> for this block.
                  </p>
                )}
              </div>
            </div>
          )}

          {/* Row 2: Full-width tactile 32-bit visual strip */}
          <BitStrip
            bits={subnet.bits}
            prefix={subnet.prefix}
            onToggleBit={handleToggleBit}
          />

          {/* Row 3: Bento metric grid */}
          <section
            aria-label="Subnet calculation results"
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3"
          >
            {[
              {
                label: 'Broadcast Address',
                value: subnet.broadcast,
                sub: prefix >= 31 ? 'No dedicated broadcast' : 'All host bits = 1',
                cardClass: 'bento-card-amber'
              },
              {
                label: 'First Usable Host',
                value: subnet.firstHost,
                sub: prefix >= 31 ? 'Direct endpoint' : 'Network + 1',
                cardClass: 'bento-card-mint'
              },
              {
                label: 'Last Usable Host',
                value: subnet.lastHost,
                sub: prefix >= 31 ? 'Direct endpoint' : 'Broadcast − 1',
                cardClass: 'bento-card-mint'
              },
              {
                label: 'Network Address',
                value: subnet.network,
                sub: `CIDR: ${subnet.cidr}`,
                cardClass: 'bento-card'
              },
              {
                label: 'Subnet Mask',
                value: subnet.mask,
                sub: `/${subnet.prefix} (${subnet.networkBits} net bits)`,
                cardClass: 'bento-card'
              },
              {
                label: 'Wildcard Mask',
                value: subnet.wildcard,
                sub: `${subnet.hostBits} host bits (inverse)`,
                cardClass: 'bento-card'
              }
            ].map((item) => (
              <div
                key={item.label}
                className={`${item.cardClass} flex items-center justify-between gap-2.5 p-3.5 sm:p-4`}
              >
                <div className="min-w-0">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    {item.label}
                  </div>
                  <div className="mt-1 font-mono text-[15px] font-bold tabular-nums text-slate-900 truncate">
                    {item.value}
                  </div>
                  <div className="mt-0.5 text-[11px] font-medium text-slate-600 truncate">
                    {item.sub}
                  </div>
                </div>
                <CopyButton value={item.value} label={item.label} />
              </div>
            ))}
          </section>

          {/* Row 4: Aligned Binary Breakdown */}
          <section className="bento-card p-4 sm:p-5">
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-700 mb-3">
              Aligned Binary Breakdown
            </h2>
            <div className="clay-well p-3 space-y-2 overflow-x-auto font-mono text-xs">
              {[
                { name: 'Input IP', octets: subnet.binary.ip, tone: 'text-slate-800' },
                { name: 'Net Mask', octets: subnet.binary.mask, tone: 'text-teal-700' },
                { name: 'Network', octets: subnet.binary.network, tone: 'text-teal-900 font-bold' },
                { name: 'Broadcast', octets: subnet.binary.broadcast, tone: 'text-amber-900 font-semibold' }
              ].map((row) => (
                <div key={row.name} className="flex items-center gap-3 whitespace-nowrap">
                  <span className="w-[4.75rem] shrink-0 text-[11px] font-semibold text-slate-500">
                    {row.name}
                  </span>
                  <span className={`tabular-nums tracking-tight ${row.tone}`}>
                    {row.octets.join('.')}
                  </span>
                </div>
              ))}
            </div>
          </section>
        </>
      )}
    </div>
  );
}
