// The character's portrait: a picture the player picks, kept in the
// character file itself (state.portrait) so the Battle Tracker and the
// Owlbear sheet show it with no second file to hand over. Offered on
// Name & Concept, where a character begins, and above the sheet, where it
// lives once it exists - a portrait is something people change later.
//
// The portrait is a small square crop. The whole picture it was cut from
// is kept beside it (state.portraitFull), and clicking the portrait opens
// that picture full size. A character with no full picture opens the crop.

import { el } from '../ui.js';
import { portraitOf, fullPortraitOf } from '../state.js';
import { portraitFromFile } from '../media.js';

function openFullPortrait(src, alt) {
  const dialog = el('dialog', {
    class: 'portrait-view',
    onClick: () => dialog.close(),
    onClose: () => dialog.remove(),
  }, [el('img', { src, alt })]);
  document.body.appendChild(dialog);
  dialog.showModal();
}

export default function buildPortraitField(state, { persist = () => {}, rerender = () => {}, compact = false } = {}) {
  const current = portraitOf(state);
  const full = fullPortraitOf(state) || current;
  const alt = `Portrait of ${state.name || 'this character'}`;
  const note = el('span', { class: 'portrait-note' });

  const input = el('input', {
    type: 'file',
    accept: 'image/png,image/jpeg,image/webp,image/gif',
    class: 'portrait-input',
    onChange: async (e) => {
      const file = e.target.files?.[0];
      e.target.value = ''; // picking the same picture again still fires
      if (!file) return;
      try {
        const picked = await portraitFromFile(file);
        state.portrait = picked.portrait;
        state.portraitFull = picked.full;
        persist();
        rerender();
      } catch (err) {
        note.textContent = err.message;
      }
    },
  });

  return el('div', { class: `portrait-field${compact ? ' compact' : ''}` }, [
    current
      ? el('button', {
        type: 'button',
        class: 'portrait-open',
        title: 'See the whole picture',
        'aria-label': `${alt}: see the whole picture`,
        onClick: () => openFullPortrait(full, alt),
      }, [el('img', { class: 'portrait-img', src: current, alt })])
      : el('div', { class: 'portrait-img portrait-empty', 'aria-hidden': 'true' }, '?'),
    el('div', { class: 'portrait-controls' }, [
      el('label', { class: 'file-link portrait-pick' }, [current ? 'Change portrait' : 'Add a portrait', input]),
      current ? el('button', {
        type: 'button',
        class: 'file-link',
        text: 'Remove',
        onClick: () => {
          state.portrait = null;
          state.portraitFull = null;
          persist();
          rerender();
        },
      }) : null,
      compact ? null : el('span', { class: 'portrait-hint' },
        'Saved in the character file, so the Battle Tracker and the Owlbear sheet show it too. The circle is a square crop; click it to see the whole picture.'),
      note,
    ]),
  ]);
}
