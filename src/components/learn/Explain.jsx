import { useEffect, useId, useRef, useState } from 'react';
import { GLOSSARY, joinPunctuation, splitTerms } from '../../lib/lessons.js';
import { motionAllowed } from '../../lib/motion.js';

/** A paragraph whose underlined words show their meaning when tapped. */
export default function Explain({ text }) {
  const [open, setOpen] = useState(null);
  const meaningId = useId();
  const meaningRef = useRef(null);
  const entry = open && GLOSSARY[open];

  // On a short screen the meaning can open behind the buttons at the bottom.
  useEffect(() => {
    if (!open) return;
    meaningRef.current.scrollIntoView({
      block: 'nearest',
      behavior: motionAllowed() ? 'smooth' : 'auto'
    });
  }, [open]);

  return (
    <div className="space-y-2">
      <p className="text-[17px] leading-[1.65]">
        {joinPunctuation(splitTerms(text)).map((piece, index) =>
          typeof piece === 'string' ? (
            piece
          ) : (
            <span key={index} className="whitespace-nowrap">
              <button
                type="button"
                onClick={() => setOpen(open === piece.key ? null : piece.key)}
                aria-expanded={open === piece.key}
                aria-controls={meaningId}
                className="rounded font-semibold text-brand underline decoration-dotted decoration-2 underline-offset-4 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand"
              >
                {piece.text}
              </button>
              {piece.after}
            </span>
          )
        )}
      </p>
      <div id={meaningId} ref={meaningRef} aria-live="polite" className="meaning">
        {entry && (
          <p className="panel-tint pop-in px-4 py-3 text-[15px] leading-relaxed">
            <strong className="text-brand-dark">{entry.term}: </strong>
            {entry.meaning}
          </p>
        )}
      </div>
    </div>
  );
}
