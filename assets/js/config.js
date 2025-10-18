/* ===== CONFIGURAÇÕES DO JOGO ===== */

const GameConfig = {
    // Configurações gerais
    APP_NAME: 'Reino dos Elementos',
    VERSION: '1.0.0',
    DEBUG: false,
    
    // URLs e endpoints
    BASE_URL: window.location.origin + window.location.pathname,
    YOUTUBE_API_KEY: '', // Será configurada se necessário
    H5P_BASE_URL: './h5p/',
    
    // Configurações de gamificação
    XP_SYSTEM: {
        QUIZ_CORRECT: 10,
        QUIZ_COMPLETE: 25,
        CHAPTER_COMPLETE: 50,
        PERFECT_SCORE: 100,
        DAILY_BONUS: 20
    },
    
    // Sistema de níveis
    LEVELS: [
        { level: 1, xpRequired: 0, title: 'Aprendiz de Química' },
        { level: 2, xpRequired: 100, title: 'Estudante Curioso' },
        { level: 3, xpRequired: 250, title: 'Explorador Científico' },
        { level: 4, xpRequired: 500, title: 'Alquimista Iniciante' },
        { level: 5, xpRequired: 1000, title: 'Químico Experiente' },
        { level: 6, xpRequired: 1500, title: 'Mestre dos Polímeros' },
        { level: 7, xpRequired: 2000, title: 'Guardião Nuclear' },
        { level: 8, xpRequired: 3000, title: 'Cientista Renomado' },
        { level: 9, xpRequired: 4500, title: 'Sábio dos Elementos' },
        { level: 10, xpRequired: 6000, title: 'Neo - O Escolhido' }
    ],
    
    // Badges e conquistas
    ACHIEVEMENTS: {
        FIRST_STEPS: {
            id: 'first_steps',
            name: 'Primeiros Passos',
            description: 'Complete o tutorial',
            icon: 'fas fa-baby',
            xp: 25,
            type: 'bronze'
        },
        CHEMISTRY_EXPLORER: {
            id: 'chemistry_explorer',
            name: 'Explorador Químico',
            description: 'Complete 5 atividades',
            icon: 'fas fa-flask',
            xp: 50,
            type: 'bronze'
        },
        POLYMER_MASTER: {
            id: 'polymer_master',
            name: 'Mestre dos Polímeros',
            description: 'Complete todos os desafios sobre polímeros',
            icon: 'fas fa-link',
            xp: 100,
            type: 'silver'
        },
        NUCLEAR_GUARDIAN: {
            id: 'nuclear_guardian',
            name: 'Guardião Nuclear',
            description: 'Complete todos os desafios sobre radioatividade',
            icon: 'fas fa-atom',
            xp: 100,
            type: 'silver'
        },
        PERFECT_SCHOLAR: {
            id: 'perfect_scholar',
            name: 'Estudioso Perfeito',
            description: 'Obtenha 100% em todas as atividades',
            icon: 'fas fa-star',
            xp: 200,
            type: 'gold'
        },
        THE_ONE: {
            id: 'the_one',
            name: 'O Escolhido',
            description: 'Complete toda a aventura',
            icon: 'fas fa-crown',
            xp: 250,
            type: 'gold'
        }
    },
    
    // Avatares disponíveis
    CHARACTERS: [
        {
            id: 'marie_curie',
            name: 'Marie Curie',
            description: 'Pioneira da radioatividade',
            avatar: './assets/images/characters/marie-curie.png',
            specialty: 'Radioatividade',
            stats: { intelligence: 95, curiosity: 90, determination: 100 }
        },
        {
            id: 'dmitri_mendeleev',
            name: 'Dmitri Mendeleev',
            description: 'Criador da tabela periódica',
            avatar: './assets/images/characters/mendeleev.png',
            specialty: 'Elementos Químicos',
            stats: { intelligence: 90, curiosity: 95, determination: 85 }
        },
        {
            id: 'linus_pauling',
            name: 'Linus Pauling',
            description: 'Especialista em ligações químicas',
            avatar: './assets/images/characters/pauling.png',
            specialty: 'Química Molecular',
            stats: { intelligence: 90, curiosity: 85, determination: 90 }
        },
        {
            id: 'rosalind_franklin',
            name: 'Rosalind Franklin',
            description: 'Cristalógrafa de raios-X',
            avatar: './assets/images/characters/franklin.png',
            specialty: 'Estruturas Moleculares',
            stats: { intelligence: 88, curiosity: 92, determination: 95 }
        },
        {
            id: 'antoine_lavoisier',
            name: 'Antoine Lavoisier',
            description: 'Pai da química moderna',
            avatar: './assets/images/characters/lavoisier.png',
            specialty: 'Química Geral',
            stats: { intelligence: 92, curiosity: 88, determination: 85 }
        },
        {
            id: 'dorothy_hodgkin',
            name: 'Dorothy Hodgkin',
            description: 'Pioneira da cristalografia',
            avatar: './assets/images/characters/hodgkin.png',
            specialty: 'Estruturas Cristalinas',
            stats: { intelligence: 89, curiosity: 90, determination: 92 }
        }
    ],
    
    // Capítulos do jogo
    CHAPTERS: [
        {
            id: 'intro',
            name: 'Introdução',
            title: 'Bem-vindo ao Reino dos Elementos',
            description: 'Sua jornada científica começa aqui',
            unlocked: true
        },
        {
            id: 'chapter1',
            name: 'Ato I',
            title: 'A Pílula Vermelha',
            description: 'Descobrindo os segredos do petróleo',
            unlocked: false,
            requirements: ['intro']
        },
        {
            id: 'chapter2',
            name: 'Ato II',
            title: 'Treinamento em Nabucodonosor',
            description: 'Dominando os polímeros',
            unlocked: false,
            requirements: ['chapter1']
        },
        {
            id: 'chapter3',
            name: 'Ato III',
            title: 'Missões na Matrix',
            description: 'Explorando a radioatividade',
            unlocked: false,
            requirements: ['chapter2']
        },
        {
            id: 'chapter4',
            name: 'Ato IV',
            title: 'A Batalha Final',
            description: 'Integrando todo o conhecimento',
            unlocked: false,
            requirements: ['chapter3']
        },
        {
            id: 'epilogue',
            name: 'Epílogo',
            title: 'O Retorno a Zion',
            description: 'Reflexão e expansão do aprendizado',
            unlocked: false,
            requirements: ['chapter4']
        }
    ],
    
    // Objetos de conhecimento
    KNOWLEDGE_OBJECTS: {
        PETROLEUM: {
            id: 'petroleum',
            name: 'Petróleo',
            topics: [
                'Composição química',
                'Origem e formação',
                'Destilação fracionada',
                'Produtos derivados',
                'Impacto ambiental'
            ]
        },
        POLYMERS: {
            id: 'polymers',
            name: 'Polímeros',
            topics: [
                'Definição e classificação',
                'Homopolímeros',
                'Copolímeros',
                'Polímeros de adição',
                'Polímeros de condensação',
                'Aplicações industriais'
            ]
        },
        RADIOACTIVITY: {
            id: 'radioactivity',
            name: 'Radioatividade',
            topics: [
                'Tipos de radiação',
                'Atividade radioativa',
                'Meia-vida',
                'Fissão nuclear',
                'Fusão nuclear',
                'Aplicações médicas e tecnológicas'
            ]
        }
    },
    
    // Vídeos educativos integrados
    VIDEOS: {
        PETROLEUM_DISTILLATION: {
            id: 'petroleum_distillation',
            title: 'Destilação Fracionada do Petróleo',
            channel: 'Química em Ação - Paulo Valim',
            duration: '6:40',
            url: 'https://www.youtube.com/watch?v=Kcs2jK1tk78',
            embedId: 'Kcs2jK1tk78',
            chapter: 'chapter1'
        },
        POLYMERS_TYPES: {
            id: 'polymers_types',
            title: 'Polímeros de Adição e Condensação',
            channel: 'Descomplica',
            duration: '7:22',
            url: 'https://www.youtube.com/watch?v=J_f62aYyLgE',
            embedId: 'J_f62aYyLgE',
            chapter: 'chapter2'
        },
        RADIATION_BASICS: {
            id: 'radiation_basics',
            title: 'O que é a radiação?',
            channel: 'Pontociência',
            duration: '1:49',
            url: 'https://www.youtube.com/watch?v=ysykej_3a3o',
            embedId: 'ysykej_3a3o',
            chapter: 'chapter3'
        },
        HALF_LIFE: {
            id: 'half_life',
            title: 'Meia-vida',
            channel: 'Descomplica',
            duration: '5:58',
            url: 'https://www.youtube.com/watch?v=iA41-d5l1pE',
            embedId: 'iA41-d5l1pE',
            chapter: 'chapter3'
        },
        NUCLEAR_REACTIONS: {
            id: 'nuclear_reactions',
            title: 'Fissão e Fusão Nuclear',
            channel: 'Brasil Escola',
            duration: '5:29',
            url: 'https://www.youtube.com/watch?v=vcZDFAP2Y2s',
            embedId: 'vcZDFAP2Y2s',
            chapter: 'chapter3'
        }
    },
    
    // Configurações de localStorage
    STORAGE_KEYS: {
        PLAYER_DATA: 'reino_elementos_player',
        PROGRESS: 'reino_elementos_progress',
        SETTINGS: 'reino_elementos_settings',
        ACHIEVEMENTS: 'reino_elementos_achievements'
    },
    
    // Configurações de UI
    UI: {
        ANIMATION_DURATION: 300,
        TOAST_DURATION: 5000,
        LOADING_MIN_TIME: 2000,
        AUTO_SAVE_INTERVAL: 30000, // 30 segundos
        QUIZ_TIME_LIMIT: 300000, // 5 minutos
        VIDEO_PROGRESS_INTERVAL: 5000 // 5 segundos
    },
    
    // Configurações de acessibilidade
    ACCESSIBILITY: {
        HIGH_CONTRAST: false,
        REDUCED_MOTION: false,
        LARGE_TEXT: false,
        FOCUS_INDICATORS: true,
        SCREEN_READER: false,
        KEYBOARD_NAVIGATION: true
    },
    
    // Configurações de analytics
    ANALYTICS: {
        TRACK_PROGRESS: true,
        TRACK_INTERACTIONS: true,
        TRACK_ERRORS: true,
        TRACK_PERFORMANCE: true,
        SEND_INTERVAL: 60000 // 1 minuto
    },
    
    // Mensagens de erro e feedback
    MESSAGES: {
        ERRORS: {
            SAVE_FAILED: 'Erro ao salvar progresso. Tente novamente.',
            LOAD_FAILED: 'Erro ao carregar dados. Usando configurações padrão.',
            NETWORK_ERROR: 'Erro de conexão. Verifique sua internet.',
            VIDEO_LOAD_ERROR: 'Erro ao carregar vídeo. Tente recarregar a página.',
            H5P_LOAD_ERROR: 'Erro ao carregar atividade interativa.',
            GENERIC_ERROR: 'Ocorreu um erro inesperado. Tente novamente.'
        },
        SUCCESS: {
            PROGRESS_SAVED: 'Progresso salvo com sucesso!',
            CHAPTER_COMPLETED: 'Capítulo concluído! Parabéns!',
            ACHIEVEMENT_UNLOCKED: 'Nova conquista desbloqueada!',
            LEVEL_UP: 'Você subiu de nível! Parabéns!',
            QUIZ_COMPLETED: 'Quiz concluído com sucesso!'
        },
        INFO: {
            TUTORIAL_START: 'Bem-vindo! Vamos começar com um tutorial rápido.',
            AUTOSAVE_ENABLED: 'Salvamento automático está ativo.',
            KEYBOARD_HELP: 'Use Tab para navegar e Enter para selecionar.',
            VIDEO_STARTING: 'Iniciando vídeo educativo...',
            LOADING_CONTENT: 'Carregando conteúdo...'
        }
    },
    
    // Configurações de desenvolvimento
    DEV: {
        ENABLE_CONSOLE_LOGS: true,
        SHOW_FPS: false,
        ENABLE_DEBUG_PANEL: false,
        SKIP_INTRO: false,
        UNLOCK_ALL_CHAPTERS: false,
        INFINITE_XP: false
    }
};

// Detectar configurações do sistema
if (typeof window !== 'undefined') {
    // Detectar preferências de acessibilidade
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        GameConfig.ACCESSIBILITY.REDUCED_MOTION = true;
        GameConfig.UI.ANIMATION_DURATION = 50;
    }
    
    if (window.matchMedia && window.matchMedia('(prefers-contrast: high)').matches) {
        GameConfig.ACCESSIBILITY.HIGH_CONTRAST = true;
    }
    
    if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
        GameConfig.UI.DARK_MODE = true;
    }
    
    // Detectar se está em desenvolvimento
    if (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') {
        GameConfig.DEBUG = true;
        GameConfig.DEV.ENABLE_CONSOLE_LOGS = true;
    }
}

// Exportar configurações
if (typeof module !== 'undefined' && module.exports) {
    module.exports = GameConfig;
} else {
    window.GameConfig = GameConfig;
}

// Aplicar configurações de acessibilidade
function applyAccessibilitySettings() {
    const root = document.documentElement;
    
    if (GameConfig.ACCESSIBILITY.HIGH_CONTRAST) {
        root.classList.add('high-contrast');
    }
    
    if (GameConfig.ACCESSIBILITY.REDUCED_MOTION) {
        root.classList.add('reduced-motion');
    }
    
    if (GameConfig.ACCESSIBILITY.LARGE_TEXT) {
        root.classList.add('large-text');
    }
    
    if (GameConfig.UI.DARK_MODE) {
        root.classList.add('dark-mode');
    }
}

// Aplicar configurações quando o DOM estiver pronto
if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', applyAccessibilitySettings);
    } else {
        applyAccessibilitySettings();
    }
}

// Utilitários de configuração
const ConfigUtils = {
    get: (path) => {
        return path.split('.').reduce((obj, key) => obj && obj[key], GameConfig);
    },
    
    set: (path, value) => {
        const keys = path.split('.');
        const lastKey = keys.pop();
        const target = keys.reduce((obj, key) => obj && obj[key], GameConfig);
        if (target) {
            target[lastKey] = value;
        }
    },
    
    merge: (newConfig) => {
        Object.assign(GameConfig, newConfig);
    },
    
    reset: () => {
        // Reset to default values would go here
        console.log('Configuration reset to defaults');
    }
};

if (typeof window !== 'undefined') {
    window.ConfigUtils = ConfigUtils;
}