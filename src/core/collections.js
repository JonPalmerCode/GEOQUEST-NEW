import { hasCrossedBorder } from './save.js';

// A collection is a set of countries that, once all crossed, unlock
// something bigger — the Scandinavian Collection unlocking the Great
// Heathen Army battle and England, the Classical World collection
// unlocking Alexander's conquests, etc. One system, reused everywhere.

export const COLLECTIONS = {
  scandinavianUnity: {
    id: 'scandinavianUnity',
    name: 'The Viking North',
    memberCountryIds: ['denmark', 'norway', 'sweden'],
    description: 'Learn the whole Viking north: Denmark, Norway and Sweden. Only then can you follow the Danish-led Great Heathen Army to England.',
    reward: 'Unlocks the Great Heathen Army battle (a Danish-led force), and England itself.',
  },
  classicalWorld: {
    id: 'classicalWorld',
    name: 'The Classical World',
    memberCountryIds: ['rome', 'sparta', 'athens'],
    description: 'Learn Rome, Sparta and Athens, the three great powers of the classical Mediterranean. Only then can you follow Alexander the Great to Gaugamela.',
    reward: 'Unlocks the Battle of Gaugamela, where Alexander ended the Persian Empire.',
  },
};

export function getCollectionProgress(collection) {
  const completed = collection.memberCountryIds.filter((id) => hasCrossedBorder(id));
  return {
    completedCount: completed.length,
    total: collection.memberCountryIds.length,
    isComplete: completed.length === collection.memberCountryIds.length,
    completedIds: completed,
  };
}
