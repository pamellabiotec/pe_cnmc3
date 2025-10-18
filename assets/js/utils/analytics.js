/* ===== ANALYTICS E TRACKING ===== */

class AnalyticsManager {
    constructor() {
        this.isEnabled = GameConfig.ANALYTICS.TRACK_PROGRESS;
        this.sessionId = this.generateSessionId();
        this.events = [];
        this.startTime = Date.now();
        this.lastActivity = Date.now();
        this.setupTracking();
    }

    generateSessionId() {
        return 'session_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
    }

    setupTracking() {
        if (!this.isEnabled) return;

        // Track page visibility
        document.addEventListener('visibilitychange', () => {
            if (document.hidden) {
                this.trackEvent('session_pause', { timestamp: Date.now() });
            } else {
                this.trackEvent('session_resume', { timestamp: Date.now() });
                this.lastActivity = Date.now();
            }
        });

        // Track user interactions
        document.addEventListener('click', (e) => {
            if (GameConfig.ANALYTICS.TRACK_INTERACTIONS) {
                this.trackInteraction('click', e.target);
            }
        });

        // Track keyboard usage
        document.addEventListener('keydown', (e) => {
            if (GameConfig.ANALYTICS.TRACK_INTERACTIONS) {
                this.trackInteraction('keypress', { key: e.key, code: e.code });
            }
        });

        // Send events periodically
        setInterval(() => {
            this.sendEvents();
        }, GameConfig.ANALYTICS.SEND_INTERVAL);

        // Send events before page unload
        window.addEventListener('beforeunload', () => {
            this.sendEvents();
        });
    }

    trackEvent(eventType, data = {}) {
        if (!this.isEnabled) return;

        const event = {
            id: this.generateEventId(),
            sessionId: this.sessionId,
            type: eventType,
            timestamp: Date.now(),
            data: data,
            url: window.location.href,
            userAgent: navigator.userAgent
        };

        this.events.push(event);
        this.lastActivity = Date.now();

        // Send immediately for important events
        if (this.isImportantEvent(eventType)) {
            this.sendEvents();
        }
    }

    generateEventId() {
        return 'event_' + Date.now() + '_' + Math.random().toString(36).substr(2, 6);
    }

    isImportantEvent(eventType) {
        return ['error', 'chapter_complete', 'achievement_unlock', 'level_up'].includes(eventType);
    }

    trackInteraction(interactionType, element) {
        if (!GameConfig.ANALYTICS.TRACK_INTERACTIONS) return;

        const data = {
            type: interactionType,
            element: this.getElementInfo(element),
            timestamp: Date.now()
        };

        this.trackEvent('interaction', data);
    }

    getElementInfo(element) {
        if (typeof element === 'object' && element.tagName) {
            return {
                tagName: element.tagName.toLowerCase(),
                id: element.id || null,
                className: element.className || null,
                text: element.textContent?.substring(0, 50) || null
            };
        }
        return element;
    }

    trackProgress(progressType, data) {
        if (!GameConfig.ANALYTICS.TRACK_PROGRESS) return;

        this.trackEvent('progress', {
            progressType: progressType,
            ...data
        });
    }

    trackChapterStart(chapterId) {
        this.trackProgress('chapter_start', {
            chapterId: chapterId,
            playerLevel: window.PlayerData?.getLevel(),
            totalXp: window.PlayerData?.getTotalXP()
        });
    }

    trackChapterComplete(chapterId, data = {}) {
        this.trackProgress('chapter_complete', {
            chapterId: chapterId,
            timeSpent: data.timeSpent || 0,
            score: data.score || null,
            attempts: data.attempts || 1,
            ...data
        });
    }

    trackQuizStart(quizId) {
        this.trackProgress('quiz_start', {
            quizId: quizId,
            timestamp: Date.now()
        });
    }

    trackQuizComplete(quizId, results) {
        this.trackProgress('quiz_complete', {
            quizId: quizId,
            score: results.score,
            totalQuestions: results.totalQuestions,
            correctAnswers: results.correctAnswers,
            timeSpent: results.timeSpent,
            attempts: results.attempts || 1
        });
    }

    trackVideoStart(videoId) {
        this.trackProgress('video_start', {
            videoId: videoId,
            timestamp: Date.now()
        });
    }

    trackVideoProgress(videoId, progress) {
        this.trackProgress('video_progress', {
            videoId: videoId,
            progress: progress,
            timestamp: Date.now()
        });
    }

    trackVideoComplete(videoId, duration) {
        this.trackProgress('video_complete', {
            videoId: videoId,
            duration: duration,
            timestamp: Date.now()
        });
    }

    trackAchievementUnlock(achievementId) {
        this.trackEvent('achievement_unlock', {
            achievementId: achievementId,
            playerLevel: window.PlayerData?.getLevel(),
            totalXp: window.PlayerData?.getTotalXP(),
            timestamp: Date.now()
        });
    }

    trackLevelUp(newLevel, oldLevel) {
        this.trackEvent('level_up', {
            newLevel: newLevel,
            oldLevel: oldLevel,
            totalXp: window.PlayerData?.getTotalXP(),
            timestamp: Date.now()
        });
    }

    trackError(error, context = {}) {
        if (!GameConfig.ANALYTICS.TRACK_ERRORS) return;

        this.trackEvent('error', {
            message: error.message || error,
            stack: error.stack || null,
            context: context,
            url: window.location.href,
            timestamp: Date.now()
        });
    }

    trackPerformance(metricName, value, context = {}) {
        if (!GameConfig.ANALYTICS.TRACK_PERFORMANCE) return;

        this.trackEvent('performance', {
            metric: metricName,
            value: value,
            context: context,
            timestamp: Date.now()
        });
    }

    trackCustomEvent(eventName, data = {}) {
        this.trackEvent('custom', {
            eventName: eventName,
            ...data
        });
    }

    getSessionInfo() {
        return {
            sessionId: this.sessionId,
            startTime: this.startTime,
            duration: Date.now() - this.startTime,
            lastActivity: this.lastActivity,
            eventsCount: this.events.length
        };
    }

    sendEvents() {
        if (!this.isEnabled || this.events.length === 0) return;

        // In a real implementation, this would send to Google Analytics, etc.
        if (typeof gtag !== 'undefined') {
            this.sendToGoogleAnalytics();
        }

        // For now, just log and clear
        if (GameConfig.DEBUG) {
            console.log('Analytics Events:', this.events);
        }

        this.events = [];
    }

    sendToGoogleAnalytics() {
        this.events.forEach(event => {
            // Send custom events to GA4
            gtag('event', event.type, {
                event_category: this.getEventCategory(event.type),
                event_label: event.data.chapterId || event.data.quizId || event.data.videoId || '',
                value: event.data.score || event.data.progress || 1,
                custom_parameter_session_id: event.sessionId,
                custom_parameter_player_level: window.PlayerData?.getLevel() || 1
            });
        });
    }

    getEventCategory(eventType) {
        const categoryMap = {
            'progress': 'Learning Progress',
            'interaction': 'User Interaction',
            'error': 'Errors',
            'performance': 'Performance',
            'session_pause': 'Session Management',
            'session_resume': 'Session Management',
            'chapter_complete': 'Learning Progress',
            'quiz_complete': 'Assessment',
            'video_complete': 'Content Engagement',
            'achievement_unlock': 'Gamification',
            'level_up': 'Gamification'
        };

        return categoryMap[eventType] || 'Other';
    }

    // Web Vitals tracking
    trackWebVitals() {
        if (!GameConfig.ANALYTICS.TRACK_PERFORMANCE) return;

        // CLS (Cumulative Layout Shift)
        this.observeWebVital('CLS', (entry) => {
            this.trackPerformance('cls', entry.value);
        });

        // FID (First Input Delay)
        this.observeWebVital('FID', (entry) => {
            this.trackPerformance('fid', entry.value);
        });

        // LCP (Largest Contentful Paint)
        this.observeWebVital('LCP', (entry) => {
            this.trackPerformance('lcp', entry.value);
        });
    }

    observeWebVital(metricName, callback) {
        try {
            const observer = new PerformanceObserver((list) => {
                for (const entry of list.getEntries()) {
                    callback(entry);
                }
            });
            
            observer.observe({ entryTypes: [metricName.toLowerCase()] });
        } catch (error) {
            // Web Vitals not supported
            console.warn(`Web Vital ${metricName} not supported`);
        }
    }

    // Heatmap tracking simulation
    trackHeatmap(x, y, element) {
        if (!GameConfig.ANALYTICS.TRACK_INTERACTIONS) return;

        this.trackEvent('heatmap', {
            x: x,
            y: y,
            element: this.getElementInfo(element),
            viewport: {
                width: window.innerWidth,
                height: window.innerHeight
            },
            timestamp: Date.now()
        });
    }

    // A/B Testing support
    trackABTest(testName, variant) {
        this.trackEvent('ab_test', {
            testName: testName,
            variant: variant,
            timestamp: Date.now()
        });
    }

    // User feedback tracking
    trackFeedback(rating, comment, context = {}) {
        this.trackEvent('feedback', {
            rating: rating,
            comment: comment,
            context: context,
            timestamp: Date.now()
        });
    }

    // Export analytics data
    exportData() {
        return {
            session: this.getSessionInfo(),
            events: this.events,
            metadata: {
                appVersion: GameConfig.VERSION,
                userAgent: navigator.userAgent,
                timestamp: Date.now()
            }
        };
    }

    // Privacy compliance
    setTrackingConsent(consent) {
        this.isEnabled = consent && GameConfig.ANALYTICS.TRACK_PROGRESS;
        
        if (!consent) {
            this.events = [];
            localStorage.removeItem('analytics_session');
        }
    }

    // Debug information
    getDebugInfo() {
        return {
            enabled: this.isEnabled,
            sessionId: this.sessionId,
            eventsCount: this.events.length,
            lastActivity: new Date(this.lastActivity).toLocaleString(),
            sessionDuration: Math.round((Date.now() - this.startTime) / 1000) + ' seconds'
        };
    }
}

// Instance global
const analytics = new AnalyticsManager();

// Setup event listeners for game events
if (typeof window !== 'undefined') {
    window.Analytics = analytics;
    
    // Track game-specific events
    window.addEventListener('chapterStart', (e) => {
        analytics.trackChapterStart(e.detail.chapterId);
    });
    
    window.addEventListener('chapterComplete', (e) => {
        analytics.trackChapterComplete(e.detail.chapterId, e.detail.data);
    });
    
    window.addEventListener('quizComplete', (e) => {
        analytics.trackQuizComplete(e.detail.quizId, e.detail.results);
    });
    
    window.addEventListener('achievementUnlocked', (e) => {
        analytics.trackAchievementUnlock(e.detail.achievement.id);
    });
    
    window.addEventListener('levelUp', (e) => {
        analytics.trackLevelUp(e.detail.newLevel, e.detail.newLevel - 1);
    });
    
    window.addEventListener('error', (e) => {
        analytics.trackError(e.error, { 
            filename: e.filename, 
            lineno: e.lineno, 
            colno: e.colno 
        });
    });
    
    window.addEventListener('unhandledrejection', (e) => {
        analytics.trackError(e.reason, { type: 'unhandledPromiseRejection' });
    });
    
    // Track performance metrics
    window.addEventListener('load', () => {
        setTimeout(() => {
            analytics.trackWebVitals();
            
            // Track load performance
            const navigation = performance.getEntriesByType('navigation')[0];
            if (navigation) {
                analytics.trackPerformance('page_load', navigation.loadEventEnd - navigation.loadEventStart);
                analytics.trackPerformance('dom_ready', navigation.domContentLoadedEventEnd - navigation.loadEventStart);
            }
        }, 1000);
    });
}