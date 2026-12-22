import { EQUIPEMENTS, getEquipment } from '../data/equipements.js';

const SLOTS = ['arme', 'armure', 'relique'];

export function equipmentTotals(state) {
    const totals = { attaque: 0, defense: 0, pvMax: 0, energieMax: 0, critique: 0 };
    SLOTS.forEach(slot => {
        const equipped = state.equipe?.[slot];
        const template = equipped && getEquipment(equipped.id);
        if (!template) return;
        [template.bonus, template.malus].forEach(modifiers => {
            Object.entries(modifiers || {}).forEach(([stat, value]) => {
                if (stat in totals) totals[stat] += value;
            });
        });
    });
    return totals;
}

export function effectiveStats(state) {
    const player = state.joueur;
    const bonuses = equipmentTotals(state);
    return {
        attaque: player.attaqueBase + player.bonusArme + bonuses.attaque,
        defense: Math.max(0, player.defenseBase + player.bonusArmure + bonuses.defense),
        pvMax: Math.max(1, player.pvMax + bonuses.pvMax),
        energieMax: Math.max(1, player.energieMax + bonuses.energieMax),
        critique: Math.min(0.75, Math.max(0, 0.2 + bonuses.critique))
    };
}

export function grantEquipment(state, templateOrId) {
    const template = typeof templateOrId === 'string' ? getEquipment(templateOrId) : templateOrId;
    if (!template) return null;
    const owned = { id: template.id, uid: `${template.id}_${Date.now()}_${Math.random().toString(36).slice(2, 7)}` };
    state.equipements ||= [];
    state.equipements.push(owned);
    return owned;
}

export function equipEquipment(state, uid) {
    const ownedIndex = state.equipements.findIndex(item => item.uid === uid);
    if (ownedIndex < 0) return null;
    const owned = state.equipements[ownedIndex];
    const template = getEquipment(owned.id);
    if (!template || !SLOTS.includes(template.emplacement)) return null;
    const previous = state.equipe[template.emplacement];
    state.equipe[template.emplacement] = { id: owned.id, uid: owned.uid };
    state.equipements.splice(ownedIndex, 1);
    if (previous) state.equipements.push(previous);
    const stats = effectiveStats(state);
    state.joueur.pv = Math.min(state.joueur.pv, stats.pvMax);
    state.joueur.energie = Math.min(state.joueur.energie, stats.energieMax);
    return template;
}

export function buyEquipment(state, id) {
    const template = getEquipment(id);
    if (!template || state.joueur.or < template.prix) return null;
    state.joueur.or -= template.prix;
    return grantEquipment(state, template);
}

export function sellEquipment(state, uid) {
    const index = state.equipements.findIndex(item => item.uid === uid);
    if (index < 0) return null;
    const [owned] = state.equipements.splice(index, 1);
    const template = getEquipment(owned.id);
    if (template) state.joueur.or += Math.max(1, Math.floor(template.prix * 0.4));
    return template;
}

export function rollEquipment({ dungeon = false, boss = false } = {}) {
    const weights = EQUIPEMENTS.map(item => {
        let weight = item.rarete === 'commun' ? 58 : item.rarete === 'rare' ? 30 : 12;
        if (dungeon && item.rarete !== 'commun') weight *= 1.6;
        if (boss && item.rarete === 'maudit') weight *= 1.5;
        return weight;
    });
    const total = weights.reduce((sum, weight) => sum + weight, 0);
    let roll = Math.random() * total;
    for (let index = 0; index < EQUIPEMENTS.length; index++) {
        roll -= weights[index];
        if (roll <= 0) return EQUIPEMENTS[index];
    }
    return EQUIPEMENTS[0];
}
