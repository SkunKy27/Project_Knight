import { defaultState } from './etat.js';

export const SAVE_KEY = 'projectKnightReforgedSave_v1';
export const SAVE_VERSION = 2;

/** Met à niveau une sauvegarde historique sans écraser sa progression. */
export function migrateSave(saved) {
    if (!saved || typeof saved !== 'object' || !saved.joueur) return null;

    const version = Number.isInteger(saved.saveVersion) ? saved.saveVersion : 0;
    if (version > SAVE_VERSION) return null;

    const defaults = defaultState();
    const migrated = {
        ...defaults,
        ...saved,
        saveVersion: SAVE_VERSION,
        joueur: { ...defaults.joueur, ...saved.joueur },
        progression: { ...defaults.progression, ...(saved.progression || {}) },
        inventaire: Array.isArray(saved.inventaire) ? saved.inventaire : defaults.inventaire,
        equipements: Array.isArray(saved.equipements) ? saved.equipements : defaults.equipements,
        equipe: { ...defaults.equipe, ...(saved.equipe || {}) },
        quetes: Array.isArray(saved.quetes) ? saved.quetes : defaults.quetes
    };

    // Les sauvegardes v1 ne possédaient pas les nouveaux emplacements.
    if (version < 2) {
        migrated.equipements = [];
        migrated.equipe = { arme: null, armure: null, relique: null };
    }
    // Normalise également les sauvegardes partielles ou éditées manuellement.
    ['arme', 'armure', 'relique'].forEach(slot => {
        const item = migrated.equipe[slot];
        if (typeof item === 'string') migrated.equipe[slot] = null;
        if (item && typeof item === 'object' && !item.id) migrated.equipe[slot] = null;
    });
    return migrated;
}
