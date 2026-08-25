// ===== INITIALISATION ET ÉVÉNEMENTS =====
// Ce fichier branche les boutons et lance la partie après le chargement des autres scripts.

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
btnInventaireDepuisMarchand.addEventListener("click", () => {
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
