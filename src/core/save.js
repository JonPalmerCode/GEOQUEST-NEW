// Local save with slots. No backend: everything lives in this browser's localStorage.
import { CountryProgress } from './progress.js';

export const SLOT_COUNT = 3;
const KEY = (n) => `geoquest-save-v2-slot-${n}`;
const blank = () => ({ version: 2, createdAt: Date.now(), updatedAt: Date.now(), currentCountry: 'denmark', countries: {}, journal: [], collections: {} });

let activeSlot = null;
let data = null;

function read(n) { try { const r = localStorage.getItem(KEY(n)); return r ? JSON.parse(r) : null; } catch { return null; } }
function flush() { if (activeSlot == null || !data) return; data.updatedAt = Date.now(); try { localStorage.setItem(KEY(activeSlot), JSON.stringify(data)); } catch { /* storage blocked: play on in memory */ } }

export function listSlots() {
  return Array.from({ length: SLOT_COUNT }, (_, i) => {
    const d = read(i + 1);
    if (!d) return { slot: i + 1, exists: false };
    const crossed = Object.values(d.countries ?? {}).filter((c) => c.crossed).length;
    return { slot: i + 1, exists: true, updatedAt: d.updatedAt, currentCountry: d.currentCountry, crossed, journal: (d.journal ?? []).length };
  });
}
export function startSlot(n, { fresh = false } = {}) { activeSlot = n; data = (!fresh && read(n)) || blank(); flush(); }
export function deleteSlot(n) { try { localStorage.removeItem(KEY(n)); } catch { /* ignore */ } }
export function activeSlotNumber() { return activeSlot; }

export function getCurrentCountry() { return data.currentCountry; }
export function setCurrentCountry(id) { data.currentCountry = id; flush(); }

export function saveCountryProgress(id, progress) { data.countries[id] = progress.toJSON(); flush(); }
export function loadCountryProgress(id, countryData) { const j = data.countries[id]; return j ? CountryProgress.fromJSON(countryData, j) : new CountryProgress(countryData); }
export function hasCrossedBorder(id) { return !!data?.countries[id]?.crossed; }
export function isCollectionFought(id) { return !!data?.collections[id]?.fought; }
export function markCollectionFought(id) { data.collections[id] = { ...data.collections[id], fought: true }; flush(); }
export function appendJournalEntry(entry) { data.journal.push({ ...entry, at: Date.now() }); flush(); }

// ---- per-country flags and rewards written from outside a country scene (e.g. when a battle arena ends) ----
export function setCountryFlag(id, key, value = true) { const c = (data.countries[id] ??= { knowledge: 0, landmarksAnswered: [], crossed: false, flags: {} }); c.flags = { ...(c.flags ?? {}), [key]: value }; flush(); }
export function getCountryFlag(id, key) { return data?.countries[id]?.flags?.[key]; }
export function addCountryKnowledge(id, n) { const c = (data.countries[id] ??= { knowledge: 0, landmarksAnswered: [], crossed: false, flags: {} }); c.knowledge = (c.knowledge ?? 0) + n; flush(); }
