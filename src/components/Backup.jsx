import { useState } from 'react';
import { Copy, Share2 } from 'lucide-react';
import { makeBackup, mergeProgress, readBackup } from '../lib/backup.js';
import { cleanProgress } from '../lib/lessons.js';
import { DONE_KEY, PLACE_KEY, cleanPlaces } from '../lib/lessonPlace.js';
import { DECK_KEY, parseDeck } from '../lib/leitner.js';
import { STORIES_KEY, cleanSolved } from '../lib/stories.js';
import { readJson, writeJson } from '../lib/storage.js';

const storage = () => localStorage;

const loadProgress = () => ({
  done: cleanProgress(readJson(storage, DONE_KEY, [])),
  places: cleanPlaces(readJson(storage, PLACE_KEY, {})),
  deck: parseDeck(readJson(storage, DECK_KEY, [])),
  stories: cleanSolved(readJson(storage, STORIES_KEY, []))
});

const count = (number, one) => `${number} ${one}${number === 1 ? '' : 's'}`;

const BUTTON =
  'inline-flex min-h-11 items-center gap-1.5 px-4 text-xs font-bold focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-600';
const BOX =
  'clay-input w-full break-all px-3 py-2 font-mono text-[11px] text-slate-800 focus:outline-none focus:ring-2 focus:ring-teal-600/30';

export default function Backup() {
  const [code, setCode] = useState('');
  const [copyNote, setCopyNote] = useState('');
  const [pasted, setPasted] = useState('');
  const [restoreNote, setRestoreNote] = useState('');

  const show = () => {
    setCode(makeBackup(loadProgress()));
    setCopyNote('');
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopyNote('Copied. Paste it somewhere safe, such as a message to yourself.');
    } catch {
      setCopyNote('Could not copy. Press and hold the code to copy it.');
    }
  };

  // Closing the share sheet rejects, which needs no message.
  const share = () => navigator.share({ text: code }).catch(() => {});

  const restore = (event) => {
    event.preventDefault();
    const restored = readBackup(pasted);
    if (!restored) {
      setRestoreNote('That is not a complete NetLab backup code. Copy all of it and try again.');
      return;
    }
    const merged = mergeProgress(loadProgress(), restored);
    writeJson(storage, DONE_KEY, merged.done);
    writeJson(storage, PLACE_KEY, merged.places);
    writeJson(storage, DECK_KEY, merged.deck);
    writeJson(storage, STORIES_KEY, merged.stories);
    setPasted('');
    setCode('');
    setRestoreNote(
      `Restored. You now have ${count(merged.done.length, 'finished lesson')}, ${count(merged.stories.length, 'solved problem')} and ${count(merged.deck.length, 'review question')}.`
    );
  };

  return (
    <section aria-label="Your progress" className="bento-card p-4 sm:p-5 space-y-4">
      <div className="space-y-1">
        <h2 className="text-sm font-bold text-slate-900">Your progress</h2>
        <p className="text-xs leading-relaxed text-slate-600">
          It is saved on this phone automatically, with no account. Clearing your browser data
          erases it, so keep a backup code. The same code moves it to another phone.
        </p>
      </div>

      <div className="space-y-2">
        <button type="button" onClick={show} className={`clay-pill-active text-white ${BUTTON}`}>
          Get my backup code
        </button>
        {code && (
          <>
            <textarea
              readOnly
              rows={3}
              value={code}
              aria-label="Your backup code"
              onFocus={(event) => event.target.select()}
              className={BOX}
            />
            <div className="flex flex-wrap gap-2">
              <button type="button" onClick={copy} className={`clay-pill text-slate-700 ${BUTTON}`}>
                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                Copy
              </button>
              {typeof navigator.share === 'function' && (
                <button type="button" onClick={share} className={`clay-pill text-slate-700 ${BUTTON}`}>
                  <Share2 className="h-3.5 w-3.5" aria-hidden="true" />
                  Share
                </button>
              )}
            </div>
          </>
        )}
        <p role="status" className="text-xs font-semibold text-teal-900">
          {copyNote}
        </p>
      </div>

      <form onSubmit={restore} className="space-y-2 border-t border-slate-200 pt-3">
        <label htmlFor="restore-code" className="block text-xs font-bold text-slate-900">
          Restore from a code
        </label>
        <textarea
          id="restore-code"
          rows={3}
          value={pasted}
          spellCheck="false"
          autoComplete="off"
          placeholder="Paste your code here"
          onChange={(event) => {
            setPasted(event.target.value);
            setRestoreNote('');
          }}
          className={BOX}
        />
        <button
          type="submit"
          disabled={!pasted.trim()}
          className={`clay-pill text-slate-700 disabled:opacity-60 ${BUTTON}`}
        >
          Restore
        </button>
        <p role="status" className="text-xs font-semibold text-teal-900">
          {restoreNote}
        </p>
      </form>
    </section>
  );
}
