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

// ===== QUÊTES =====

let quetes = [
    {
        id: "chass1",
        titre: "Chasseur de monstres 1",
        description: "Remporte 3 combats en Forêt.",
        type: "victoires_foret",
        objectif: 3,
        progres: 0,
        recompenseOr: 20,
        recompenseXP: 15,
        terminee: false,
        recompenseRecuperee: false
    },
    {
        id: "chasseur_troll",
        titre: "Le fléau de la forêt",
        description: "Vaincres le boss de la Forêt.",
        type: "boss_foret",
        objectif: 1,
        progres: 0,
        recompenseOr: 50,
        recompenseXP: 40,
        terminee: false,
        recompenseRecuperee: false
    },
    {
        id: "richesse",
        titre: "Petit trésor",
        description: "Accumule 100 pièces d'or.",
        type: "or_total",
        objectif: 100,
        progres: 0,
        recompenseOr: 0,
        recompenseXP: 30,
        terminee: false,
        recompenseRecuperee: false
    }
];

function mettreAJourQuetes(type, montant = 1) {
    quetes.forEach(quete => {
        if (quete.type === type && !quete.terminee) {
            quete.progres += montant;
            if (quete.progres >= quete.objectif) {
                quete.progres = quete.objectif;
                quete.terminee = true;
                ecrireLog(`📜 Quête terminée : ${quete.titre} ! Va la réclamer au village.`);
            }
        }
    });
}

function verifierQuetesOr() {
    quetes.forEach(quete => {
        if (quete.type === "or_total" && !quete.terminee) {
            quete.progres = joueur.or;
            if (quete.progres >= quete.objectif) {
                quete.progres = quete.objectif;
                quete.terminee = true;
                ecrireLog(`📜 Quête terminée : ${quete.titre} ! Va la réclamer au village.`);
            }
        }
    });
}

function afficherQuetes() {
    const liste = document.getElementById('liste-quetes');
    liste.innerHTML = '';

    quetes.forEach((quete, index ) => {
        const div = document.createElement('div');
        div.classList.add("item-quete");

        let statut ="";
        if (quete.recompenseRecuperee) {
            statut = "✅ Récompense récupérée";
        } else if (quete.terminee) {
            statut = `<button onclick="reclamerQuete(${index})">🎁 Reclamer</button>`;
        } else { 
            statut =`${quete.progres} / ${quete.objectif}`;
        }

        div.innerHTML = `
            <h3>${quete.titre}</h3>
            <p>${quete.description}</p>
            <p>Récompense : ${quete.recompenseOr} or, ${quete.recompenseXP} XP</p>
            <p>${statut}</p>
        `;
        liste.appendChild(div);
    });
}

function reclamerQuete(index) {
    const quete = quetes[index];
    if (quete.terminee && !quete.recompenseRecuperee) {
        joueur.or += quete.recompenseOr;
        gagnerXP(quete.recompenseXP);
        quete.recompenseRecuperee = true;
        ecrireLog(`🎁 Récompense reçue pour "${quete.titre}" !`);
        afficherQuetes();
        sauvegarderPartie();
    }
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
    } else if (nomEcran === 'marchand') {
        document.getElementById('ecran-marchand').classList.add('actif');
        document.getElementById('or-marchand').textContent = joueur.or;
        lancerMusique(musiqueVillage);
    } else if (nomEcran === 'taverne') {
        document.getElementById('ecran-taverne').classList.add('actif');
        document.getElementById('or-taverne').textContent = joueur.or;
        lancerMusique(musiqueVillage);
    } else if (nomEcran === 'inventaireMenu') {
        document.getElementById('ecran-inventaire').classList.add('actif');
        afficherInventaireMenu();
    } else if (nomEcran === 'barde') {
    document.getElementById('ecran-barde').classList.add('actif');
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
        if (ennemi.estBoss) {
            alert("🎉 Kevin Le Terrible a été vaincu ! Tu peux maintenant accéder au Donjon !");

            if (!progression.donjonDebloque) {
                progression.donjonDebloque = true;
                document.getElementById('zone-donjon').classList.remove('verrouillee');
                alert("🎉 Le Donjon est maintenant débloqué !");
            }

            // Réinitialiser le compteur de combats avant le boss pour la prochaine fois
            progression.victoiresForet = 0;
            progression.combatsAvantBossForet = Math.floor(Math.random() * 3) + 4; // Nouveau nombre aléatoire entre 4 et 6
        } else {
            progression.victoiresForet++;
        }
    }
}

/*function apresVictoire(zone) {
    if (zone === 'foret') {
        progression.victoiresForet++;
        if (progression.victoiresForet >= 3 && !progression.donjonDebloque) {
            progression.donjonDebloque = true;
            document.getElementById('zone-donjon').classList.remove('verrouillee');
            alert("🎉 Le Donjon est maintenant débloqué !");
        }
    }
}*/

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
const btnContinuerCombat = document.getElementById("btn-continuer-combat");

const btnNouvellePartie = document.getElementById("btn-nouvelle-partie");
const btnMarchand = document.getElementById("btn-marchand");
const btnTaverne = document.getElementById("btn-taverne");
const btnRetourVillageDepuisMarchand = document.getElementById("btn-retour-village-depuis-marchand");
const btnRetourVillageDepuisTaverne = document.getElementById("btn-retour-village-depuis-taverne");
const btnInventaire = document.getElementById("btn-inventaire-menu");
const btnRetourVillageDepuisInventaire = document.getElementById("btn-retour-carte-inventaire");
const btnBarde = document.getElementById("btn-Barde");
const btnRetourVillageDepuisBarde = document.getElementById("btn-retour-village-depuis-barde");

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
function afficherInventaireMenu() {
    const liste = document.getElementById("liste-inventaire-menu");
    liste.innerHTML = "";

    const potion = inventaire.find(objet => objet.nom === "Potion de vie");

    if (potion && potion.quantite > 0) {
        liste.innerHTML += `<p>🧪 Potions de soin : ${potion.quantite}</p>`;
    } else {
        liste.innerHTML += `<p>Aucune potion.</p>`;
    }

    liste.innerHTML += `<p>💰 Or : ${joueur.or}</p>`;

}
function afficherInventaire() {
    const liste = document.getElementById("liste-inventaire");
    liste.innerHTML = "";
/*
    if (joueur.potions > 0) {
        liste.innerHTML += `<p>🧪 Potions de soin : ${joueur.potions}</p>`;
    } else {
        liste.innerHTML += `<p>Aucune potion.</p>`;
    }
*/
    liste.innerHTML += `<p>💰 Or : ${joueur.or}</p>`;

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
        document.getElementById('or-marchand').textContent = joueur.or;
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
function seReposer() {
    const cout = 5;
    if (joueur.or >= cout) {
        joueur.or -= cout;
        joueur.pv = joueur.pvMax;
        document.getElementById('or-taverne').textContent = joueur.or;
        alert("🛌 Tu te reposes à la taverne et récupères tous tes PV.");
    } else {
        alert("❌ Pas assez d'or pour se reposer.");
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

    if (ennemi.estBoss) {
      spriteEnnemi.classList.add('sprite-boss');
        ecrireLog(`⚔️ Le redoutable ${ennemi.nom} apparaît ! Prépare-toi pour un combat épique !`);
        document.getElementById('bloc-ennemi').classList.add('boss');
    } else {
      spriteEnnemi.classList.remove('sprite-boss');
        ecrireLog(`Une ${ennemi.nom} surgit de l'ombre...`);
        document.getElementById('bloc-ennemi').classList.remove('boss');
    }

    

    majAffichage();
    reactiverBoutons();
    btnContinuerCombat.style.display = "none";
    btnRecommencer.style.display = "none";

    lancerMusique(musiqueCombat);
}

let dernierResultatCombat = null; // null, "victoire" ou "defaite"

function finDeCombat(victoire) {
    desactiverBoutons();
    if (victoire) {
        jouerSon(sonVictoire);
        const orGagne = Math.floor(Math.random() * 8) + 3; // Gagner entre 3 et 10 pièces d'or
        joueur.or += orGagne;
        ecrireLog(`💰 Tu récupères ${orGagne} pièces d'or sur le corps de l'ennemi.`);
//        btnRecommencer.textContent = "🗺️ Retour à la carte";
        apresVictoire(zoneActuelle);
        

        if (zoneActuelle === 'foret' && !ennemi.estBoss) {
            mettreAJourQuetes("victoires_foret");
        }
        if (ennemi.estBoss && zoneActuelle === 'foret') {
            mettreAJourQuetes("boss_foret");

        }
        mettreAJourQuetes("or_total", 0);
        dernierResultatCombat = "victoire";

        if (ennemi.estBoss) {
            btnRecommencer.textContent = "🗺️ Retour à la carte";
            btnRecommencer.style.display = "inline-block";
            btnContinuerCombat.style.display = "none";
        } else {
            // Victoire normale : proposer une option de continuer le combat
            btnRecommencer.textContent = "🗺️ Retour à la carte";
            btnRecommencer.style.display = "inline-block";
            btnContinuerCombat.style.display = "inline-block";
        }


    } else {
        jouerSon(sonDefaite);
        btnRecommencer.textContent = "🔄 Recommencer l'aventure";
        btnRecommencer.style.display = "inline-block";
        btnContinuerCombat.style.display = "none";
        dernierResultatCombat = "defaite";

    }
    sauvegarderPartie();
}


// ===== SAUVEGARDE =====

function sauvegarderPartie() {
    verifierQuetesOr();
    const donnees = { joueur, inventaire, progression, quetes };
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
        quetes = donnees.quetes || quetes;

        // Sécurité si ancienne sauvegarde ne contient pas certaines propriétés
        if (progression.combatsAvantBossForet === undefined) {
            progression.combatsAvantBossForet = Math.floor(Math.random() * 3) + 4; // Nombre aléatoire entre 4 et 6
        }
        /*if (progression.bossForetVaincu === undefined) {
            progression.bossForetVaincu = false;
        }*/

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
    quetes.forEach(q => {
    q.progres = 0;
    q.terminee = false;
    q.recompenseRecuperee = false;
    });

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

btnBarde.addEventListener("click", () => {
    afficherEcran('barde');
    afficherQuetes();
});
btnRetourVillageDepuisBarde.addEventListener("click", () => {
    afficherEcran('village');
});
btnMarchand.addEventListener("click", () => {
    afficherEcran('marchand');
});
btnTaverne.addEventListener("click", () => {
    afficherEcran('taverne');
});
btnRetourVillageDepuisMarchand.addEventListener("click", () => {
    afficherEcran('village');
});
btnRetourVillageDepuisTaverne.addEventListener("click", () => {
    afficherEcran('village');
});
btnInventaire.addEventListener("click", () => {
    afficherEcran('inventaireMenu');
});
btnRetourVillageDepuisInventaire.addEventListener("click", () => {
    afficherEcran('carte');
})

btnRecommencer.addEventListener("click", () => {
/*    const joueurEstMort = joueur.pv <= 0;
    if (joueurEstMort) {
        demarrerCombat();
    } else {
        afficherEcran('carte');
    }*/
    if (dernierResultatCombat === "defaite") {
       joueur.pv = joueur.pvMax;
       afficherEcran('carte');
    } else {
       afficherEcran('carte');
    }
    sauvegarderPartie();
});

btnContinuerCombat.addEventListener("click", () => {
    btnContinuerCombat.style.display = "none";
    demarrerCombat();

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