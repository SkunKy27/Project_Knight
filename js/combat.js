// ===== COMBAT =====
// Ce fichier contient la logique des tours du joueur et de l’ennemi.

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
        // Chance d'obtenir une clé de coffre (uniquement en forêt)
        if (zoneActuelle === 'foret') {
        const chanceClef = Math.random() * 100;
        if (chanceClef < 20) { // 20% de chance
            joueur.clefs = (joueur.clefs || 0) + 1;
            ecrireLog(`🔑 Tu trouves une clé de coffre sur le corps de l'ennemi !`);
        }
        }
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
