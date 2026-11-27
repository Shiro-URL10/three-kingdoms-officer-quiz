import { factions, people, references } from "./people.js";

const ROUND_SIZE = 10;
const keys = ["1", "2", "3", "4"];
const byId = (id) => document.getElementById(id);
const quiz = byId("quiz");
const results = byId("results");
const choices = byId("choices");
const feedback = byId("feedback");
const submit = byId("submit");
const nextRound = byId("next-round");
const sources = byId("sources");

let deck = [];
let questions = [];
let answers = [];
let questionIndex = 0;
let selected = null;
let buttons = [];

function shuffle(values) {
  const shuffled = [...values];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

function optionsFor(person) {
  const others = shuffle(people.filter((candidate) => candidate !== person && !person.clue.includes(candidate.name)));
  const peers = others.filter((candidate) => candidate.faction === person.faction);
  const similar = [
    peers.find((candidate) => candidate.role === person.role) ?? peers[0],
    others.find((candidate) => candidate.faction !== person.faction && candidate.role === person.role),
  ].filter(Boolean);
  const rest = others.filter((candidate) => !similar.includes(candidate));
  return shuffle([person, ...similar, ...rest.slice(0, 3 - similar.length)]);
}

function startRound(focus = false) {
  if (deck.length === 0) deck = shuffle(people);
  questions = deck.splice(0, ROUND_SIZE).map((person) => ({ person, options: optionsFor(person) }));
  answers = [];
  questionIndex = 0;
  results.hidden = true;
  quiz.hidden = false;
  renderQuestion();
  if (focus) byId("question-heading").focus();
}

function renderQuestion() {
  const { person, options } = questions[questionIndex];
  selected = null;
  byId("clue").textContent = person.clue;
  feedback.hidden = true;
  byId("verdict").textContent = "";
  byId("answer-meta").textContent = "";
  byId("explanation").textContent = "";
  submit.textContent = "回答する";
  submit.disabled = true;

  buttons = options.map((option, index) => {
    const button = document.createElement("button");
    button.className = "choice";
    button.type = "button";
    button.setAttribute("aria-pressed", "false");
    button.setAttribute("aria-keyshortcuts", keys[index]);

    const key = document.createElement("span");
    key.className = "choice-key";
    key.setAttribute("aria-hidden", "true");
    key.textContent = keys[index];

    const name = document.createElement("span");
    name.textContent = option.name;
    button.append(key, name);
    button.addEventListener("click", () => select(index));
    return button;
  });
  choices.replaceChildren(...buttons);
  renderProgress();
}

function score() {
  return answers.filter((answer) => answer.correct).length;
}

function renderProgress() {
  const number = String(questionIndex + 1).padStart(2, "0");
  byId("question-number").textContent = number;
  byId("mobile-number").textContent = number;
  byId("score").textContent = score();
  const seen = people.length - deck.length - questions.length + answers.length;
  byId("seen-count").textContent = seen;
  byId("pool-progress").value = seen;
  byId("question-grid").replaceChildren(...questions.map((_, index) => {
    const cell = document.createElement("li");
    cell.textContent = index + 1;
    const answer = answers[index];
    if (answer) {
      cell.className = answer.correct ? "correct" : "wrong";
      cell.setAttribute("aria-label", `第${index + 1}問 ${answer.correct ? "正解" : "不正解"}`);
    } else if (index === questionIndex) {
      cell.className = "current";
      cell.setAttribute("aria-current", "step");
    }
    return cell;
  }));
}

function select(index) {
  if (answers[questionIndex]) return;
  selected = index;
  buttons.forEach((button, buttonIndex) => button.setAttribute("aria-pressed", String(buttonIndex === index)));
  submit.disabled = false;
}

function advance() {
  if (!answers[questionIndex]) {
    if (selected !== null) checkAnswer();
    return;
  }
  if (questionIndex === ROUND_SIZE - 1) {
    showResults();
    return;
  }
  questionIndex++;
  renderQuestion();
  byId("question-heading").focus();
}

function checkAnswer() {
  const { person, options } = questions[questionIndex];
  const choice = options[selected];
  const correct = choice === person;
  answers.push({ person, choice, correct });

  buttons.forEach((button, index) => {
    button.setAttribute("aria-disabled", "true");
    button.removeAttribute("aria-keyshortcuts");
    const isCorrect = options[index] === person;
    if (!isCorrect && index !== selected) return;
    button.classList.add(isCorrect ? "correct" : "wrong");
    const mark = document.createElement("span");
    mark.className = "choice-mark";
    mark.setAttribute("aria-label", isCorrect ? "正解" : "不正解");
    mark.textContent = isCorrect ? "✓" : "×";
    button.append(mark);
  });

  feedback.classList.toggle("correct", correct);
  feedback.hidden = false;
  byId("verdict").textContent = correct ? `正解！ ${person.name}` : `正解は「${person.name}」です`;
  byId("answer-meta").textContent = `${person.reading}  ·  ${factions[person.faction]}  ·  ${person.role}`;
  byId("explanation").textContent = person.detail;
  submit.textContent = questionIndex === ROUND_SIZE - 1 ? "結果を見る" : "次の問題";
  renderProgress();
}

function showResults() {
  quiz.hidden = true;
  results.hidden = false;
  byId("results-heading").textContent = deck.length ? "セット終了" : "100人を一巡しました";
  byId("final-score").textContent = score();
  nextRound.textContent = deck.length ? "次の10問へ" : "もう一巡する";
  byId("review-list").replaceChildren(...answers.map(({ person, choice, correct }, index) => {
    const item = document.createElement("li");
    const review = document.createElement("details");
    const summary = document.createElement("summary");
    const status = document.createElement("span");
    status.className = `review-status ${correct ? "correct" : "wrong"}`;
    status.textContent = correct ? "正解" : "不正解";
    summary.append(`${index + 1}. `, status, ` ${person.name}（${person.reading}）`);
    const detail = document.createElement("p");
    detail.className = "review-detail";
    detail.textContent = correct ? person.detail : `選んだ答えは${choice.name}。 ${person.detail}`;
    review.append(summary, detail);
    item.append(review);
    return item;
  }));
  byId("results-heading").focus();
}

byId("reference-list").append(...references.map(({ label, note, url }) => {
  const item = document.createElement("li");
  const link = document.createElement("a");
  link.textContent = label;
  link.href = url;
  link.target = "_blank";
  link.rel = "noopener noreferrer";
  const description = document.createElement("small");
  description.textContent = note;
  item.append(link, description);
  return item;
}));

submit.addEventListener("click", advance);
nextRound.addEventListener("click", () => startRound(true));
byId("open-sources").addEventListener("click", () => sources.showModal());
byId("close-sources").addEventListener("click", () => sources.close());

document.addEventListener("keydown", (event) => {
  if (quiz.hidden || sources.open || event.altKey || event.ctrlKey || event.metaKey || event.isComposing) return;
  const index = keys.indexOf(event.key);
  if (index >= 0 && !answers[questionIndex]) {
    event.preventDefault();
    select(index);
    return;
  }
  if (event.key !== "Enter" || submit.disabled) return;
  if (event.repeat) {
    event.preventDefault();
    return;
  }
  const target = event.target.closest?.("button, a, summary");
  if (target && target !== buttons[selected]) return;
  event.preventDefault();
  advance();
});

startRound();
