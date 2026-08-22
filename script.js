let joueur = {
    nom: "Chevalier",
    niveau: 1,
    pvMax: 30,
    pv: 30,
    attaque: 15,
    defense: 2,
    enDefense: false,
    xp: 0,
    xpPourNiveauSuivant: 20,
    energie: 0,
    energieMax: 3
};

const modelesEnnemis = [
  { nom: "Goule", pvMax: 20, attaque: 5, defense: 1, xpDonne: 8, image: "images/goule.png" },
  { nom: "Squelette Guerrier", pvMax: 25, attaque: 6, defense: 3, xpDonne: 12, image: "images/squelette.png" },
  { nom: "Ombre Errante", pvMax: 15, attaque: 8, defense: 0, xpDonne: 10, image: "images/ombre.png" }
];

let ennemi; // sera défini par la fonction ci-dessous

function creerEnnemi() {
  const modele = modelesEnnemis[Math.floor(Math.random() * modelesEnnemis.length)];
  // On fait une COPIE de l'objet pour ne pas modifier le modèle original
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
let inventaire = [
  { nom: "Potion de vie", quantite: 2, effet: "soin", valeur: 15 }
];

function utiliserObjet(index) {
  const objet = inventaire[index];
  if (objet.effet === "soin") {
    joueur.pv = Math.min(joueur.pv + objet.valeur, joueur.pvMax);
    ecrireLog(`Tu utilises ${objet.nom} et récupères ${objet.valeur} PV.`);
  }
  objet.quantite--;
  if (objet.quantite <= 0) inventaire.splice(index, 1);
  majAffichage();
  sauvegarderPartie();
}

function gagnerXP(montant) {
  joueur.xp += montant;
  ecrireLog(`✨ Tu gagnes ${montant} points d'expérience.`);

  // Boucle "while" au cas où on monte plusieurs niveaux d'un coup
  while (joueur.xp >= joueur.xpPourNiveauSuivant) {
    joueur.xp -= joueur.xpPourNiveauSuivant;
    monterDeNiveau();
  }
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

function monterDeNiveau() {
  joueur.niveau++;
  joueur.pvMax += 6;
  joueur.attaque += 2;
  joueur.defense += 1;
  joueur.pv = joueur.pvMax; // soin complet au level up, satisfaction garantie
  joueur.xpPourNiveauSuivant = Math.floor(joueur.xpPourNiveauSuivant * 1.4);

  ecrireLog(`🌟 Niveau supérieur ! Tu es maintenant niveau ${joueur.niveau}.`);
}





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

// ===== GESTION DU SON =====

const musiqueExploration = new Audio('sons/musique_exploration.mp3');
const musiqueCombat = new Audio('sons/musique_combat.mp3');
musiqueExploration.loop = true;
musiqueCombat.loop = true;
musiqueExploration.volume = 0.3;
musiqueCombat.volume = 0.3;

const sonEpee = new Audio('sons/son_epee.wav');
const sonDegats = new Audio('sons/son_degats.wav');
const sonVictoire = new Audio('sons/son_victoire.wav');
const sonDefaite = new Audio('sons/son_defaite.wav');

let sonActif = true; // pour le bouton mute

const btnSon = document.getElementById('btnSon');

btnSon.addEventListener('click', () => {
  sonActif = !sonActif;
  btnSon.textContent = sonActif ? '🔊' : '🔇';
  
  if (sonActif) {
    lancerMusique(musiqueCombat); // ou exploration selon contexte
  } else {
    musiqueExploration.pause();
    musiqueCombat.pause();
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
  musique.currentTime = 0;
  musique.play();
}


function majAffichage() {
    const pourcentJoueur = (joueur.pv / joueur.pvMax) * 100;
    const pourcentEnnemi = (ennemi.pv / ennemi.pvMax) * 100;

    vieJoueurBarre.style.width = pourcentJoueur + "%";
    vieEnnemiBarre.style.width = pourcentEnnemi + "%";

    texteVieJoueur.textContent = `PV: ${joueur.pv} / ${joueur.pvMax}`;
    texteVieEnnemi.textContent = `PV: ${ennemi.pv} / ${ennemi.pvMax}`;

    niveauJoueurTexte.textContent = `Nv. ${joueur.niveau}`;
    barreXP.style.width = (joueur.xp / joueur.xpPourNiveauSuivant) * 100 + "%";
    texteXP.textContent = `XP: ${joueur.xp} / ${joueur.xpPourNiveauSuivant}`;

    barreEnergie.style.width = (joueur.energie / joueur.energieMax) * 100 + "%";
    texteEnergie.textContent = `Énergie: ${joueur.energie} / ${joueur.energieMax}`;

    // Griser le bouton si pas assez d'énergie (sauf si combat terminé, géré ailleurs)
    btnSouffleDivin.disabled = joueur.energie < joueur.energieMax;

    afficherInventaire();
}

function ecrireLog(message) {
    const logDiv = document.getElementById('log');
    const nouveauMessage = document.createElement('p');
    nouveauMessage.innerHTML = message;
    logDiv.appendChild(nouveauMessage);
  // log.innerHTML += `<p>${message}</p>`;
  log.scrollTop = log.scrollHeight; // scroll auto vers le bas
}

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
  btnSouffleDivin.disabled = joueur.energie < joueur.energieMax; // réactive selon l'énergie
}

function tourJoueur(action) {
  desactiverBoutons(); // évite les double-clics pendant l'animation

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
    ecrireLog(`🧪 Tu bois une potion et récupères ${soin} PV.`);
  }

  if (action === "souffle-divin") {
    const degats = Math.max((joueur.attaque * 2) - ennemi.defense, 1);
    ennemi.pv -= degats;
    joueur.energie -= joueur.energieMax; // consomme toute l'énergie
    ecrireLog(`✨ Souffle Divin ! Tu infliges ${degats} dégâts brutaux à ${ennemi.nom} !`);

  }

  majAffichage();

  // Vérifier si l'ennemi est mort
  if (ennemi.pv <= 0) {
    ecrireLog(`💀 ${ennemi.nom} s'effondre. Victoire !`);
    gagnerXP(ennemi.xpDonne);
    finDeCombat(true);
    return;
  }

  // Sinon, l'ennemi joue après un court délai
  setTimeout(tourEnnemi, 1200);

  sauvegarderPartie(); // sauvegarde après chaque action du joueur
}

function tourEnnemi() {
  let degats = Math.max(ennemi.attaque - joueur.defense, 1);

  if (joueur.enDefense) {
    degats = Math.floor(degats / 2); // la défense réduit les dégâts de moitié
    ecrireLog(`🛡️ Ta garde absorbe une partie des dégâts.`);
  }

  joueur.pv -= degats;
  ecrireLog(`👹 ${ennemi.nom} t'attaque et inflige ${degats} dégâts.`);

  jouerSon(sonDegats);

  const spriteJoueur = document.querySelector("#bloc-joueur .sprite");
  flashTouche(spriteJoueur);

  joueur.enDefense = false; // la défense ne dure qu'un tour
  majAffichage();

  if (joueur.pv <= 0) {
    ecrireLog(`☠️ Tu es tombé au combat...`);
    finDeCombat(false);
    return;
  }

  reactiverBoutons(); // c'est de nouveau au joueur de jouer
}

/*function finDeCombat() {
  desactiverBoutons();
  btnRecommencer.style.display = "inline-block";
}
*/

function finDeCombat(victoire) {
  desactiverBoutons();
  if (victoire) {
    jouerSon(sonVictoire);
    btnRecommencer.textContent = "⚔️ Combat suivant";
  } else {
    jouerSon(sonDefaite);
    btnRecommencer.textContent = "🔄 Recommencer l'aventure";
  }
  btnRecommencer.style.display = "inline-block";
  sauvegarderPartie(); // sauvegarde automatique à la fin du combat
}

function sauvegarderPartie() {
  const donnees = {
    joueur: joueur,
    inventaire: inventaire // si tu as déjà un inventaire
  };
  localStorage.setItem("projectKnightSave", JSON.stringify(donnees));

  // Indicateur visuel
  const statut = document.getElementById("statut-save");
  statut.textContent = "💾 Partie sauvegardée";
  
  // Le message disparaît après 2 secondes
  setTimeout(() => {
    statut.textContent = "";
  }, 2000);
}

function chargerPartie() {
  const sauvegarde = localStorage.getItem("projectKnightSave");
  if (sauvegarde) {
    const donnees = JSON.parse(sauvegarde);
    joueur = donnees.joueur;
    inventaire = donnees.inventaire || [];
    console.log("✅ Sauvegarde chargée :", donnees);
    return true;
  }
  console.log("⚠️ Aucune sauvegarde trouvée.");
  return false;
}

function demarrerCombat() {
    if ( joueur.pv <= 0) {
    joueur.pv = joueur.pvMax;
    joueur.niveau = 1;
    joueur.xp = 0;
    joueur.attaque = 6;
    joueur.defense = 2;
    joueur.pvMax = 30;
    joueur.xpPourNiveauSuivant = 20;
  }
  // Réinitialiser le joueur
  joueur.enDefense = false;
  joueur.energie = 0;

  // Créer un nouvel ennemi aléatoire
  creerEnnemi();
  spriteEnnemi.src = ennemi.image;

  // Mettre à jour l'affichage du nom
  nomEnnemiTexte.textContent = ennemi.nom;

  // Vider le log et écrire un message d'intro
  log.innerHTML = "";
  ecrireLog(`Une ${ennemi.nom} surgit de l'ombre...`);

  // Rafraîchir les barres de vie
  majAffichage();

  // Réactiver les boutons de combat, cacher le bouton recommencer
  reactiverBoutons();
  btnRecommencer.style.display = "none";

  lancerMusique(musiqueCombat);
}

function flashTouche(element) {
  element.classList.add("touche");
  setTimeout(() => element.classList.remove("touche"), 300);
}

/*
  function finDeCombat() {
  btnAttaquer.disabled = true;
  btnDefendre.disabled = true;
  btnSoigner.disabled = true;
}
*/




btnAttaquer.addEventListener("click", () => tourJoueur("attaquer"));
btnDefendre.addEventListener("click", () => tourJoueur("defendre"));
btnSoigner.addEventListener("click", () => tourJoueur("soigner"));
btnRecommencer.addEventListener("click", () => {
  const victoirePrecedente = joueur.pv > 0;
  demarrerCombat(!victoirePrecedente); // reset complet seulement si le joueur est mort
});
btnSouffleDivin.addEventListener("click", () => {
  if (joueur.energie >= 3) {
    tourJoueur("souffle-divin");
  } else {
    ecrireLog("⚡ Pas assez d'énergie pour le Souffle Divin.");
  }
});

// Message d'accueil au chargement
//ecrireLog(`Une ${ennemi.nom} surgit de l'ombre...`);
//demarrerCombat();

const aUneSauvegarde = chargerPartie(); // On essaie de charger la sauvegarde

if (aUneSauvegarde) {
  ecrireLog("💾 Partie chargée, bienvenue de retour !");
} else {
  ecrireLog("Nouvelle partie, bonne chance !");
}

demarrerCombat(); // Ça initialise juste l'ennemi, ne touche pas au joueur
majAffichage(); // Pour afficher tout de suite les bonnes valeurs