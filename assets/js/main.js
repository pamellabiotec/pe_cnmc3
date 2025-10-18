/* ===== MAIN GAME ENGINE ===== */

class GameEngine {
    constructor() {
        this.initialized = false;
        this.currentState = 'loading';
        this.components = new Map();
        this.eventBus = new EventTarget();
        this.init();
    }

    async init() {
        try {
            console.log('🎮 Inicializando Reino dos Elementos v' + GameConfig.VERSION);
            
            // Show loading screen
            this.showLoadingScreen();
            
            // Wait minimum loading time for better UX
            const startTime = Date.now();
            
            // Initialize core systems
            await this.initializeCoreystems();
            
            // Initialize UI components
            await this.initializeUIComponents();
            
            // Load player data
            await this.loadPlayerData();
            
            // Setup event listeners
            this.setupEventListeners();
            
            // Initialize first page
            this.initializeStartPage();
            
            // Ensure minimum loading time
            const elapsed = Date.now() - startTime;
            const minTime = GameConfig.UI.LOADING_MIN_TIME;
            if (elapsed < minTime) {
                await new Promise(resolve => setTimeout(resolve, minTime - elapsed));
            }
            
            // Hide loading screen
            this.hideLoadingScreen();
            
            // Mark as initialized
            this.initialized = true;
            this.currentState = 'ready';
            
            console.log('✅ Reino dos Elementos inicializado com sucesso!');
            
            // Track successful initialization
            if (window.Analytics) {
                window.Analytics.trackEvent('game_initialized', {
                    version: GameConfig.VERSION,
                    loadTime: Date.now() - startTime
                });
            }
            
        } catch (error) {
            console.error('❌ Erro ao inicializar o jogo:', error);
            this.handleInitializationError(error);
        }
    }

    showLoadingScreen() {
        const loadingScreen = document.getElementById('loading-screen');
        if (loadingScreen) {
            loadingScreen.style.display = 'flex';
        }
    }

    hideLoadingScreen() {
        const loadingScreen = document.getElementById('loading-screen');
        if (loadingScreen) {
            loadingScreen.classList.add('fade-out');
            setTimeout(() => {
                loadingScreen.style.display = 'none';
            }, 500);
        }
    }

    async initializeCoreSystems() {
        // Initialize storage system
        if (!window.Storage) {
            throw new Error('Sistema de armazenamento não disponível');
        }
        
        // Initialize analytics
        if (window.Analytics) {
            window.Analytics.trackEvent('core_systems_init');
        }
        
        // Initialize accessibility features
        this.initializeAccessibility();
    }

    initializeAccessibility() {
        // Apply accessibility settings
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
        
        // Setup focus management
        this.setupFocusManagement();
        
        // Setup keyboard shortcuts
        this.setupKeyboardShortcuts();
        
        // Setup screen reader support
        this.setupScreenReaderSupport();
    }

    setupFocusManagement() {
        // Trap focus in modals
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Tab') {
                const activeModal = document.querySelector('.game-modal.active');
                if (activeModal) {
                    this.trapFocus(e, activeModal);
                }
            }
        });
    }

    trapFocus(e, container) {
        const focusableElements = container.querySelectorAll(
            'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
        );
        
        const firstElement = focusableElements[0];
        const lastElement = focusableElements[focusableElements.length - 1];
        
        if (e.shiftKey) {
            if (document.activeElement === firstElement) {
                e.preventDefault();
                lastElement.focus();
            }
        } else {
            if (document.activeElement === lastElement) {
                e.preventDefault();
                firstElement.focus();
            }
        }
    }

    setupKeyboardShortcuts() {
        document.addEventListener('keydown', (e) => {
            // Help shortcut
            if (e.key === 'F1' || (e.ctrlKey && e.key === 'h')) {
                e.preventDefault();
                this.showHelp();
            }
            
            // Settings shortcut
            if (e.ctrlKey && e.key === ',') {
                e.preventDefault();
                this.showSettings();
            }
            
            // Progress shortcut
            if (e.ctrlKey && e.key === 'p') {
                e.preventDefault();
                this.showProgress();
            }
            
            // Escape to close modals
            if (e.key === 'Escape') {
                this.closeActiveModal();
            }
        });
    }

    setupScreenReaderSupport() {
        // Create live region for announcements
        if (!document.getElementById('live-region')) {
            const liveRegion = document.createElement('div');
            liveRegion.id = 'live-region';
            liveRegion.className = 'live-region';
            liveRegion.setAttribute('aria-live', 'polite');
            liveRegion.setAttribute('aria-atomic', 'true');
            document.body.appendChild(liveRegion);
        }
    }

    async initializeUIComponents() {
        // Initialize toast container
        this.initializeToastContainer();
        
        // Initialize modal container
        this.initializeModalContainer();
        
        // Initialize progress indicators
        this.initializeProgressIndicators();
        
        // Initialize player UI
        this.initializePlayerUI();
    }

    initializeToastContainer() {
        if (!document.querySelector('.toast-container')) {
            const container = document.createElement('div');
            container.className = 'toast-container';
            document.body.appendChild(container);
        }
    }

    initializeModalContainer() {
        const modalContainer = document.getElementById('modal-container');
        if (modalContainer) {
            modalContainer.addEventListener('click', (e) => {
                if (e.target === modalContainer) {
                    this.closeActiveModal();
                }
            });
        }
    }

    initializeProgressIndicators() {
        // Setup XP bar
        this.updateXPBar();
        
        // Setup progress tracking
        this.updateProgressIndicators();
    }

    initializePlayerUI() {
        const playerInfo = document.getElementById('player-info');
        const playerData = window.PlayerData.data;
        
        if (playerData.character) {
            const character = GameConfig.CHARACTERS.find(c => c.id === playerData.character);
            if (character) {
                document.getElementById('player-avatar').src = character.avatar;
                document.getElementById('player-avatar').alt = character.name;
                document.getElementById('player-name').textContent = playerData.playerName || character.name;
                document.getElementById('player-xp').textContent = playerData.xp + ' XP';
                
                playerInfo.style.display = 'block';
            }
        }
    }

    async loadPlayerData() {
        try {
            // Player data is already loaded by storage system
            const playerData = window.PlayerData.data;
            
            // Update last login
            window.PlayerData.data.lastLogin = Date.now();
            window.PlayerData.savePlayerData();
            
            console.log('👤 Dados do jogador carregados:', playerData.playerName || 'Novo Jogador');
            
        } catch (error) {
            console.warn('⚠️ Erro ao carregar dados do jogador:', error);
            // Continue with default data
        }
    }

    setupEventListeners() {
        // Level up events
        window.addEventListener('levelUp', (e) => {
            this.handleLevelUp(e.detail);
        });
        
        // Achievement unlock events
        window.addEventListener('achievementUnlocked', (e) => {
            this.handleAchievementUnlock(e.detail);
        });
        
        // Page change events
        window.addEventListener('pageChanged', (e) => {
            this.handlePageChange(e.detail);
        });
        
        // Error handling
        window.addEventListener('error', (e) => {
            this.handleError(e);
        });
        
        window.addEventListener('unhandledrejection', (e) => {
            this.handleError(e.reason);
        });
    }

    initializeStartPage() {
        // Check if player has character selected
        const playerData = window.PlayerData.data;
        
        if (!playerData.character) {
            // First time - show character creation
            setTimeout(() => {
                this.navigateTo('character-creation');
            }, 1000);
        } else {
            // Returning player - go to current chapter
            const currentChapter = playerData.currentChapter || 'intro';
            if (currentChapter !== 'intro') {
                setTimeout(() => {
                    this.navigateTo(currentChapter);
                }, 1000);
            }
        }
    }

    // ===== PUBLIC METHODS ===== //

    navigateTo(pageId, data = {}) {
        if (window.Navigation) {
            return window.Navigation.navigateTo(pageId, true, data);
        }
        console.error('Sistema de navegação não disponível');
        return false;
    }

    startAdventure() {
        const playerData = window.PlayerData.data;
        
        if (!playerData.character) {
            this.navigateTo('character-creation');
        } else {
            this.navigateTo('chapter1');
        }
        
        // Track adventure start
        if (window.Analytics) {
            window.Analytics.trackEvent('adventure_start', {
                hasCharacter: !!playerData.character,
                playerLevel: playerData.level
            });
        }
    }

    showTutorial() {
        this.showModal('tutorial', {
            title: 'Como Jogar',
            content: `
                <div class="tutorial-content">
                    <h4><i class="fas fa-gamepad"></i> Controles</h4>
                    <ul>
                        <li><kbd>Tab</kbd> - Navegar entre elementos</li>
                        <li><kbd>Enter</kbd> - Selecionar/Ativar</li>
                        <li><kbd>Esc</kbd> - Fechar modais</li>
                        <li><kbd>Alt</kbd> + <kbd>←/→</kbd> - Navegar páginas</li>
                    </ul>
                    
                    <h4><i class="fas fa-star"></i> Sistema XP</h4>
                    <p>Ganhe experiência completando atividades, respondendo questões e assistindo vídeos educativos.</p>
                    
                    <h4><i class="fas fa-trophy"></i> Conquistas</h4>
                    <p>Desbloqueie badges especiais ao atingir marcos importantes na sua jornada científica.</p>
                    
                    <h4><i class="fas fa-save"></i> Salvamento</h4>
                    <p>Seu progresso é salvo automaticamente. Você pode continuar de onde parou a qualquer momento.</p>
                </div>
            `,
            buttons: [
                { text: 'Entendi!', class: 'btn-primary', action: 'close' }
            ]
        });
        
        // Track tutorial view
        if (window.Analytics) {
            window.Analytics.trackEvent('tutorial_viewed');
        }
    }

    showProgress() {
        const progress = window.Progress.getOverallProgress();
        const achievements = window.PlayerData.getAchievements();
        const stats = window.PlayerData.getStats();
        
        this.showModal('progress', {
            title: 'Seu Progresso',
            content: `
                <div class="progress-modal">
                    <div class="progress-stats">
                        <div class="stat-card">
                            <h4>${progress.percentage}%</h4>
                            <p>Concluído</p>
                        </div>
                        <div class="stat-card">
                            <h4>${progress.currentLevel}</h4>
                            <p>Nível Atual</p>
                        </div>
                        <div class="stat-card">
                            <h4>${progress.totalXp}</h4>
                            <p>XP Total</p>
                        </div>
                        <div class="stat-card">
                            <h4>${achievements.length}</h4>
                            <p>Conquistas</p>
                        </div>
                    </div>
                    
                    <div class="progress-details">
                        <h5>Estatísticas Detalhadas</h5>
                        <ul>
                            <li>Capítulos completados: ${stats.chaptersCompleted}</li>
                            <li>Atividades concluídas: ${stats.activitiesCompleted}</li>
                            <li>Questões respondidas: ${stats.questionsAnswered}</li>
                            <li>Respostas corretas: ${stats.correctAnswers}</li>
                            <li>Vídeos assistidos: ${stats.videosWatched}</li>
                            <li>Tempo total de jogo: ${this.formatPlayTime(stats.totalPlayTime)}</li>
                        </ul>
                    </div>
                </div>
            `,
            buttons: [
                { text: 'Fechar', class: 'btn-secondary', action: 'close' }
            ]
        });
    }

    showAchievements() {
        const unlockedAchievements = window.PlayerData.getUnlockedAchievements();
        const allAchievements = Object.values(GameConfig.ACHIEVEMENTS);
        
        let achievementsList = '';
        allAchievements.forEach(achievement => {
            const isUnlocked = unlockedAchievements.includes(achievement.id);
            const statusClass = isUnlocked ? 'unlocked' : 'locked';
            const statusIcon = isUnlocked ? 'fa-check-circle' : 'fa-lock';
            
            achievementsList += `
                <div class="achievement-item ${statusClass}">
                    <div class="achievement-icon">
                        <i class="${achievement.icon}"></i>
                        <i class="status-icon fas ${statusIcon}"></i>
                    </div>
                    <div class="achievement-info">
                        <h5>${achievement.name}</h5>
                        <p>${achievement.description}</p>
                        <span class="xp-reward">+${achievement.xp} XP</span>
                    </div>
                </div>
            `;
        });
        
        this.showModal('achievements', {
            title: 'Conquistas',
            content: `
                <div class="achievements-modal">
                    <div class="achievements-header">
                        <p>Conquistas desbloqueadas: ${unlockedAchievements.length} / ${allAchievements.length}</p>
                        <div class="progress-bar">
                            <div class="progress-fill" style="width: ${(unlockedAchievements.length / allAchievements.length) * 100}%"></div>
                        </div>
                    </div>
                    <div class="achievements-list">
                        ${achievementsList}
                    </div>
                </div>
            `,
            buttons: [
                { text: 'Fechar', class: 'btn-secondary', action: 'close' }
            ]
        });
    }

    showHelp() {
        this.showModal('help', {
            title: 'Ajuda',
            content: `
                <div class="help-modal">
                    <div class="help-sections">
                        <div class="help-section">
                            <h4><i class="fas fa-question-circle"></i> Como funciona o jogo?</h4>
                            <p>Reino dos Elementos é uma aventura RPG educativa sobre Química. Você avança através de capítulos, completa atividades interativas e aprende sobre polímeros e radioatividade.</p>
                        </div>
                        
                        <div class="help-section">
                            <h4><i class="fas fa-keyboard"></i> Atalhos do Teclado</h4>
                            <ul>
                                <li><kbd>F1</kbd> - Mostrar esta ajuda</li>
                                <li><kbd>Ctrl</kbd> + <kbd>H</kbd> - Mostrar esta ajuda</li>
                                <li><kbd>Ctrl</kbd> + <kbd>P</kbd> - Mostrar progresso</li>
                                <li><kbd>Alt</kbd> + <kbd>←/→</kbd> - Navegar entre páginas</li>
                                <li><kbd>Tab</kbd> - Navegar entre elementos</li>
                                <li><kbd>Enter</kbd> - Selecionar/Ativar</li>
                                <li><kbd>Esc</kbd> - Fechar modais</li>
                            </ul>
                        </div>
                        
                        <div class="help-section">
                            <h4><i class="fas fa-universal-access"></i> Acessibilidade</h4>
                            <p>O jogo foi desenvolvido seguindo diretrizes de acessibilidade WCAG 2.1 AA. Suporta navegação por teclado, leitores de tela e alto contraste.</p>
                        </div>
                        
                        <div class="help-section">
                            <h4><i class="fas fa-bug"></i> Problemas Técnicos</h4>
                            <p>Se encontrar algum problema, tente recarregar a página. Para suporte adicional, entre em contato através das redes sociais @pamellabiotec.</p>
                        </div>
                    </div>
                </div>
            `,
            buttons: [
                { text: 'Fechar', class: 'btn-secondary', action: 'close' }
            ]
        });
    }

    showProfile() {
        const playerData = window.PlayerData.data;
        const character = GameConfig.CHARACTERS.find(c => c.id === playerData.character);
        const currentLevel = GameConfig.LEVELS.find(l => l.level === playerData.level);
        
        this.showModal('profile', {
            title: 'Perfil do Jogador',
            content: `
                <div class="profile-modal">
                    <div class="profile-header">
                        ${character ? `<img src="${character.avatar}" alt="${character.name}" class="profile-avatar">` : ''}
                        <div class="profile-info">
                            <h4>${playerData.playerName || 'Jogador'}</h4>
                            <p class="character-name">${character ? character.name : 'Sem personagem'}</p>
                            <p class="level-title">${currentLevel ? currentLevel.title : 'Aprendiz'}</p>
                        </div>
                    </div>
                    
                    <div class="profile-stats">
                        <div class="stat-row">
                            <span>Nível:</span>
                            <span>${playerData.level}</span>
                        </div>
                        <div class="stat-row">
                            <span>XP Total:</span>
                            <span>${playerData.totalXp}</span>
                        </div>
                        <div class="stat-row">
                            <span>Data de Criação:</span>
                            <span>${new Date(playerData.createdAt).toLocaleDateString()}</span>
                        </div>
                        <div class="stat-row">
                            <span>Último Acesso:</span>
                            <span>${new Date(playerData.lastLogin).toLocaleDateString()}</span>
                        </div>
                    </div>
                    
                    ${character ? `
                        <div class="character-details">
                            <h5>Especialidade do Personagem</h5>
                            <p>${character.specialty}</p>
                            <p><small>${character.description}</small></p>
                        </div>
                    ` : ''}
                </div>
            `,
            buttons: [
                { text: 'Editar Nome', class: 'btn-outline-primary', action: () => this.editPlayerName() },
                { text: 'Fechar', class: 'btn-secondary', action: 'close' }
            ]
        });
    }

    editPlayerName() {
        const currentName = window.PlayerData.getPlayerName();
        const newName = prompt('Digite seu novo nome:', currentName);
        
        if (newName && newName.trim() !== '' && newName !== currentName) {
            window.PlayerData.setPlayerName(newName.trim());
            document.getElementById('player-name').textContent = newName.trim();
            this.showToast('success', 'Nome atualizado!', 'Seu nome foi alterado com sucesso.');
        }
    }

    resetProgress() {
        if (window.PlayerData.resetProgress()) {
            this.showToast('info', 'Progresso resetado', 'Todos os dados foram apagados. Recarregando...');
            setTimeout(() => {
                window.location.reload();
            }, 2000);
        }
    }

    // ===== EVENT HANDLERS ===== //

    handleLevelUp(data) {
        const { newLevel } = data;
        const levelData = GameConfig.LEVELS.find(l => l.level === newLevel);
        
        this.showToast('success', '🎉 Level Up!', `Você agora é ${levelData ? levelData.title : 'Nível ' + newLevel}!`);
        
        // Update UI
        this.updateXPBar();
        this.updatePlayerUI();
        
        // Play celebration animation
        this.playLevelUpAnimation();
    }

    handleAchievementUnlock(data) {
        const { achievement } = data;
        
        this.showToast('success', '🏆 Nova Conquista!', `${achievement.name} desbloqueada! +${achievement.xp} XP`);
        
        // Update UI
        this.updateXPBar();
        
        // Play unlock animation
        this.playAchievementAnimation(achievement);
    }

    handlePageChange(data) {
        const { fromPage, toPage } = data;
        
        // Update player's current chapter
        if (toPage.startsWith('chapter')) {
            window.PlayerData.data.currentChapter = toPage;
            window.PlayerData.savePlayerData();
        }
        
        // Update UI
        this.updateProgressIndicators();
    }

    handleError(error) {
        console.error('Erro do jogo:', error);
        
        // Track error
        if (window.Analytics) {
            window.Analytics.trackError(error);
        }
        
        // Show user-friendly error message
        this.showToast('error', 'Oops!', GameConfig.MESSAGES.ERRORS.GENERIC_ERROR);
    }

    handleInitializationError(error) {
        const errorContainer = document.createElement('div');
        errorContainer.className = 'initialization-error';
        errorContainer.innerHTML = `
            <div class="error-content">
                <h2><i class="fas fa-exclamation-triangle"></i> Erro de Inicialização</h2>
                <p>Não foi possível inicializar o Reino dos Elementos.</p>
                <p><strong>Erro:</strong> ${error.message}</p>
                <div class="error-actions">
                    <button class="btn btn-primary" onclick="window.location.reload()">
                        <i class="fas fa-redo"></i> Tentar Novamente
                    </button>
                    <button class="btn btn-outline-secondary" onclick="localStorage.clear(); window.location.reload()">
                        <i class="fas fa-trash"></i> Limpar Dados e Tentar Novamente
                    </button>
                </div>
            </div>
        `;
        
        document.body.appendChild(errorContainer);
        
        // Hide loading screen
        this.hideLoadingScreen();
    }

    // ===== UI HELPERS ===== //

    updateXPBar() {
        const xpBar = document.querySelector('.xp-bar');
        if (xpBar) {
            const playerData = window.PlayerData.data;
            const currentLevel = playerData.level;
            const nextLevel = currentLevel + 1;
            const currentLevelData = GameConfig.LEVELS.find(l => l.level === currentLevel);
            const nextLevelData = GameConfig.LEVELS.find(l => l.level === nextLevel);
            
            if (currentLevelData && nextLevelData) {
                const currentXP = playerData.totalXp - currentLevelData.xpRequired;
                const neededXP = nextLevelData.xpRequired - currentLevelData.xpRequired;
                const percentage = Math.min((currentXP / neededXP) * 100, 100);
                
                const xpFill = xpBar.querySelector('.xp-fill');
                const xpText = xpBar.querySelector('.xp-text');
                
                if (xpFill) xpFill.style.width = percentage + '%';
                if (xpText) xpText.textContent = `${currentXP} / ${neededXP} XP`;
            }
        }
        
        // Update navbar XP display
        const navbarXP = document.getElementById('player-xp');
        if (navbarXP) {
            navbarXP.textContent = window.PlayerData.getTotalXP() + ' XP';
        }
    }

    updateProgressIndicators() {
        const indicators = document.querySelectorAll('.progress-indicator');
        const progress = window.Progress.getOverallProgress();
        
        indicators.forEach(indicator => {
            const fill = indicator.querySelector('.progress-fill');
            const text = indicator.querySelector('.progress-text');
            
            if (fill) fill.style.width = progress.percentage + '%';
            if (text) text.textContent = progress.percentage + '%';
        });
    }

    updatePlayerUI() {
        const playerData = window.PlayerData.data;
        const playerName = document.getElementById('player-name');
        const playerXP = document.getElementById('player-xp');
        
        if (playerName) playerName.textContent = playerData.playerName || 'Jogador';
        if (playerXP) playerXP.textContent = playerData.totalXp + ' XP';
    }

    playLevelUpAnimation() {
        const playerAvatar = document.getElementById('player-avatar');
        if (playerAvatar && !GameConfig.ACCESSIBILITY.REDUCED_MOTION) {
            playerAvatar.style.animation = 'level-up 1s ease-in-out';
            setTimeout(() => {
                playerAvatar.style.animation = '';
            }, 1000);
        }
    }

    playAchievementAnimation(achievement) {
        // Create floating achievement notification
        if (GameConfig.ACCESSIBILITY.REDUCED_MOTION) return;
        
        const notification = document.createElement('div');
        notification.className = 'floating-achievement';
        notification.innerHTML = `
            <i class="${achievement.icon}"></i>
            <span>${achievement.name}</span>
        `;
        
        document.body.appendChild(notification);
        
        setTimeout(() => {
            notification.remove();
        }, 3000);
    }

    // ===== MODAL SYSTEM ===== //

    showModal(id, options) {
        const { title, content, buttons = [] } = options;
        
        const modal = document.createElement('div');
        modal.className = 'game-modal';
        modal.id = `modal-${id}`;
        
        let buttonsHTML = '';
        buttons.forEach(button => {
            const action = typeof button.action === 'function' ? 
                `gameEngine.executeModalAction('${id}', ${button.action.toString()})` : 
                `gameEngine.closeModal('${id}')`;
            
            buttonsHTML += `
                <button class="btn ${button.class}" onclick="${action}">
                    ${button.text}
                </button>
            `;
        });
        
        modal.innerHTML = `
            <div class="modal-content">
                <button class="modal-close" onclick="gameEngine.closeModal('${id}')" aria-label="Fechar">×</button>
                <div class="modal-header">
                    <h3>${title}</h3>
                </div>
                <div class="modal-body">
                    ${content}
                </div>
                <div class="modal-footer">
                    ${buttonsHTML}
                </div>
            </div>
        `;
        
        const container = document.getElementById('modal-container');
        if (container) {
            container.appendChild(modal);
            
            // Show modal
            setTimeout(() => {
                modal.classList.add('active');
                
                // Focus first focusable element
                const firstFocusable = modal.querySelector('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])');
                if (firstFocusable) {
                    firstFocusable.focus();
                }
            }, 10);
        }
    }

    closeModal(id) {
        const modal = document.getElementById(`modal-${id}`);
        if (modal) {
            modal.classList.remove('active');
            setTimeout(() => {
                modal.remove();
            }, GameConfig.UI.ANIMATION_DURATION);
        }
    }

    closeActiveModal() {
        const activeModal = document.querySelector('.game-modal.active');
        if (activeModal) {
            activeModal.classList.remove('active');
            setTimeout(() => {
                activeModal.remove();
            }, GameConfig.UI.ANIMATION_DURATION);
        }
    }

    executeModalAction(id, actionFunction) {
        actionFunction();
        this.closeModal(id);
    }

    showToast(type, title, message) {
        const toast = document.createElement('div');
        toast.className = `toast-notification ${type}`;
        toast.innerHTML = `
            <div class="toast-header">
                <span class="toast-title">${title}</span>
                <button class="toast-close" onclick="this.parentElement.parentElement.remove()">×</button>
            </div>
            <div class="toast-body">${message}</div>
        `;
        
        const container = document.querySelector('.toast-container');
        if (container) {
            container.appendChild(toast);
            
            // Show toast
            setTimeout(() => toast.classList.add('show'), 100);
            
            // Auto remove
            setTimeout(() => {
                toast.classList.remove('show');
                setTimeout(() => toast.remove(), 300);
            }, GameConfig.UI.TOAST_DURATION);
        }
        
        // Announce to screen readers
        this.announceToScreenReader(`${title}: ${message}`);
    }

    announceToScreenReader(message) {
        const liveRegion = document.getElementById('live-region');
        if (liveRegion) {
            liveRegion.textContent = message;
            setTimeout(() => {
                liveRegion.textContent = '';
            }, 1000);
        }
    }

    formatPlayTime(milliseconds) {
        const minutes = Math.floor(milliseconds / 60000);
        const hours = Math.floor(minutes / 60);
        
        if (hours > 0) {
            return `${hours}h ${minutes % 60}m`;
        } else {
            return `${minutes}m`;
        }
    }

    // ===== PUBLIC API ===== //

    isInitialized() {
        return this.initialized;
    }

    getCurrentState() {
        return this.currentState;
    }

    getVersion() {
        return GameConfig.VERSION;
    }
}

// Initialize game when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    window.gameEngine = new GameEngine();
});

// Global error handler
window.addEventListener('error', (e) => {
    console.error('Global error:', e.error);
    if (window.gameEngine && window.Analytics) {
        window.Analytics.trackError(e.error, { 
            filename: e.filename, 
            lineno: e.lineno, 
            colno: e.colno 
        });
    }
});

window.addEventListener('unhandledrejection', (e) => {
    console.error('Unhandled promise rejection:', e.reason);
    if (window.gameEngine && window.Analytics) {
        window.Analytics.trackError(e.reason, { 
            type: 'unhandledPromiseRejection' 
        });
    }
});

// Export for global access
if (typeof window !== 'undefined') {
    window.GameEngine = GameEngine;
}