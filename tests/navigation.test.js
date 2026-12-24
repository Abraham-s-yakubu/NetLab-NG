import test from 'node:test';
import assert from 'node:assert/strict';
import { ABOUT_PAGE, HOME_PAGE, SECTIONS, pageFromHash, sectionOf } from '../src/lib/navigation.js';

const pages = SECTIONS.flatMap((section) => section.pages.map((page) => page.id));

test('the bottom bar has four sections and no page is listed twice', () => {
  assert.equal(SECTIONS.length, 4);
  assert.equal(new Set(pages).size, pages.length);
  assert.ok(SECTIONS.every((section) => section.pages.length >= 1 && section.pages.length <= 4));
});

test('every page can be reached from its address', () => {
  for (const page of [...pages, ABOUT_PAGE]) assert.equal(pageFromHash(`#${page}`), page);
  assert.equal(sectionOf('review').id, 'practice');
  assert.equal(sectionOf(ABOUT_PAGE), undefined);
});

test('an empty or unknown address opens the lessons', () => {
  for (const hash of ['', '#', '#nope', '#toString', '#learn', undefined]) {
    assert.equal(pageFromHash(hash), HOME_PAGE);
  }
});
