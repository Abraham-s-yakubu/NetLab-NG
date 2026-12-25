/**
 * The app's map: five sections in the bottom bar, each with one or more pages.
 * The page is kept in the address after '#', so the phone's back button works.
 */

export const SECTIONS = [
  {
    id: 'learn',
    label: 'Learn',
    pages: [
      { id: 'lessons', label: 'Lessons' },
      { id: 'home', label: 'Home network' },
      { id: 'web', label: 'Websites' },
      { id: 'resources', label: 'Resources' }
    ]
  },
  {
    id: 'practice',
    label: 'Practice',
    pages: [
      { id: 'questions', label: 'Quiz' },
      { id: 'review', label: 'Review' },
      { id: 'fix', label: 'Fix it' },
      { id: 'game', label: 'Game' }
    ]
  },
  {
    id: 'tools',
    label: 'Tools',
    pages: [
      { id: 'cidr', label: 'Subnet calculator' },
      { id: 'binary', label: 'Binary converter' }
    ]
  },
  {
    id: 'reference',
    label: 'Cards',
    pages: [{ id: 'cards', label: 'Cards' }]
  },
  {
    id: 'progress',
    label: 'Progress',
    pages: [{ id: 'progress', label: 'Progress' }]
  }
];

export const HOME_PAGE = 'lessons';
export const ABOUT_PAGE = 'about';

/** The section holding a page, or undefined for the About page. */
export function sectionOf(page) {
  return SECTIONS.find((section) => section.pages.some((item) => item.id === page));
}

/** Anything unknown in the address leads home. */
export function pageFromHash(hash) {
  const page = String(hash).replace(/^#/, '');
  return page === ABOUT_PAGE || sectionOf(page) ? page : HOME_PAGE;
}
