// ===== DONNÉES STATIQUES ET ÉTAT PARTAGÉ =====
// Ce fichier contient l’état initial du jeu, les ennemis et la création des ennemis.

// ===== ÉTAT DU JEU =====

let joueur = {
    nom: "Chevalier",
    niveau: 1,
    pvMax: 30,
    pv: 30,
    attaque: 6,
    defense: 2,
    enDefense: false,
    xp: 0,
    xpPourNiveauSuivant: 20,
    energie: 0,
    energieMax: 3,
    or: 0,
    clefs: 0,
    // ==== Ajout des slots d'équipement ici ====
    armeEquipee: null,
    armureEquipee: null,
    accessoireEquipe: null
};

let inventaire = [
    { nom: "Potion de vie", type: "consommable", quantite: 2, effet: "soin", valeur: 15 }
];

let progression = {
    victoiresForet: 0,
    donjonDebloque: false,
    combatsAvantBossForet: Math.floor(Math.random() * 4) + 8, // Nombre aléatoire entre 8 et 12
};

let zoneActuelle = 'foret';
let ennemi;

// ===== DONNÉES ENNEMIS =====

const ennemisForet = [
    { nom: "Sylphides Noires", pvMax: 18, attaque: 4, defense: 1, xpDonne: 7, image: "images/Forest/sylphides_noires.png" },
    { nom: "Peste Baveuse", pvMax: 15, attaque: 3, defense: 1, xpDonne: 6, image: "images/Forest/peste_baveuse.png"},
    { nom: "Chasseur Bannie", pvMax: 22, attaque: 5, defense: 2, xpDonne: 9, image: "images/Forest/chasseur_bannie.png" },
    { nom: "Racine Vivante", pvMax: 30, attaque: 6, defense: 3, xpDonne: 12, image: "images/Forest/racine_vivante.png" }
];
const bossForet = {
    nom: "Troll Affamé",
    pvMax: 35,
    attaque: 8,
    defense: 5,
    xpDonne: 25,
    image: "images/Forest/boss.png"
};

const ennemisDonjon = [
    { nom: "Goule instruite", pvMax: 25, attaque: 7, defense: 2, xpDonne: 15, image: "images/Donjon/goule.png" },
    { nom: "Squelette Gardien", pvMax: 30, attaque: 9, defense: 4, xpDonne: 18, image: "images/Donjon/squelette.png" },
    { nom: "Ombre Maudite", pvMax: 45, attaque: 15, defense: 7, xpDonne: 20, image: "images/Donjon/ombre.png" }
];

function creerEnnemi() {
    // Boss de la forêt après un certain nombre de combats
    if (zoneActuelle ===  'foret' && progression.victoiresForet >= progression.combatsAvantBossForet) {
        ennemi = {
            nom: bossForet.nom,
            pvMax: bossForet.pvMax,
            pv: bossForet.pvMax,
            attaque: bossForet.attaque,
            defense: bossForet.defense,
            xpDonne: bossForet.xpDonne,
            image: bossForet.image,
            estBoss: true
        };
        return;
    }
    let liste = zoneActuelle === 'donjon' ? ennemisDonjon : ennemisForet;
    const modele = liste[Math.floor(Math.random() * liste.length)];

    ennemi = {
        nom: modele.nom,
        pvMax: modele.pvMax,
        pv: modele.pvMax,
        attaque: modele.attaque,
        defense: modele.defense,
        xpDonne: modele.xpDonne,
        image: modele.image,
        estBoss: false
    };
}
// --- Coffres --- 

const RARETES = {
  commun: { chance: 70, couleur: "#b0b0b0", label: "Commun" },
  rare: { chance: 25, couleur: "#3b82f6", label: "Rare" },
  epique: { chance: 5, couleur: "#a855f7", label: "Épique" }
};

const OBJETS_COFFRE = {
    commun: [
        { nom: "Potion de vie", type: "consommable", effet: "soin", valeur: 20 },
        { nom: "Potion de mana", type: "consommable", effet: "mana", valeur: 20 },
        { nom: "Dague rouillé", type: "arme", degats:5 },
    ],
    rare: [
        { nom: "Épée en argent", type: "arme", degats: 15 },
        { nom: "Armure de cuir renforcé", type: "armure", defense: 10 },
    ],
    epique: [
        { nom: "Lame des ténèbres", type: "arme", degats: 30 },
        { nom: "Amulette maudite", type: "accessoire", bonus: "critique+10%" },
    ]
};
