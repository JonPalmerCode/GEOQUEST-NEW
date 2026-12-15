import { hasCrossedBorder } from './save.js';

// A collection is a set of countries that, once all crossed, unlock
// something bigger — the Scandinavian Collection unlocking the Great
// Heathen Army battle and England, the Classical World collection
// unlocking Alexander's conquests, etc. One system, reused everywhere.

export const COLLECTIONS = {
  scandinavianUnity: {
    id: 'scandinavianUnity',
    name: 'Scandinavian Unity',
    memberCountryIds: ['denmark', 'norway', 'sweden'],
    description: 'Unite Denmark, Norway, and Sweden to raise the Great Heathen Army and open the road to England.',
    reward: 'Unlocks the Great Heathen Army battle, and England itself.',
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
