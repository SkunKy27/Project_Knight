import { AudioFX } from './core/audio.js';
import { defaultState } from './core/etat.js';
import { ENNEMIS_FORET, BOSS_FORET, ENNEMIS_DONJON, BOSS_DONJON } from './data/ennemis.js';
import { SPRITES } from './ui/sprites.js';
import { initEmbers } from './ui/animations.js';
import { SAVE_KEY, SAVE_VERSION, migrateSave } from './core/sauvegarde.js';
import { calculateAttackDamage, calculateDivineDamage, calculateEnemyDamage } from './core/combat.js';
import { bindNavigationEvents } from './ui/events.js';
import { incrementQuestProgress } from './core/quetes.js';
import { OBJETS } from './data/objets.js';
import { getCombatThreshold } from './core/progression.js';
import { EQUIPEMENTS, getEquipment, RARETES } from './data/equipements.js';
import { effectiveStats, grantEquipment, equipEquipment, sellEquipment, buyEquipment, rollEquipment } from './core/equipement.js';

// =========================================================================
// 1. SYSTÈME AUDIO PROCÉDURAL (Web Audio API - aucun fichier externe)
// =========================================================================
// Audio Web Audio API isolé dans core/audio.js.


// =========================================================================
// 2. ILLUSTRATIONS SVG INLINE (aucune image externe)
// =========================================================================
// Les SVG des combattants sont définis dans ui/sprites.js.


// =========================================================================
// 3. DONNÉES & ÉTAT DU JEU
// =========================================================================
let state = defaultState();
let ennemiActuel = null;
let tourEnCours = false;

// Les profils d’ennemis sont définis dans data/ennemis.js.

function getAtk() { return effectiveStats(state).attaque; }
function getDef() { return effectiveStats(state).defense; }
function getPvMax() { return effectiveStats(state).pvMax; }
function getEnergieMax() { return effectiveStats(state).energieMax; }
function syncEffectiveCaps() {
    const stats = effectiveStats(state);
    state.joueur.pv = Math.min(state.joueur.pv, stats.pvMax);
    state.joueur.energie = Math.min(state.joueur.energie, stats.energieMax);
}
function rehydrateEquipment() {
    state.equipements = Array.isArray(state.equipements) ? state.equipements.filter(item => item?.id && getEquipment(item.id)) : [];
    state.equipe ||= { arme: null, armure: null, relique: null };
    ['arme', 'armure', 'relique'].forEach(slot => {
        const item = state.equipe[slot];
        if (item && (!getEquipment(item.id) || getEquipment(item.id).emplacement !== slot)) state.equipe[slot] = null;
    });
}

// =========================================================================
// 4. UTILITAIRES UI (Toast, Modale, Floating Numbers, Sauvegarde)
// =========================================================================
function showToast(text) {
    const container = document.getElementById('toast-container');
    if (!container) return;
    const el = document.createElement('div');
    el.className = 'toast gothic-panel rounded-xl px-4 py-2 text-sm text-amber-200 border border-amber-500/40';
    el.textContent = text;
    container.appendChild(el);
    setTimeout(() => el.remove(), 2900);
}

function showModal(title, message, buttons = [{ label: 'Fermer', style: 'btn-gothic', onClick: null }]) {
    const overlay = document.getElementById('modal-overlay');
    document.getElementById('modal-title').textContent = title;
    document.getElementById('modal-message').textContent = message;
    const wrap = document.getElementById('modal-buttons');
    wrap.innerHTML = '';
    buttons.forEach(b => {
        const btn = document.createElement('button');
        btn.className = `${b.style || 'btn-gothic'} rounded-xl px-5 py-2.5 text-sm`;
        btn.textContent = b.label;
        btn.addEventListener('click', () => {
            overlay.classList.add('hidden');
            overlay.classList.remove('flex');
            if (b.onClick) b.onClick();
        });
        wrap.appendChild(btn);
    });
    overlay.classList.remove('hidden');
    overlay.classList.add('flex');
}

function spawnFloatingText(containerEl, text, colorClass = 'text-red-400') {
    const el = document.createElement('div');
    el.className = `floating-number text-xl sm:text-2xl ${colorClass}`;
    el.style.left = '50%';
    el.style.top = '35%';
    el.textContent = text;
    containerEl.appendChild(el);
    setTimeout(() => el.remove(), 1100);
}

function flashElement(el, cls) {
    el.classList.remove(cls);
    void el.offsetWidth;
    el.classList.add(cls);
    setTimeout(() => el.classList.remove(cls), 600);
}

function sauvegarder(silent = false) {
    verifierQuetesOr();
    try {
        state.saveVersion = SAVE_VERSION;
        localStorage.setItem(SAVE_KEY, JSON.stringify(state));
        if (!silent) showToast('💾 Partie sauvegardée');
    } catch (e) {}
}

function charger() {
    try {
        const raw = localStorage.getItem(SAVE_KEY);
        if (!raw) return false;
        const parsed = JSON.parse(raw);
        const migrated = migrateSave(parsed);
        if (migrated) {
            state = migrated;
            rehydrateEquipment();
            syncEffectiveCaps();
            sauvegarder(true);
            return true;
        }
    } catch (e) {}
    return false;
}

function reinitialiserPartie() {
    showModal(
        'Nouvelle Partie ?',
        'Êtes-vous sûr de vouloir recommencer à zéro ? Toute progression sera perdue.',
        [
            { label: 'Annuler', style: 'btn-gothic' },
            {
                label: 'Recommencer',
                style: 'btn-gothic btn-crimson',
                onClick: () => {
                    state = defaultState();
                    localStorage.removeItem(SAVE_KEY);
                    showScreen('carte');
                    updateHUD();
                    showToast('🆕 Nouvelle aventure commencée !');
                }
            }
        ]
    );
}

// =========================================================================
// 5. NAVIGATION & AFFICHAGE GLOBAL
// =========================================================================
function showScreen(name) {
    document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
    const target = document.getElementById(`screen-${name}`);
    if (target) target.classList.add('active');
    updateHUD();
    if (name === 'marchand') renderShop();
    if (name === 'taverne') document.getElementById('taverne-hp-text').textContent = `${state.joueur.pv} / ${getPvMax()}`;
    if (name === 'barde') renderQuests();
    if (name === 'inventaire') renderInventory();
}

function updateHUD() {
    const j = state.joueur;
    document.getElementById('hud-niveau').textContent = `Nv. ${j.niveau}`;
    document.getElementById('hud-pv').textContent = `${j.pv} / ${getPvMax()}`;
    document.getElementById('hud-xp').textContent = `${j.xp} / ${j.xpSuivant}`;
    document.getElementById('hud-or').textContent = `${j.or}`;
    document.getElementById('hud-clefs').textContent = `${j.clefs} 🔑`;

    // Progression boss forêt
    const p = state.progression;
    const bossProgEl = document.getElementById('map-boss-progress');
    if (p.donjonDebloque) {
        bossProgEl.textContent = `Donjon : ${p.victoiresDonjon} / ${p.combatsAvantBossDonjon} avant le Boss`;
    } else {
        bossProgEl.textContent = `Forêt : ${p.victoiresForet} / ${p.combatsAvantBossForet} avant le Boss`;
    }

    // Verrou Donjon
    const donjonNode = document.getElementById('node-donjon');
    const donjonLock = document.getElementById('donjon-lock-badge');
    const donjonLabel = document.getElementById('donjon-label');
    const donjonRing = document.getElementById('node-donjon-ring');
    if (p.donjonDebloque) {
        donjonNode.classList.remove('locked');
        donjonLock.classList.add('hidden');
        donjonRing.classList.add('map-node-ring');
        donjonLabel.textContent = 'Donjon Oublié';
    } else {
        donjonNode.classList.add('locked');
        donjonLock.classList.remove('hidden');
        donjonRing.classList.remove('map-node-ring');
        donjonLabel.textContent = 'Donjon Oublié 🔒';
    }
}

// =========================================================================
// 6. QUÊTES
// =========================================================================
function majQuetes(type, amount = 1) {
    incrementQuestProgress(state.quetes, type, amount, quest => {
        showToast(`📜 Quête terminée : ${quest.titre}`);
        ecrireLog(`📜 <span class="text-amber-300">Quête terminée :</span> ${quest.titre} ! Allez voir le Barde au village.`);
    });
}

function verifierQuetesOr() {
    state.quetes.forEach(q => {
        if (q.type === 'or_total' && !q.terminee) {
            q.progres = Math.min(q.objectif, state.joueur.or);
            if (q.progres >= q.objectif) {
                q.terminee = true;
                showToast(`📜 Quête terminée : ${q.titre}`);
            }
        }
    });
}

function renderQuests() {
    verifierQuetesOr();
    const wrap = document.getElementById('quests-list');
    wrap.innerHTML = '';
    state.quetes.forEach((q, i) => {
        const pct = Math.min(100, Math.round((q.progres / q.objectif) * 100));
        const div = document.createElement('div');
        div.className = 'bg-black/45 border border-amber-500/20 rounded-xl p-4';
        let actionHtml = `<span class="text-xs text-[#a89f8a]">${q.progres} / ${q.objectif}</span>`;
        if (q.reclamee) {
            actionHtml = `<span class="text-xs font-bold text-emerald-400">✅ Réclamée</span>`;
        } else if (q.terminee) {
            actionHtml = `<button class="btn-gothic btn-gold rounded-lg px-3 py-1.5 text-xs" onclick="reclamerQuete(${i})">🎁 Réclamer</button>`;
        }
        div.innerHTML = `
            <div class="flex items-start justify-between gap-2 mb-1">
                <h4 class="font-display font-bold text-amber-200">${q.titre}</h4>
                ${actionHtml}
            </div>
            <p class="text-sm text-[#a89f8a] mb-2">${q.desc}</p>
            <div class="stat-bar-track h-2 mb-2">
                <div class="bar-fill bar-xp" style="width:${pct}%"></div>
            </div>
            <p class="text-xs text-amber-300/90">Récompense : ${q.or} Or • ${q.xp} XP • ${q.clefs} Clef(s)</p>
        `;
        wrap.appendChild(div);
    });
}

window.reclamerQuete = function(index) {
    const q = state.quetes[index];
    if (!q || !q.terminee || q.reclamee) return;
    q.reclamee = true;
    state.joueur.or += q.or;
    state.joueur.clefs += q.clefs;
    gagnerXP(q.xp);
    AudioFX.chest();
    showToast(`🎁 Récompense reçue : ${q.titre}`);
    renderQuests();
    updateHUD();
    sauvegarder(true);
};

// =========================================================================
// 7. MARCHAND & INVENTAIRE
// =========================================================================
function addItem(id, nom, effet, valeur, desc, qty = 1) {
    const existing = state.inventaire.find(i => i.id === id);
    if (existing) existing.quantite += qty;
    else state.inventaire.push({ id, nom, quantite: qty, effet, valeur, desc });
}

function renderShop() {
    const list = document.getElementById('shop-list');
    const items = [
        {
            icon: '🧪', title: 'Potion de soin', desc: 'Restaure +18 PV en combat ou dans le sac.',
            price: '15 Or', action: () => acheterItem('potion', 15)
        },
        {
            icon: '⚡', title: "Élixir d'Énergie", desc: 'Remplit instantanément vos charges d\'Énergie.',
            price: '20 Or', action: () => acheterItem('elixir', 20)
        },
        {
            icon: '⚔️', title: `Affûter l'épée (+2 ATQ)`, desc: `Bonus actuel : +${state.joueur.bonusArme} ATQ.`,
            price: `${25 + state.joueur.bonusArme * 10} Or`, action: () => acheterEquipement('arme', 25 + state.joueur.bonusArme * 10)
        },
        {
            icon: '🛡️', title: `Renforcer l'armure (+1 DÉF)`, desc: `Bonus actuel : +${state.joueur.bonusArmure} DÉF.`,
            price: `${25 + state.joueur.bonusArmure * 12} Or`, action: () => acheterEquipement('armure', 25 + state.joueur.bonusArmure * 12)
        },
        {
            icon: '🗡️', title: 'Épée lunaire', desc: 'Rare • +5 ATQ • +8% critique', price: '95 Or', action: () => acheterEquipementObjet('epee_lunaire')
        },
        {
            icon: '🛡️', title: 'Cotte du Gardien', desc: 'Rare • +4 DÉF • +8 PV max', price: '105 Or', action: () => acheterEquipementObjet('maille_gardien')
        },
        {
            icon: '🔮', title: 'Sceau de la Foi', desc: 'Rare • +8 PV max • +5% critique', price: '110 Or', action: () => acheterEquipementObjet('relique_foi')
        },
        {
            icon: '📦', title: 'Coffre mystère', desc: 'Une pièce d’équipement est toujours garantie.',
            price: '1 Clef 🔑', action: () => ouvrirCoffre()
        }
    ];

    list.innerHTML = '';
    items.forEach(item => {
        const card = document.createElement('div');
        card.className = 'bg-black/45 border border-amber-500/20 rounded-xl p-4 flex flex-col justify-between gap-3';
        card.innerHTML = `
            <div>
                <div class="flex items-center gap-2 mb-1">
                    <span class="text-xl">${item.icon}</span>
                    <h4 class="font-display font-bold text-amber-200">${item.title}</h4>
                </div>
                <p class="text-xs text-[#a89f8a]">${item.desc}</p>
            </div>
            <button class="btn-gothic btn-gold rounded-lg py-2 px-3 text-xs w-full">${item.price}</button>
        `;
        card.querySelector('button').addEventListener('click', item.action);
        list.appendChild(card);
    });
}

function acheterItem(id, prix) {
    if (state.joueur.or < prix) {
        showToast("❌ Pas assez d'or !");
        return;
    }
    state.joueur.or -= prix;
    if (id === 'potion') addItem('potion', OBJETS.potion.nom, OBJETS.potion.effet, OBJETS.potion.valeur, OBJETS.potion.desc, 1);
    if (id === 'elixir') addItem('elixir', OBJETS.elixir.nom, OBJETS.elixir.effet, OBJETS.elixir.valeur, OBJETS.elixir.desc, 1);
    AudioFX.coin();
    showToast('✅ Achat effectué !');
    updateHUD();
    renderShop();
    sauvegarder(true);
}

function acheterEquipementObjet(id) {
    const item = getEquipment(id);
    if (!item || state.joueur.or < item.prix) { showToast("❌ Pas assez d'or !"); return; }
    buyEquipment(state, id);
    AudioFX.coin();
    showToast(`✅ ${item.nom} ajouté à votre besace.`);
    renderShop();
    updateHUD();
    sauvegarder(true);
}

function acheterEquipement(type, prix) {
    if (state.joueur.or < prix) {
        showToast("❌ Pas assez d'or !");
        return;
    }
    state.joueur.or -= prix;
    if (type === 'arme') {
        state.joueur.bonusArme += 2;
        showToast('⚔️ Votre épée gagne +2 ATQ !');
    } else {
        state.joueur.bonusArmure += 1;
        showToast('🛡️ Votre armure gagne +1 DÉF !');
    }
    AudioFX.coin();
    updateHUD();
    renderShop();
    sauvegarder(true);
}

function ouvrirCoffre() {
    if (state.joueur.clefs < 1) {
        showToast('❌ Il vous faut 1 Clef de Fer !');
        return;
    }
    state.joueur.clefs -= 1;
    AudioFX.chest();
    const loot = rollEquipment({ dungeon: state.zoneActuelle === 'donjon', boss: false });
    grantEquipment(state, loot);
    const roll = Math.random();
    let bonusLoot;
    if (roll < 0.35) {
        const or = 25 + Math.floor(Math.random() * 25);
        state.joueur.or += or;
        bonusLoot = `${or} pièces d'or`;
    } else if (roll < 0.7) {
        addItem('potion', OBJETS.potion.nom, OBJETS.potion.effet, OBJETS.potion.valeur, OBJETS.potion.desc, 2);
        bonusLoot = '2 potions de soin';
    } else {
        state.joueur.pvMax += 5;
        state.joueur.pv += 5;
        bonusLoot = '+5 PV max permanents';
    }
    showModal('📦 Coffre mystère', `Vous découvrez ${loot.nom} (${RARETES[loot.rarete].nom}) — ${loot.desc}, ainsi que ${bonusLoot}.`);
    updateHUD();
    renderShop();
    sauvegarder(true);
}

function renderInventory() {
    const j = state.joueur;
    const stats = effectiveStats(state);
    document.getElementById('inv-stats-list').innerHTML = `
        <li class="flex justify-between border-b border-white/10 pb-1"><span>Niveau</span><span class="font-bold text-amber-300">${j.niveau}</span></li>
        <li class="flex justify-between border-b border-white/10 pb-1"><span>PV</span><span class="font-bold text-red-400">${j.pv} / ${stats.pvMax}</span></li>
        <li class="flex justify-between border-b border-white/10 pb-1"><span>Attaque</span><span class="font-bold text-amber-200">${stats.attaque} <span class="text-xs text-[#a89f8a]">(base ${j.attaqueBase + j.bonusArme})</span></span></li>
        <li class="flex justify-between border-b border-white/10 pb-1"><span>Défense</span><span class="font-bold text-sky-300">${stats.defense} <span class="text-xs text-[#a89f8a]">(base ${j.defenseBase + j.bonusArmure})</span></span></li>
        <li class="flex justify-between border-b border-white/10 pb-1"><span>Critique</span><span class="font-bold text-amber-200">${Math.round(stats.critique * 100)}%</span></li>
        <li class="flex justify-between border-b border-white/10 pb-1"><span>Énergie max</span><span class="font-bold text-sky-300">${stats.energieMax} ⚡</span></li>
        <li class="flex justify-between border-b border-white/10 pb-1"><span>Or</span><span class="font-bold text-amber-400">${j.or}</span></li>
        <li class="flex justify-between"><span>Clefs de Fer</span><span class="font-bold text-sky-300">${j.clefs} 🔑</span></li>
    `;

    const slots = document.getElementById('equipment-slots');
    slots.innerHTML = '';
    ['arme', 'armure', 'relique'].forEach(slot => {
        const equipped = state.equipe[slot];
        const item = equipped && getEquipment(equipped.id);
        const rarity = item && RARETES[item.rarete];
        const card = document.createElement('div');
        card.className = 'equipment-slot bg-black/45 border border-amber-500/20 rounded-xl p-3';
        card.innerHTML = `<p class="text-xs uppercase tracking-widest text-[#a89f8a] mb-1">${slot}</p>${item
            ? `<p class="font-display font-bold ${rarity.classe}">${item.nom} <span class="text-xs">(${rarity.nom})</span></p><p class="text-xs text-[#a89f8a] mt-1">${item.desc}</p><button class="btn-gothic rounded-lg px-3 py-1 text-xs mt-2" data-unequip="${slot}">Retirer</button>`
            : '<p class="italic text-sm text-[#a89f8a]">Emplacement vide</p>'}`;
        card.querySelector('[data-unequip]')?.addEventListener('click', () => retirerEquipement(slot));
        slots.appendChild(card);
    });

    const ul = document.getElementById('inv-items-list');
    ul.innerHTML = '';
    if (state.inventaire.length === 0 && state.equipements.length === 0) {
        ul.innerHTML = '<li class="text-[#a89f8a] italic">Votre besace est vide.</li>';
        return;
    }
    state.equipements.forEach(owned => {
        const item = getEquipment(owned.id);
        if (!item) return;
        const rarity = RARETES[item.rarete];
        const li = document.createElement('li');
        li.className = `flex items-center justify-between gap-2 bg-white/5 border border-white/10 rounded-lg px-3 py-2 ${rarity.classe}`;
        li.innerHTML = `<div><p class="font-bold">${item.nom} <span class="text-xs">${rarity.nom}</span></p><p class="text-xs text-[#a89f8a]">${item.desc} • ${item.emplacement}</p></div><div class="flex gap-2"><button class="btn-gothic rounded-lg px-3 py-1 text-xs" data-equip="${owned.uid}">Équiper</button><button class="btn-gothic rounded-lg px-3 py-1 text-xs" data-sell="${owned.uid}">Vendre</button></div>`;
        li.querySelector('[data-equip]').addEventListener('click', () => { equipEquipment(state, owned.uid); showToast(`${item.nom} équipé`); updateHUD(); renderInventory(); sauvegarder(true); });
        li.querySelector('[data-sell]').addEventListener('click', () => { const sold = sellEquipment(state, owned.uid); showToast(`${sold.nom} vendu contre ${Math.floor(sold.prix * 0.4)} Or`); updateHUD(); renderInventory(); sauvegarder(true); });
        ul.appendChild(li);
    });
    state.inventaire.forEach((item, idx) => {
        const li = document.createElement('li');
        li.className = 'flex items-center justify-between gap-2 bg-white/5 border border-white/10 rounded-lg px-3 py-2';
        li.innerHTML = `<div><p class="font-bold text-amber-100">${item.nom} <span class="text-amber-400">x${item.quantite}</span></p><p class="text-xs text-[#a89f8a]">${item.desc}</p></div>${item.effet === 'soin' ? `<button class="btn-gothic rounded-lg px-3 py-1 text-xs" onclick="utiliserObjetHorsCombat(${idx})">Boire</button>` : ''}`;
        ul.appendChild(li);
    });
}

function retirerEquipement(slot) {
    const item = state.equipe[slot];
    if (!item) return;
    state.equipements.push(item);
    state.equipe[slot] = null;
    const stats = effectiveStats(state);
    state.joueur.pv = Math.min(state.joueur.pv, stats.pvMax);
    state.joueur.energie = Math.min(state.joueur.energie, stats.energieMax);
    renderInventory();
    updateHUD();
    sauvegarder(true);
}


window.utiliserObjetHorsCombat = function(index) {
    const item = state.inventaire[index];
    if (!item) return;
    if (item.effet === 'soin') {
        if (state.joueur.pv >= getPvMax()) {
            showToast('Vos PV sont déjà au maximum.');
            return;
        }
        state.joueur.pv = Math.min(getPvMax(), state.joueur.pv + item.valeur);
        item.quantite--;
        if (item.quantite <= 0) state.inventaire.splice(index, 1);
        AudioFX.potion();
        showToast(`🧪 +${item.valeur} PV restaurés !`);
        updateHUD();
        renderInventory();
        sauvegarder(true);
    }
};

// =========================================================================
// 8. XP & NIVEAUX
// =========================================================================
function gagnerXP(montant) {
    state.joueur.xp += montant;
    ecrireLog(`✨ Vous gagnez <strong class="text-amber-300">${montant} XP</strong>.`);
    while (state.joueur.xp >= state.joueur.xpSuivant) {
        state.joueur.xp -= state.joueur.xpSuivant;
        state.joueur.niveau++;
        state.joueur.pvMax += 7;
        state.joueur.attaqueBase += 2;
        state.joueur.defenseBase += 1;
        state.joueur.pv = getPvMax();
        state.joueur.xpSuivant = Math.floor(state.joueur.xpSuivant * 1.4);
        ecrireLog(`🌟 <strong class="text-amber-300">Niveau supérieur !</strong> Vous atteignez le niveau ${state.joueur.niveau}.`);
        showToast(`🌟 Niveau ${state.joueur.niveau} !`);
    }
}

// =========================================================================
// 9. SYSTÈME DE COMBAT
// =========================================================================
function ecrireLog(html) {
    const log = document.getElementById('combat-log');
    const p = document.createElement('p');
    p.innerHTML = html;
    log.appendChild(p);
    log.scrollTop = log.scrollHeight;
}

function creerEnnemi() {
    const p = state.progression;
    if (state.zoneActuelle === 'foret' && p.victoiresForet >= getCombatThreshold(p, 'foret')) {
        ennemiActuel = { ...BOSS_FORET, pv: BOSS_FORET.pvMax };
        return;
    }
    if (state.zoneActuelle === 'donjon' && p.victoiresDonjon >= getCombatThreshold(p, 'donjon')) {
        ennemiActuel = { ...BOSS_DONJON, pv: BOSS_DONJON.pvMax };
        return;
    }
    const pool = state.zoneActuelle === 'donjon' ? ENNEMIS_DONJON : ENNEMIS_FORET;
    const tpl = pool[Math.floor(Math.random() * pool.length)];
    ennemiActuel = { ...tpl, pv: tpl.pvMax, estBoss: false };
}

function demarrerCombat(zone) {
    state.zoneActuelle = zone;
    if (state.joueur.pv <= 0) state.joueur.pv = getPvMax();
    state.joueur.enDefense = false;
    creerEnnemi();
    tourEnCours = false;

    document.getElementById('combat-log').innerHTML = '';
    document.getElementById('combat-end-buttons').classList.add('hidden');
    document.getElementById('combat-actions').classList.remove('hidden');

    const badge = document.getElementById('combat-zone-badge');
    badge.textContent = zone === 'donjon' ? 'Donjon Oublié' : 'Forêt Maudite';
    badge.className = zone === 'donjon'
        ? 'font-display text-xs uppercase tracking-widest px-2.5 py-1 rounded bg-red-950/70 border border-red-500/40 text-red-300'
        : 'font-display text-xs uppercase tracking-widest px-2.5 py-1 rounded bg-emerald-950/70 border border-emerald-500/40 text-emerald-300';

    document.getElementById('player-sprite-wrap').innerHTML = SPRITES.knight;
    document.getElementById('enemy-sprite-wrap').innerHTML = SPRITES[ennemiActuel.sprite] || SPRITES.goule;
    document.getElementById('combat-enemy-name').textContent = ennemiActuel.nom;
    document.getElementById('combat-enemy-desc').textContent = ennemiActuel.desc;

    const cardEnemy = document.getElementById('card-enemy');
    const bossTag = document.getElementById('combat-boss-tag');
    if (ennemiActuel.estBoss) {
        cardEnemy.classList.add('boss-card');
        bossTag.classList.remove('hidden');
        ecrireLog(`🔥 Le redoutable <strong class="text-red-400">${ennemiActuel.nom}</strong> se dresse devant vous !`);
    } else {
        cardEnemy.classList.remove('boss-card');
        bossTag.classList.add('hidden');
        ecrireLog(`⚠️ Un(e) <strong class="text-red-300">${ennemiActuel.nom}</strong> surgit des ténèbres...`);
    }

    showScreen('combat');
    updateCombatUI();
    setCombatButtonsDisabled(false);
}

function updateCombatUI() {
    const j = state.joueur;
    const e = ennemiActuel;
    updateHUD();

    document.getElementById('player-stats-mini').textContent = `ATQ ${getAtk()} • DÉF ${getDef()}`;
    document.getElementById('combat-player-hp-text').textContent = `${j.pv} / ${getPvMax()}`;
    document.getElementById('combat-player-hp-bar').style.width = `${Math.max(0, (j.pv / getPvMax()) * 100)}%`;

    document.getElementById('combat-player-xp-text').textContent = `${j.xp} / ${j.xpSuivant}`;
    document.getElementById('combat-player-xp-bar').style.width = `${Math.min(100, (j.xp / j.xpSuivant) * 100)}%`;

    document.getElementById('combat-player-energy-text').textContent = `${j.energie} / ${getEnergieMax()} ⚡`;
    document.getElementById('combat-player-energy-bar').style.width = `${Math.min(100, (j.energie / getEnergieMax()) * 100)}%`;

    if (e) {
        document.getElementById('enemy-stats-mini').textContent = `ATQ ${e.attaque} • DÉF ${e.defense}`;
        document.getElementById('combat-enemy-hp-text').textContent = `${e.pv} / ${e.pvMax}`;
        document.getElementById('combat-enemy-hp-bar').style.width = `${Math.max(0, (e.pv / e.pvMax) * 100)}%`;
    }

    // Raccourcis objets
    const bar = document.getElementById('combat-items-bar');
    bar.innerHTML = '';
    state.inventaire.forEach((item, idx) => {
        const btn = document.createElement('button');
        btn.className = 'btn-gothic rounded-lg px-3 py-1.5 text-xs';
        btn.disabled = tourEnCours;
        btn.textContent = `${item.effet === 'soin' ? '🧪' : '⚡'} ${item.nom} (${item.quantite})`;
        btn.addEventListener('click', () => utiliserObjetCombat(idx));
        bar.appendChild(btn);
    });
}

function setCombatButtonsDisabled(disabled) {
    tourEnCours = disabled;
    document.getElementById('btn-act-attack').disabled = disabled;
    document.getElementById('btn-act-defend').disabled = disabled;
    document.getElementById('btn-act-pray').disabled = disabled;
    document.getElementById('btn-act-divine').disabled = disabled || state.joueur.energie < getEnergieMax();
    document.getElementById('combat-turn-text').textContent = disabled ? 'Tour adverse...' : 'Votre tour';
    updateCombatUI();
}

function utiliserObjetCombat(idx) {
    if (tourEnCours || !ennemiActuel) return;
    const item = state.inventaire[idx];
    if (!item) return;
    setCombatButtonsDisabled(true);

    if (item.effet === 'soin') {
        state.joueur.pv = Math.min(getPvMax(), state.joueur.pv + item.valeur);
        AudioFX.potion();
        flashElement(document.getElementById('player-sprite-wrap'), 'heal-flash');
        spawnFloatingText(document.getElementById('card-player'), `+${item.valeur} PV`, 'text-emerald-400');
        ecrireLog(`🧪 Vous buvez une <strong>${item.nom}</strong> et récupérez <span class="text-emerald-400">${item.valeur} PV</span>.`);
    } else if (item.effet === 'energie') {
        state.joueur.energie = getEnergieMax();
        AudioFX.pray();
        flashElement(document.getElementById('player-sprite-wrap'), 'holy-flash');
        spawnFloatingText(document.getElementById('card-player'), `+3 ⚡`, 'text-sky-300');
        ecrireLog(`⚡ Votre Énergie Sacrée est pleinement restaurée !`);
    }

    item.quantite--;
    if (item.quantite <= 0) state.inventaire.splice(idx, 1);
    updateCombatUI();
    setTimeout(tourEnnemi, 900);
}

function actionJoueur(type) {
    if (tourEnCours || !ennemiActuel) return;
    setCombatButtonsDisabled(true);

    const j = state.joueur;
    const e = ennemiActuel;
    const arena = document.getElementById('combat-arena');
    const enemyCard = document.getElementById('card-enemy');
    const enemySprite = document.getElementById('enemy-sprite-wrap');
    const playerCard = document.getElementById('card-player');
    const playerSprite = document.getElementById('player-sprite-wrap');

    if (type === 'attack') {
        const isCrit = Math.random() < effectiveStats(state).critique;
        const dmg = calculateAttackDamage(getAtk(), e.defense, Math.floor(Math.random() * 3) - 1, isCrit);
        e.pv = Math.max(0, e.pv - dmg);
        j.energie = Math.min(getEnergieMax(), j.energie + 1);
        if (isCrit) {
            AudioFX.crit();
            flashElement(arena, 'shake');
            spawnFloatingText(enemyCard, `-${dmg} CRITIQUE !`, 'text-amber-300');
            ecrireLog(`💥 <strong class="text-amber-300">Coup critique !</strong> Vous infligez ${dmg} dégâts à ${e.nom}.`);
        } else {
            AudioFX.sword();
            spawnFloatingText(enemyCard, `-${dmg}`, 'text-red-400');
            ecrireLog(`⚔️ Vous frappez ${e.nom} et infligez <strong>${dmg} dégâts</strong>.`);
        }
        flashElement(enemySprite, 'hit-flash');
    } else if (type === 'defend') {
        j.enDefense = true;
        j.energie = Math.min(getEnergieMax(), j.energie + 1);
        AudioFX.shield();
        spawnFloatingText(playerCard, 'GARDE +1⚡', 'text-sky-300');
        ecrireLog(`🛡️ Vous levez votre bouclier et concentrez votre énergie.`);
    } else if (type === 'pray') {
        const soin = 8 + j.niveau * 2;
        j.pv = Math.min(getPvMax(), j.pv + soin);
        AudioFX.pray();
        flashElement(playerSprite, 'heal-flash');
        spawnFloatingText(playerCard, `+${soin} PV`, 'text-emerald-400');
        ecrireLog(`🙏 Votre prière apaise vos blessures (<span class="text-emerald-400">+${soin} PV</span>).`);
    } else if (type === 'divine') {
        if (j.energie < getEnergieMax()) { setCombatButtonsDisabled(false); return; }
        const dmg = calculateDivineDamage(getAtk(), e.defense);
        e.pv = Math.max(0, e.pv - dmg);
        j.energie = 0;
        AudioFX.divine();
        flashElement(arena, 'shake');
        flashElement(enemySprite, 'holy-flash');
        spawnFloatingText(enemyCard, `-${dmg} ✨`, 'text-amber-200');
        ecrireLog(`✨ <strong class="text-amber-300">Souffle Divin !</strong> Une lumière purificatrice inflige ${dmg} dégâts à ${e.nom}.`);
    }

    updateCombatUI();

    if (e.pv <= 0) {
        ecrireLog(`💀 <strong class="text-amber-300">${e.nom}</strong> s'effondre !`);
        finCombat(true);
        return;
    }
    setTimeout(tourEnnemi, 950);
}

function tourEnnemi() {
    const j = state.joueur;
    const e = ennemiActuel;
    if (!e || e.pv <= 0) return;

    const dmg = calculateEnemyDamage(e.attaque, getDef(), Math.floor(Math.random() * 2), j.enDefense);
    if (j.enDefense) {
        ecrireLog(`🛡️ Votre garde absorbe la moitié du coup.`);
    }
    j.pv = Math.max(0, j.pv - dmg);
    j.enDefense = false;

    AudioFX.hit();
    flashElement(document.getElementById('player-sprite-wrap'), 'hit-flash');
    flashElement(document.getElementById('combat-arena'), 'shake');
    spawnFloatingText(document.getElementById('card-player'), `-${dmg}`, 'text-red-500');
    ecrireLog(`👹 ${e.nom} vous inflige <strong class="text-red-400">${dmg} dégâts</strong>.`);

    updateCombatUI();

    if (j.pv <= 0) {
        ecrireLog(`☠️ Vous tombez sur le champ de bataille...`);
        finCombat(false);
        return;
    }
    setCombatButtonsDisabled(false);
}

function finCombat(victoire) {
    document.getElementById('combat-actions').classList.add('hidden');
    const endWrap = document.getElementById('combat-end-buttons');
    endWrap.classList.remove('hidden');

    if (victoire) {
        AudioFX.victory();
        const e = ennemiActuel;
        const or = e.or[0] + Math.floor(Math.random() * (e.or[1] - e.or[0] + 1));
        state.joueur.or += or;
        ecrireLog(`💰 Vous récupérez <strong class="text-amber-400">${or} pièces d'or</strong>.`);
        gagnerXP(e.xp);

        if (Math.random() < (e.estBoss ? 1 : 0.25)) {
            state.joueur.clefs++;
            ecrireLog(`🔑 Vous trouvez une <strong class="text-sky-300">Clef de Fer</strong> !`);
            showToast('🔑 +1 Clef de Fer trouvée !');
        }
        const equipmentChance = e.estBoss ? 1 : (state.zoneActuelle === 'donjon' ? 0.4 : 0.18);
        if (Math.random() < equipmentChance) {
            const loot = rollEquipment({ dungeon: state.zoneActuelle === 'donjon', boss: e.estBoss });
            grantEquipment(state, loot);
            ecrireLog(`🎁 Vous obtenez <strong class="${RARETES[loot.rarete].classe}">${loot.nom}</strong> (${RARETES[loot.rarete].nom}) !`);
            showToast(`🎁 Équipement obtenu : ${loot.nom}`);
        }

        if (state.zoneActuelle === 'foret') {
            if (e.estBoss) {
                majQuetes('boss_foret', 1);
                state.progression.victoiresForet = 0;
                state.progression.combatsAvantBossForet = 5;
                if (!state.progression.donjonDebloque) {
                    state.progression.donjonDebloque = true;
                    showModal('🏰 Donjon Oublié Débloqué !', 'Le Troll Affamé est vaincu. Les portes lourdes du Donjon Oublié s\'ouvrent désormais sur la Carte du Monde.');
                }
            } else {
                state.progression.victoiresForet++;
                majQuetes('victoires_foret', 1);
            }
        } else if (state.zoneActuelle === 'donjon') {
            if (e.estBoss) {
                majQuetes('boss_donjon', 1);
                state.progression.victoiresDonjon = 0;
                state.progression.bossDonjonVaincu = true;
                showModal('👑 Gloire au Chevalier !', 'Vous avez terrassé le Seigneur des Cendres ! Le royaume retrouve un fragile espoir... mais les ténèbres rôdent toujours.');
            } else {
                state.progression.victoiresDonjon++;
            }
        }

        document.getElementById('btn-continue-zone').classList.remove('hidden');
        document.getElementById('combat-turn-text').textContent = 'Victoire !';
    } else {
        AudioFX.defeat();
        document.getElementById('btn-continue-zone').classList.add('hidden');
        document.getElementById('combat-turn-text').textContent = 'Défaite...';
        state.joueur.pv = Math.max(1, Math.floor(getPvMax() * 0.5));
        showToast('Vous battez en retraite au Havre des Cendres.');
    }

    syncEffectiveCaps();
    updateCombatUI();
    sauvegarder(true);
}

// =========================================================================
// 10. ANIMATION DES BRAISES (Canvas)
// =========================================================================

// =========================================================================
// 11. ÉVÉNEMENTS & DÉMARRAGE
// =========================================================================
window.addEventListener('project-knight:toast', event => showToast(event.detail));
document.getElementById('btn-nav-carte').addEventListener('click', () => showScreen('carte'));
document.getElementById('btn-nav-inventaire').addEventListener('click', () => showScreen('inventaire'));
document.getElementById('btn-mute-global').addEventListener('click', () => AudioFX.toggleMute());
document.getElementById('btn-reset-global').addEventListener('click', reinitialiserPartie);

bindNavigationEvents(showScreen);

document.getElementById('node-village').addEventListener('click', () => showScreen('village'));
document.getElementById('node-foret').addEventListener('click', () => demarrerCombat('foret'));
document.getElementById('node-donjon').addEventListener('click', () => {
    if (!state.progression.donjonDebloque) {
        showModal('🔒 Donjon verrouillé', 'Vainquez d\'abord le Troll Affamé dans la Forêt Maudite pour briser le sceau du Donjon.');
        return;
    }
    demarrerCombat('donjon');
});

document.getElementById('btn-open-marchand').addEventListener('click', () => showScreen('marchand'));
document.getElementById('btn-open-taverne').addEventListener('click', () => showScreen('taverne'));
document.getElementById('btn-open-barde').addEventListener('click', () => showScreen('barde'));

document.getElementById('btn-rest-tavern').addEventListener('click', () => {
    if (state.joueur.or < 5) {
        showToast('❌ Pas assez d\'or (5 Or requis).');
        return;
    }
    if (state.joueur.pv >= getPvMax()) {
        showToast('Vos PV sont déjà au maximum.');
        return;
    }
    state.joueur.or -= 5;
    state.joueur.pv = getPvMax();
    AudioFX.pray();
    document.getElementById('taverne-hp-text').textContent = `${state.joueur.pv} / ${getPvMax()}`;
    updateHUD();
    showToast('🛌 Vous avez récupéré tous vos PV !');
    sauvegarder(true);
});

document.getElementById('btn-act-attack').addEventListener('click', () => actionJoueur('attack'));
document.getElementById('btn-act-defend').addEventListener('click', () => actionJoueur('defend'));
document.getElementById('btn-act-pray').addEventListener('click', () => actionJoueur('pray'));
document.getElementById('btn-act-divine').addEventListener('click', () => actionJoueur('divine'));

document.getElementById('btn-combat-flee').addEventListener('click', () => showScreen('carte'));
document.getElementById('btn-continue-zone').addEventListener('click', () => demarrerCombat(state.zoneActuelle));
document.getElementById('btn-back-map-end').addEventListener('click', () => showScreen('carte'));

window.addEventListener('load', () => {
    initEmbers();
    const loaded = charger();
    updateHUD();
    if (loaded) showToast('💾 Sauvegarde chargée');
});
