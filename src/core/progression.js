export function getCombatThreshold(progression, zone) {
    return zone === 'donjon' ? progression.combatsAvantBossDonjon : progression.combatsAvantBossForet;
}
