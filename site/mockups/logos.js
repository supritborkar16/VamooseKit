// Five static marks, 48 by 48, flat shapes only. a = main colour, b = second colour.
const px = [[0,1,5,6],[0,1,5,6],[1,2,4,5],[1,2,4,5],[2,3,4],[2,3,4],[3]];
export const logos = {
  a: { name: 'Twins', why: 'A V made of two equal halves: the original and its copy.', draw: (a, b) => `<path fill="${a}" d="M2 5h13l8 23v15h-7z"/><path fill="${b}" d="M46 5H33l-8 23v15h7z"/>` },
  b: { name: 'Card', why: 'A memory card with the V cut out of it. The most literal: storage.', draw: (a, b) => `<path fill="${b}" fill-rule="evenodd" d="M8 3h23l13 13v25a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4V7a4 4 0 0 1 4-4Zm3 16 9 20h8l9-20h-8l-5 12-5-12Z"/>` },
  c: { name: 'Layers', why: 'Three Vs settling on top of each other, like backups on a drive.', draw: (a, b) => [3, 16].map(y => `<path fill="${a}" d="M4 ${y}l20 9 20-9v8l-20 9-20-9z"/>`).join('') + `<path fill="${b}" d="M4 29l20 9 20-9v8l-20 9-20-9z"/>` },
  d: { name: 'Check', why: 'The V is a check mark. Every copy is checked: that is what the kit is about.', draw: (a, b) => `<path fill="${b}" d="M2 20h13l7 12L34 4h12L28 44H16z"/>` },
  e: { name: 'Blocks', why: 'Files as blocks. The last one, in red, is the one being checked.', draw: (a, b) => px.flatMap((r, y) => r.map(x => `<rect fill="${y === 6 ? b : a}" x="${x * 6.6 + 1.2}" y="${y * 6.6 + 1.2}" width="5.7" height="5.7"/>`)).join('') }
};
// The same V without gaps, for places that draw their own squares.
export const solidBlocks = px.flatMap((r, y) => r.map(x => `<rect fill="${y === 6 ? '#f00' : '#fff'}" x="${x * 48 / 7}" y="${y * 48 / 7}" width="6.86" height="6.86"/>`)).join('');
export const mark = (id, a = 'currentColor', b = 'var(--red)') => `<svg viewBox="0 0 48 48" aria-hidden="true" class="mk">${logos[id].draw(a, b)}</svg>`;
