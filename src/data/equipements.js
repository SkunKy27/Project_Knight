export const RARETES = {
    commun: { nom: 'Commun', classe: 'rarity-common', poids: 58 },
    rare: { nom: 'Rare', classe: 'rarity-rare', poids: 30 },
    maudit: { nom: 'Maudit', classe: 'rarity-cursed', poids: 12 }
};

export const EQUIPEMENTS = [
    { id: 'epee_rouillee', nom: 'Épée de Fer ternie', emplacement: 'arme', rarete: 'commun', bonus: { attaque: 2 }, prix: 28, desc: '+2 ATQ' },
    { id: 'lame_garde', nom: 'Lame du Garde', emplacement: 'arme', rarete: 'commun', bonus: { attaque: 3 }, prix: 42, desc: '+3 ATQ' },
    { id: 'epee_lunaire', nom: 'Épée lunaire', emplacement: 'arme', rarete: 'rare', bonus: { attaque: 5, critique: 0.08 }, prix: 95, desc: '+5 ATQ • +8% critique' },
    { id: 'fendoir_troll', nom: 'Fendoir du Troll', emplacement: 'arme', rarete: 'maudit', bonus: { attaque: 9 }, malus: { defense: -1 }, prix: 150, desc: '+9 ATQ • −1 DÉF' },
    { id: 'armure_cuir', nom: 'Cuirasse de voyage', emplacement: 'armure', rarete: 'commun', bonus: { defense: 2, pvMax: 4 }, prix: 30, desc: '+2 DÉF • +4 PV max' },
    { id: 'maille_gardien', nom: 'Cotte du Gardien', emplacement: 'armure', rarete: 'rare', bonus: { defense: 4, pvMax: 8 }, prix: 105, desc: '+4 DÉF • +8 PV max' },
    { id: 'harnois_cendre', nom: 'Harnois des Cendres', emplacement: 'armure', rarete: 'maudit', bonus: { defense: 7, pvMax: 14 }, malus: { attaque: -2 }, prix: 165, desc: '+7 DÉF • +14 PV max • −2 ATQ' },
    { id: 'relique_veille', nom: 'Médaillon de veille', emplacement: 'relique', rarete: 'commun', bonus: { energieMax: 1 }, prix: 35, desc: '+1 Énergie max' },
    { id: 'relique_foi', nom: 'Sceau de la Foi', emplacement: 'relique', rarete: 'rare', bonus: { pvMax: 8, critique: 0.05 }, prix: 110, desc: '+8 PV max • +5% critique' },
    { id: 'relique_sang', nom: 'Cœur de sang', emplacement: 'relique', rarete: 'maudit', bonus: { attaque: 4, energieMax: 1 }, malus: { pvMax: -8 }, prix: 155, desc: '+4 ATQ • +1 Énergie max • −8 PV max' },
    { id: 'dague_ombre', nom: 'Dague de l’ombre', emplacement: 'arme', rarete: 'rare', bonus: { attaque: 4, critique: 0.12 }, prix: 115, desc: '+4 ATQ • +12% critique' },
    { id: 'relique_void', nom: 'Œil du Néant', emplacement: 'relique', rarete: 'maudit', bonus: { attaque: 6, critique: 0.15 }, malus: { defense: -2 }, prix: 180, desc: '+6 ATQ • +15% critique • −2 DÉF' },
    { id: 'marteau_benediction', nom: 'Marteau de la Bénédiction', emplacement: 'arme', rarete: 'rare', bonus: { attaque: 6 }, prix: 125, desc: '+6 ATQ' },
    { id: 'armure_pelerin', nom: 'Manteau du Pèlerin', emplacement: 'armure', rarete: 'commun', bonus: { defense: 1, pvMax: 6 }, prix: 26, desc: '+1 DÉF • +6 PV max' }
];

export function getEquipment(id) { return EQUIPEMENTS.find(item => item.id === id); }
export function equipmentStats(item) {
    return { attaque: (item.bonus?.attaque || 0) + (item.malus?.attaque || 0), defense: (item.bonus?.defense || 0) + (item.malus?.defense || 0), pvMax: (item.bonus?.pvMax || 0) + (item.malus?.pvMax || 0), critique: (item.bonus?.critique || 0) + (item.malus?.critique || 0), energieMax: (item.bonus?.energieMax || 0) + (item.malus?.energieMax || 0) };
}
