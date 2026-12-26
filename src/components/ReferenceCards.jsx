import { useState } from 'react';
import { Search } from 'lucide-react';
import { searchReference } from '../lib/reference.js';
import { BODY, FIELD, HEADING, segment } from './ui.js';

const FILTERS = [
  { id: 'all', label: 'All' },
  { id: 'ports', label: 'Ports' },
  { id: 'layers', label: 'Layers' },
  { id: 'addresses', label: 'Addresses' }
];

const LIST = 'divide-y divide-line border-y border-line';

function Group({ title, children }) {
  return (
    <section className="space-y-2">
      <h2 className={HEADING}>{title}</h2>
      {children}
    </section>
  );
}

function NumberedRow({ number, name, tag, use }) {
  return (
    <li className="flex items-start gap-3 py-2">
      <span className="w-11 shrink-0 font-mono text-[15px] font-bold text-brand">{number}</span>
      <span className="min-w-0">
        <span className="block text-[15px] font-bold leading-snug">
          {name}
          {tag && <span className="ml-2 text-xs font-medium text-muted">{tag}</span>}
        </span>
        <span className="block text-[13px] text-muted">{use}</span>
      </span>
    </li>
  );
}

function AddressAnswer({ address }) {
  const { input, range } = address;
  return (
    <p className={`panel-tint p-4 ${BODY}`}>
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
    <div className="mx-auto max-w-xl space-y-5">
      <div className="space-y-2">
        <label className="relative block">
          <span className="sr-only">Search the reference cards</span>
          <Search
            className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Try 443, ssh or layer 3"
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck="false"
            className={`${FIELD} !pl-9 !font-sans !font-medium`}
          />
        </label>
        <div role="group" aria-label="Show" className="grid grid-cols-4 gap-1.5">
          {FILTERS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setFilter(item.id)}
              aria-pressed={filter === item.id}
              className={segment(filter === item.id)}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {results.address && <AddressAnswer address={results.address} />}

      {nothing && (
        <p role="status" className={`py-4 text-center ${BODY}`}>
          No matches. Try a shorter word or choose All.
        </p>
      )}

      {show('ports') && results.ports.length > 0 && (
        <Group title="Common ports">
          <ul className={LIST}>
            {results.ports.map((p) => (
              <NumberedRow key={p.number} number={p.number} name={p.name} tag={p.transport} use={p.use} />
            ))}
          </ul>
        </Group>
      )}

      {show('layers') && results.layers.length > 0 && (
        <Group title="OSI and TCP/IP layers">
          {results.layers.map((group) => (
            <div key={group.tcpIp}>
              <h3 className="pb-1 pt-2 text-[13px] font-bold text-brand-dark">
                TCP/IP: {group.tcpIp}
              </h3>
              <ul className={LIST}>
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
        </Group>
      )}

      {show('addresses') && results.ranges.length > 0 && (
        <Group title="Private and special addresses">
          <ul className={LIST}>
            {results.ranges.map((r) => (
              <li key={r.cidr} className="py-2">
                <span className="flex flex-wrap items-baseline justify-between gap-x-2">
                  <span className="font-mono text-[15px] font-bold text-brand">{r.cidr}</span>
                  <span className="text-[13px] font-semibold">{r.name}</span>
                </span>
                <span className="block font-mono text-xs text-muted">
                  {r.first} to {r.last}
                </span>
                <span className="block text-[13px] text-muted">{r.use}</span>
              </li>
            ))}
          </ul>
        </Group>
      )}

      {show('ports') && results.protocols.length > 0 && (
        <Group title="IP protocol numbers (not ports)">
          <ul className={LIST}>
            {results.protocols.map((p) => (
              <NumberedRow key={p.number} number={p.number} name={p.name} use={p.use} />
            ))}
          </ul>
        </Group>
      )}

      {show('ports') && results.portRanges.length > 0 && (
        <Group title="Port number ranges">
          <ul className={LIST}>
            {results.portRanges.map((r) => (
              <li key={r.name} className="py-2">
                <span className="block text-[15px] font-bold">{r.name}</span>
                <span className="block font-mono text-[13px] text-brand">{r.range}</span>
                <span className="block text-[13px] text-muted">{r.use}</span>
              </li>
            ))}
          </ul>
        </Group>
      )}
    </div>
  );
}
