import { useState } from 'react';

/** An icon that animates when it is swapped for another, but not when it first appears. */
export default function SwapIcon({ icon: Icon, className }) {
  const [first] = useState(() => Icon);
  const [swapped, setSwapped] = useState(false);
  if (!swapped && Icon !== first) setSwapped(true);

  // A new key for each icon replays the animation.
  return (
    <span key={Icon.displayName} className={swapped ? 'icon-swap' : 'inline-flex'}>
      <Icon className={className} aria-hidden="true" />
    </span>
  );
}
