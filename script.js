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
// ==== Ajout d'une propriété pour l'or du joueur ====    
    or: 0
};

let inventaire = [
    { nom: "Potion de vie", quantite: 2, effet: "soin", valeur: 15 }
];

let progression = {
    victoiresForet: 0,
    donjonDebloque: false
};

let zoneActuelle = 'foret';
let ennemi;

// ===== DONNÉES ENNEMIS =====

const ennemisForet = [
    { nom: "Sylphides Noires", pvMax: 18, attaque: 4, defense: 1, xpDonne: 7, image: "images/Forest/sylphides_noires.png" },
    { nom: "Chasseur Bannie", pvMax: 22, attaque: 5, defense: 2, xpDonne: 9, image: "images/Forest/chasseur_bannie.png" },
    { nom: "Racine Vivante", pvMax: 30, attaque: 6, defense: 3, xpDonne: 12, image: "images/Forest/racine_vivante.png" }
];

const ennemisDonjon = [
    { nom: "Goule instruite", pvMax: 25, attaque: 7, defense: 2, xpDonne: 15, image: "images/Donjon/goule.png" },
    { nom: "Squelette Gardien", pvMax: 30, attaque: 9, defense: 4, xpDonne: 18, image: "images/Donjon/squelette.png" },
    { nom: "Ombre Maudite", pvMax: 45, attaque: 15, defense: 7, xpDonne: 20, image: "images/Donjon/ombre.png" }
];

function creerEnnemi() {
    let liste = zoneActuelle === 'donjon' ? ennemisDonjon : ennemisForet;
    const modele = liste[Math.floor(Math.random() * liste.length)];

    ennemi = {
        nom: modele.nom,
        pvMax: modele.pvMax,
        pv: modele.pvMax,
        attaque: modele.attaque,
        defense: modele.defense,
        xpDonne: modele.xpDonne,
        image: modele.image
    };
}

// ===== NAVIGATION ENTRE ÉCRANS =====

function afficherEcran(nomEcran) {
    document.querySelectorAll('.ecran').forEach(e => e.classList.remove('actif'));

    if (nomEcran === 'carte') {
        document.getElementById('carte').classList.add('actif');
        lancerMusique(musiqueExploration);
    } else if (nomEcran === 'combat') {
        document.getElementById('ecran-combat').classList.add('actif');
        lancerMusique(musiqueCombat);
    } else if (nomEcran === 'village') {
        document.getElementById('ecran-village').classList.add('actif');
        document.getElementById('or-village').textContent = joueur.or;
//        lancerMusique(musiqueExploration);
      lancerMusique(musiqueVillage);
    }
}

function allerZone(nomZone) {
    if (nomZone === 'donjon' && !progression.donjonDebloque) {
        alert("Le donjon est verrouillé ! Gagne 3 combats en Forêt pour le débloquer.");
        return;
    }

    if (nomZone === 'village') {
        afficherEcran('village');
//        alert("Le village n'est pas encore implémenté !");
        return;
    }

    zoneActuelle = nomZone;
    afficherEcran('combat');
    demarrerCombat();
}

function apresVictoire(zone) {
    if (zone === 'foret') {
        progression.victoiresForet++;
        if (progression.victoiresForet >= 3 && !progression.donjonDebloque) {
            progression.donjonDebloque = true;
            document.getElementById('zone-donjon').classList.remove('verrouillee');
            alert("🎉 Le Donjon est maintenant débloqué !");
        }
    }
}

// ===== RÉFÉRENCES DOM =====

const vieJoueurBarre = document.getElementById("vie-joueur");
const vieEnnemiBarre = document.getElementById("vie-ennemi");
const texteVieJoueur = document.getElementById("texte-vie-joueur");
const texteVieEnnemi = document.getElementById("texte-vie-ennemi");
const nomEnnemiTexte = document.getElementById("nom-ennemi");
const niveauJoueurTexte = document.getElementById("niveau-joueur");
const barreXP = document.getElementById("barre-xp");
const texteXP = document.getElementById("texte-xp");
const barreEnergie = document.getElementById("barre-energie");
const texteEnergie = document.getElementById("texte-energie");
const spriteEnnemi = document.getElementById("sprite-ennemi");
const btnSouffleDivin = document.getElementById("btn-souffle-divin");
const log = document.getElementById("log");

const btnAttaquer = document.getElementById("btn-attaquer");
const btnDefendre = document.getElementById("btn-defendre");
const btnSoigner = document.getElementById("btn-soigner");
const btnRecommencer = document.getElementById("btn-recommencer");
const btnNouvellePartie = document.getElementById("btn-nouvelle-partie");

// ===== SON =====

const musiqueVillage = new Audio('sons/musique_village.mp3');
const musiqueExploration = new Audio('sons/musique_exploration.mp3');
const musiqueCombat = new Audio('sons/musique_combat.mp3');
musiqueVillage.loop = true;
musiqueExploration.loop = true;
musiqueCombat.loop = true;
musiqueVillage.volume = 0.3;
musiqueExploration.volume = 0.3;
musiqueCombat.volume = 0.3;

const sonEpee = new Audio('sons/son_epee.wav');
const sonDegats = new Audio('sons/son_degats.wav');
const sonVictoire = new Audio('sons/son_victoire.wav');
const sonDefaite = new Audio('sons/son_defaite.wav');

let sonActif = true;

// ===== BOUTON MUTE =====
const btnMute = document.getElementById("btn-mute");
let sonCoupe = false;

btnMute.addEventListener("click", () => {
    sonCoupe = !sonCoupe;

    musiqueExploration.muted = sonCoupe;
    musiqueCombat.muted = sonCoupe;

    // Si tu as d'autres sons (attaque, victoire, etc.), ajoute-les ici aussi :
    // sonAttaque.muted = sonCoupe;
    // sonVictoire.muted = sonCoupe;

    btnMute.textContent = sonCoupe ? "🔇" : "🔊";
});


const btnSon = document.getElementById('btnSon');

btnSon.addEventListener('click', () => {
    sonActif = !sonActif;
    btnSon.textContent = sonActif ? '🔊' : '🔇';

    if (sonActif) {
        const ecranActif = document.getElementById('ecran-combat').classList.contains('actif');
        lancerMusique(ecranActif ? musiqueCombat : musiqueExploration , musiqueVillage);
    } else {
        musiqueExploration.pause();
        musiqueCombat.pause();
        musiqueVillage.pause();
    }
});

function jouerSon(son) {
    if (!sonActif) return;
    son.currentTime = 0;
    son.play();
}

function lancerMusique(musique) {
    if (!sonActif) return;
    musiqueExploration.pause();
    musiqueCombat.pause();
    musiqueVillage.pause();
    musique.currentTime = 0;
    musique.play().catch(() => {
        console.log("Lecture bloquée, en attente d'interaction utilisateur...");
    });
}

// ===== AFFICHAGE =====

function majAffichage() {
    const pourcentJoueur = (joueur.pv / joueur.pvMax) * 100;
    vieJoueurBarre.style.width = pourcentJoueur + "%";
    texteVieJoueur.textContent = `PV: ${joueur.pv} / ${joueur.pvMax}`;

    if (ennemi) {
        const pourcentEnnemi = (ennemi.pv / ennemi.pvMax) * 100;
        vieEnnemiBarre.style.width = pourcentEnnemi + "%";
        texteVieEnnemi.textContent = `PV: ${ennemi.pv} / ${ennemi.pvMax}`;
    }

    niveauJoueurTexte.textContent = `Nv. ${joueur.niveau}`;
    barreXP.style.width = (joueur.xp / joueur.xpPourNiveauSuivant) * 100 + "%";
    texteXP.textContent = `XP: ${joueur.xp} / ${joueur.xpPourNiveauSuivant}`;

    barreEnergie.style.width = (joueur.energie / joueur.energieMax) * 100 + "%";
    texteEnergie.textContent = `Énergie: ${joueur.energie} / ${joueur.energieMax}`;

    btnSouffleDivin.disabled = joueur.energie < joueur.energieMax;

    afficherInventaire();

    document.getElementById("texte-or").textContent = `💰 Or: ${joueur.or}`;


}

function afficherInventaire() {
    const liste = document.getElementById("liste-inventaire");
    liste.innerHTML = "";

    inventaire.forEach((objet, index) => {
        const li = document.createElement("li");
        li.innerHTML = `${objet.nom} x${objet.quantite}
      <button onclick="utiliserObjet(${index})">Utiliser</button>`;
        liste.appendChild(li);
    });
}

function ecrireLog(message) {
    const logDiv = document.getElementById('log');
    const nouveauMessage = document.createElement('p');
    nouveauMessage.innerHTML = message;
    logDiv.appendChild(nouveauMessage);
    log.scrollTop = log.scrollHeight;
}

function flashTouche(element) {
    element.classList.add("touche");
    setTimeout(() => element.classList.remove("touche"), 300);
}

// ===== BOUTONS =====

function desactiverBoutons() {
    btnAttaquer.disabled = true;
    btnDefendre.disabled = true;
    btnSoigner.disabled = true;
    btnSouffleDivin.disabled = true;
}

function reactiverBoutons() {
    btnAttaquer.disabled = false;
    btnDefendre.disabled = false;
    btnSoigner.disabled = false;
    btnSouffleDivin.disabled = joueur.energie < joueur.energieMax;
}

// ===== OBJETS =====

function utiliserObjet(index) {
    if (btnAttaquer.disabled) {
        ecrireLog("⏳ Ce n'est pas le moment d'utiliser un objet.");
        return;
    }
    const objet = inventaire[index];
    if (objet.effet === "soin") {
        joueur.pv = Math.min(joueur.pv + objet.valeur, joueur.pvMax);
        ecrireLog(`Tu utilises ${objet.nom} et récupères ${objet.valeur} PV.`);
    }
    objet.quantite--;
    if (objet.quantite <= 0) inventaire.splice(index, 1);
    majAffichage();
    desactiverBoutons();
    setTimeout(tourEnnemi, 1200);
    sauvegarderPartie();
}

function acheterPotion() {
    const prix = 15;
    if (joueur.or >= prix) {
        joueur.or -= prix;
        const potionExistante = inventaire.find(objet => objet.nom === "Potion de vie");
        if (potionExistante) {
            potionExistante.quantite++;
        } else {
            inventaire.push({ nom: "Potion de vie", quantite: 1, effet: "soin", valeur: 15 });
        }

        document.getElementById('or-village').textContent = joueur.or;
        alert("✅ Tu as acheté une Potion de vie !");
    } else {
        alert("❌ Pas assez d'or pour acheter une Potion de vie.");
    }
}
// ===== XP / NIVEAU =====

function gagnerXP(montant) {
    joueur.xp += montant;
    ecrireLog(`✨ Tu gagnes ${montant} points d'expérience.`);

    while (joueur.xp >= joueur.xpPourNiveauSuivant) {
        joueur.xp -= joueur.xpPourNiveauSuivant;
        monterDeNiveau();
    }
}

function monterDeNiveau() {
    joueur.niveau++;
    joueur.pvMax += 6;
    joueur.attaque += 2;
    joueur.defense += 1;
    joueur.pv = joueur.pvMax;
    joueur.xpPourNiveauSuivant = Math.floor(joueur.xpPourNiveauSuivant * 1.4);

    ecrireLog(`🌟 Niveau supérieur ! Tu es maintenant niveau ${joueur.niveau}.`);
}

// ===== COMBAT =====

function tourJoueur(action) {
    desactiverBoutons();

    if (action === "attaquer") {
        const degats = Math.max(joueur.attaque - ennemi.defense, 1);
        ennemi.pv -= degats;
        ecrireLog(`⚔️ Tu attaques et infliges ${degats} dégâts à ${ennemi.nom}.`);
        joueur.energie = Math.min(joueur.energie + 1, joueur.energieMax);
        jouerSon(sonEpee);
        flashTouche(spriteEnnemi);
    }

    if (action === "defendre") {
        joueur.enDefense = true;
        ecrireLog(`🛡️ Tu te mets en position défensive.`);
    }

    if (action === "soigner") {
        const soin = 8;
        joueur.pv = Math.min(joueur.pv + soin, joueur.pvMax);
        ecrireLog(`🙏 Tu récites une prière et récupères ${soin} PV.`);
    }

    if (action === "souffle-divin") {
        const degats = Math.max((joueur.attaque * 2) - ennemi.defense, 1);
        ennemi.pv -= degats;
        joueur.energie -= joueur.energieMax;
        ecrireLog(`✨ Souffle Divin ! Tu infliges ${degats} dégâts brutaux à ${ennemi.nom} !`);
    }

    majAffichage();

    if (ennemi.pv <= 0) {
        ecrireLog(`💀 ${ennemi.nom} s'effondre. Victoire !`);
        gagnerXP(ennemi.xpDonne);
        finDeCombat(true);
        return;
    }

    setTimeout(tourEnnemi, 1200);
    sauvegarderPartie();
}

function tourEnnemi() {
    let degats = Math.max(ennemi.attaque - joueur.defense, 1);

    if (joueur.enDefense) {
        degats = Math.floor(degats / 2);
        ecrireLog(`🛡️ Ta garde absorbe une partie des dégâts.`);
    }

    joueur.pv -= degats;
    ecrireLog(`👹 ${ennemi.nom} t'attaque et inflige ${degats} dégâts.`);

    jouerSon(sonDegats);
    const spriteJoueur = document.querySelector("#bloc-joueur .sprite");
    flashTouche(spriteJoueur);

    joueur.enDefense = false;
    majAffichage();

    if (joueur.pv <= 0) {
        ecrireLog(`☠️ Tu es tombé au combat...`);
        finDeCombat(false);
        return;
    }

    reactiverBoutons();
}

function demarrerCombat() {
    if (joueur.pv <= 0) {
        joueur.pv = joueur.pvMax;
        joueur.niveau = 1;
        joueur.xp = 0;
        joueur.attaque = 6;
        joueur.defense = 2;
        joueur.pvMax = 30;
        joueur.xpPourNiveauSuivant = 20;
    }

    joueur.enDefense = false;
    joueur.energie = 0;

    creerEnnemi();
    spriteEnnemi.src = ennemi.image;
    nomEnnemiTexte.textContent = ennemi.nom;

    log.innerHTML = "";
    ecrireLog(`Une ${ennemi.nom} surgit de l'ombre...`);

    majAffichage();
    reactiverBoutons();
    btnRecommencer.style.display = "none";

    lancerMusique(musiqueCombat);
}

function finDeCombat(victoire) {
    desactiverBoutons();
    if (victoire) {
        jouerSon(sonVictoire);
        const orGagne = Math.floor(Math.random() * 8) + 3; // Gagner entre 3 et 10 pièces d'or
        joueur.or += orGagne;
        ecrireLog(`💰 Tu récupères ${orGagne} pièces d'or sur le corps de l'ennemi.`);
        btnRecommencer.textContent = "🗺️ Retour à la carte";
        apresVictoire(zoneActuelle);
    } else {
        jouerSon(sonDefaite);
        btnRecommencer.textContent = "🔄 Recommencer l'aventure";
    }
    btnRecommencer.style.display = "inline-block";
    sauvegarderPartie();
}

// ===== SAUVEGARDE =====

function sauvegarderPartie() {
    const donnees = { joueur, inventaire, progression };
    localStorage.setItem("projectKnightSave", JSON.stringify(donnees));

    const statut = document.getElementById("statut-save");
    statut.textContent = "💾 Partie sauvegardée";
    setTimeout(() => { statut.textContent = ""; }, 2000);
}

function chargerPartie() {
    const sauvegarde = localStorage.getItem("projectKnightSave");
    if (sauvegarde) {
        const donnees = JSON.parse(sauvegarde);
        joueur = donnees.joueur;
        inventaire = donnees.inventaire || [];
        progression = donnees.progression || progression;

        if (progression.donjonDebloque) {
            document.getElementById('zone-donjon').classList.remove('verrouillee');
        }

        console.log("✅ Sauvegarde chargée :", donnees);
        return true;
    }
    console.log("⚠️ Aucune sauvegarde trouvée.");
    return false;
}

function reinitialiserPartie() {
    if (!confirm("⚠️ Es-tu sûr de vouloir recommencer à zéro ? Toute progression sera perdue.")) {
        return;
    }

    joueur = {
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
// ==== Ajout d'une propriété pour l'or du joueur ====        
        or: 0
    };

    inventaire = [
        { nom: "Potion de vie", quantite: 2, effet: "soin", valeur: 15 }
    ];

    progression = { victoiresForet: 0, donjonDebloque: false };
    document.getElementById('zone-donjon').classList.add('verrouillee');

    localStorage.removeItem("projectKnightSave");

    ecrireLog("🆕 Nouvelle aventure commencée !");
    afficherEcran('carte');
    majAffichage();
}

// ===== ÉVÉNEMENTS =====

btnAttaquer.addEventListener("click", () => tourJoueur("attaquer"));
btnDefendre.addEventListener("click", () => tourJoueur("defendre"));
btnSoigner.addEventListener("click", () => tourJoueur("soigner"));

btnRecommencer.addEventListener("click", () => {
    const joueurEstMort = joueur.pv <= 0;
    if (joueurEstMort) {
        demarrerCombat();
    } else {
        afficherEcran('carte');
    }
});

btnSouffleDivin.addEventListener("click", () => {
    if (joueur.energie >= joueur.energieMax) {
        tourJoueur("souffle-divin");
    } else {
        ecrireLog("⚡ Pas assez d'énergie pour le Souffle Divin.");
    }
});

btnNouvellePartie.addEventListener("click", () => reinitialiserPartie());

// Déblocage audio navigateur
let audioDebloque = false;
document.addEventListener("click", () => {
    if (!audioDebloque) {
        audioDebloque = true;
        musiqueExploration.play().then(() => musiqueExploration.pause()).catch(() => {});
        musiqueCombat.play().then(() => musiqueCombat.pause()).catch(() => {});
    }
}, { once: true });

document.getElementById("btn-retour-carte-village").addEventListener("click", () => {
    afficherEcran('carte');
});

// ===== DÉMARRAGE =====

const aUneSauvegarde = chargerPartie();

if (aUneSauvegarde) {
    ecrireLog("💾 Partie chargée, bienvenue de retour !");
} else {
    ecrireLog("Nouvelle partie, bonne chance !");
}

afficherEcran('carte');
majAffichage();