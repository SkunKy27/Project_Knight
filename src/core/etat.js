import { QUETES_INITIALES } from '../data/quetes.js';
import { OBJETS } from '../data/objets.js';

export function defaultState() {
    return {
            joueur: {
                nom: 'Chevalier',
                niveau: 1,
                pvMax: 30,
                pv: 30,
                attaqueBase: 6,
                defenseBase: 2,
                bonusArme: 0,
                bonusArmure: 0,
                enDefense: false,
                xp: 0,
                xpSuivant: 20,
                energie: 0,
                energieMax: 3,
                or: 15,
                clefs: 1
            },
            inventaire: [
                { ...OBJETS.potion, quantite: 2 },
                { ...OBJETS.elixir, quantite: 1 }
            ],
            equipements: [],
            equipe: { arme: null, armure: null, relique: null },
            progression: {
                victoiresForet: 0,
                combatsAvantBossForet: 5,
                bossForetVaincu: false,
                donjonDebloque: false,
                victoiresDonjon: 0,
                combatsAvantBossDonjon: 4,
                bossDonjonVaincu: false
            },
            quetes: QUETES_INITIALES.map(quete => ({ ...quete })),
            zoneActuelle: 'foret'
        };
}
