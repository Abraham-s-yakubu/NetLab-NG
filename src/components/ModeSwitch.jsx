/**
 * Tabs that switch between the pages of one section. A tab may carry a `badge`
 * count, read out with its `badgeLabel`.
 */
export default function ModeSwitch({ label, modes, value, onChange }) {
  return (
    <div
      role="group"
      aria-label={label}
      className={`flex px-3 min-[360px]:px-4 sm:justify-start sm:gap-8 ${
        // Four tabs share the width; fewer sit together at the left.
        modes.length > 3 ? 'justify-between gap-1.5 min-[360px]:gap-2' : 'justify-start gap-6'
      }`}
    >
      {modes.map((item) => (
        <button
          key={item.id}
          type="button"
          onClick={() => onChange(item.id)}
          aria-pressed={value === item.id}
          className={`min-h-11 min-w-11 whitespace-nowrap border-b-[3px] pt-[3px] text-[13px] font-semibold min-[360px]:text-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-brand ${
            value === item.id ? 'border-brand text-brand' : 'border-transparent text-muted'
          }`}
        >
          {item.label}
          {item.badge > 0 && (
            <span className="ml-1 inline-block min-w-5 rounded-full bg-amber-200 px-1.5 text-xs text-amber-950">
              {item.badge}
              <span className="sr-only"> {item.badgeLabel}</span>
            </span>
          )}
        </button>
      ))}
    </div>
  );
}
