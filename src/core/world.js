// The world registry: every country the globe can show. Each country's scene is loaded
// lazily (dynamic import) so only the country you enter is downloaded.
import { hasCrossedBorder, isCollectionFought } from './save.js';
import { COLLECTIONS } from './collections.js';
import { denmarkData } from '../data/denmark.js';
import { norwayData } from '../data/norway.js';
import { swedenData } from '../data/sweden.js';
import { englandData } from '../data/england.js';

// `load` returns the module that exports buildCountry({container, data, onReturnToGlobe}).
// For checkpoint 1 every country uses the shared arrival scene; each gets its own map from checkpoint 2.
const arrival = () => import('../countries/arrival.js');
const denmark = () => import('../countries/denmark.js');
const norway = () => import('../countries/norway.js');
const sweden = () => import('../countries/sweden.js');
const england = () => import('../countries/england.js');

export const WORLD = [
  { data: denmarkData, requires: [], hint: 'Your starting country.', load: denmark },
  { data: norwayData, requires: ['denmark'], hint: 'Gather enough knowledge in Denmark to sail on.', load: norway },
  { data: swedenData, requires: ['norway'], hint: 'Gather enough knowledge in Norway to sail on.', load: sweden },
  {
    data: englandData, requires: [], load: england,
    unlock: () => isCollectionFought(COLLECTIONS.scandinavianUnity.id),
    hint: 'Only reachable by raising the Great Heathen Army: complete Denmark, Norway and Sweden.',
  },
];

let previewUnlockAll = false; // checkpoint-review switch, removed later
export const setPreviewUnlockAll = (v) => { previewUnlockAll = v; };
export const getPreviewUnlockAll = () => previewUnlockAll;

export function worldState() {
  return WORLD.map((w) => ({
    id: w.data.id, name: w.data.name, latLon: w.data.latLon, borderOutline: w.data.borderOutline, hint: w.hint, load: w.load, data: w.data,
    hasContent: true,
    unlocked: previewUnlockAll || (w.unlock ? w.unlock() : w.requires.every(hasCrossedBorder)),
  }));
}
