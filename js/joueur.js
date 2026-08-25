// ===== JOUEUR, INVENTAIRE ET EXPÉRIENCE =====
// Ce fichier contient les actions sur l’inventaire, la boutique et la progression du joueur.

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

function equiperObjet(index) {
    const objet = inventaire[index];

    if (objet.type === "arme") {
        if (joueur.armeEquipee) {
            joueur.attaque -= joueur.armeEquipee.degats;            
        }
        joueur.armeEquipee = objet;
        joueur.attaque += objet.degats;
        alert(`✅ Tu as équipé ${objet.nom} et ton attaque augmente de ${objet.degats} attaque !`);
    }

    if (objet.type === "armure") {
        if (joueur.armureEquipee) {
            joueur.defense -= joueur.armureEquipee.defense;
        }
        joueur.armureEquipee = objet;
        joueur.defense += objet.defense;
        alert(`✅ Tu as équipé ${objet.nom} et ton défense augmente de ${objet.defense} défense !`);
    }

    if (objet.type === "accessoire") {
        joueur.accessoireEquipee = objet;
        alert(`✅ Tu as équipé ${objet.nom} !`);
    }

    afficherInventaire();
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

function ouvrirCoffre() {
    if (!joueur.clefs || joueur.clefs <= 0) {
        alert("❌ Tu n'as pas de clé pour ouvrir un coffre !");
        return;
    }

    joueur.clefs -= 1;

    // Déterminer la rareté
    const roll = Math.random() * 100;
    let rarete;
    if (roll < RARETES.epique.chance) {
        rarete = "epique";
    } else if (roll < RARETES.epique.chance + RARETES.rare.chance)  {
        rarete = "rare";
    } else {
        rarete = "commun";
    }

    // Choisir un objet aléatoire dans cette rareté
    const objetsPossibles = OBJETS_COFFRE[rarete];
    const objetGagne = objetsPossibles[Math.floor(Math.random() * objetsPossibles.length)];

    // Ajouter à l'inventaire
    ajouterObjetInventaire(objetGagne);

    // Afficher le résultat avec une couleur selon la rareté
/*    const couleurs = {
        commun: "⚪",
        rare: "🔵",
        epique: "🟣"
    };
*/
    const infoRarete = RARETES[rarete];
    alert(`${infoRarete.couleur} Tu ouvres un coffre... Tu obtiens : <strong>${objetGagne.nom}</strong> (${infoRarete.label}) !`);
    // Afficher le résultat avec une couleur selon la rareté
//    ecrireLog(`${couleurs[rarete]} Tu ouvres un coffre... Tu obtiens : <strong>${objetGagne.nom}</strong> (${rarete.toUpperCase()}) !`);

    // Mettre à jour l'affichage des clés
    document.getElementById('clefs-marchand').textContent = joueur.clefs || 0;
}

function ajouterObjetInventaire(objet) {
    // Vérifier si l'objet existe déjà dans l'inventaire (pour les consommables empilables)
    const objetExistant = inventaire.find(item => item.nom === objet.nom);
    
    if (objetExistant && objet.type === "consommable") {
        objetExistant.quantite += 1;
    } else {
        inventaire.push({ ...objet, quantite: 1 });
    }
    afficherInventaire();
    afficherInventaireMenu();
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


