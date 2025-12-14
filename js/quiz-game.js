document.addEventListener('DOMContentLoaded', () => {
    const gameContainer = document.getElementById('quiz-game-container');
    let currentScenario = 0;
    let score = 0;

    const scenarios = [
        {
            question: "You notice a classmate struggling with a difficult assignment. What do you do?",
            choices: [
                { text: "Offer to help them understand the topic and work through it together", value: "excellence", correct: true },
                { text: "Tell them to just copy your answers", value: "shortcut", correct: false },
                { text: "Ignore their situation since it's not your problem", value: "indifference", correct: false }
            ],
            value: "Service and Excellence",
            feedback: {
                correct: "Excellent choice! Helping others while ensuring they learn demonstrates both service and excellence.",
                incorrect: "Remember, true excellence comes from helping others grow and learn."
            }
        },
        {
            question: "During a group project, you discover a mistake in your team's work just before the deadline. What's your response?",
            choices: [
                { text: "Hide the mistake since no one will probably notice", value: "dishonesty", correct: false },
                { text: "Inform the team and work together to fix it, even if it means extra work", value: "integrity", correct: true },
                { text: "Blame another team member for the mistake", value: "blame", correct: false }
            ],
            value: "Integrity",
            feedback: {
                correct: "Great decision! Integrity means doing the right thing, even when it's challenging.",
                incorrect: "Consider how integrity builds trust and respect in a team."
            }
        },
        {
            question: "The school is facing a challenge with waste management. What would you propose?",
            choices: [
                { text: "Wait for teachers to solve the problem", value: "passive", correct: false },
                { text: "Suggest using the same old solutions that haven't worked well", value: "stagnant", correct: false },
                { text: "Propose a new recycling system with creative waste separation methods", value: "innovation", correct: true }
            ],
            value: "Innovation",
            feedback: {
                correct: "Excellent thinking! Innovation helps us find better solutions to existing problems.",
                incorrect: "Innovation is about finding new and better ways to solve challenges."
            }
        },
        {
            question: "You're preparing for a major school event. How do you approach your assigned tasks?",
            choices: [
                { text: "Do the minimum required just to get by", value: "mediocrity", correct: false },
                { text: "Put in extra effort to ensure everything is perfect and well-organized", value: "excellence", correct: true },
                { text: "Leave the hard work to others and take credit later", value: "dishonesty", correct: false }
            ],
            value: "Excellence",
            feedback: {
                correct: "That's the spirit of excellence! Going above and beyond creates outstanding results.",
                incorrect: "Excellence means giving your best in everything you do."
            }
        },
        {
            question: "You witness a fellow student being bullied. What action do you take?",
            choices: [
                { text: "Walk away to avoid getting involved", value: "avoidance", correct: false },
                { text: "Stand up for the student and report the incident to teachers", value: "courage", correct: true },
                { text: "Join in with the bullies to fit in", value: "conformity", correct: false }
            ],
            value: "Courage and Compassion",
            feedback: {
                correct: "Well done! Standing up against bullying shows courage and compassion for others.",
                incorrect: "Remember, we all have a responsibility to create a safe and supportive school environment."
            }
        },
        {
            question: "During a competitive academic contest, you notice your opponent dropped their notes. What do you do?",
            choices: [
                { text: "Return the notes immediately, even if it might help them win", value: "sportsmanship", correct: true },
                { text: "Keep quiet and let them struggle without their notes", value: "unfair", correct: false },
                { text: "Look through their notes for an advantage", value: "cheating", correct: false }
            ],
            value: "Sportsmanship",
            feedback: {
                correct: "Excellent sportsmanship! Fair play and respect are more important than winning at any cost.",
                incorrect: "True victory comes from fair competition and respect for others."
            }
        },
        {
            question: "You find a wallet in the school corridor. What's your next step?",
            choices: [
                { text: "Keep it since no one saw you find it", value: "dishonesty", correct: false },
                { text: "Turn it in to the school office immediately", value: "honesty", correct: true },
                { text: "Take the money and then turn it in", value: "theft", correct: false }
            ],
            value: "Honesty",
            feedback: {
                correct: "Great choice! Honesty builds trust and shows strong character.",
                incorrect: "Honesty is always the best policy, even when no one is watching."
            }
        },
        {
            question: "Your club needs to raise funds for a community project. What approach do you suggest?",
            choices: [
                { text: "Wait for other clubs to share their funds", value: "dependency", correct: false },
                { text: "Organize an innovative fundraising event with multiple activities", value: "initiative", correct: true },
                { text: "Give up on the project due to lack of funds", value: "defeatism", correct: false }
            ],
            value: "Leadership and Initiative",
            feedback: {
                correct: "Excellent leadership! Taking initiative and being creative helps achieve community goals.",
                incorrect: "Leadership means finding solutions and taking action to help the community."
            }
        },
        {
            question: "You notice some students littering in the school garden. What do you do?",
            choices: [
                { text: "Join them since the garden is already messy", value: "conformity", correct: false },
                { text: "Organize a clean-up campaign and promote environmental awareness", value: "leadership", correct: true },
                { text: "Complain about them on social media", value: "negativity", correct: false }
            ],
            value: "Environmental Responsibility",
            feedback: {
                correct: "Excellent initiative! Taking positive action helps create a better environment for everyone.",
                incorrect: "We all share responsibility for maintaining our school environment."
            }
        },
        {
            question: "During a class presentation, a classmate makes a mistake and others laugh. How do you react?",
            choices: [
                { text: "Join in the laughter to fit in with the crowd", value: "cruelty", correct: false },
                { text: "Show support and encourage them to continue", value: "empathy", correct: true },
                { text: "Remain silent and look at your phone", value: "indifference", correct: false }
            ],
            value: "Empathy and Support",
            feedback: {
                correct: "Wonderful display of empathy! Supporting others during difficult moments builds a stronger community.",
                incorrect: "Consider how your response affects others' confidence and well-being."
            }
        }
    ];

    function showCompletion() {
        gameContainer.innerHTML = '';
        const completion = document.createElement('div');
        completion.className = 'game-complete';

        const character = createGameCharacter();
        character.className = 'game-character happy';
        completion.appendChild(character);

        const achievementBadge = document.createElement('div');
        achievementBadge.className = 'achievement-badge';
        if (score === scenarios.length) {
            achievementBadge.classList.add('gold');
            achievementBadge.innerHTML = '<svg width="50" height="50"><use href="img/badges.svg#badge-gold"/></svg>';
        } else if (score >= scenarios.length * 0.75) {
            achievementBadge.classList.add('silver');
            achievementBadge.innerHTML = '<svg width="50" height="50"><use href="img/badges.svg#badge-silver"/></svg>';
        } else if (score >= scenarios.length * 0.5) {
            achievementBadge.classList.add('bronze');
            achievementBadge.innerHTML = '<svg width="50" height="50"><use href="img/badges.svg#badge-bronze"/></svg>';
        } else {
            achievementBadge.classList.add('standard');
            achievementBadge.innerHTML = '<svg width="50" height="50"><use href="img/badges.svg#badge-standard"/></svg>';
        }
        completion.appendChild(achievementBadge);

        const title = document.createElement('h2');
        title.textContent = 'Quiz Complete!';
        completion.appendChild(title);

        const scoreText = document.createElement('p');
        scoreText.textContent = `You scored ${score} out of ${scenarios.length}`;
        completion.appendChild(scoreText);

        const message = document.createElement('p');
        if (score === scenarios.length) {
            message.textContent = 'Perfect! You truly embody our school values!';
        } else if (score >= scenarios.length * 0.75) {
            message.textContent = 'Great job! You have a strong understanding of our values!';
        } else if (score >= scenarios.length * 0.5) {
            message.textContent = 'Good effort! Keep learning and growing!';
        } else {
            message.textContent = 'Keep practicing and reflecting on our school values!';
        }
        completion.appendChild(message);

        const restartButton = document.createElement('button');
        restartButton.textContent = 'Play Again';
        restartButton.addEventListener('click', () => {
            currentScenario = 0;
            score = 0;
            displayScenario();
        });
        completion.appendChild(restartButton);

        gameContainer.appendChild(completion);

        setTimeout(() => {
            achievementBadge.classList.add('show');
        }, 100);
    }

    function createGameCharacter() {
        const character = document.createElement('div');
        character.className = 'game-character';
        return character;
    }

    function createProgressBar() {
        const progress = document.createElement('div');
        progress.className = 'game-progress';
        const bar = document.createElement('div');
        bar.className = 'progress-bar';
        bar.style.width = '0%';
        progress.appendChild(bar);
        return progress;
    }

    function updateProgress() {
        const progressBar = gameContainer.querySelector('.progress-bar');
        const progress = ((currentScenario + 1) / scenarios.length) * 100;
        progressBar.style.width = `${progress}%`;
    }

    function showFeedback(isCorrect, feedback) {
        const feedbackElement = document.createElement('div');
        feedbackElement.className = `game-feedback ${isCorrect ? 'correct' : 'incorrect'}`;
        feedbackElement.textContent = feedback;
        document.body.appendChild(feedbackElement);

        const character = gameContainer.querySelector('.game-character');
        character.className = `game-character ${isCorrect ? 'happy' : 'sad'}`;

        if (isCorrect) {
            createParticles(character);
        }

        setTimeout(() => {
            feedbackElement.remove();
            character.className = 'game-character';
            if (currentScenario < scenarios.length - 1) {
                currentScenario++;
                displayScenario();
            } else {
                showCompletion();
            }
        }, 2000);
    }

    function createParticles(character) {
        for (let i = 0; i < 12; i++) {
            const particle = document.createElement('div');
            particle.className = 'particle';
            particle.style.background = '#800000';
            particle.style.setProperty('--angle', `${i * 30}deg`);
            particle.style.setProperty('--distance', '100px');
            character.appendChild(particle);

            setTimeout(() => particle.remove(), 1000);
        }
    }

    function displayScenario() {
        gameContainer.innerHTML = '';
        const scenario = scenarios[currentScenario];

        const character = createGameCharacter();
        gameContainer.appendChild(character);

        const progress = createProgressBar();
        gameContainer.appendChild(progress);
        updateProgress();

        const scoreDisplay = document.createElement('div');
        scoreDisplay.className = 'game-score';
        scoreDisplay.textContent = `Score: ${score}/${scenarios.length}`;
        gameContainer.appendChild(scoreDisplay);

        const scenarioElement = document.createElement('div');
        scenarioElement.className = 'game-scenario';
        
        const valueBadge = document.createElement('div');
        valueBadge.className = 'value-badge';
        valueBadge.textContent = scenario.value;
        valueBadge.style.color = 'white';
        scenarioElement.appendChild(valueBadge);

        const questionElement = document.createElement('h3');
        questionElement.textContent = scenario.question;
        scenarioElement.appendChild(questionElement);

        const choicesElement = document.createElement('div');
        choicesElement.className = 'game-choices';

        scenario.choices.forEach(choice => {
            const button = document.createElement('button');
            button.className = 'choice-btn';
            button.textContent = choice.text;
            button.addEventListener('click', () => {
                const buttons = choicesElement.querySelectorAll('button');
                buttons.forEach(btn => btn.disabled = true);

                if (choice.correct) {
                    score++;
                    button.classList.add('correct-choice');
                    showFeedback(true, scenario.feedback.correct);
                } else {
                    button.classList.add('wrong-choice');
                    showFeedback(false, scenario.feedback.incorrect);
                }
            });
            choicesElement.appendChild(button);
        });

        scenarioElement.appendChild(choicesElement);
        gameContainer.appendChild(scenarioElement);
    }

    // Start the game when the page loads
    displayScenario();
});