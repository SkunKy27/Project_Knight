// ===== SAUVEGARDE =====
// Ce fichier gère l’enregistrement, le chargement et la réinitialisation via localStorage.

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
            progression.combatsAvantBossForet = Math.floor(Math.random() * 4) + 8; // Nombre aléatoire entre 8 et 12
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
        or: 0,
        clefs: 0
    };

    inventaire = [
        { nom: "Potion de vie", type: "consommable", quantite: 2, effet: "soin", valeur: 15 }
    ];

    quetes.forEach(q => {
    q.progres = 0;
    q.terminee = false;
    q.recompenseRecuperee = false;
    });

    progression = { victoiresForet: 0, donjonDebloque: false, combatsAvantBossForet: Math.floor(Math.random() * 4) + 8 };
    document.getElementById('zone-donjon').classList.add('verrouillee');

    localStorage.removeItem("projectKnightSave");

    ecrireLog("🆕 Nouvelle aventure commencée !");
    afficherEcran('carte');
    majAffichage();
}

