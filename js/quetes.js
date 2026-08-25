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