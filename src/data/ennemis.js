export const ENNEMIS_FORET = [
        { nom: 'Sylphide Noire', sprite: 'sylphide', pvMax: 18, attaque: 5, defense: 1, xp: 8, or: [4, 9], desc: 'Une fée corrompue par la nuit.' },
        { nom: 'Peste Baveuse', sprite: 'peste', pvMax: 16, attaque: 4, defense: 1, xp: 7, or: [4, 8], desc: 'Masse toxique suintant la bile.' },
        { nom: 'Chasseur Banni', sprite: 'chasseur', pvMax: 24, attaque: 6, defense: 2, xp: 11, or: [6, 12], desc: 'Rôdeur maudit aux yeux ardents.' },
        { nom: 'Racine Vivante', sprite: 'racine', pvMax: 30, attaque: 7, defense: 3, xp: 14, or: [7, 14], desc: 'Bois ancien avide de sang.' }
    ];
export const BOSS_FORET = {
        nom: 'Troll Affamé', sprite: 'troll', pvMax: 48, attaque: 10, defense: 4, xp: 35, or: [25, 38], estBoss: true, desc: 'Le fléau colossal de la Forêt Maudite.'
    };
export const ENNEMIS_DONJON = [
        { nom: 'Goule Instruite', sprite: 'goule', pvMax: 34, attaque: 10, defense: 3, xp: 18, or: [10, 18], desc: 'Nécrophage obsédé par les grimoires.' },
        { nom: 'Squelette Gardien', sprite: 'squelette', pvMax: 40, attaque: 12, defense: 5, xp: 22, or: [12, 22], desc: 'Sentinelle d\'os au serment éternel.' },
        { nom: 'Ombre Maudite', sprite: 'ombre', pvMax: 52, attaque: 15, defense: 6, xp: 28, or: [15, 25], desc: 'Spectre né des regrets du royaume.' }
    ];
export const BOSS_DONJON = {
        nom: 'Seigneur des Cendres', sprite: 'seigneur', pvMax: 85, attaque: 17, defense: 7, xp: 80, or: [50, 75], estBoss: true, desc: 'Souverain déchu du Donjon Oublié.'
    };
