// Pinnacle Quiz App - Main JavaScript

// Initialize Chart.js
let progressChart = null;

// App State
const appState = {
    currentTheme: 'default',
    topics: [],
    currentTopic: null,
    quizQuestions: [],
    currentQuestionIndex: 0,
    userAnswers: {},
    quizStartTime: null,
    quizEndTime: null,
    totalTimeSpent: 0,
    stats: {
        totalCompleted: 0,
        totalCorrect: 0,
        totalWrong: 0,
        accuracyRate: 0
    }
};

// Initialize the app
document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
    loadSampleData(); // Load sample data initially
    
    // Theme switching
    document.querySelectorAll('.theme-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const theme = btn.dataset.theme;
            switchTheme(theme);
        });
    });
    
    // Reset buttons
    document.getElementById('reset-all-btn').addEventListener('click', resetAllProgress);
    document.getElementById('reset-topic-btn').addEventListener('click', resetTopicProgress);
    
    // Quiz navigation
    document.getElementById('start-quiz-btn').addEventListener('click', startQuiz);
    document.getElementById('prev-btn').addEventListener('click', showPreviousQuestion);
    document.getElementById('next-btn').addEventListener('click', showNextQuestion);
    document.getElementById('submit-quiz-btn').addEventListener('click', submitQuiz);
    
    // Results actions
    document.getElementById('review-answers-btn').addEventListener('click', toggleReviewAnswers);
    document.getElementById('retry-wrong-btn').addEventListener('click', retryWrongQuestions);
    document.getElementById('back-to-topic-btn').addEventListener('click', backToTopic);
    
    // Notes actions
    document.getElementById('review-notes-btn').addEventListener('click', showStudyNotes);
    document.getElementById('back-from-notes-btn').addEventListener('click', backFromNotes);
    
    // Wrong questions
    document.getElementById('wrong-questions-btn').addEventListener('click', startWrongQuestionsQuiz);
    
    // Search functionality
    document.getElementById('topic-search').addEventListener('input', filterTopics);
    
    // PDF Upload (for admin)
    document.getElementById('process-pdf').addEventListener('click', processPDF);
    document.getElementById('cancel-upload').addEventListener('click', hidePDFModal);
    document.querySelector('.close-modal').addEventListener('click', hidePDFModal);
});

function initializeApp() {
    // Load saved state from localStorage
    loadSavedState();
    
    // Update UI
    updateOverallProgress();
    renderCompletionChart();
}

function loadSampleData() {
    // Sample topics data (from your PDF structure)
    appState.topics = [
        {
            id: 1,
            name: "Spot the Error",
            totalQuestions: 716,
            completedQuestions: 0,
            wrongQuestions: [],
            notes: "This section tests your ability to identify grammatical errors in sentences. Common errors include subject-verb agreement, tense usage, preposition errors, and more.",
            questions: generateSampleQuestions(20, "Spot the Error")
        },
        {
            id: 2,
            name: "Sentence Improvement",
            totalQuestions: 790,
            completedQuestions: 0,
            wrongQuestions: [],
            notes: "Improve given sentences by correcting errors or making them more effective. Focus on grammar, clarity, and conciseness.",
            questions: generateSampleQuestions(15, "Sentence Improvement")
        },
        {
            id: 3,
            name: "Narration",
            totalQuestions: 245,
            completedQuestions: 0,
            wrongQuestions: [],
            notes: "Convert direct speech to indirect speech and vice versa. Pay attention to tense changes, pronoun changes, and reporting verbs.",
            questions: generateSampleQuestions(10, "Narration")
        },
        {
            id: 4,
            name: "Active Passive",
            totalQuestions: 250,
            completedQuestions: 0,
            wrongQuestions: [],
            notes: "Convert sentences between active and passive voice. Remember the rules for tense changes and subject-object reversal.",
            questions: generateSampleQuestions(12, "Active Passive")
        },
        {
            id: 5,
            name: "Para Jumble",
            totalQuestions: 207,
            completedQuestions: 0,
            wrongQuestions: [],
            notes: "Rearrange jumbled sentences to form a coherent paragraph. Look for logical flow, connectors, and chronological order.",
            questions: generateSampleQuestions(8, "Para Jumble")
        },
        {
            id: 6,
            name: "Fill in the blanks",
            totalQuestions: 665,
            completedQuestions: 0,
            wrongQuestions: [],
            notes: "Fill blanks with appropriate words considering grammar, context, and vocabulary.",
            questions: generateSampleQuestions(18, "Fill in the blanks")
        },
        {
            id: 7,
            name: "Cloze Test",
            totalQuestions: 860,
            completedQuestions: 0,
            wrongQuestions: [],
            notes: "Complete passages with missing words. Focus on context, grammar, and vocabulary.",
            questions: generateSampleQuestions(25, "Cloze Test")
        },
        {
            id: 8,
            name: "Comprehension",
            totalQuestions: 248,
            completedQuestions: 0,
            wrongQuestions: [],
            notes: "Read passages and answer questions. Focus on understanding main ideas, inference, and vocabulary in context.",
            questions: generateSampleQuestions(10, "Comprehension")
        },
        {
            id: 9,
            name: "One Word Substitution",
            totalQuestions: 681,
            completedQuestions: 0,
            wrongQuestions: [],
            notes: "Replace phrases with single words. Build vocabulary of specific terms.",
            questions: generateSampleQuestions(20, "One Word Substitution")
        },
        {
            id: 10,
            name: "Idioms",
            totalQuestions: 762,
            completedQuestions: 0,
            wrongQuestions: [],
            notes: "Understand and use idiomatic expressions. Learn meanings and appropriate usage contexts.",
            questions: generateSampleQuestions(15, "Idioms")
        }
    ];
    
    renderTopicsList();
}

function generateSampleQuestions(count, topic) {
    const questions = [];
    const questionTypes = {
        "Spot the Error": [
            "Identify the error in the sentence.",
            "Select the part containing the grammatical error.",
            "Choose the correct alternative."
        ],
        "Sentence Improvement": [
            "Improve the given sentence.",
            "Choose the best alternative.",
            "Correct the underlined part."
        ],
        "Narration": [
            "Convert to indirect speech.",
            "Convert to direct speech.",
            "Choose the correct reported speech."
        ],
        "Active Passive": [
            "Convert to passive voice.",
            "Convert to active voice.",
            "Identify the correct transformation."
        ]
    };
    
    const type = questionTypes[topic] || ["Answer the following question."];
    
    for (let i = 1; i <= count; i++) {
        questions.push({
            id: i,
            text: `${type[0]} (Q${i}) This is a sample question for ${topic}. The quick brown fox jumps over the lazy dog.`,
            options: [
                { id: 'A', text: 'Option A - This is the first option' },
                { id: 'B', text: 'Option B - This is the second option' },
                { id: 'C', text: 'Option C - This is the third option' },
                { id: 'D', text: 'Option D - This is the fourth option' }
            ],
            correctAnswer: i % 4 === 0 ? 'D' : i % 3 === 0 ? 'C' : i % 2 === 0 ? 'B' : 'A',
            explanation: `This is the explanation for question ${i}. The correct answer is ${i % 4 === 0 ? 'D' : i % 3 === 0 ? 'C' : i % 2 === 0 ? 'B' : 'A'} because...`,
            examRef: "SSC CGL 2024"
        });
    }
    
    return questions;
}

function renderTopicsList() {
    const container = document.getElementById('topics-container');
    container.innerHTML = '';
    
    appState.topics.forEach(topic => {
        const progress = (topic.completedQuestions / topic.totalQuestions) * 100;
        
        const topicElement = document.createElement('div');
        topicElement.className = 'topic-item';
        if (appState.currentTopic && appState.currentTopic.id === topic.id) {
            topicElement.classList.add('active');
        }
        
        topicElement.innerHTML = `
            <div class="topic-header">
                <div class="topic-title">${topic.name}</div>
                <div class="topic-stats">
                    <span>${topic.completedQuestions}/${topic.totalQuestions}</span>
                    <span>${progress.toFixed(1)}%</span>
                </div>
            </div>
            <div class="topic-progress">
                <div class="topic-progress-fill" style="width: ${progress}%"></div>
            </div>
        `;
        
        topicElement.addEventListener('click', () => selectTopic(topic));
        container.appendChild(topicElement);
    });
    
    updateStatsPanel();
}

function selectTopic(topic) {
    appState.currentTopic = topic;
    renderTopicsList();
    
    // Update topic details view
    document.getElementById('topic-title').textContent = topic.name;
    document.getElementById('total-questions').textContent = topic.totalQuestions;
    document.getElementById('completed-questions').textContent = topic.completedQuestions;
    
    const progress = (topic.completedQuestions / topic.totalQuestions) * 100;
    document.getElementById('topic-percentage').textContent = `${progress.toFixed(1)}%`;
    document.getElementById('topic-progress-bar').style.width = `${progress}%`;
    document.getElementById('topic-progress-text').textContent = `${progress.toFixed(1)}%`;
    
    // Update wrong questions count
    const wrongCount = topic.wrongQuestions.length;
    document.getElementById('wrong-count').textContent = wrongCount;
    document.getElementById('wrong-questions-btn').disabled = wrongCount === 0;
    
    // Hide quiz and results if visible
    document.getElementById('quiz-container').style.display = 'none';
    document.getElementById('results-container').style.display = 'none';
    document.getElementById('notes-container').style.display = 'none';
    
    // Show topic details
    document.getElementById('topic-details').style.display = 'block';
}

function startQuiz() {
    if (!appState.currentTopic) return;
    
    // Reset quiz state
    appState.quizQuestions = [...appState.currentTopic.questions];
    appState.currentQuestionIndex = 0;
    appState.userAnswers = {};
    appState.quizStartTime = new Date();
    
    // Show quiz container
    document.getElementById('quiz-container').style.display = 'block';
    document.getElementById('results-container').style.display = 'none';
    document.getElementById('notes-container').style.display = 'none';
    
    // Update quiz title
    document.getElementById('quiz-title').textContent = `${appState.currentTopic.name} Quiz`;
    
    // Load first question
    loadQuestion(0);
    
    // Start timer
    startTimer();
}

function loadQuestion(index) {
    if (index < 0 || index >= appState.quizQuestions.length) return;
    
    appState.currentQuestionIndex = index;
    const question = appState.quizQuestions[index];
    
    // Update question text
    document.getElementById('question-text').textContent = question.text;
    
    // Update question counter
    document.getElementById('current-question').textContent = index + 1;
    document.getElementById('total-quiz-questions').textContent = appState.quizQuestions.length;
    
    // Render options
    const optionsContainer = document.getElementById('options-container');
    optionsContainer.innerHTML = '';
    
    question.options.forEach(option => {
        const optionElement = document.createElement('div');
        optionElement.className = 'option';
        if (appState.userAnswers[question.id] === option.id) {
            optionElement.classList.add('selected');
        }
        
        optionElement.innerHTML = `
            <div class="option-label">${option.id}</div>
            <div class="option-text">${option.text}</div>
        `;
        
        optionElement.addEventListener('click', () => selectOption(option.id, question.id));
        optionsContainer.appendChild(optionElement);
    });
    
    // Update navigation buttons
    document.getElementById('prev-btn').disabled = index === 0;
    document.getElementById('next-btn').disabled = index === appState.quizQuestions.length - 1;
    
    // Update progress dots
    updateProgressDots();
}

function selectOption(optionId, questionId) {
    // Save user's answer
    appState.userAnswers[questionId] = optionId;
    
    // Update UI
    const options = document.querySelectorAll('.option');
    options.forEach(opt => {
        opt.classList.remove('selected');
        if (opt.querySelector('.option-label').textContent === optionId) {
            opt.classList.add('selected');
        }
    });
    
    // Update progress dots
    updateProgressDots();
}

function showNextQuestion() {
    if (appState.currentQuestionIndex < appState.quizQuestions.length - 1) {
        loadQuestion(appState.currentQuestionIndex + 1);
    }
}

function showPreviousQuestion() {
    if (appState.currentQuestionIndex > 0) {
        loadQuestion(appState.currentQuestionIndex - 1);
    }
}

function updateProgressDots() {
    const container = document.getElementById('progress-dots');
    container.innerHTML = '';
    
    appState.quizQuestions.forEach((question, index) => {
        const dot = document.createElement('div');
        dot.className = 'progress-dot';
        
        if (index === appState.currentQuestionIndex) {
            dot.classList.add('active');
        }
        
        if (appState.userAnswers[question.id]) {
            const isCorrect = appState.userAnswers[question.id] === question.correctAnswer;
            dot.classList.add(isCorrect ? 'answered' : 'wrong');
        }
        
        dot.addEventListener('click', () => loadQuestion(index));
        container.appendChild(dot);
    });
}

function startTimer() {
    let seconds = 0;
    const timerElement = document.getElementById('quiz-timer');
    
    appState.timerInterval = setInterval(() => {
        seconds++;
        const minutes = Math.floor(seconds / 60);
        const remainingSeconds = seconds % 60;
        timerElement.textContent = `${minutes.toString().padStart(2, '0')}:${remainingSeconds.toString().padStart(2, '0')}`;
    }, 1000);
}

function submitQuiz() {
    clearInterval(appState.timerInterval);
    appState.quizEndTime = new Date();
    
    // Calculate results
    let correct = 0;
    let wrong = 0;
    const wrongQuestionIds = [];
    
    appState.quizQuestions.forEach(question => {
        const userAnswer = appState.userAnswers[question.id];
        if (userAnswer) {
            if (userAnswer === question.correctAnswer) {
                correct++;
            } else {
                wrong++;
                wrongQuestionIds.push(question.id);
            }
        }
    });
    
    // Update topic progress
    const completedBefore = appState.currentTopic.completedQuestions;
    const newlyCompleted = Object.keys(appState.userAnswers).length;
    
    // Only count questions that weren't already completed
    const actuallyNew = Math.max(0, newlyCompleted - completedBefore);
    appState.currentTopic.completedQuestions += actuallyNew;
    
    // Update wrong questions
    wrongQuestionIds.forEach(id => {
        if (!appState.currentTopic.wrongQuestions.includes(id)) {
            appState.currentTopic.wrongQuestions.push(id);
        }
    });
    
    // Update stats
    appState.stats.totalCompleted += actuallyNew;
    appState.stats.totalCorrect += correct;
    appState.stats.totalWrong += wrong;
    appState.stats.accuracyRate = appState.stats.totalCorrect / (appState.stats.totalCorrect + appState.stats.totalWrong) * 100 || 0;
    
    // Calculate time spent
    const timeSpent = Math.floor((appState.quizEndTime - appState.quizStartTime) / 1000);
    appState.totalTimeSpent += timeSpent;
    
    // Show results
    showResults(correct, wrong, timeSpent, wrongQuestionIds);
    
    // Save state
    saveState();
    
    // Update UI
    updateOverallProgress();
    renderTopicsList();
    updateStatsPanel();
}

function showResults(correct, wrong, timeSpent, wrongQuestionIds) {
    const total = appState.quizQuestions.length;
    const percentage = Math.round((correct / total) * 100);
    
    // Update results display
    document.getElementById('score-percentage').textContent = `${percentage}%`;
    document.getElementById('correct-count').textContent = correct;
    document.getElementById('wrong-results-count').textContent = wrong;
    
    const minutes = Math.floor(timeSpent / 60);
    const seconds = timeSpent % 60;
    document.getElementById('time-taken').textContent = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
    
    // Update score circle
    const scoreCircle = document.querySelector('.score-circle');
    scoreCircle.style.background = `conic-gradient(var(--success-color) ${percentage}%, var(--light-gray) ${percentage}%)`;
    
    // Show results container
    document.getElementById('quiz-container').style.display = 'none';
    document.getElementById('results-container').style.display = 'block';
    
    // Store wrong question IDs for retry
    appState.wrongQuestionIds = wrongQuestionIds;
}

function toggleReviewAnswers() {
    const reviewContainer = document.getElementById('answers-review');
    const isVisible = reviewContainer.style.display === 'block';
    
    if (isVisible) {
        reviewContainer.style.display = 'none';
    } else {
        renderReviewAnswers();
        reviewContainer.style.display = 'block';
    }
}

function renderReviewAnswers() {
    const container = document.getElementById('review-list');
    container.innerHTML = '';
    
    appState.quizQuestions.forEach((question, index) => {
        const userAnswer = appState.userAnswers[question.id];
        const isCorrect = userAnswer === question.correctAnswer;
        
        const reviewItem = document.createElement('div');
        reviewItem.className = `review-item ${isCorrect ? 'correct' : 'wrong'}`;
        
        reviewItem.innerHTML = `
            <div class="review-question">Q${index + 1}: ${question.text}</div>
            <div>Your Answer: ${userAnswer || 'Not answered'}</div>
            <div>Correct Answer: ${question.correctAnswer}</div>
            <div class="review-answer">Explanation: ${question.explanation}</div>
        `;
        
        container.appendChild(reviewItem);
    });
}

function retryWrongQuestions() {
    if (!appState.wrongQuestionIds || appState.wrongQuestionIds.length === 0) return;
    
    // Filter questions to only wrong ones
    appState.quizQuestions = appState.quizQuestions.filter(q => 
        appState.wrongQuestionIds.includes(q.id)
    );
    
    // Reset state for retry
    appState.currentQuestionIndex = 0;
    appState.userAnswers = {};
    appState.quizStartTime = new Date();
    
    // Show quiz container
    document.getElementById('quiz-container').style.display = 'block';
    document.getElementById('results-container').style.display = 'none';
    
    // Update quiz title
    document.getElementById('quiz-title').textContent = `Retry Wrong Questions - ${appState.currentTopic.name}`;
    
    // Load first question
    loadQuestion(0);
    
    // Start timer
    startTimer();
}

function backToTopic() {
    document.getElementById('results-container').style.display = 'none';
    document.getElementById('quiz-container').style.display = 'none';
    document.getElementById('topic-details').style.display = 'block';
    
    // Update topic view
    selectTopic(appState.currentTopic);
}

function showStudyNotes() {
    if (!appState.currentTopic) return;
    
    document.getElementById('notes-content').innerHTML = `
        <h3>${appState.currentTopic.name} - Study Notes</h3>
        <p>${appState.currentTopic.notes}</p>
        
        <h4>Key Concepts:</h4>
        <ul>
            <li>Understand the basic rules thoroughly</li>
            <li>Practice regularly with timed exercises</li>
            <li>Review mistakes and learn from them</li>
            <li>Focus on common error patterns</li>
            <li>Build vocabulary for specific sections</li>
        </ul>
        
        <h4>Tips for Success:</h4>
        <ul>
            <li>Read each question carefully before answering</li>
            <li>Eliminate obviously wrong options first</li>
            <li>Manage your time effectively during practice</li>
            <li>Review explanations for both correct and incorrect answers</li>
            <li>Maintain a mistake log to track improvement areas</li>
        </ul>
        
        <h4>Recommended Practice Schedule:</h4>
        <ul>
            <li>Daily: 20-30 questions from different topics</li>
            <li>Weekly: One full-length practice test</li>
            <li>Monthly: Review all wrong questions</li>
        </ul>
    `;
    
    document.getElementById('notes-container').style.display = 'block';
    document.getElementById('quiz-container').style.display = 'none';
    document.getElementById('results-container').style.display = 'none';
    document.getElementById('topic-details').style.display = 'none';
}

function backFromNotes() {
    document.getElementById('notes-container').style.display = 'none';
    document.getElementById('topic-details').style.display = 'block';
}

function startWrongQuestionsQuiz() {
    if (!appState.currentTopic || appState.currentTopic.wrongQuestions.length === 0) return;
    
    // Filter questions to only wrong ones
    appState.quizQuestions = appState.currentTopic.questions.filter(q => 
        appState.currentTopic.wrongQuestions.includes(q.id)
    );
    
    if (appState.quizQuestions.length === 0) return;
    
    // Reset state
    appState.currentQuestionIndex = 0;
    appState.userAnswers = {};
    appState.quizStartTime = new Date();
    
    // Show quiz container
    document.getElementById('quiz-container').style.display = 'block';
    document.getElementById('results-container').style.display = 'none';
    document.getElementById('notes-container').style.display = 'none';
    
    // Update quiz title
    document.getElementById('quiz-title').textContent = `Wrong Questions Review - ${appState.currentTopic.name}`;
    
    // Load first question
    loadQuestion(0);
    
    // Start timer
    startTimer();
}

function updateOverallProgress() {
    let totalQuestions = 0;
    let completedQuestions = 0;
    
    appState.topics.forEach(topic => {
        totalQuestions += topic.totalQuestions;
        completedQuestions += topic.completedQuestions;
    });
    
    const overallProgress = totalQuestions > 0 ? (completedQuestions / totalQuestions) * 100 : 0;
    
    document.getElementById('overall-progress').style.width = `${overallProgress}%`;
    document.getElementById('overall-percentage').textContent = `${overallProgress.toFixed(1)}%`;
}

function updateStatsPanel() {
    document.getElementById('total-completed').textContent = appState.stats.totalCompleted;
    document.getElementById('accuracy-rate').textContent = `${appState.stats.accuracyRate.toFixed(1)}%`;
    
    const totalMinutes = Math.floor(appState.totalTimeSpent / 60);
    document.getElementById('total-time').textContent = `${totalMinutes}m`;
    
    document.getElementById('total-wrong').textContent = appState.stats.totalWrong;
}

function renderCompletionChart() {
    const ctx = document.getElementById('completion-chart').getContext('2d');
    
    if (progressChart) {
        progressChart.destroy();
    }
    
    const topicNames = appState.topics.map(t => t.name);
    const completionData = appState.topics.map(t => 
        (t.completedQuestions / t.totalQuestions) * 100
    );
    
    progressChart = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: topicNames,
            datasets: [{
                label: 'Completion %',
                data: completionData,
                backgroundColor: 'rgba(67, 97, 238, 0.7)',
                borderColor: 'rgba(67, 97, 238, 1)',
                borderWidth: 1,
                borderRadius: 5
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: {
                y: {
                    beginAtZero: true,
                    max: 100,
                    ticks: {
                        callback: function(value) {
                            return value + '%';
                        }
                    }
                },
                x: {
                    ticks: {
                        autoSkip: false,
                        maxRotation: 45,
                        minRotation: 45
                    }
                }
            },
            plugins: {
                legend: {
                    display: false
                },
                tooltip: {
                    callbacks: {
                        label: function(context) {
                            return `${context.parsed.y.toFixed(1)}%`;
                        }
                    }
                }
            }
        }
    });
}

function filterTopics() {
    const searchTerm = document.getElementById('topic-search').value.toLowerCase();
    const topicItems = document.querySelectorAll('.topic-item');
    
    topicItems.forEach(item => {
        const title = item.querySelector('.topic-title').textContent.toLowerCase();
        if (title.includes(searchTerm)) {
            item.style.display = 'block';
        } else {
            item.style.display = 'none';
        }
    });
}

function resetAllProgress() {
    if (confirm('Are you sure you want to reset ALL progress? This cannot be undone.')) {
        appState.topics.forEach(topic => {
            topic.completedQuestions = 0;
            topic.wrongQuestions = [];
        });
        
        appState.stats = {
            totalCompleted: 0,
            totalCorrect: 0,
            totalWrong: 0,
            accuracyRate: 0
        };
        
        appState.totalTimeSpent = 0;
        
        saveState();
        renderTopicsList();
        updateOverallProgress();
        updateStatsPanel();
        renderCompletionChart();
        
        if (appState.currentTopic) {
            selectTopic(appState.currentTopic);
        }
    }
}

function resetTopicProgress() {
    if (!appState.currentTopic) return;
    
    if (confirm(`Reset progress for "${appState.currentTopic.name}"?`)) {
        // Update stats
        appState.stats.totalCompleted -= appState.currentTopic.completedQuestions;
        
        // Reset topic
        appState.currentTopic.completedQuestions = 0;
        appState.currentTopic.wrongQuestions = [];
        
        saveState();
        renderTopicsList();
        updateOverallProgress();
        updateStatsPanel();
        renderCompletionChart();
        
        selectTopic(appState.currentTopic);
    }
}

function switchTheme(theme) {
    appState.currentTheme = theme;
    document.documentElement.setAttribute('data-theme', theme);
    saveState();
}

// PDF Processing Functions
function showPDFModal() {
    document.getElementById('pdf-upload-modal').style.display = 'flex';
}

function hidePDFModal() {
    document.getElementById('pdf-upload-modal').style.display = 'none';
}

async function processPDF() {
    const fileInput = document.getElementById('pdf-file');
    const file = fileInput.files[0];
    
    if (!file) {
        alert('Please select a PDF file first.');
        return;
    }
    
    // Show progress
    const progressContainer = document.getElementById('upload-progress');
    progressContainer.style.display = 'block';
    
    try {
        // Load PDF
        const arrayBuffer = await file.arrayBuffer();
        const loadingTask = pdfjsLib.getDocument({ data: arrayBuffer });
        const pdf = await loadingTask.promise;
        
        let text = '';
        
        // Extract text from each page
        for (let i = 1; i <= pdf.numPages; i++) {
            const page = await pdf.getPage(i);
            const content = await page.getTextContent();
            const pageText = content.items.map(item => item.str).join(' ');
            text += pageText + '\n';
            
            // Update progress
            const progress = (i / pdf.numPages) * 100;
            document.getElementById('pdf-progress-fill').style.width = `${progress}%`;
        }
        
        // Parse questions from text (simplified example)
        const questions = parseQuestionsFromText(text);
        
        // Update app state with parsed questions
        updateQuestionsFromPDF(questions);
        
        alert(`Successfully processed PDF! Extracted ${questions.length} questions.`);
        hidePDFModal();
        
    } catch (error) {
        console.error('Error processing PDF:', error);
        alert('Error processing PDF. Please check the console for details.');
    } finally {
        progressContainer.style.display = 'none';
    }
}

function parseQuestionsFromText(text) {
    // This is a simplified parser - you'll need to customize it based on your PDF structure
    const questions = [];
    const lines = text.split('\n');
    
    let currentQuestion = null;
    
    for (let i = 0; i < lines.length; i++) {
        const line = lines[i].trim();
        
        // Look for question patterns (customize based on your PDF)
        if (line.match(/Q\.\d+\./) || line.match(/Question\s+\d+/i)) {
            if (currentQuestion) {
                questions.push(currentQuestion);
            }
            
            currentQuestion = {
                id: questions.length + 1,
                text: line,
                options: [],
                correctAnswer: '',
                explanation: '',
                examRef: 'Extracted from PDF'
            };
        } 
        // Look for options (A), (B), etc.
        else if (line.match(/\([A-D]\)/) && currentQuestion) {
            currentQuestion.options.push({
                id: line.charAt(1),
                text: line.substring(3).trim()
            });
        }
        // Look for solution indicators
        else if (line.match(/Sol\./) || line.match(/Solution:/i)) {
            if (currentQuestion) {
                currentQuestion.explanation = line;
                // Try to extract correct answer
                const match = line.match(/\([A-D]\)/);
                if (match) {
                    currentQuestion.correctAnswer = match[0].charAt(1);
                }
            }
        }
    }
    
    if (currentQuestion) {
        questions.push(currentQuestion);
    }
    
    return questions;
}

function updateQuestionsFromPDF(questions) {
    // Find the appropriate topic or create a new one
    const pdfTopic = appState.topics.find(t => t.name === "PDF Import") || 
        {
            id: appState.topics.length + 1,
            name: "PDF Import",
            totalQuestions: questions.length,
            completedQuestions: 0,
            wrongQuestions: [],
            notes: "Questions imported from PDF",
            questions: []
        };
    
    pdfTopic.questions = questions;
    pdfTopic.totalQuestions = questions.length;
    
    if (!appState.topics.includes(pdfTopic)) {
        appState.topics.push(pdfTopic);
    }
    
    renderTopicsList();
    saveState();
}

// LocalStorage functions
function saveState() {
    const state = {
        topics: appState.topics,
        stats: appState.stats,
        totalTimeSpent: appState.totalTimeSpent,
        currentTheme: appState.currentTheme
    };
    
    localStorage.setItem('pinnacleQuizState', JSON.stringify(state));
}

function loadSavedState() {
    const saved = localStorage.getItem('pinnacleQuizState');
    
    if (saved) {
        try {
            const state = JSON.parse(saved);
            
            if (state.topics) {
                // Merge with existing topics (preserve sample questions if no saved ones)
                state.topics.forEach(savedTopic => {
                    const existingTopic = appState.topics.find(t => t.name === savedTopic.name);
                    if (existingTopic) {
                        existingTopic.completedQuestions = savedTopic.completedQuestions || 0;
                        existingTopic.wrongQuestions = savedTopic.wrongQuestions || [];
                    }
                });
            }
            
            if (state.stats) {
                appState.stats = state.stats;
            }
            
            if (state.totalTimeSpent) {
                appState.totalTimeSpent = state.totalTimeSpent;
            }
            
            if (state.currentTheme) {
                appState.currentTheme = state.currentTheme;
                document.documentElement.setAttribute('data-theme', state.currentTheme);
            }
            
        } catch (error) {
            console.error('Error loading saved state:', error);
        }
    }
}

// Export/Import functionality
function exportProgress() {
    const data = JSON.stringify(appState, null, 2);
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    
    const a = document.createElement('a');
    a.href = url;
    a.download = 'pinnacle-quiz-progress.json';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
}

function importProgress(event) {
    const file = event.target.files[0];
    if (!file) return;
    
    const reader = new FileReader();
    reader.onload = function(e) {
        try {
            const importedState = JSON.parse(e.target.result);
            
            if (confirm('Importing will overwrite current progress. Continue?')) {
                Object.assign(appState, importedState);
                saveState();
                location.reload(); // Reload to update everything
            }
        } catch (error) {
            alert('Error importing progress file.');
            console.error(error);
        }
    };
    reader.readAsText(file);
}