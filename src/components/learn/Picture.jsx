import { Fragment } from 'react';
import { Globe, House, Laptop, Printer, RadioTower, Router, Server, Smartphone } from 'lucide-react';

const ICONS = {
  globe: Globe,
  home: House,
  laptop: Laptop,
  phone: Smartphone,
  printer: Printer,
  router: Router,
  server: Server,
  tower: RadioTower
};

/** Things in a row, joined by lines. */
function Chain({ nodes }) {
  return (
    <div className="flex items-start justify-center">
      {nodes.map((node, index) => {
        const Icon = ICONS[node.icon];
        return (
          <Fragment key={node.label}>
            {index > 0 && (
              <span className="mt-6 w-6 shrink-0 border-t-2 border-dashed border-slate-400 sm:w-16" />
            )}
            <span className="flex w-24 flex-col items-center gap-1.5 text-center">
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl border border-slate-200 bg-white text-teal-800">
                <Icon className="h-6 w-6" />
              </span>
              <span className="text-[11px] font-semibold leading-tight text-slate-700">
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
  return (
    <div className="space-y-2">
      <div className="flex justify-center gap-1.5">
        {parts.map((part, index) => (
          <span key={index} className="flex min-w-0 flex-1 flex-col gap-1 text-center sm:max-w-28">
            <span
              className={`rounded-xl py-2.5 font-mono text-sm font-bold ${
                part.tone === 'net' ? 'clay-bit-net' : 'clay-bit-host'
              }`}
            >
              {part.value}
            </span>
            <span className="text-[10px] font-semibold text-slate-600">{part.note}</span>
          </span>
        ))}
      </div>
      {legend && <p className="text-center text-[11px] text-slate-600">{legend}</p>}
    </div>
  );
}

export default function Picture({ picture }) {
  return (
    <div className="clay-well p-3" role="img" aria-label={picture.label}>
      {picture.type === 'chain' ? <Chain nodes={picture.nodes} /> : <Parts {...picture} />}
    </div>
  );
}
