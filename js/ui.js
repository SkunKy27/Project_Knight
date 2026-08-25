// ===== INTERFACE, DOM ET SONS =====
// Ce fichier regroupe les références DOM, les sons, la navigation visuelle et l’affichage.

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
const btnInventaireDepuisMarchand = document.getElementById("btn-inventaire-depuis-marchand");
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

/*
function afficherInventaireMenu() {
    const liste = document.getElementById("liste-inventaire-menu");
    liste.innerHTML = "";

    const potion = inventaire.find(objet => objet.nom === "Potion de vie");

    if (potion && potion.quantite > 0) {
        liste.innerHTML += `<p>🧪 Potions de vie : ${potion.quantite}</p>`;
    } else {
        liste.innerHTML += `<p>Aucune potion.</p>`;
    }

    liste.innerHTML += `<p>💰 Or : ${joueur.or}</p>`;

}
*/
function afficherInventaireMenu() {
    const liste = document.getElementById("liste-inventaire-menu");
    liste.innerHTML = "";

    liste.innerHTML += `<p>💰 Or : ${joueur.or}</p>`;

    if (inventaire.length === 0) {
        liste.innerHTML += `<p>Ton inventaire est vide.</p>`;
        return;
    }

    inventaire.forEach((objet, index) => {
        let details = "";
        if (objet.type === "arme") details = ` (Dégâts: ${objet.degats})`;
        if (objet.type === "armure") details = ` (Défense: ${objet.defense})`;
        if (objet.type === "accessoire") details = ` (${objet.bonus})`;

        const div = document.createElement("div");
        div.innerHTML = `<p>${objet.nom} x${objet.quantite}${details}</p>`;

        liste.appendChild(div);
    });
}
// --- Nique ta mere inventaire de merde !!!!!!!!!! ---
function afficherInventaire() {
    const liste = document.getElementById("liste-inventaire");
    liste.innerHTML = "";
    liste.innerHTML += `<p>💰 Or : ${joueur.or}</p>`;0

    inventaire.forEach((objet, index) => {
        const li = document.createElement("li");
/*        li.innerHTML = `${objet.nom} x${objet.quantite}
      <button onclick="utiliserObjet(${index})">Utiliser</button>`;*/
        
        let details = "";
        if (objet.type === "arme") details = ` (Dégâts: ${objet.degats})`;
        if (objet.type === "armure") details = ` (Défense: ${objet.defense})`;
        if (objet.type === "accessoire") details = ` (${objet.bonus})`;
        
        li.innerHTML = `${objet.nom} x${objet.quantite}${details} `;

        if (objet.type === "consommable") {
            li.innerHTML += `<button onclick="utiliserObjet(${index})">Utiliser</button>`;
        } else {
            li.innerHTML += `<button onclick="equiperObjet(${index})">Equiper</button>`;
        }
        
        
      
      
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

