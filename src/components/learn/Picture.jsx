import { Fragment } from 'react';
import {
  Globe,
  House,
  Laptop,
  Network,
  Printer,
  RadioTower,
  Router,
  Server,
  ShieldCheck,
  Smartphone,
  Wifi
} from 'lucide-react';

const ICONS = {
  globe: Globe,
  home: House,
  laptop: Laptop,
  phone: Smartphone,
  printer: Printer,
  router: Router,
  server: Server,
  shield: ShieldCheck,
  switch: Network,
  tower: RadioTower,
  wifi: Wifi
};

/** Things in a row, joined by lines. */
function Chain({ nodes }) {
  // Four things need smaller icons and shorter lines to fit a narrow phone.
  const tight = nodes.length > 3;
  return (
    <div className="flex items-start justify-center">
      {nodes.map((node, index) => {
        const Icon = ICONS[node.icon];
        return (
          <Fragment key={node.label}>
            {index > 0 && (
              <span
                className={`shrink-0 border-t-2 border-dashed border-edge sm:w-16 ${tight ? 'mt-5 w-2.5' : 'mt-5 w-10'}`}
              />
            )}
            <span className="flex w-24 min-w-0 flex-col items-center gap-1.5 text-center">
              <span className="flex h-10 shrink-0 items-center justify-center text-brand">
                <Icon className={tight ? 'h-7 w-7' : 'h-9 w-9'} />
              </span>
              <span className="text-[13px] font-semibold leading-tight [overflow-wrap:normal]">
                {node.label}
              </span>
            </span>
          </Fragment>
        );
      })}
    </div>
  );
}

/** Labelled boxes, such as the four numbers of an address. */
function Parts({ parts, legend }) {
  // Short values get equal boxes; long ones are sized to fit their text.
  const long = parts.some((part) => part.value.length > 5);
  return (
    <div className="space-y-2">
      <div className="flex justify-center gap-1.5">
        {parts.map((part, index) => (
          <span
            key={index}
            className={`flex min-w-0 flex-col gap-1 text-center ${long ? 'flex-auto sm:max-w-40' : 'flex-1 sm:max-w-28'}`}
          >
            <span
              className={`rounded-xl px-1 py-2.5 font-mono font-bold ${long ? 'text-xs sm:text-sm' : 'text-sm'} ${
                part.tone === 'net' ? 'bit-net' : 'bit-host'
              }`}
            >
              {part.value}
            </span>
            <span className="text-xs font-semibold text-muted">{part.note}</span>
          </span>
        ))}
      </div>
      {legend && <p className="text-center text-[13px] text-muted">{legend}</p>}
    </div>
  );
}

/** Things that happen one after another. */
function Steps({ label, steps }) {
  return (
    <ol aria-label={label} className="space-y-1.5">
      {steps.map((step, index) => (
        <li key={step} className="flex items-center gap-2.5 text-[13px] font-semibold">
          <span
            aria-hidden="true"
            className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brand text-xs font-bold text-white"
          >
            {index + 1}
          </span>
          {step}
        </li>
      ))}
    </ol>
  );
}

/** A two-column list: a name or number, and what it means. */
function Rows({ label, rows }) {
  return (
    <dl aria-label={label} className="divide-y divide-line">
      {rows.map((row) => (
        <div key={row.key} className="flex items-baseline gap-2.5 py-1.5 first:pt-0 last:pb-0">
          <dt className="w-24 shrink-0 break-words font-mono text-xs font-bold text-brand-dark sm:w-32">
            {row.key}
          </dt>
          <dd className="min-w-0 flex-1 text-[13px]">{row.value}</dd>
        </div>
      ))}
    </dl>
  );
}

function Drawing({ picture }) {
  // Lists are read item by item; drawings are summed up by their label.
  if (picture.type === 'steps' || picture.type === 'rows') {
    return (
      <div className="well p-3">
        {picture.type === 'steps' ? <Steps {...picture} /> : <Rows {...picture} />}
      </div>
    );
  }

  // A chain sits on the page itself; boxes of numbers keep a backing.
  return (
    <div className={picture.type === 'chain' ? 'py-3' : 'well p-3'} role="img" aria-label={picture.label}>
      {picture.type === 'chain' ? <Chain nodes={picture.nodes} /> : <Parts {...picture} />}
    </div>
  );
}

export default function Picture({ picture }) {
  return (
    <div className="wipe">
      <Drawing picture={picture} />
    </div>
  );
}
