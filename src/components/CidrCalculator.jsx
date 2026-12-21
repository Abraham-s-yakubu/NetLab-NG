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

function CopyButton({ value, label }) {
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

  return (
    <button
      type="button"
      onClick={handleCopy}
      aria-label={`Copy ${label}`}
      className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-slate-400 hover:bg-slate-100 hover:text-slate-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-600"
    >
      {copied ? (
        <Check className="h-3.5 w-3.5 text-teal-700" aria-hidden="true" />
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

  return (
    <div className="space-y-4">
      <section className="rounded-xl border border-slate-200 bg-white p-3.5 sm:p-4 shadow-sm space-y-3.5">
        <div className="flex flex-wrap gap-1.5" aria-label="Quick example addresses">
          {CIDR_PRESETS.map((preset) => (
            <button
              key={preset.label}
              type="button"
              onClick={() => applyPreset(preset)}
              className="rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 font-mono text-[11px] font-medium text-slate-700 hover:border-teal-600 hover:bg-teal-50 hover:text-teal-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-600"
            >
              {preset.label}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
          <div className="sm:col-span-6">
            <label
              htmlFor="cidr-ip-input"
              className="block text-xs font-semibold text-slate-700 mb-1"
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
              className={`w-full rounded-lg border px-3 py-2 font-mono text-sm focus:outline-none focus:ring-2 ${
                parsedIp === null
                  ? 'border-rose-400 bg-rose-50 text-rose-900 focus:ring-rose-500'
                  : 'border-slate-300 bg-white text-slate-900 focus:border-teal-600 focus:ring-teal-600/20'
              }`}
            />
            {parsedIp === null && (
              <p className="mt-1 text-xs text-rose-700">
                Enter a valid IPv4 address (four octets from 0 to 255).
              </p>
            )}
          </div>

          <div className="sm:col-span-6">
            <label
              htmlFor="cidr-mask-input"
              className="block text-xs font-semibold text-slate-700 mb-1"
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
              className={`w-full rounded-lg border px-3 py-2 font-mono text-sm focus:outline-none focus:ring-2 ${
                maskError
                  ? 'border-rose-400 bg-rose-50 text-rose-900 focus:ring-rose-500'
                  : 'border-slate-300 bg-white text-slate-900 focus:border-teal-600 focus:ring-teal-600/20'
              }`}
            />
            {maskError && (
              <p className="mt-1 text-xs text-rose-700">{maskError}</p>
            )}
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label
              htmlFor="cidr-prefix-range"
              className="text-xs font-semibold text-slate-700"
            >
              CIDR Prefix
            </label>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => updatePrefix(prefix - 1)}
                disabled={prefix <= 0}
                aria-label="Decrease CIDR prefix"
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-300 bg-slate-50 text-slate-700 hover:bg-slate-100 disabled:opacity-40 focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-600"
              >
                <Minus className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
              <span className="min-w-[3.25rem] text-center font-mono text-sm font-bold text-teal-800 bg-teal-50 border border-teal-200 rounded-lg px-2 py-1">
                /{prefix}
              </span>
              <button
                type="button"
                onClick={() => updatePrefix(prefix + 1)}
                disabled={prefix >= 32}
                aria-label="Increase CIDR prefix"
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-300 bg-slate-50 text-slate-700 hover:bg-slate-100 disabled:opacity-40 focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-600"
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
            className="w-full accent-teal-700 cursor-pointer"
          />
          <div className="flex justify-between font-mono text-[10px] text-slate-400">
            <span>/0</span>
            <span>/8</span>
            <span>/16</span>
            <span>/24</span>
            <span>/32</span>
          </div>
        </div>
      </section>

      {subnet && (
        <>
          {(subnet.note || subnet.isNetworkAddress || subnet.isBroadcastAddress) && (
            <div className="rounded-xl border border-teal-200 bg-teal-50/80 px-3.5 py-2.5 text-xs text-teal-950 flex items-start gap-2">
              <Info className="h-4 w-4 shrink-0 text-teal-700 mt-0.5" aria-hidden="true" />
              <div className="space-y-0.5">
                {subnet.note && <p className="font-medium">{subnet.note}</p>}
                {subnet.isNetworkAddress && prefix < 31 && (
                  <p>The entered IP is the <strong>network address</strong> for this block.</p>
                )}
                {subnet.isBroadcastAddress && (
                  <p>The entered IP is the <strong>broadcast address</strong> for this block.</p>
                )}
              </div>
            </div>
          )}

          <BitStrip
            bits={subnet.bits}
            prefix={subnet.prefix}
            onToggleBit={handleToggleBit}
          />

          <section
            aria-label="Subnet calculation results"
            className="grid grid-cols-1 sm:grid-cols-2 gap-2.5"
          >
            {[
              { label: 'Network Address', value: subnet.network, sub: `CIDR: ${subnet.cidr}` },
              { label: 'Broadcast Address', value: subnet.broadcast, sub: prefix >= 31 ? 'No dedicated broadcast' : 'All host bits = 1' },
              { label: 'First Usable Host', value: subnet.firstHost, sub: prefix >= 31 ? 'Direct endpoint' : 'Network + 1' },
              { label: 'Last Usable Host', value: subnet.lastHost, sub: prefix >= 31 ? 'Direct endpoint' : 'Broadcast - 1' },
              { label: 'Subnet Mask', value: subnet.mask, sub: `/${subnet.prefix} (${subnet.networkBits} net bits)` },
              { label: 'Wildcard Mask', value: subnet.wildcard, sub: `${subnet.hostBits} host bits` },
              {
                label: 'Usable Hosts',
                value: subnet.usableHosts.toLocaleString('en-US'),
                sub: `${subnet.totalAddresses.toLocaleString('en-US')} total addresses`
              },
              {
                label: 'Class & Scope',
                value: `Class ${subnet.ipClass}`,
                sub: subnet.scope
              }
            ].map((item) => (
              <div
                key={item.label}
                className="flex items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 shadow-sm"
              >
                <div className="min-w-0">
                  <div className="text-[11px] font-medium text-slate-500">
                    {item.label}
                  </div>
                  <div className="font-mono text-sm font-semibold text-slate-900 truncate">
                    {item.value}
                  </div>
                  <div className="text-[11px] text-slate-500 truncate">
                    {item.sub}
                  </div>
                </div>
                <CopyButton value={item.value} label={item.label} />
              </div>
            ))}
          </section>

          <section className="rounded-xl border border-slate-200 bg-white p-3.5 sm:p-4 shadow-sm">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-600 mb-2.5">
              Aligned Binary Breakdown
            </h2>
            <div className="space-y-1.5 overflow-x-auto font-mono text-xs">
              {[
                { name: 'Input IP ', octets: subnet.binary.ip, tone: 'text-slate-800' },
                { name: 'Net Mask ', octets: subnet.binary.mask, tone: 'text-teal-800' },
                { name: 'Network  ', octets: subnet.binary.network, tone: 'text-teal-900 font-semibold' },
                { name: 'Broadcast', octets: subnet.binary.broadcast, tone: 'text-amber-900' }
              ].map((row) => (
                <div key={row.name} className="flex items-center gap-3 whitespace-nowrap">
                  <span className="w-20 shrink-0 text-[11px] text-slate-500">
                    {row.name}
                  </span>
                  <span className={row.tone}>{row.octets.join('.')}</span>
                </div>
              ))}
            </div>
          </section>
        </>
      )}
    </div>
  );
}
