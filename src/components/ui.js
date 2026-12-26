/**
 * The class names every screen shares, so buttons, fields and headings look the
 * same everywhere. Colours and corners are named in tailwind.config.js.
 */

export const FOCUS_RING = 'focus:outline-none focus-visible:ring-2 focus-visible:ring-brand';

// Headings and small print. Nothing on a screen is smaller than 12px.
export const TITLE = 'text-[22px] font-bold leading-tight';
export const HEADING = 'text-[17px] font-bold leading-snug';
export const BODY = 'text-[15px] leading-relaxed';
export const META = 'text-[13px] leading-snug text-muted';

const BUTTON = `inline-flex min-h-12 items-center justify-center gap-2 px-4 text-[15px] font-bold disabled:opacity-50 ${FOCUS_RING}`;

/** The one main action on a screen. */
export const PRIMARY = `btn-solid ${BUTTON} text-white focus-visible:ring-offset-2`;
/** Everything else that is a button. */
export const OUTLINE = `btn-outline ${BUTTON} text-brand-dark`;
/** A button that reads as a link. */
export const LINK = `inline-flex min-h-11 items-center gap-1.5 rounded px-1 text-[13px] font-semibold text-muted underline underline-offset-4 ${FOCUS_RING}`;

/** A choice in a row of choices, one of which is on. */
export const segment = (on) =>
  `flex min-h-12 min-w-0 flex-col items-center justify-center px-1 text-xs font-bold min-[360px]:text-[13px] ${FOCUS_RING} ${
    on ? 'btn-solid text-white' : 'btn-outline text-ink'
  }`;

/** A text box. 16px stops phones zooming in when it is tapped. */
export const FIELD = `field min-h-12 w-full px-3 py-2 font-mono text-base font-semibold text-ink disabled:opacity-75 ${FOCUS_RING}`;
export const LABEL = 'mb-1.5 block text-[13px] font-semibold text-muted';
