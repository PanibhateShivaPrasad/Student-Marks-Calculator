const subjectsList = document.getElementById("subjects-list");
const template = document.getElementById("subject-row-template");
const addBtn = document.getElementById("add-subject");
const resetBtn = document.getElementById("reset");
const form = document.getElementById("marks-form");

const totalEl = document.getElementById("total");
const avgEl = document.getElementById("average");
const pctEl = document.getElementById("percentage");
const gradeEl = document.getElementById("grade");
const remarksEl = document.getElementById("remarks");

const defaultSubjects = ["Math", "Science", "English"];

init();
bindEvents();

function init() {
  subjectsList.innerHTML = "";
  defaultSubjects.forEach((subject) => addRow(subject, ""));
}

function bindEvents() {
  addBtn.addEventListener("click", () => addRow());
  resetBtn.addEventListener("click", resetForm);
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    calculate();
  });

  subjectsList.addEventListener("input", (e) => {
    if (e.target.name === "mark") {
      const value = e.target.value;
      if (value !== "" && (Number(value) < 0 || Number(value) > 100)) {
        e.target.setCustomValidity("Enter marks between 0 and 100");
      } else {
        e.target.setCustomValidity("");
      }
    }
  });

  subjectsList.addEventListener("click", (e) => {
    if (e.target.classList.contains("remove-row")) {
      e.target.closest(".subject-row").remove();
      if (!subjectsList.children.length) addRow();
    }
  });
}

function addRow(subject = "", mark = "") {
  const clone = template.content.cloneNode(true);
  const [subjectInput, markInput] = clone.querySelectorAll("input");
  subjectInput.value = subject;
  markInput.value = mark;
  subjectsList.appendChild(clone);
}

function resetForm() {
  init();
  clearResults();
}

function calculate() {
  const rows = Array.from(subjectsList.querySelectorAll(".subject-row"));

  const data = rows
    .map((row) => {
      const subject = row.querySelector('input[name="subject"]').value.trim();
      const markRaw = row.querySelector('input[name="mark"]').value.trim();
      return { subject, markRaw };
    })
    .filter(({ subject, markRaw }) => subject || markRaw !== "");

  if (!data.length) {
    remarksEl.textContent = "Add at least one subject to calculate.";
    return;
  }

  const marks = [];
  for (const { subject, markRaw } of data) {
    if (markRaw === "") {
      remarksEl.textContent = `Enter marks for ${subject || "all subjects"}.`;
      return;
    }
    const mark = Number(markRaw);
    if (Number.isNaN(mark) || mark < 0 || mark > 100) {
      remarksEl.textContent = `Marks should be between 0 and 100.`;
      return;
    }
    marks.push(mark);
  }

  const total = marks.reduce((sum, n) => sum + n, 0);
  const average = total / marks.length;
  const percentage = (total / (marks.length * 100)) * 100;
  const grade = getGrade(percentage);

  totalEl.textContent = total.toFixed(0);
  avgEl.textContent = average.toFixed(2);
  pctEl.textContent = `${percentage.toFixed(2)}%`;
  gradeEl.textContent = grade;

  const pass = percentage >= 40;
  remarksEl.textContent = pass
    ? "Great job! Keep it up."
    : "Needs improvement. Review the weaker subjects.";

  gradeEl.classList.toggle("positive", pass);
  gradeEl.classList.toggle("warning", !pass);
  pctEl.classList.toggle("positive", pass);
  pctEl.classList.toggle("warning", !pass);
}

function clearResults() {
  totalEl.textContent = "-";
  avgEl.textContent = "-";
  pctEl.textContent = "-";
  gradeEl.textContent = "-";
  remarksEl.textContent = "Enter marks and click Calculate.";
  [gradeEl, pctEl].forEach((el) => {
    el.classList.remove("positive", "warning");
  });
}

function getGrade(percentage) {
  if (percentage >= 90) return "A+";
  if (percentage >= 80) return "A";
  if (percentage >= 70) return "B";
  if (percentage >= 60) return "C";
  if (percentage >= 50) return "D";
  if (percentage >= 40) return "E";
  return "F";
}

