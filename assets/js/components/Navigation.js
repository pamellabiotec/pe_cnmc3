/* ===== SISTEMA DE NAVEGAÇÃO ===== */

class Navigation {
    constructor() {
        this.currentPage = 'intro';
        this.history = [];
        this.pages = new Map();
        this.transitions = new Map();
        this.init();
    }

    init() {
        this.setupPages();
        this.setupEventListeners();
        this.setupKeyboardNavigation();
        this.updateNavigation();
    }

    setupPages() {
        // Registrar todas as páginas
        const pageElements = document.querySelectorAll('.game-page');
        pageElements.forEach(page => {
            const pageId = page.getAttribute('data-page');
            this.pages.set(pageId, {
                element: page,
                loaded: false,
                content: null
            });
        });
    }

    setupEventListeners() {
        // Navigation links
        document.addEventListener('click', (e) => {
            const navLink = e.target.closest('[data-navigate]');
            if (navLink) {
                e.preventDefault();
                const targetPage = navLink.getAttribute('data-navigate');
                this.navigateTo(targetPage);
            }
        });

        // Browser back/forward
        window.addEventListener('popstate', (e) => {
            if (e.state && e.state.page) {
                this.navigateTo(e.state.page, false);
            }
        });

        // Chapter unlock events
        window.addEventListener('chapterUnlocked', (e) => {
            this.updateNavigation();
        });
    }

    setupKeyboardNavigation() {
        document.addEventListener('keydown', (e) => {
            // Alt + Left Arrow: Go back
            if (e.altKey && e.key === 'ArrowLeft') {
                e.preventDefault();
                this.goBack();
            }
            
            // Alt + Right Arrow: Go forward
            if (e.altKey && e.key === 'ArrowRight') {
                e.preventDefault();
                this.goForward();
            }
            
            // Ctrl + Home: Go to intro
            if (e.ctrlKey && e.key === 'Home') {
                e.preventDefault();
                this.navigateTo('intro');
            }
        });
    }

    async navigateTo(pageId, addToHistory = true, data = {}) {
        if (!this.pages.has(pageId)) {
            console.error(`Página ${pageId} não encontrada`);
            return false;
        }

        // Verificar se a página está desbloqueada
        if (!this.isPageUnlocked(pageId)) {
            this.showUnlockMessage(pageId);
            return false;
        }

        // Adicionar ao histórico
        if (addToHistory && pageId !== this.currentPage) {
            this.history.push(this.currentPage);
            
            // Atualizar URL
            const newUrl = new URL(window.location);
            newUrl.searchParams.set('page', pageId);
            history.pushState({ page: pageId }, '', newUrl);
        }

        // Esconder página atual
        await this.hidePage(this.currentPage);

        // Carregar conteúdo da nova página se necessário
        await this.loadPageContent(pageId);

        // Mostrar nova página
        await this.showPage(pageId, data);

        // Atualizar página atual
        this.currentPage = pageId;

        // Atualizar navegação
        this.updateNavigation();

        // Disparar evento
        window.dispatchEvent(new CustomEvent('pageChanged', {
            detail: { fromPage: this.history[this.history.length - 1] || '', toPage: pageId, data }
        }));

        // Track analytics
        if (window.Analytics) {
            window.Analytics.trackEvent('page_navigation', {
                fromPage: this.history[this.history.length - 1] || '',
                toPage: pageId
            });
        }

        return true;
    }

    async hidePage(pageId) {
        const pageData = this.pages.get(pageId);
        if (!pageData || !pageData.element) return;

        const element = pageData.element;
        
        if (GameConfig.ACCESSIBILITY.REDUCED_MOTION) {
            element.classList.remove('active');
            return;
        }

        // Animação de saída
        element.style.transition = `opacity ${GameConfig.UI.ANIMATION_DURATION}ms ease-out, transform ${GameConfig.UI.ANIMATION_DURATION}ms ease-out`;
        element.style.opacity = '0';
        element.style.transform = 'translateX(-20px)';

        await new Promise(resolve => {
            setTimeout(() => {
                element.classList.remove('active');
                element.style.transform = '';
                resolve();
            }, GameConfig.UI.ANIMATION_DURATION);
        });
    }

    async showPage(pageId, data = {}) {
        const pageData = this.pages.get(pageId);
        if (!pageData || !pageData.element) return;

        const element = pageData.element;
        
        // Mostrar elemento
        element.classList.add('active');
        
        if (GameConfig.ACCESSIBILITY.REDUCED_MOTION) {
            element.style.opacity = '1';
            return;
        }

        // Animação de entrada
        element.style.opacity = '0';
        element.style.transform = 'translateX(20px)';
        element.style.transition = `opacity ${GameConfig.UI.ANIMATION_DURATION}ms ease-out, transform ${GameConfig.UI.ANIMATION_DURATION}ms ease-out`;

        // Force reflow
        element.offsetHeight;

        element.style.opacity = '1';
        element.style.transform = 'translateX(0)';

        await new Promise(resolve => {
            setTimeout(() => {
                element.style.transform = '';
                element.style.transition = '';
                resolve();
            }, GameConfig.UI.ANIMATION_DURATION);
        });

        // Focus management
        this.manageFocus(element);

        // Scroll to top
        element.scrollTop = 0;
        
        // Initialize page-specific functionality
        this.initializePage(pageId, data);
    }

    manageFocus(element) {
        // Find first focusable element
        const focusableElements = element.querySelectorAll(
            'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
        );
        
        if (focusableElements.length > 0) {
            focusableElements[0].focus();
        } else {
            element.focus();
        }
    }

    async loadPageContent(pageId) {
        const pageData = this.pages.get(pageId);
        if (!pageData || pageData.loaded) return;

        try {
            // Check if there's a specific content file
            const contentFile = `./pages/${pageId}.html`;
            
            const response = await fetch(contentFile);
            if (response.ok) {
                const content = await response.text();
                pageData.element.innerHTML = content;
                pageData.content = content;
            }
            
            pageData.loaded = true;
        } catch (error) {
            console.warn(`Não foi possível carregar conteúdo para ${pageId}:`, error);
            // Use default content
            pageData.loaded = true;
        }
    }

    initializePage(pageId, data = {}) {
        // Initialize page-specific components
        switch (pageId) {
            case 'intro':
                this.initIntroPage(data);
                break;
            case 'character-creation':
                this.initCharacterCreation(data);
                break;
            case 'chapter1':
            case 'chapter2':
            case 'chapter3':
            case 'chapter4':
                this.initChapterPage(pageId, data);
                break;
            case 'epilogue':
                this.initEpiloguePage(data);
                break;
        }

        // Initialize common components
        this.initCommonComponents(pageId);
    }

    initIntroPage(data) {
        // Setup intro animations
        if (!GameConfig.ACCESSIBILITY.REDUCED_MOTION) {
            const heroElements = document.querySelectorAll('.hero-section [data-aos]');
            heroElements.forEach((element, index) => {
                element.style.animationDelay = `${index * 0.2}s`;
                element.classList.add('fade-in-up');
            });
        }
    }

    initCharacterCreation(data) {
        // Setup character selection
        this.setupCharacterSelection();
    }

    initChapterPage(chapterId, data) {
        // Initialize H5P content
        this.initializeH5PContent(chapterId);
        
        // Setup progress tracking
        this.initializeProgressTracking(chapterId);
        
        // Initialize video players
        this.initializeVideoPlayers(chapterId);
        
        // Track chapter start
        if (window.Analytics) {
            window.Analytics.trackChapterStart(chapterId);
        }
    }

    initEpiloguePage(data) {
        // Show completion statistics
        this.showCompletionStats();
        
        // Setup reflection activities
        this.setupReflectionActivities();
    }

    initCommonComponents(pageId) {
        // Initialize tooltips
        this.initTooltips();
        
        // Initialize progress indicators
        this.updateProgressIndicators();
        
        // Initialize accessibility features
        this.initAccessibilityFeatures();
    }

    setupCharacterSelection() {
        const characterCards = document.querySelectorAll('.character-card');
        characterCards.forEach(card => {
            card.addEventListener('click', () => {
                // Remove previous selection
                characterCards.forEach(c => c.classList.remove('selected'));
                
                // Select current
                card.classList.add('selected');
                
                const characterId = card.getAttribute('data-character');
                window.PlayerData.setCharacter(characterId);
                
                // Enable continue button
                const continueBtn = document.querySelector('#continue-character-btn');
                if (continueBtn) {
                    continueBtn.disabled = false;
                    continueBtn.classList.add('btn-primary');
                    continueBtn.classList.remove('btn-secondary');
                }
            });
        });
    }

    initializeH5PContent(chapterId) {
        const h5pContainers = document.querySelectorAll('.h5p-container');
        h5pContainers.forEach(container => {
            const activityId = container.getAttribute('data-activity');
            if (activityId) {
                this.loadH5PActivity(container, activityId);
            }
        });
    }

    async loadH5PActivity(container, activityId) {
        try {
            // Show loading state
            container.innerHTML = '<div class="loading-indicator">Carregando atividade...</div>';
            
            // In a real implementation, this would load actual H5P content
            // For now, we'll show a placeholder
            setTimeout(() => {
                container.innerHTML = `
                    <div class="h5p-fallback">
                        <h3><i class="fas fa-puzzle-piece"></i> Atividade Interativa</h3>
                        <p>Esta é uma atividade H5P do tipo "${activityId}"</p>
                        <button class="btn btn-primary" onclick="this.parentElement.classList.add('completed')">
                            Completar Atividade
                        </button>
                    </div>
                `;
            }, 2000);
        } catch (error) {
            console.error('Erro ao carregar atividade H5P:', error);
            this.showH5PFallback(container, activityId);
        }
    }

    showH5PFallback(container, activityId) {
        container.innerHTML = `
            <div class="h5p-fallback">
                <h3><i class="fas fa-exclamation-triangle"></i> Conteúdo Indisponível</h3>
                <p>A atividade "${activityId}" não pôde ser carregada.</p>
                <button class="btn btn-outline-primary" onclick="location.reload()">
                    Tentar Novamente
                </button>
            </div>
        `;
    }

    initializeProgressTracking(chapterId) {
        // Track time spent on page
        const startTime = Date.now();
        
        window.addEventListener('beforeunload', () => {
            const timeSpent = Date.now() - startTime;
            window.Progress.updateChapterProgress(chapterId, {
                timeSpent: timeSpent,
                lastVisited: Date.now()
            });
        });
    }

    initializeVideoPlayers(chapterId) {
        const videoContainers = document.querySelectorAll('.video-container');
        videoContainers.forEach(container => {
            const videoId = container.getAttribute('data-video');
            if (videoId && GameConfig.VIDEOS[videoId]) {
                this.setupVideoPlayer(container, GameConfig.VIDEOS[videoId]);
            }
        });
    }

    setupVideoPlayer(container, videoConfig) {
        const embedUrl = `https://www.youtube.com/embed/${videoConfig.embedId}?enablejsapi=1`;
        
        container.innerHTML = `
            <div class="video-wrapper">
                <iframe 
                    src="${embedUrl}"
                    title="${videoConfig.title}"
                    frameborder="0"
                    allowfullscreen
                    class="video-iframe">
                </iframe>
                <div class="video-info">
                    <h4>${videoConfig.title}</h4>
                    <p>${videoConfig.channel} • ${videoConfig.duration}</p>
                </div>
            </div>
        `;
        
        // Track video start
        if (window.Analytics) {
            window.Analytics.trackVideoStart(videoConfig.id);
        }
    }

    goBack() {
        if (this.history.length > 0) {
            const previousPage = this.history.pop();
            this.navigateTo(previousPage, false);
        }
    }

    goForward() {
        // Implementation for forward navigation if needed
        console.log('Forward navigation not implemented');
    }

    isPageUnlocked(pageId) {
        if (pageId === 'intro') return true;
        
        const unlockedChapters = window.PlayerData.getUnlockedChapters();
        return unlockedChapters.includes(pageId);
    }

    showUnlockMessage(pageId) {
        const chapter = GameConfig.CHAPTERS.find(ch => ch.id === pageId);
        const chapterName = chapter ? chapter.name : pageId;
        
        this.showToast('warning', 'Capítulo Bloqueado', `${chapterName} será desbloqueado quando você completar os capítulos anteriores.`);
    }

    updateNavigation() {
        // Update navigation menu
        const navLinks = document.querySelectorAll('.navbar-nav .nav-link[data-navigate]');
        navLinks.forEach(link => {
            const targetPage = link.getAttribute('data-navigate');
            const isUnlocked = this.isPageUnlocked(targetPage);
            
            if (isUnlocked) {
                link.classList.remove('disabled');
                link.removeAttribute('aria-disabled');
            } else {
                link.classList.add('disabled');
                link.setAttribute('aria-disabled', 'true');
            }
            
            // Update active state
            if (targetPage === this.currentPage) {
                link.classList.add('active');
                link.setAttribute('aria-current', 'page');
            } else {
                link.classList.remove('active');
                link.removeAttribute('aria-current');
            }
        });
        
        // Update dropdown menu
        this.updateDropdownMenu();
    }

    updateDropdownMenu() {
        const dropdownItems = document.querySelectorAll('.dropdown-menu .dropdown-item');
        dropdownItems.forEach(item => {
            const pageId = item.getAttribute('onclick')?.match(/'([^']+)'/)?.[1];
            if (pageId) {
                const isUnlocked = this.isPageUnlocked(pageId);
                const isCompleted = window.PlayerData.getCompletedChapters().includes(pageId);
                
                if (isUnlocked) {
                    item.classList.remove('disabled');
                    item.removeAttribute('aria-disabled');
                } else {
                    item.classList.add('disabled');
                    item.setAttribute('aria-disabled', 'true');
                }
                
                if (isCompleted) {
                    item.classList.add('completed');
                    if (!item.querySelector('.fa-check')) {
                        item.innerHTML += ' <i class="fas fa-check text-success ms-2"></i>';
                    }
                }
            }
        });
    }

    initTooltips() {
        const tooltips = document.querySelectorAll('[data-tooltip]');
        tooltips.forEach(element => {
            element.addEventListener('mouseenter', (e) => {
                this.showTooltip(e.target, e.target.getAttribute('data-tooltip'));
            });
            
            element.addEventListener('mouseleave', (e) => {
                this.hideTooltip();
            });
        });
    }

    showTooltip(element, text) {
        // Implementation for custom tooltips
        const tooltip = document.createElement('div');
        tooltip.className = 'custom-tooltip';
        tooltip.textContent = text;
        document.body.appendChild(tooltip);
        
        const rect = element.getBoundingClientRect();
        tooltip.style.left = rect.left + (rect.width / 2) - (tooltip.offsetWidth / 2) + 'px';
        tooltip.style.top = rect.top - tooltip.offsetHeight - 8 + 'px';
        
        this.currentTooltip = tooltip;
    }

    hideTooltip() {
        if (this.currentTooltip) {
            this.currentTooltip.remove();
            this.currentTooltip = null;
        }
    }

    updateProgressIndicators() {
        const progressBars = document.querySelectorAll('.progress-indicator');
        progressBars.forEach(bar => {
            const progress = window.Progress.getOverallProgress();
            this.updateProgressBar(bar, progress.percentage);
        });
    }

    updateProgressBar(element, percentage) {
        const fill = element.querySelector('.progress-fill');
        const text = element.querySelector('.progress-text');
        
        if (fill) {
            fill.style.width = percentage + '%';
        }
        
        if (text) {
            text.textContent = percentage + '%';
        }
    }

    initAccessibilityFeatures() {
        // Setup screen reader announcements
        this.setupScreenReader();
        
        // Setup high contrast mode
        this.setupHighContrast();
        
        // Setup keyboard shortcuts info
        this.setupKeyboardShortcuts();
    }

    setupScreenReader() {
        const liveRegion = document.getElementById('live-region');
        if (liveRegion) {
            liveRegion.setAttribute('aria-live', 'polite');
            liveRegion.setAttribute('aria-atomic', 'true');
        }
    }

    announceToScreenReader(message) {
        const liveRegion = document.getElementById('live-region');
        if (liveRegion) {
            liveRegion.textContent = message;
            
            // Clear after announcement
            setTimeout(() => {
                liveRegion.textContent = '';
            }, 1000);
        }
    }

    setupHighContrast() {
        if (GameConfig.ACCESSIBILITY.HIGH_CONTRAST) {
            document.body.classList.add('high-contrast');
        }
    }

    setupKeyboardShortcuts() {
        // Add keyboard shortcut information to help
        const helpButton = document.querySelector('[onclick*="showHelp"]');
        if (helpButton) {
            helpButton.setAttribute('title', 'Atalhos: Alt+←/→ para navegar, Ctrl+Home para início');
        }
    }

    showToast(type, title, message) {
        // Create toast notification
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
    }

    getCurrentPage() {
        return this.currentPage;
    }

    getHistory() {
        return [...this.history];
    }

    clearHistory() {
        this.history = [];
    }
}

// Export global instance
if (typeof window !== 'undefined') {
    window.Navigation = new Navigation();
}