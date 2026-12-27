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
import SwapIcon from './SwapIcon.jsx';
import { FIELD, FOCUS_RING, HEADING, LABEL, META } from './ui.js';

const INVALID = 'border-rose-500 bg-rose-50 text-rose-900';

function CopyButton({ value, label, onBrand = false }) {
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
      className={`inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-control focus:outline-none focus-visible:ring-2 ${
        onBrand ? 'text-white focus-visible:ring-white' : 'text-brand focus-visible:ring-brand'
      }`}
    >
      <SwapIcon icon={copied ? Check : Copy} className="h-[18px] w-[18px]" />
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

  const rows = subnet && [
    ['Usable hosts', subnet.usableHosts.toLocaleString('en-US'),
      `${subnet.totalAddresses.toLocaleString('en-US')} addresses in total`],
    ['Scope', `Class ${subnet.ipClass}`, subnet.scope],
    ['Network address', subnet.network, `CIDR: ${subnet.cidr}`],
    ['First usable host', subnet.firstHost, prefix >= 31 ? 'Direct endpoint' : 'Network + 1'],
    ['Last usable host', subnet.lastHost, prefix >= 31 ? 'Direct endpoint' : 'Broadcast − 1'],
    ['Broadcast address', subnet.broadcast,
      prefix >= 31 ? 'No dedicated broadcast' : 'All host bits = 1'],
    ['Subnet mask', subnet.mask, `/${subnet.prefix} (${subnet.networkBits} network bits)`],
    ['Wildcard mask', subnet.wildcard, `${subnet.hostBits} host bits (inverse)`]
  ];

  return (
    <div className="mx-auto max-w-xl space-y-5">
      <section aria-label="Address and mask" className="space-y-3">
        <div className="grid grid-cols-1 gap-2 min-[360px]:grid-cols-2">
          <div>
            <label htmlFor="cidr-ip-input" className={LABEL}>
              IP address
            </label>
            <input
              id="cidr-ip-input"
              type="text"
              inputMode="decimal"
              spellCheck="false"
              autoComplete="off"
              value={ipInput}
              onChange={(e) => handleIpChange(e.target.value)}
              placeholder="192.168.10.130"
              aria-invalid={parsedIp === null}
              className={`${FIELD} !px-2 !text-[15px] ${parsedIp === null ? INVALID : ''}`}
            />
          </div>
          <div>
            <label htmlFor="cidr-mask-input" className={LABEL}>
              Subnet mask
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
              aria-invalid={Boolean(maskError)}
              className={`${FIELD} !px-2 !text-[15px] ${maskError ? INVALID : ''}`}
            />
          </div>
        </div>
        {parsedIp === null && (
          <p className="text-[13px] font-medium text-rose-700">
            Enter a valid IPv4 address (four octets from 0 to 255).
          </p>
        )}
        {maskError && <p className="text-[13px] font-medium text-rose-700">{maskError}</p>}

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => updatePrefix(prefix - 1)}
            disabled={prefix <= 0}
            aria-label="Decrease CIDR prefix"
            className={`choice inline-flex h-11 w-11 shrink-0 items-center justify-center disabled:opacity-40 ${FOCUS_RING}`}
          >
            <Minus className="h-4 w-4" aria-hidden="true" />
          </button>
          <input
            type="range"
            min={0}
            max={32}
            value={prefix}
            aria-label="CIDR prefix length"
            onChange={(e) => updatePrefix(Number(e.target.value))}
            className="slider min-w-0 flex-1"
          />
          <button
            type="button"
            onClick={() => updatePrefix(prefix + 1)}
            disabled={prefix >= 32}
            aria-label="Increase CIDR prefix"
            className={`choice inline-flex h-11 w-11 shrink-0 items-center justify-center disabled:opacity-40 ${FOCUS_RING}`}
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
          </button>
          <span className="w-10 shrink-0 text-right font-mono text-[17px] font-bold tabular-nums">
            /{prefix}
          </span>
        </div>
      </section>

      {subnet ? (
        <section
          aria-label="Primary subnet summary"
          className="panel-brand flex items-center justify-between gap-3 py-3 pl-4 pr-2 text-white"
        >
          <div className="min-w-0">
            <p className="text-[13px]">Network block</p>
            <p className="break-all font-mono text-lg font-bold leading-tight tabular-nums min-[360px]:text-xl min-[400px]:text-2xl">
              {subnet.cidr}
            </p>
          </div>
          <CopyButton value={subnet.cidr} label="Network CIDR" onBrand />
        </section>
      ) : (
        <p className={`py-4 text-center ${META}`}>
          Enter a valid IPv4 address to compute its subnet summary.
        </p>
      )}

      {subnet && (
        <>
          {(subnet.note || subnet.isNetworkAddress || subnet.isBroadcastAddress) && (
            <div className="panel-tint flex items-start gap-2.5 px-4 py-3 text-[13px] leading-relaxed">
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-brand" aria-hidden="true" />
              <div className="space-y-0.5">
                {subnet.note && <p className="font-semibold">{subnet.note}</p>}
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

          <dl
            aria-label="Subnet calculation results"
            className="divide-y divide-line border-y border-line"
          >
            {rows.map(([label, value, sub]) => (
              <div key={label} className="flex items-center gap-2 py-1.5">
                <dt className="min-w-0 flex-1">
                  <span className="block text-[13px] font-semibold">{label}</span>
                  <span className="block text-xs text-muted">{sub}</span>
                </dt>
                <dd className="flex shrink-0 items-center">
                  <span className="font-mono text-[15px] font-bold tabular-nums">{value}</span>
                  <CopyButton value={value} label={label} />
                </dd>
              </div>
            ))}
          </dl>

          <BitStrip bits={subnet.bits} prefix={subnet.prefix} onToggleBit={handleToggleBit} />

          <section aria-label="Aligned binary breakdown" className="space-y-2">
            <h2 className={HEADING}>In binary</h2>
            <div className="well space-y-2 overflow-x-auto p-3 font-mono text-xs">
              {[
                { name: 'Input IP', octets: subnet.binary.ip, tone: '' },
                { name: 'Net Mask', octets: subnet.binary.mask, tone: 'text-brand' },
                { name: 'Network', octets: subnet.binary.network, tone: 'font-bold text-brand-dark' },
                { name: 'Broadcast', octets: subnet.binary.broadcast, tone: 'font-semibold text-amber-900' }
              ].map((row) => (
                <div key={row.name} className="flex items-center gap-3 whitespace-nowrap">
                  <span className="w-[4.75rem] shrink-0 font-semibold text-muted">{row.name}</span>
                  <span className={`tabular-nums tracking-tight ${row.tone}`}>
                    {row.octets.join('.')}
                  </span>
                </div>
              ))}
            </div>
          </section>
        </>
      )}

      <section aria-label="Quick example addresses" className="space-y-2">
        <h2 className={HEADING}>Try an example</h2>
        <div className="grid grid-cols-2 gap-2">
          {CIDR_PRESETS.map((preset) => (
            <button
              key={preset.label}
              type="button"
              onClick={() => {
                applyPreset(preset);
                window.scrollTo(0, 0);
              }}
              aria-pressed={isActivePreset(preset)}
              className={`min-h-11 px-1 font-mono text-[13px] font-semibold ${FOCUS_RING} ${
                isActivePreset(preset) ? 'btn-solid text-white' : 'btn-outline'
              }`}
            >
              {preset.label}
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}
