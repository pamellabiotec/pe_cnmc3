/* ===== STORAGE UTILITIES ===== */

class StorageManager {
    constructor() {
        this.isLocalStorageAvailable = this.checkLocalStorageAvailability();
        this.cache = new Map();
        this.listeners = new Map();
    }

    checkLocalStorageAvailability() {
        try {
            const test = '__localStorage_test__';
            localStorage.setItem(test, test);
            localStorage.removeItem(test);
            return true;
        } catch (e) {
            console.warn('LocalStorage não disponível, usando cache em memória');
            return false;
        }
    }

    set(key, value, expires = null) {
        const data = {
            value: value,
            timestamp: Date.now(),
            expires: expires
        };

        try {
            if (this.isLocalStorageAvailable) {
                localStorage.setItem(key, JSON.stringify(data));
            } else {
                this.cache.set(key, data);
            }
            
            // Notificar listeners
            if (this.listeners.has(key)) {
                this.listeners.get(key).forEach(callback => callback(value, key));
            }
            
            return true;
        } catch (error) {
            console.error('Erro ao salvar dados:', error);
            return false;
        }
    }

    get(key, defaultValue = null) {
        try {
            let data = null;
            
            if (this.isLocalStorageAvailable) {
                const stored = localStorage.getItem(key);
                if (stored) {
                    data = JSON.parse(stored);
                }
            } else {
                data = this.cache.get(key);
            }

            if (!data) {
                return defaultValue;
            }

            // Verificar expiração
            if (data.expires && Date.now() > data.expires) {
                this.remove(key);
                return defaultValue;
            }

            return data.value;
        } catch (error) {
            console.error('Erro ao recuperar dados:', error);
            return defaultValue;
        }
    }

    remove(key) {
        try {
            if (this.isLocalStorageAvailable) {
                localStorage.removeItem(key);
            } else {
                this.cache.delete(key);
            }
            return true;
        } catch (error) {
            console.error('Erro ao remover dados:', error);
            return false;
        }
    }

    clear() {
        try {
            if (this.isLocalStorageAvailable) {
                // Remover apenas chaves do jogo
                Object.values(GameConfig.STORAGE_KEYS).forEach(key => {
                    localStorage.removeItem(key);
                });
            } else {
                this.cache.clear();
            }
            return true;
        } catch (error) {
            console.error('Erro ao limpar dados:', error);
            return false;
        }
    }

    has(key) {
        if (this.isLocalStorageAvailable) {
            return localStorage.getItem(key) !== null;
        } else {
            return this.cache.has(key);
        }
    }

    keys() {
        if (this.isLocalStorageAvailable) {
            return Object.keys(localStorage).filter(key => 
                Object.values(GameConfig.STORAGE_KEYS).includes(key)
            );
        } else {
            return Array.from(this.cache.keys());
        }
    }

    size() {
        if (this.isLocalStorageAvailable) {
            return this.keys().length;
        } else {
            return this.cache.size;
        }
    }

    // Sistema de listeners para mudanças
    addChangeListener(key, callback) {
        if (!this.listeners.has(key)) {
            this.listeners.set(key, new Set());
        }
        this.listeners.get(key).add(callback);
    }

    removeChangeListener(key, callback) {
        if (this.listeners.has(key)) {
            this.listeners.get(key).delete(callback);
            if (this.listeners.get(key).size === 0) {
                this.listeners.delete(key);
            }
        }
    }

    // Importar/Exportar dados
    export() {
        const data = {};
        this.keys().forEach(key => {
            data[key] = this.get(key);
        });
        return JSON.stringify(data, null, 2);
    }

    import(jsonData) {
        try {
            const data = JSON.parse(jsonData);
            let imported = 0;
            
            Object.entries(data).forEach(([key, value]) => {
                if (Object.values(GameConfig.STORAGE_KEYS).includes(key)) {
                    this.set(key, value);
                    imported++;
                }
            });
            
            return imported;
        } catch (error) {
            console.error('Erro ao importar dados:', error);
            return 0;
        }
    }

    // Backup automático
    createBackup() {
        const backup = {
            timestamp: Date.now(),
            version: GameConfig.VERSION,
            data: this.export()
        };
        
        this.set('backup_' + Date.now(), backup, Date.now() + (7 * 24 * 60 * 60 * 1000)); // 7 dias
        this.cleanOldBackups();
        
        return backup;
    }

    restoreBackup(timestamp) {
        const backup = this.get('backup_' + timestamp);
        if (backup) {
            return this.import(backup.data);
        }
        return false;
    }

    getBackups() {
        return this.keys()
            .filter(key => key.startsWith('backup_'))
            .map(key => {
                const backup = this.get(key);
                return {
                    timestamp: parseInt(key.replace('backup_', '')),
                    version: backup.version,
                    date: new Date(backup.timestamp).toLocaleString()
                };
            })
            .sort((a, b) => b.timestamp - a.timestamp);
    }

    cleanOldBackups() {
        const backups = this.getBackups();
        // Manter apenas os 5 backups mais recentes
        if (backups.length > 5) {
            backups.slice(5).forEach(backup => {
                this.remove('backup_' + backup.timestamp);
            });
        }
    }
}

/* ===== PLAYER DATA MANAGEMENT ===== */

class PlayerDataManager {
    constructor(storage) {
        this.storage = storage;
        this.data = this.loadPlayerData();
        this.autoSaveInterval = null;
        this.setupAutoSave();
    }

    getDefaultPlayerData() {
        return {
            // Informações básicas
            playerId: this.generatePlayerId(),
            playerName: '',
            character: null,
            level: 1,
            xp: 0,
            totalXp: 0,
            
            // Progresso
            currentChapter: 'intro',
            completedChapters: [],
            unlockedChapters: ['intro'],
            
            // Conquistas
            achievements: [],
            unlockedAchievements: [],
            
            // Estatísticas
            stats: {
                totalPlayTime: 0,
                questionsAnswered: 0,
                correctAnswers: 0,
                videosWatched: 0,
                activitiesCompleted: 0,
                chaptersCompleted: 0,
                perfectScores: 0
            },
            
            // Configurações
            settings: {
                soundEnabled: true,
                musicEnabled: true,
                animationsEnabled: true,
                autoSave: true,
                difficulty: 'medium',
                language: 'pt-BR'
            },
            
            // Timestamps
            createdAt: Date.now(),
            lastLogin: Date.now(),
            lastSave: Date.now()
        };
    }

    generatePlayerId() {
        return 'player_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
    }

    loadPlayerData() {
        const saved = this.storage.get(GameConfig.STORAGE_KEYS.PLAYER_DATA);
        if (saved) {
            // Migrar dados se necessário
            return this.migratePlayerData(saved);
        }
        return this.getDefaultPlayerData();
    }

    migratePlayerData(data) {
        const defaultData = this.getDefaultPlayerData();
        
        // Mesclar dados salvos com padrões para novos campos
        const migratedData = { ...defaultData, ...data };
        
        // Verificações de integridade
        if (!migratedData.playerId) {
            migratedData.playerId = this.generatePlayerId();
        }
        
        if (!Array.isArray(migratedData.achievements)) {
            migratedData.achievements = [];
        }
        
        if (!migratedData.stats) {
            migratedData.stats = defaultData.stats;
        }
        
        return migratedData;
    }

    savePlayerData() {
        this.data.lastSave = Date.now();
        return this.storage.set(GameConfig.STORAGE_KEYS.PLAYER_DATA, this.data);
    }

    // Getters
    getPlayerName() {
        return this.data.playerName || 'Jogador';
    }

    getLevel() {
        return this.data.level;
    }

    getXP() {
        return this.data.xp;
    }

    getTotalXP() {
        return this.data.totalXp;
    }

    getCurrentCharacter() {
        return this.data.character;
    }

    getCurrentChapter() {
        return this.data.currentChapter;
    }

    getCompletedChapters() {
        return this.data.completedChapters;
    }

    getUnlockedChapters() {
        return this.data.unlockedChapters;
    }

    getAchievements() {
        return this.data.achievements;
    }

    getStats() {
        return this.data.stats;
    }

    getSettings() {
        return this.data.settings;
    }

    // Setters
    setPlayerName(name) {
        this.data.playerName = name;
        this.savePlayerData();
    }

    setCharacter(characterId) {
        this.data.character = characterId;
        this.savePlayerData();
    }

    addXP(amount) {
        const oldXp = this.data.xp;
        const oldLevel = this.data.level;
        
        this.data.xp += amount;
        this.data.totalXp += amount;
        
        // Verificar se subiu de nível
        const newLevel = this.calculateLevel(this.data.totalXp);
        if (newLevel > oldLevel) {
            this.data.level = newLevel;
            this.onLevelUp(newLevel);
        }
        
        this.savePlayerData();
        return { oldXp, newXp: this.data.xp, levelUp: newLevel > oldLevel, newLevel };
    }

    calculateLevel(totalXp) {
        for (let i = GameConfig.LEVELS.length - 1; i >= 0; i--) {
            if (totalXp >= GameConfig.LEVELS[i].xpRequired) {
                return GameConfig.LEVELS[i].level;
            }
        }
        return 1;
    }

    onLevelUp(newLevel) {
        // Disparar evento de level up
        if (typeof window !== 'undefined') {
            window.dispatchEvent(new CustomEvent('levelUp', {
                detail: { newLevel, playerData: this.data }
            }));
        }
    }

    completeChapter(chapterId) {
        if (!this.data.completedChapters.includes(chapterId)) {
            this.data.completedChapters.push(chapterId);
            this.data.stats.chaptersCompleted++;
            
            // Desbloquear próximo capítulo
            const chapterIndex = GameConfig.CHAPTERS.findIndex(ch => ch.id === chapterId);
            if (chapterIndex !== -1 && chapterIndex < GameConfig.CHAPTERS.length - 1) {
                const nextChapter = GameConfig.CHAPTERS[chapterIndex + 1];
                if (!this.data.unlockedChapters.includes(nextChapter.id)) {
                    this.data.unlockedChapters.push(nextChapter.id);
                }
            }
            
            this.addXP(GameConfig.XP_SYSTEM.CHAPTER_COMPLETE);
            this.savePlayerData();
        }
    }

    unlockAchievement(achievementId) {
        if (!this.data.unlockedAchievements.includes(achievementId)) {
            this.data.unlockedAchievements.push(achievementId);
            
            const achievement = Object.values(GameConfig.ACHIEVEMENTS)
                .find(ach => ach.id === achievementId);
            
            if (achievement) {
                this.data.achievements.push({
                    id: achievementId,
                    unlockedAt: Date.now()
                });
                
                this.addXP(achievement.xp);
                
                // Disparar evento
                if (typeof window !== 'undefined') {
                    window.dispatchEvent(new CustomEvent('achievementUnlocked', {
                        detail: { achievement, playerData: this.data }
                    }));
                }
            }
            
            this.savePlayerData();
        }
    }

    updateStats(statUpdates) {
        Object.entries(statUpdates).forEach(([key, value]) => {
            if (typeof value === 'number') {
                this.data.stats[key] = (this.data.stats[key] || 0) + value;
            } else {
                this.data.stats[key] = value;
            }
        });
        this.savePlayerData();
    }

    updateSettings(newSettings) {
        this.data.settings = { ...this.data.settings, ...newSettings };
        this.savePlayerData();
    }

    resetProgress() {
        if (confirm('Tem certeza que deseja resetar todo o progresso? Esta ação não pode ser desfeita.')) {
            this.data = this.getDefaultPlayerData();
            this.savePlayerData();
            return true;
        }
        return false;
    }

    setupAutoSave() {
        if (this.data.settings.autoSave) {
            this.autoSaveInterval = setInterval(() => {
                this.savePlayerData();
            }, GameConfig.UI.AUTO_SAVE_INTERVAL);
        }
    }

    stopAutoSave() {
        if (this.autoSaveInterval) {
            clearInterval(this.autoSaveInterval);
            this.autoSaveInterval = null;
        }
    }
}

/* ===== PROGRESS TRACKING ===== */

class ProgressTracker {
    constructor(storage, playerData) {
        this.storage = storage;
        this.playerData = playerData;
        this.progress = this.loadProgress();
    }

    loadProgress() {
        const saved = this.storage.get(GameConfig.STORAGE_KEYS.PROGRESS, {});
        return {
            chapters: {},
            activities: {},
            videos: {},
            quizzes: {},
            ...saved
        };
    }

    saveProgress() {
        return this.storage.set(GameConfig.STORAGE_KEYS.PROGRESS, this.progress);
    }

    updateChapterProgress(chapterId, data) {
        if (!this.progress.chapters[chapterId]) {
            this.progress.chapters[chapterId] = {};
        }
        
        this.progress.chapters[chapterId] = {
            ...this.progress.chapters[chapterId],
            ...data,
            lastUpdated: Date.now()
        };
        
        this.saveProgress();
    }

    updateActivityProgress(activityId, data) {
        if (!this.progress.activities[activityId]) {
            this.progress.activities[activityId] = {};
        }
        
        this.progress.activities[activityId] = {
            ...this.progress.activities[activityId],
            ...data,
            lastUpdated: Date.now()
        };
        
        this.saveProgress();
        this.checkAchievements();
    }

    updateVideoProgress(videoId, data) {
        if (!this.progress.videos[videoId]) {
            this.progress.videos[videoId] = {};
        }
        
        this.progress.videos[videoId] = {
            ...this.progress.videos[videoId],
            ...data,
            lastUpdated: Date.now()
        };
        
        this.saveProgress();
    }

    updateQuizProgress(quizId, data) {
        if (!this.progress.quizzes[quizId]) {
            this.progress.quizzes[quizId] = {
                attempts: 0,
                bestScore: 0,
                completed: false
            };
        }
        
        this.progress.quizzes[quizId] = {
            ...this.progress.quizzes[quizId],
            ...data,
            attempts: this.progress.quizzes[quizId].attempts + 1,
            lastUpdated: Date.now()
        };
        
        if (data.score > this.progress.quizzes[quizId].bestScore) {
            this.progress.quizzes[quizId].bestScore = data.score;
        }
        
        this.saveProgress();
        this.checkAchievements();
    }

    getChapterProgress(chapterId) {
        return this.progress.chapters[chapterId] || {};
    }

    getActivityProgress(activityId) {
        return this.progress.activities[activityId] || {};
    }

    getVideoProgress(videoId) {
        return this.progress.videos[videoId] || {};
    }

    getQuizProgress(quizId) {
        return this.progress.quizzes[quizId] || { attempts: 0, bestScore: 0, completed: false };
    }

    getOverallProgress() {
        const totalChapters = GameConfig.CHAPTERS.length - 1; // Excluindo intro
        const completedChapters = this.playerData.getCompletedChapters().length;
        
        return {
            percentage: Math.round((completedChapters / totalChapters) * 100),
            completedChapters,
            totalChapters,
            currentLevel: this.playerData.getLevel(),
            totalXp: this.playerData.getTotalXP(),
            achievements: this.playerData.getAchievements().length
        };
    }

    checkAchievements() {
        // Verificar conquistas baseadas no progresso
        const completedActivities = Object.values(this.progress.activities)
            .filter(activity => activity.completed).length;
        
        if (completedActivities >= 5 && !this.playerData.getUnlockedAchievements().includes('chemistry_explorer')) {
            this.playerData.unlockAchievement('chemistry_explorer');
        }
        
        // Verificar perfeição em polímeros
        const polymerActivities = Object.entries(this.progress.quizzes)
            .filter(([id, data]) => id.includes('polymer') && data.bestScore === 100);
        
        if (polymerActivities.length >= 3 && !this.playerData.getUnlockedAchievements().includes('polymer_master')) {
            this.playerData.unlockAchievement('polymer_master');
        }
        
        // Verificar outras conquistas...
    }
}

// Instâncias globais
const storage = new StorageManager();
const playerDataManager = new PlayerDataManager(storage);
const progressTracker = new ProgressTracker(storage, playerDataManager);

// Exportar para uso global
if (typeof window !== 'undefined') {
    window.Storage = storage;
    window.PlayerData = playerDataManager;
    window.Progress = progressTracker;
}