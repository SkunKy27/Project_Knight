export const SPRITES = {
        knight: `
            <svg viewBox="0 0 120 120" class="w-full h-full p-2">
                <defs>
                    <linearGradient id="armorG" x1="0" y1="0" x2="1" y2="1">
                        <stop offset="0%" stop-color="#d7d2c8"/>
                        <stop offset="50%" stop-color="#6e6b68"/>
                        <stop offset="100%" stop-color="#2b292c"/>
                    </linearGradient>
                </defs>
                <!-- Cape -->
                <path d="M36 48 Q22 86 28 112 L92 112 Q98 86 84 48 Z" fill="#5e1718"/>
                <!-- Épée -->
                <path d="M92 20 L98 20 L96 76 L92 76 Z" fill="#dfe4ea"/>
                <rect x="85" y="74" width="20" height="5" rx="2" fill="#d4af37"/>
                <rect x="93" y="79" width="4" height="12" fill="#4a351d"/>
                <!-- Torse -->
                <path d="M40 50 L80 50 L74 96 L46 96 Z" fill="url(#armorG)" stroke="#d4af37" stroke-width="1.5"/>
                <!-- Croix dorée -->
                <path d="M60 56 L60 88 M48 68 L72 68" stroke="#d4af37" stroke-width="2.5"/>
                <!-- Épaulières -->
                <ellipse cx="38" cy="54" rx="11" ry="8" fill="url(#armorG)" stroke="#d4af37" stroke-width="1.2"/>
                <ellipse cx="82" cy="54" rx="11" ry="8" fill="url(#armorG)" stroke="#d4af37" stroke-width="1.2"/>
                <!-- Heaume -->
                <path d="M44 26 Q60 12 76 26 L74 48 Q60 54 46 48 Z" fill="url(#armorG)" stroke="#d4af37" stroke-width="1.5"/>
                <rect x="49" y="34" width="22" height="4" rx="1" fill="#09090c"/>
                <line x1="60" y1="24" x2="60" y2="48" stroke="#d4af37" stroke-width="1.4"/>
                <!-- Yeux spectraux -->
                <circle cx="55" cy="36" r="1.6" fill="#73c2f5"/>
                <circle cx="65" cy="36" r="1.6" fill="#73c2f5"/>
            </svg>`,
        sylphide: `
            <svg viewBox="0 0 120 120" class="w-full h-full p-2">
                <path d="M60 22 Q20 15 16 55 Q34 52 50 45 Z" fill="#2b2140" opacity="0.85"/>
                <path d="M60 22 Q100 15 104 55 Q86 52 70 45 Z" fill="#2b2140" opacity="0.85"/>
                <ellipse cx="60" cy="42" rx="14" ry="16" fill="#514669"/>
                <path d="M44 58 Q60 48 76 58 L82 104 Q60 94 38 104 Z" fill="#1e172c" stroke="#8a74b5" stroke-width="1.5"/>
                <circle cx="54" cy="40" r="2.5" fill="#d9a7ff"/>
                <circle cx="66" cy="40" r="2.5" fill="#d9a7ff"/>
            </svg>`,
        peste: `
            <svg viewBox="0 0 120 120" class="w-full h-full p-2">
                <path d="M22 92 Q18 46 52 38 Q78 24 94 52 Q104 78 90 98 Q58 110 22 92 Z" fill="#2e4a2b" stroke="#689f38" stroke-width="2"/>
                <circle cx="46" cy="60" r="6" fill="#c6ff00"/>
                <circle cx="72" cy="58" r="5" fill="#c6ff00"/>
                <circle cx="46" cy="60" r="2" fill="#121c10"/>
                <circle cx="72" cy="58" r="2" fill="#121c10"/>
                <path d="M42 78 Q60 88 78 76" fill="none" stroke="#aeea00" stroke-width="3" stroke-linecap="round"/>
                <circle cx="34" cy="48" r="4" fill="#7cb342"/>
                <circle cx="84" cy="70" r="5" fill="#7cb342"/>
            </svg>`,
        chasseur: `
            <svg viewBox="0 0 120 120" class="w-full h-full p-2">
                <path d="M40 24 L80 24 L88 104 L32 104 Z" fill="#25211e" stroke="#6d5d4e" stroke-width="1.5"/>
                <path d="M36 42 Q60 12 84 42 L78 58 L42 58 Z" fill="#171412"/>
                <circle cx="53" cy="46" r="2.5" fill="#ff5252"/>
                <circle cx="67" cy="46" r="2.5" fill="#ff5252"/>
                <path d="M20 96 L100 32" stroke="#8d6e63" stroke-width="3"/>
                <path d="M96 26 L106 34 L94 38 Z" fill="#cfd8dc"/>
            </svg>`,
        racine: `
            <svg viewBox="0 0 120 120" class="w-full h-full p-2">
                <path d="M35 106 Q38 68 28 42 Q48 48 56 20 Q68 48 88 38 Q80 68 86 106 Z" fill="#3e2c1e" stroke="#6d4c33" stroke-width="2"/>
                <path d="M48 64 L56 68 M72 64 L64 68" stroke="#ffca28" stroke-width="3" stroke-linecap="round"/>
                <path d="M46 82 Q60 76 74 82" fill="none" stroke="#1f150e" stroke-width="4"/>
            </svg>`,
        troll: `
            <svg viewBox="0 0 120 120" class="w-full h-full p-1">
                <path d="M22 106 L26 52 Q60 16 94 52 L98 106 Z" fill="#354032" stroke="#9e2a2b" stroke-width="2.5"/>
                <path d="M42 48 Q60 36 78 48 L74 72 L46 72 Z" fill="#465442"/>
                <circle cx="50" cy="54" r="3.5" fill="#ff5252"/>
                <circle cx="70" cy="54" r="3.5" fill="#ff5252"/>
                <path d="M46 68 L52 60 L58 68 L62 60 L68 68 L74 62" fill="none" stroke="#e5dec9" stroke-width="2.5"/>
                <path d="M18 38 L28 96" stroke="#5d4037" stroke-width="7" stroke-linecap="round"/>
                <path d="M10 38 L30 34" stroke="#90a4ae" stroke-width="4"/>
            </svg>`,
        goule: `
            <svg viewBox="0 0 120 120" class="w-full h-full p-2">
                <path d="M36 106 Q38 60 60 54 Q82 60 84 106 Z" fill="#3a3f42"/>
                <circle cx="60" cy="40" r="18" fill="#5e6569" stroke="#2f3336" stroke-width="2"/>
                <circle cx="53" cy="38" r="3" fill="#ffab91"/>
                <circle cx="67" cy="38" r="3" fill="#ffab91"/>
                <path d="M50 48 Q60 54 70 48" fill="none" stroke="#1c1f21" stroke-width="3"/>
            </svg>`,
        squelette: `
            <svg viewBox="0 0 120 120" class="w-full h-full p-2">
                <path d="M44 104 L48 64 L72 64 L76 104 Z" fill="#2c2c34" stroke="#d4af37" stroke-width="1"/>
                <circle cx="60" cy="38" r="18" fill="#e5dec9"/>
                <rect x="52" y="48" width="16" height="10" rx="3" fill="#e5dec9"/>
                <circle cx="53" cy="37" r="4" fill="#0a0a0d"/>
                <circle cx="67" cy="37" r="4" fill="#0a0a0d"/>
                <circle cx="53" cy="37" r="1.5" fill="#73c2f5"/>
                <circle cx="67" cy="37" r="1.5" fill="#73c2f5"/>
                <path d="M92 22 L92 86" stroke="#b0bec5" stroke-width="4"/>
            </svg>`,
        ombre: `
            <svg viewBox="0 0 120 120" class="w-full h-full p-2">
                <path d="M60 14 Q28 32 24 88 Q42 82 50 104 Q60 88 70 104 Q78 82 96 88 Q92 32 60 14 Z" fill="#14111d" stroke="#7e57c2" stroke-width="2"/>
                <ellipse cx="51" cy="48" rx="4" ry="2.5" fill="#b388ff"/>
                <ellipse cx="69" cy="48" rx="4" ry="2.5" fill="#b388ff"/>
            </svg>`,
        seigneur: `
            <svg viewBox="0 0 120 120" class="w-full h-full p-1">
                <path d="M26 108 L34 46 L60 14 L86 46 L94 108 Z" fill="#1c1114" stroke="#d4af37" stroke-width="2"/>
                <path d="M40 28 L48 12 L60 24 L72 12 L80 28" fill="none" stroke="#d4af37" stroke-width="3"/>
                <circle cx="60" cy="48" r="16" fill="#0c080a" stroke="#ff5252" stroke-width="1.5"/>
                <ellipse cx="53" cy="48" rx="4" ry="2" fill="#ff7043"/>
                <ellipse cx="67" cy="48" rx="4" ry="2" fill="#ff7043"/>
                <path d="M18 96 L102 24" stroke="#ff5722" stroke-width="3.5"/>
            </svg>`
    };
