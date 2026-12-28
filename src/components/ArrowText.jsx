import { ArrowRight } from 'lucide-react';

/**
 * Shows each "→" in a line of text as an icon, so it looks the same on every
 * phone. Screen readers and copied text still get the arrow character.
 */
export default function ArrowText({ text }) {
  return text.split('→').map((part, index) => (
    <span key={index}>
      {index > 0 && (
        <>
          <ArrowRight className="inline-block h-[1em] w-[1em] align-[-0.125em]" aria-hidden="true" />
          <span className="sr-only">→</span>
        </>
      )}
      {part}
    </span>
  ));
}
