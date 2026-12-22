import { useState } from 'react';
import { Search } from 'lucide-react';
import { searchReference } from '../lib/reference.js';

const FILTERS = [
  { id: 'all', label: 'All' },
  { id: 'ports', label: 'Ports' },
  { id: 'layers', label: 'Layers' },
  { id: 'addresses', label: 'Addresses' }
];

function Card({ title, children }) {
  return (
    <section className="bento-card p-4 sm:p-5 space-y-3">
      <h2 className="text-xs font-bold uppercase tracking-wider text-slate-700">{title}</h2>
      {children}
    </section>
  );
}

function NumberedRow({ number, name, tag, use }) {
  return (
    <li className="clay-well flex items-start gap-3 px-3 py-2">
      <span className="w-11 shrink-0 font-mono text-sm font-bold text-teal-800">{number}</span>
      <span className="min-w-0">
        <span className="block text-[13px] font-bold text-slate-900">
          {name}
          {tag && <span className="ml-2 text-[11px] font-semibold text-slate-500">{tag}</span>}
        </span>
        <span className="block text-xs text-slate-600">{use}</span>
      </span>
    </li>
  );
}

function AddressAnswer({ address }) {
  const { input, range } = address;
  return (
    <p className="bento-card-mint p-4 text-[13px] text-slate-800">
      <strong className="font-mono">{input}</strong>{' '}
      {range ? (
        <>
          is in <strong className="font-mono">{range.cidr}</strong>: {range.name}.{' '}
          {range.isPrivate ? 'It is a private address.' : 'It is a special-use address.'}
        </>
      ) : (
        'is not in any range on these cards, so it is most likely a public address.'
      )}
    </p>
  );
}

export default function ReferenceCards() {
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('all');
  const results = searchReference(query);
  const show = (id) => filter === 'all' || filter === id;

  const hasPorts =
    results.ports.length + results.portRanges.length + results.protocols.length > 0;
  const nothing =
    !results.address &&
    !(show('ports') && hasPorts) &&
    !(show('layers') && results.layers.length) &&
    !(show('addresses') && results.ranges.length);

  return (
    <div className="space-y-4">
      <div className="bento-card p-3 sm:p-4 space-y-2.5">
        <label className="relative block">
          <span className="sr-only">Search the reference cards</span>
          <Search
            className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Try 443, ssh, layer 3 or 172.20.1.5"
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck="false"
            className="clay-input w-full min-h-11 pl-9 pr-3 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-600"
          />
        </label>
        <div role="group" aria-label="Show" className="grid grid-cols-4 gap-1.5">
          {FILTERS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setFilter(item.id)}
              aria-pressed={filter === item.id}
              className={`min-h-11 text-[11px] sm:text-xs font-bold focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 ${
                filter === item.id ? 'clay-pill-active text-white' : 'clay-pill text-slate-700'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {results.address && <AddressAnswer address={results.address} />}

      {nothing && (
        <p role="status" className="bento-card p-6 text-center text-sm text-slate-600">
          No matches. Try a shorter word or choose All.
        </p>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 items-start">
        {show('ports') && results.ports.length > 0 && (
          <Card title="Common ports">
            <ul className="space-y-1.5">
              {results.ports.map((p) => (
                <NumberedRow key={p.number} number={p.number} name={p.name} tag={p.transport} use={p.use} />
              ))}
            </ul>
          </Card>
        )}

        <div className="space-y-4">
          {show('layers') && results.layers.length > 0 && (
            <Card title="OSI and TCP/IP layers">
              {results.layers.map((group) => (
                <div key={group.tcpIp} className="space-y-1.5">
                  <h3 className="text-[13px] font-bold text-teal-800">TCP/IP: {group.tcpIp}</h3>
                  <ul className="space-y-1.5">
                    {group.osi.map((layer) => (
                      <NumberedRow
                        key={layer.number}
                        number={`L${layer.number}`}
                        name={layer.name}
                        tag={layer.pdu}
                        use={layer.examples}
                      />
                    ))}
                  </ul>
                </div>
              ))}
            </Card>
          )}

          {show('addresses') && results.ranges.length > 0 && (
            <Card title="Private and special addresses">
              <ul className="space-y-1.5">
                {results.ranges.map((r) => (
                  <li key={r.cidr} className="clay-well px-3 py-2">
                    <span className="flex flex-wrap items-baseline justify-between gap-x-2">
                      <span className="font-mono text-sm font-bold text-teal-800">{r.cidr}</span>
                      <span className="text-[11px] font-semibold text-slate-600">{r.name}</span>
                    </span>
                    <span className="block font-mono text-[11px] text-slate-500">
                      {r.first} to {r.last}
                    </span>
                    <span className="block text-xs text-slate-600">{r.use}</span>
                  </li>
                ))}
              </ul>
            </Card>
          )}

          {show('ports') && results.protocols.length > 0 && (
            <Card title="IP protocol numbers (not ports)">
              <ul className="space-y-1.5">
                {results.protocols.map((p) => (
                  <NumberedRow key={p.number} number={p.number} name={p.name} use={p.use} />
                ))}
              </ul>
            </Card>
          )}

          {show('ports') && results.portRanges.length > 0 && (
            <Card title="Port number ranges">
              <ul className="space-y-1.5">
                {results.portRanges.map((r) => (
                  <li key={r.name} className="clay-well px-3 py-2">
                    <span className="block text-[13px] font-bold text-slate-900">{r.name}</span>
                    <span className="block font-mono text-xs text-teal-800">{r.range}</span>
                    <span className="block text-xs text-slate-600">{r.use}</span>
                  </li>
                ))}
              </ul>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
