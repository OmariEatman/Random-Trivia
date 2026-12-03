const quiz = document.querySelector("[data-quiz]");
const topic = quiz.dataset.quiz;
const storageKey = `random-trivia:scores:${topic}`;
const heading = document.querySelector("#quiz-heading");
const form = document.querySelector("#quiz-form");
const progress = document.querySelector("#quiz-progress");
const question = document.querySelector("#quiz-question");
const answer = document.querySelector("#quiz-answer");
const feedback = document.querySelector("#quiz-feedback");
const next = document.querySelector("#quiz-next");
const scoreForm = document.querySelector("#score-form");
const nickname = document.querySelector("#nickname");
const replay = document.querySelector("#quiz-replay");
const leaderboard = document.querySelector("#leaderboard");
const leaderboardEmpty = document.querySelector("#leaderboard-empty");

const aliases = {
  "Tupac Shakur": ["Tupac", "2Pac", "2Pac Shakur"],
  "Christopher Wallace": ["Christopher George Latore Wallace"],
  "Archduke Franz Ferdinand": ["Franz Ferdinand"],
  "Ancient Egyptians": ["Ancient Egypt", "Egyptians"],
  "Nile River": ["Nile", "River Nile"],
  "Haiti and the Dominican Republic": ["Dominican Republic and Haiti"],
  "Liechtenstein and Uzbekistan": ["Uzbekistan and Liechtenstein"],
  Six: ["6"],
  "Sonic the Hedgehog": ["Sonic"],
  "Marvel Cinematic Universe": ["MCU"],
};

let questions = [];
let position = 0;
let score = 0;

function shuffle(items) {
  const shuffled = [...items];
  for (let index = shuffled.length - 1; index > 0; index--) {
    const swap = Math.floor(Math.random() * (index + 1));
    [shuffled[index], shuffled[swap]] = [shuffled[swap], shuffled[index]];
  }
  return shuffled;
}

function playable(entries) {
  return entries.filter(([prompt, solution]) => prompt?.trim() && solution?.trim());
}

function normalize(value) {
  return value.normalize("NFD").toLowerCase()
    .replace(/\p{M}/gu, "")
    .replace(/&/g, " and ")
    .replace(/[^\p{L}\p{N}\s]/gu, "")
    .trim()
    .replace(/\s+/g, " ")
    .replace(/^the /, "");
}

function readScores() {
  try {
    const entries = JSON.parse(localStorage.getItem(storageKey) ?? "[]");
    return Array.isArray(entries) ? entries.filter(entry =>
      entry && typeof entry.name === "string" &&
      Number.isInteger(entry.score) && Number.isInteger(entry.total) &&
      entry.total > 0 && entry.score >= 0 && entry.score <= entry.total
    ) : [];
  } catch {
    return [];
  }
}

function showScores() {
  const entries = readScores();
  leaderboard.replaceChildren();
  leaderboardEmpty.hidden = entries.length > 0;
  for (const entry of entries) {
    const item = document.createElement("li");
    item.textContent = `${entry.name} · ${entry.score}/${entry.total}`;
    leaderboard.append(item);
  }
}

function showQuestion(focus) {
  progress.textContent = `Question ${position + 1} of ${questions.length}`;
  question.textContent = questions[position][0];
  form.reset();
  form.hidden = false;
  feedback.textContent = "";
  next.hidden = true;
  if (focus) answer.focus();
}

function startQuiz(focus) {
  questions = topic === "mixed"
    ? shuffle(Object.values(questionBank).flatMap(entries => shuffle(playable(entries)).slice(0, 2)))
    : shuffle(playable(questionBank[topic]));
  position = 0;
  score = 0;
  scoreForm.hidden = true;
  replay.hidden = true;
  heading.textContent = "Play quiz";
  if (questions.length) {
    showQuestion(focus);
  } else {
    feedback.textContent = "No questions available yet.";
  }
}

form.addEventListener("submit", event => {
  event.preventDefault();
  if (form.hidden || !answer.value.trim()) return;
  const solution = questions[position][1];
  const correct = [solution, ...(aliases[solution] ?? [])]
    .some(value => normalize(value) === normalize(answer.value));
  if (correct) score++;
  feedback.textContent = correct ? "Correct!" : `Correct answer: ${solution}.`;
  form.hidden = true;
  next.textContent = position + 1 === questions.length ? "View results" : "Next question";
  next.hidden = false;
  next.focus();
});

next.addEventListener("click", () => {
  position++;
  if (position < questions.length) {
    showQuestion(true);
    return;
  }
  next.hidden = true;
  feedback.textContent = `You scored ${score} out of ${questions.length}.`;
  heading.textContent = "Quiz complete";
  scoreForm.reset();
  scoreForm.hidden = false;
  replay.hidden = false;
  nickname.focus();
});

scoreForm.addEventListener("submit", event => {
  event.preventDefault();
  const name = nickname.value.trim();
  if (scoreForm.hidden || !name) return;
  const entries = readScores();
  const submitted = { name, score, total: questions.length };
  entries.push(submitted);
  entries.sort((first, second) =>
    second.score / second.total - first.score / first.total || second.score - first.score
  );
  const ranked = entries.slice(0, 10);
  try {
    localStorage.setItem(storageKey, JSON.stringify(ranked));
  } catch {
    feedback.textContent = `You scored ${score} out of ${questions.length}. Browser storage is unavailable.`;
    return;
  }
  showScores();
  scoreForm.hidden = true;
  const result = ranked.includes(submitted) ? "Score saved." : "This score fell outside the top 10.";
  feedback.textContent = `You scored ${score} out of ${questions.length}. ${result}`;
  replay.focus();
});

replay.addEventListener("click", () => startQuiz(true));
showScores();
startQuiz(false);
