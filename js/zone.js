// ===== NAVIGATION ET PROGRESSION DES ZONES =====
// Ce fichier gère les zones accessibles et la progression de la forêt.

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
        document.getElementById('clefs-marchand').textContent = joueur.clefs || 0;
        lancerMusique(musiqueVillage);
    } else if (nomEcran === 'taverne') {
        document.getElementById('ecran-taverne').classList.add('actif');
        document.getElementById('or-taverne').textContent = joueur.or;
        lancerMusique(musiqueVillage);
    } else if (nomEcran === 'inventaire') {
        document.getElementById('ecran-inventaire').classList.add('actif');
        afficherInventaire();
    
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
            progression.combatsAvantBossForet = Math.floor(Math.random() * 4) + 8; // Nouveau nombre aléatoire entre 8 et 12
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
