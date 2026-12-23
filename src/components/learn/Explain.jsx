import { useId, useState } from 'react';
import { GLOSSARY, joinPunctuation, splitTerms } from '../../lib/lessons.js';

/** A paragraph whose underlined words show their meaning when tapped. */
export default function Explain({ text }) {
  const [open, setOpen] = useState(null);
  const meaningId = useId();
  const entry = open && GLOSSARY[open];

  return (
    <div className="space-y-2">
      <p className="text-sm leading-7 text-slate-800">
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
                className="rounded font-semibold text-teal-800 underline decoration-dotted decoration-2 underline-offset-4 focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-600"
              >
                {piece.text}
              </button>
              {piece.after}
            </span>
          )
        )}
      </p>
      <div id={meaningId} aria-live="polite">
        {entry && (
          <p className="bento-card-sky pop-in px-3.5 py-2.5 text-xs leading-relaxed text-slate-800">
            <strong className="text-sky-900">{entry.term}: </strong>
            {entry.meaning}
          </p>
        )}
      </div>
    </div>
  );
}
