import { useState } from 'react';
import { Check, Copy, Share2 } from 'lucide-react';
import { makeBackup, mergeProgress, readBackup } from '../lib/backup.js';
import { loadProgress, saveProgress } from '../lib/savedProgress.js';
import SwapIcon from './SwapIcon.jsx';
import { FIELD, META, OUTLINE, PRIMARY } from './ui.js';

const storage = () => localStorage;

const COPIED = 'Copied. Paste it somewhere safe, such as a message to yourself.';

const count = (number, one) => `${number} ${one}${number === 1 ? '' : 's'}`;

const BOX = `${FIELD} break-all !text-[13px]`;

export default function Backup({ onRestore }) {
  const [code, setCode] = useState('');
  const [copyNote, setCopyNote] = useState('');
  const [pasted, setPasted] = useState('');
  const [restoreNote, setRestoreNote] = useState('');

  const show = () => {
    setCode(makeBackup(loadProgress(storage)));
    setCopyNote('');
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopyNote(COPIED);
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
    const merged = mergeProgress(loadProgress(storage), restored);
    saveProgress(storage, merged);
    onRestore();
    setPasted('');
    setCode('');
    setRestoreNote(
      `Restored. You now have ${count(merged.done.length, 'finished lesson')}, ${count(merged.stories.length, 'solved problem')} and ${count(merged.deck.length, 'review question')}.`
    );
  };

  return (
    <div className="space-y-4 pb-3">
      <p className={META}>
        Progress is saved on this phone automatically, with no account. Clearing your browser data
        erases it, so keep a backup code. The same code moves it to another phone.
      </p>

      <div className="space-y-2">
        <button type="button" onClick={show} className={PRIMARY}>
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
              <button type="button" onClick={copy} className={OUTLINE}>
                <SwapIcon icon={copyNote === COPIED ? Check : Copy} className="h-4 w-4" />
                Copy
              </button>
              {typeof navigator.share === 'function' && (
                <button type="button" onClick={share} className={OUTLINE}>
                  <Share2 className="h-4 w-4" aria-hidden="true" />
                  Share
                </button>
              )}
            </div>
          </>
        )}
        <p role="status" className="text-[13px] font-semibold text-brand-dark">
          {copyNote}
        </p>
      </div>

      <form onSubmit={restore} className="space-y-2 border-t border-line pt-3">
        <label htmlFor="restore-code" className="block text-[13px] font-bold">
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
          className={OUTLINE}
        >
          Restore
        </button>
        <p role="status" className="text-[13px] font-semibold text-brand-dark">
          {restoreNote}
        </p>
      </form>
    </div>
  );
}
