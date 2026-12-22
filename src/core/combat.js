/** Calculs déterministes du combat; les probabilités restent dans l'orchestrateur UI. */
export function calculateAttackDamage(attack, defense, variance = 0, critical = false) {
    let damage = Math.max(1, attack - defense + variance);
    if (critical) damage = Math.floor(damage * 1.6);
    return damage;
}

export function calculateDivineDamage(attack, defense) {
    return Math.max(1, Math.floor(attack * 2.3) - defense);
}

export function calculateEnemyDamage(attack, defense, variance = 0, guarding = false) {
    let damage = Math.max(1, attack - defense + variance);
    if (guarding) damage = Math.max(1, Math.floor(damage / 2));
    return damage;
}
