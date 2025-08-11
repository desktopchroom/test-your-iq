/*
 * Geo Quiz – Interactive Quiz Application
 *
 * This script fetches 50 geography questions from the Open Trivia Database
 * (category 22, medium difficulty, multiple choice) when the quiz is
 * started.  It handles progression through the questions, displays
 * feedback for correct and incorrect answers and maintains a running
 * score and progress bar.  Questions and answers are decoded from HTML
 * entities so they display correctly.  Users can restart the quiz at
 * the end to retrieve a fresh set of questions.
 */

// API endpoint for 50 medium difficulty geography questions (category 22)
const API_URL =
  "https://opentdb.com/api.php?amount=50&category=22&difficulty=medium&type=multiple";

// DOM element references
const startScreen = document.getElementById("start-screen");
const quizScreen = document.getElementById("quiz-screen");
const endScreen = document.getElementById("end-screen");
const startBtn = document.getElementById("start-btn");
const nextBtn = document.getElementById("next-btn");
const restartBtn = document.getElementById("restart-btn");
const questionContainer = document.getElementById("question-container");
const answersContainer = document.getElementById("answers-container");
const messageEl = document.getElementById("message");
const scoreDisplay = document.getElementById("score-display");
const progressBar = document.getElementById("progress");
const categoryDisplay = document.getElementById("question-category");
const finalScoreDisplay = document.getElementById("final-score");

// Quiz state
let questions = [];
let currentQuestionIndex = 0;
let score = 0;

// Event listeners
startBtn.addEventListener("click", startQuiz);
nextBtn.addEventListener("click", handleNextQuestion);
restartBtn.addEventListener("click", startQuiz);

/**
 * Start the quiz: hide start/end screens, fetch questions and display
 * the first question.
 */
async function startQuiz() {
  // Reset state
  score = 0;
  currentQuestionIndex = 0;
  scoreDisplay.textContent = `Score: ${score}`;
  progressBar.style.width = `0%`;
  messageEl.textContent = "";
  messageEl.classList.remove("show");
  // Hide other screens and show quiz
  startScreen.classList.add("hidden");
  endScreen.classList.add("hidden");
  quizScreen.classList.remove("hidden");
  // Fetch questions
  await fetchQuestions();
  displayQuestion();
}

/**
 * Fetch questions from the Open Trivia Database and decode HTML entities.
 */
async function fetchQuestions() {
  try {
    const response = await fetch(API_URL);
    const data = await response.json();
    // Map questions into a simpler structure and decode HTML entities
    questions = data.results.map((q) => {
      const decode = (str) => {
        const txt = document.createElement("textarea");
        txt.innerHTML = str;
        return txt.value;
      };
      return {
        question: decode(q.question),
        category: q.category,
        correct: decode(q.correct_answer),
        answers: [...q.incorrect_answers.map(decode), decode(q.correct_answer)],
      };
    });
    // Shuffle the question order to make each quiz unique
    questions.sort(() => Math.random() - 0.5);
  } catch (error) {
    console.error("Error fetching questions:", error);
    alert(
      "Failed to fetch questions. Please check your network connection and try again."
    );
  }
}

/**
 * Display the current question and possible answers.  Resets message and
 * hides the next button.
 */
function displayQuestion() {
  if (questions.length === 0) return;
  const current = questions[currentQuestionIndex];
  categoryDisplay.textContent = current.category;
  questionContainer.textContent = current.question;
  // Clear previous answers
  answersContainer.innerHTML = "";
  messageEl.textContent = "";
  messageEl.classList.remove("show");
  nextBtn.classList.add("hidden");
  // Shuffle answers for display
  const shuffledAnswers = [...current.answers].sort(() => Math.random() - 0.5);
  shuffledAnswers.forEach((answer) => {
    const button = document.createElement("button");
    button.classList.add("answer-btn");
    button.textContent = answer;
    button.addEventListener("click", () => selectAnswer(button, answer));
    answersContainer.appendChild(button);
  });
  // Update progress bar
  updateProgress();
}

/**
 * Handle answer selection: highlight correct/incorrect answers, show a
 * feedback message and reveal the next button.  Increase score when
 * correct.
 * @param {HTMLElement} button The clicked answer button
 * @param {string} selected The answer text selected by the user
 */
function selectAnswer(button, selected) {
  const current = questions[currentQuestionIndex];
  // Disable all buttons to prevent multiple selections
  const buttons = answersContainer.querySelectorAll("button");
  buttons.forEach((btn) => (btn.disabled = true));
  // Check answer and apply styles
  if (selected === current.correct) {
    button.classList.add("correct");
    showMessage("Correct! 🎉", true);
    score++;
    scoreDisplay.textContent = `Score: ${score}`;
  } else {
    button.classList.add("incorrect");
    // Highlight the correct answer
    buttons.forEach((btn) => {
      if (btn.textContent === current.correct) {
        btn.classList.add("correct");
      }
    });
    showMessage(`Wrong! The correct answer was: ${current.correct}`, false);
  }
  // Reveal the next button
  nextBtn.classList.remove("hidden");
}

/**
 * Display a feedback message with animation.
 * @param {string} text The message to display
 * @param {boolean} isCorrect Whether the answer was correct
 */
function showMessage(text, isCorrect) {
  messageEl.textContent = text;
  messageEl.classList.remove("congrats-theme", "sad-theme");
  messageEl.classList.add(isCorrect ? "congrats-theme" : "sad-theme");
  // Trigger fade‑in animation
  setTimeout(() => {
    messageEl.classList.add("show");
  }, 50);
}

/**
 * Advance to the next question or finish the quiz if all questions have
 * been answered.
 */
function handleNextQuestion() {
  currentQuestionIndex++;
  if (currentQuestionIndex < questions.length) {
    displayQuestion();
  } else {
    finishQuiz();
  }
}

/**
 * Show the end screen with the final score and offer to restart the quiz.
 */
function finishQuiz() {
  quizScreen.classList.add("hidden");
  endScreen.classList.remove("hidden");
  finalScoreDisplay.textContent = `You answered ${score} out of ${questions.length} questions correctly!`;
}

/**
 * Update the width of the progress bar based on the current question index.
 */
function updateProgress() {
  const percent = (currentQuestionIndex / questions.length) * 100;
  progressBar.style.width = `${percent}%`;
}