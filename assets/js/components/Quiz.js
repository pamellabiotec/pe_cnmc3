/* ===== SISTEMA DE QUIZ ===== */

class QuizEngine {
    constructor() {
        this.currentQuiz = null;
        this.currentQuestion = 0;
        this.answers = [];
        this.timeStart = null;
        this.timeEnd = null;
        this.timer = null;
        this.init();
    }

    init() {
        this.setupEventListeners();
    }

    setupEventListeners() {
        document.addEventListener('click', (e) => {
            if (e.target.matches('.quiz-option')) {
                this.selectAnswer(e.target);
            }

            if (e.target.matches('.quiz-next-btn')) {
                this.nextQuestion();
            }

            if (e.target.matches('.quiz-submit-btn')) {
                this.submitQuiz();
            }

            if (e.target.matches('.quiz-restart-btn')) {
                this.restartQuiz();
            }
        });

        // Keyboard navigation for quiz options
        document.addEventListener('keydown', (e) => {
            if (this.currentQuiz && e.key >= '1' && e.key <= '4') {
                const optionIndex = parseInt(e.key) - 1;
                const options = document.querySelectorAll('.quiz-option');
                if (options[optionIndex]) {
                    this.selectAnswer(options[optionIndex]);
                }
            }
        });
    }

    async loadQuiz(quizId) {
        try {
            // Em uma implementação real, carregaria do servidor
            const quizData = this.getQuizData(quizId);
            
            if (!quizData) {
                throw new Error(`Quiz ${quizId} não encontrado`);
            }

            this.currentQuiz = {
                ...quizData,
                id: quizId,
                attempts: this.getAttempts(quizId)
            };

            this.resetQuizState();
            this.renderQuiz();
            
            return true;
        } catch (error) {
            console.error('Erro ao carregar quiz:', error);
            this.showError('Não foi possível carregar o quiz. Tente novamente.');
            return false;
        }
    }

    getQuizData(quizId) {
        // Dados de exemplo - em produção viria de um arquivo JSON ou API
        const quizzes = {
            'petroleum_basics': {
                title: 'Fundamentos do Petróleo',
                description: 'Teste seus conhecimentos sobre petróleo e destilação fracionada',
                timeLimit: 300000, // 5 minutos
                questions: [
                    {
                        id: 'q1',
                        type: 'multiple_choice',
                        question: 'O petróleo é uma mistura de:',
                        options: [
                            'Hidrocarbonetos apenas',
                            'Hidrocarbonetos e compostos orgânicos diversos',
                            'Apenas compostos inorgânicos',
                            'Água e óleo mineral'
                        ],
                        correct: 1,
                        explanation: 'O petróleo é uma mistura complexa de hidrocarbonetos e outros compostos orgânicos.'
                    },
                    {
                        id: 'q2',
                        type: 'multiple_choice',
                        question: 'A destilação fracionada do petróleo separa os componentes baseada em:',
                        options: [
                            'Densidade',
                            'Cor',
                            'Ponto de ebulição',
                            'Solubilidade em água'
                        ],
                        correct: 2,
                        explanation: 'A destilação fracionada separa os componentes com base nos diferentes pontos de ebulição.'
                    },
                    {
                        id: 'q3',
                        type: 'multiple_choice',
                        question: 'Qual produto é obtido no topo da torre de destilação?',
                        options: [
                            'Óleo combustível',
                            'Gasolina',
                            'Asfalto',
                            'Querosene'
                        ],
                        correct: 1,
                        explanation: 'A gasolina, sendo mais volátil, é coletada no topo da torre de destilação.'
                    }
                ]
            },
            'polymers_basic': {
                title: 'Polímeros Básicos',
                description: 'Conceitos fundamentais sobre polímeros',
                timeLimit: 300000,
                questions: [
                    {
                        id: 'q1',
                        type: 'multiple_choice',
                        question: 'Polímeros são formados pela união de:',
                        options: [
                            'Íons',
                            'Monômeros',
                            'Elementos',
                            'Soluções'
                        ],
                        correct: 1,
                        explanation: 'Polímeros são macromoléculas formadas pela união de muitas unidades menores chamadas monômeros.'
                    }
                ]
            }
        };

        return quizzes[quizId] || null;
    }

    resetQuizState() {
        this.currentQuestion = 0;
        this.answers = [];
        this.timeStart = Date.now();
        this.timeEnd = null;
        
        if (this.timer) {
            clearInterval(this.timer);
        }
    }

    renderQuiz() {
        const container = document.querySelector('.quiz-container');
        if (!container) {
            console.error('Container de quiz não encontrado');
            return;
        }

        container.innerHTML = `
            <div class="quiz-header">
                <h3>${this.currentQuiz.title}</h3>
                <p>${this.currentQuiz.description}</p>
                <div class="quiz-progress">
                    <div class="progress-bar">
                        <div class="progress-fill" style="width: 0%"></div>
                    </div>
                    <span class="progress-text">Questão ${this.currentQuestion + 1} de ${this.currentQuiz.questions.length}</span>
                </div>
                <div class="quiz-timer" id="quiz-timer"></div>
            </div>
            
            <div class="quiz-body" id="quiz-body">
                <!-- Questão será renderizada aqui -->
            </div>
            
            <div class="quiz-footer">
                <button class="btn btn-secondary quiz-prev-btn" disabled>
                    <i class="fas fa-arrow-left"></i> Anterior
                </button>
                <button class="btn btn-primary quiz-next-btn" disabled>
                    Próxima <i class="fas fa-arrow-right"></i>
                </button>
            </div>
        `;

        this.renderCurrentQuestion();
        this.startTimer();
        
        // Track quiz start
        if (window.Analytics) {
            window.Analytics.trackQuizStart(this.currentQuiz.id);
        }
    }

    renderCurrentQuestion() {
        const question = this.currentQuiz.questions[this.currentQuestion];
        const quizBody = document.getElementById('quiz-body');
        
        if (!question || !quizBody) return;

        let questionHTML = '';

        switch (question.type) {
            case 'multiple_choice':
                questionHTML = this.renderMultipleChoice(question);
                break;
            case 'true_false':
                questionHTML = this.renderTrueFalse(question);
                break;
            case 'fill_blank':
                questionHTML = this.renderFillBlank(question);
                break;
            default:
                questionHTML = '<p>Tipo de questão não suportado</p>';
        }

        quizBody.innerHTML = questionHTML;
        
        // Update progress
        this.updateProgress();
        
        // Restore previous answer if exists
        this.restorePreviousAnswer();
        
        // Update navigation buttons
        this.updateNavigationButtons();
    }

    renderMultipleChoice(question) {
        let html = `
            <div class="quiz-question">
                <h4>Questão ${this.currentQuestion + 1}</h4>
                <p>${question.question}</p>
            </div>
            <div class="quiz-options">
        `;

        question.options.forEach((option, index) => {
            html += `
                <div class="quiz-option" data-index="${index}" tabindex="0" role="button" aria-label="Opção ${index + 1}">
                    <span class="option-letter">${String.fromCharCode(65 + index)}</span>
                    <span class="option-text">${option}</span>
                </div>
            `;
        });

        html += '</div>';

        // Add keyboard hints
        html += `
            <div class="quiz-hints">
                <small><i class="fas fa-keyboard"></i> Use as teclas 1-4 para selecionar rapidamente</small>
            </div>
        `;

        return html;
    }

    renderTrueFalse(question) {
        return `
            <div class="quiz-question">
                <h4>Questão ${this.currentQuestion + 1}</h4>
                <p>${question.question}</p>
            </div>
            <div class="quiz-options">
                <div class="quiz-option" data-index="0" tabindex="0" role="button">
                    <span class="option-letter">V</span>
                    <span class="option-text">Verdadeiro</span>
                </div>
                <div class="quiz-option" data-index="1" tabindex="0" role="button">
                    <span class="option-letter">F</span>
                    <span class="option-text">Falso</span>
                </div>
            </div>
        `;
    }

    renderFillBlank(question) {
        return `
            <div class="quiz-question">
                <h4>Questão ${this.currentQuestion + 1}</h4>
                <p>${question.question}</p>
            </div>
            <div class="quiz-input-group">
                <input type="text" class="quiz-text-input" placeholder="Digite sua resposta..." maxlength="100">
            </div>
        `;
    }

    selectAnswer(optionElement) {
        // Remove previous selections
        document.querySelectorAll('.quiz-option').forEach(opt => {
            opt.classList.remove('selected');
            opt.setAttribute('aria-selected', 'false');
        });

        // Select current option
        optionElement.classList.add('selected');
        optionElement.setAttribute('aria-selected', 'true');

        const answerIndex = parseInt(optionElement.dataset.index);
        const question = this.currentQuiz.questions[this.currentQuestion];

        // Store answer
        this.answers[this.currentQuestion] = {
            questionId: question.id,
            answer: answerIndex,
            timestamp: Date.now()
        };

        // Enable next button
        this.enableNextButton();

        // Announce to screen readers
        this.announceToScreenReader(`Opção ${String.fromCharCode(65 + answerIndex)} selecionada`);
    }

    nextQuestion() {
        if (this.currentQuestion < this.currentQuiz.questions.length - 1) {
            this.currentQuestion++;
            this.renderCurrentQuestion();
        } else {
            this.showSubmitButton();
        }
    }

    previousQuestion() {
        if (this.currentQuestion > 0) {
            this.currentQuestion--;
            this.renderCurrentQuestion();
        }
    }

    showSubmitButton() {
        const footer = document.querySelector('.quiz-footer');
        if (footer) {
            footer.innerHTML = `
                <button class="btn btn-secondary quiz-prev-btn">
                    <i class="fas fa-arrow-left"></i> Anterior
                </button>
                <button class="btn btn-success quiz-submit-btn">
                    <i class="fas fa-check"></i> Finalizar Quiz
                </button>
            `;
        }
    }

    async submitQuiz() {
        if (!this.currentQuiz) return;

        this.timeEnd = Date.now();
        
        if (this.timer) {
            clearInterval(this.timer);
        }

        const results = this.calculateResults();
        this.showResults(results);
        this.saveResults(results);

        // Track completion
        if (window.Analytics) {
            window.Analytics.trackQuizComplete(this.currentQuiz.id, results);
        }

        // Update progress
        if (window.Progress) {
            window.Progress.updateQuizProgress(this.currentQuiz.id, {
                completed: true,
                score: results.score,
                timeSpent: results.timeSpent,
                attempts: results.attempts
            });
        }

        // Award XP
        if (window.PlayerData) {
            const xpGain = Math.round(results.score * GameConfig.XP_SYSTEM.QUIZ_COMPLETE / 100);
            window.PlayerData.addXP(xpGain);

            // Perfect score bonus
            if (results.score === 100) {
                window.PlayerData.addXP(GameConfig.XP_SYSTEM.PERFECT_SCORE);
            }
        }
    }

    calculateResults() {
        let correctAnswers = 0;
        const totalQuestions = this.currentQuiz.questions.length;
        const timeSpent = this.timeEnd - this.timeStart;

        const detailedResults = this.currentQuiz.questions.map((question, index) => {
            const userAnswer = this.answers[index];
            const isCorrect = userAnswer && userAnswer.answer === question.correct;
            
            if (isCorrect) {
                correctAnswers++;
            }

            return {
                question: question.question,
                userAnswer: userAnswer ? userAnswer.answer : null,
                correctAnswer: question.correct,
                isCorrect: isCorrect,
                explanation: question.explanation
            };
        });

        const score = Math.round((correctAnswers / totalQuestions) * 100);
        const attempts = this.currentQuiz.attempts + 1;

        return {
            score: score,
            correctAnswers: correctAnswers,
            totalQuestions: totalQuestions,
            timeSpent: timeSpent,
            attempts: attempts,
            questions: detailedResults,
            passed: score >= 70 // 70% para passar
        };
    }

    showResults(results) {
        const container = document.querySelector('.quiz-container');
        if (!container) return;

        const performance = this.getPerformanceMessage(results.score);
        const timeFormatted = this.formatTime(results.timeSpent);

        let questionsReview = '';
        results.questions.forEach((q, index) => {
            const statusIcon = q.isCorrect ? 'fa-check-circle text-success' : 'fa-times-circle text-danger';
            const statusText = q.isCorrect ? 'Correto' : 'Incorreto';
            
            questionsReview += `
                <div class="question-review ${q.isCorrect ? 'correct' : 'incorrect'}">
                    <div class="question-header">
                        <h5>
                            <i class="fas ${statusIcon}"></i>
                            Questão ${index + 1} - ${statusText}
                        </h5>
                    </div>
                    <p class="question-text">${q.question}</p>
                    ${!q.isCorrect ? `<div class="explanation"><strong>Explicação:</strong> ${q.explanation}</div>` : ''}
                </div>
            `;
        });

        container.innerHTML = `
            <div class="quiz-results">
                <div class="results-header">
                    <div class="score-display">
                        <div class="score-circle ${results.passed ? 'passed' : 'failed'}">
                            <span class="score-number">${results.score}%</span>
                            <span class="score-label">${results.passed ? 'Aprovado' : 'Reprovado'}</span>
                        </div>
                    </div>
                    
                    <div class="results-summary">
                        <h3>${performance.title}</h3>
                        <p>${performance.message}</p>
                    </div>
                </div>

                <div class="results-stats">
                    <div class="stat-item">
                        <i class="fas fa-check-circle text-success"></i>
                        <span>${results.correctAnswers} de ${results.totalQuestions} corretas</span>
                    </div>
                    <div class="stat-item">
                        <i class="fas fa-clock text-info"></i>
                        <span>Tempo: ${timeFormatted}</span>
                    </div>
                    <div class="stat-item">
                        <i class="fas fa-redo text-warning"></i>
                        <span>Tentativa ${results.attempts}</span>
                    </div>
                </div>

                <div class="results-actions">
                    <button class="btn btn-primary quiz-restart-btn">
                        <i class="fas fa-redo"></i> Tentar Novamente
                    </button>
                    <button class="btn btn-secondary" onclick="gameEngine.navigateTo('${this.getNextPage()}')">
                        <i class="fas fa-arrow-right"></i> Continuar
                    </button>
                </div>

                <div class="questions-review">
                    <h4>Revisão das Questões</h4>
                    ${questionsReview}
                </div>
            </div>
        `;
    }

    getPerformanceMessage(score) {
        if (score >= 90) {
            return {
                title: 'Excelente!',
                message: 'Você domina muito bem este conteúdo. Continue assim!'
            };
        } else if (score >= 80) {
            return {
                title: 'Muito Bom!',
                message: 'Você tem um bom conhecimento do tema. Revise alguns pontos.'
            };
        } else if (score >= 70) {
            return {
                title: 'Bom Trabalho!',
                message: 'Você passou! Considere revisar o material para melhorar ainda mais.'
            };
        } else {
            return {
                title: 'Continue Estudando!',
                message: 'Você precisa revisar o conteúdo. Não desista, você consegue!'
            };
        }
    }

    startTimer() {
        if (!this.currentQuiz.timeLimit) return;

        const timerElement = document.getElementById('quiz-timer');
        if (!timerElement) return;

        let timeRemaining = this.currentQuiz.timeLimit;

        this.timer = setInterval(() => {
            timeRemaining -= 1000;

            if (timeRemaining <= 0) {
                clearInterval(this.timer);
                this.timeExpired();
                return;
            }

            timerElement.innerHTML = `
                <i class="fas fa-clock"></i> 
                Tempo: ${this.formatTime(timeRemaining)}
            `;

            // Warning at 1 minute
            if (timeRemaining <= 60000) {
                timerElement.classList.add('warning');
            }

            // Critical at 30 seconds
            if (timeRemaining <= 30000) {
                timerElement.classList.add('critical');
            }

        }, 1000);
    }

    timeExpired() {
        this.announceToScreenReader('Tempo esgotado! O quiz será enviado automaticamente.');
        this.submitQuiz();
    }

    formatTime(milliseconds) {
        const totalSeconds = Math.floor(milliseconds / 1000);
        const minutes = Math.floor(totalSeconds / 60);
        const seconds = totalSeconds % 60;
        return `${minutes}:${seconds.toString().padStart(2, '0')}`;
    }

    updateProgress() {
        const progressFill = document.querySelector('.quiz-progress .progress-fill');
        const progressText = document.querySelector('.quiz-progress .progress-text');
        
        if (progressFill && progressText) {
            const percentage = ((this.currentQuestion + 1) / this.currentQuiz.questions.length) * 100;
            progressFill.style.width = percentage + '%';
            progressText.textContent = `Questão ${this.currentQuestion + 1} de ${this.currentQuiz.questions.length}`;
        }
    }

    restorePreviousAnswer() {
        const savedAnswer = this.answers[this.currentQuestion];
        if (savedAnswer !== undefined) {
            const options = document.querySelectorAll('.quiz-option');
            if (options[savedAnswer.answer]) {
                this.selectAnswer(options[savedAnswer.answer]);
            }
        }
    }

    updateNavigationButtons() {
        const prevBtn = document.querySelector('.quiz-prev-btn');
        const nextBtn = document.querySelector('.quiz-next-btn');

        if (prevBtn) {
            prevBtn.disabled = this.currentQuestion === 0;
            prevBtn.onclick = () => this.previousQuestion();
        }

        if (nextBtn) {
            nextBtn.disabled = !this.answers[this.currentQuestion];
        }
    }

    enableNextButton() {
        const nextBtn = document.querySelector('.quiz-next-btn');
        const submitBtn = document.querySelector('.quiz-submit-btn');
        
        if (nextBtn) nextBtn.disabled = false;
        if (submitBtn) submitBtn.disabled = false;
    }

    restartQuiz() {
        if (this.currentQuiz) {
            this.resetQuizState();
            this.renderQuiz();
        }
    }

    getAttempts(quizId) {
        if (window.Progress) {
            const progress = window.Progress.getQuizProgress(quizId);
            return progress.attempts || 0;
        }
        return 0;
    }

    saveResults(results) {
        // Salvar no localStorage
        const quizId = this.currentQuiz.id;
        const saved = JSON.parse(localStorage.getItem('quiz_results') || '{}');
        
        if (!saved[quizId]) {
            saved[quizId] = [];
        }
        
        saved[quizId].push({
            ...results,
            timestamp: Date.now()
        });
        
        localStorage.setItem('quiz_results', JSON.stringify(saved));
    }

    getNextPage() {
        // Determinar próxima página baseada no quiz atual
        const quizToPageMap = {
            'petroleum_basics': 'chapter2',
            'polymers_basic': 'chapter3',
            'radioactivity_basic': 'chapter4'
        };
        
        return quizToPageMap[this.currentQuiz.id] || 'intro';
    }

    showError(message) {
        const container = document.querySelector('.quiz-container');
        if (container) {
            container.innerHTML = `
                <div class="quiz-error">
                    <i class="fas fa-exclamation-triangle"></i>
                    <h3>Erro no Quiz</h3>
                    <p>${message}</p>
                    <button class="btn btn-primary" onclick="window.location.reload()">
                        <i class="fas fa-redo"></i> Tentar Novamente
                    </button>
                </div>
            `;
        }
    }

    announceToScreenReader(message) {
        if (window.gameEngine && window.gameEngine.announceToScreenReader) {
            window.gameEngine.announceToScreenReader(message);
        }
    }

    // API pública
    start(quizId) {
        return this.loadQuiz(quizId);
    }

    getCurrentQuiz() {
        return this.currentQuiz;
    }

    getProgress() {
        if (!this.currentQuiz) return null;
        
        return {
            currentQuestion: this.currentQuestion,
            totalQuestions: this.currentQuiz.questions.length,
            answeredQuestions: this.answers.filter(a => a !== undefined).length,
            timeElapsed: this.timeStart ? Date.now() - this.timeStart : 0
        };
    }
}

// Instância global
const quizEngine = new QuizEngine();

// Funções globais para compatibilidade
window.startQuiz = (quizId) => quizEngine.start(quizId);
window.QuizEngine = QuizEngine;

if (typeof module !== 'undefined' && module.exports) {
    module.exports = QuizEngine;
}