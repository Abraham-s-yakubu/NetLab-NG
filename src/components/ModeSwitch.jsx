/**
 * Two or more equal buttons that switch between parts of one screen. A mode may
 * carry a `badge` count, read out with its `badgeLabel`.
 */
export default function ModeSwitch({ label, modes, value, onChange }) {
  return (
    <div role="group" aria-label={label} className="bento-card grid grid-flow-col auto-cols-fr gap-1.5 p-2">
      {modes.map((item) => (
        <button
          key={item.id}
          type="button"
          onClick={() => onChange(item.id)}
          aria-pressed={value === item.id}
          className={`min-h-11 min-w-0 px-0.5 text-[11px] font-bold leading-tight min-[360px]:px-2 min-[360px]:text-xs focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 ${
            value === item.id ? 'clay-pill-active text-white' : 'clay-pill text-slate-700'
          }`}
        >
          {item.label}
          {item.badge > 0 && (
            <span className="ml-1.5 inline-block min-w-5 rounded-full bg-amber-200 px-1.5 text-[11px] text-amber-950">
              {item.badge}
              <span className="sr-only"> {item.badgeLabel}</span>
            </span>
          )}
        </button>
      ))}
    </div>
  );
}
