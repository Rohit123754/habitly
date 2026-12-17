const defaultHabits = [
    { id: 1, name: "Read Books", emoji: "📚", completedDates: [] },
    { id: 2, name: "Drink Water", emoji: "💧", completedDates: [] },
    { id: 3, name: "Exercise", emoji: "🏃", completedDates: [] },
    { id: 4, name: "Meditation", emoji: "🧘", completedDates: [] },
    { id: 5, name: "Practice Coding", emoji: "💻", completedDates: [] }
];

let habits = [];
let selectedEmoji = "📚";
let currentFilter = "all";

const getDateString = (daysAgo = 0) => {
    const d = new Date();
    d.setDate(d.getDate() - daysAgo);
    return d.toLocaleDateString("en-CA");
};

const today = getDateString(0);
const getLastSevenDays = () => [6, 5, 4, 3, 2, 1, 0].map(getDateString);

document.getElementById("todayDate").textContent = new Date().toLocaleDateString("en-IN", {
    weekday: "long", day: "numeric", month: "long", year: "numeric"
});

const safeText = (text) =>
    text.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;" }[c]));

const showMessage = (msg) => { document.getElementById("message").textContent = msg; };

function loadHabits() {
    try {
        const saved = JSON.parse(localStorage.getItem("habitlyHabits"));
        habits = Array.isArray(saved)
            ? saved.map((h) => ({ ...h, completedDates: Array.isArray(h.completedDates) ? h.completedDates : [] }))
            : defaultHabits.map((h) => ({ ...h, completedDates: [] }));
    } catch {
        habits = defaultHabits.map((h) => ({ ...h, completedDates: [] }));
    }
}

function saveHabits() {
    try {
        localStorage.setItem("habitlyHabits", JSON.stringify(habits));
    } catch {
        showMessage("Could not save your habits. Please check browser storage.");
    }
}

// Required Week 3 function signature
function calculateStreak(completedDates) {
    let streak = 0;
    let offset = completedDates.includes(today) ? 0 : 1;
    while (completedDates.includes(getDateString(offset))) {
        streak++;
        offset++;
    }
    return streak;
}

function updateSummary() {
    const doneTodayCount = habits.filter((h) => h.completedDates.includes(today)).length;
    const bestStreak = habits.length ? Math.max(...habits.map((h) => calculateStreak(h.completedDates))) : 0;
    const last7 = getLastSevenDays();
    const totalDone = habits.reduce((sum, h) => sum + h.completedDates.filter((d) => last7.includes(d)).length, 0);
    const totalPossible = habits.length * 7;

    document.getElementById("doneToday").textContent = `${doneTodayCount}/${habits.length}`;
    document.getElementById("bestStreak").textContent = `${bestStreak} Days`;
    document.getElementById("thisWeek").textContent = `${totalPossible ? Math.round((totalDone / totalPossible) * 100) : 0}%`;
}

function updateWeeklyChart() {
    document.getElementById("weeklyChart").innerHTML = getLastSevenDays().map((date) => {
        const completed = habits.filter((h) => h.completedDates.includes(date)).length;
        const pct = habits.length ? Math.round((completed / habits.length) * 100) : 0;
        const day = new Date(date + "T00:00:00").toLocaleDateString("en-IN", { weekday: "short" });
        const todayClass = date === today ? " today" : "";
        return `
            <div class="chart-item${todayClass}">
                <span class="chart-value">${pct}%</span>
                <div class="chart-bar"><div class="bar-fill" style="height:${pct}%"></div></div>
                <span class="chart-label">${day}</span>
            </div>`;
    }).join("");
}

function renderHabits() {
    const filtered = habits.filter((h) => {
        const done = h.completedDates.includes(today);
        return currentFilter === "done" ? done : currentFilter === "pending" ? !done : true;
    });

    document.getElementById("habitList").innerHTML = filtered.map((h) => {
        const done = h.completedDates.includes(today);
        return `
            <div class="habit-card">
                <h3>${h.emoji} ${safeText(h.name)}</h3>
                <p>🔥 Streak: ${calculateStreak(h.completedDates)} days</p>
                <p>${done ? "Completed today!" : "Keep going. You can do it!"}</p>
                <button class="${done ? "completed" : ""}" onclick="toggleHabit(${h.id})">${done ? "Completed" : "Complete"}</button>
                <button class="delete-button" onclick="deleteHabit(${h.id})">Delete</button>
            </div>`;
    }).join("");

    document.getElementById("emptyMessage").textContent = filtered.length
        ? ""
        : habits.length ? "No habits found in this filter." : "No habits yet. Add your first habit above!";

    updateSummary();
    updateWeeklyChart();
}

function toggleHabit(id) {
    const habit = habits.find((h) => h.id === id);
    if (!habit) return;
    habit.completedDates = habit.completedDates.includes(today)
        ? habit.completedDates.filter((d) => d !== today)
        : [...habit.completedDates, today];
    saveHabits();
    renderHabits();
}

function deleteHabit(id) {
    if (!confirm("Are you sure you want to delete this habit?")) return;
    habits = habits.filter((h) => h.id !== id);
    saveHabits();
    renderHabits();
}

document.getElementById("habitForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const input = document.getElementById("habitInput");
    const name = input.value.trim();
    if (!name) return showMessage("Please enter a habit name.");
    if (habits.some((h) => h.name.toLowerCase() === name.toLowerCase())) return showMessage("This habit already exists.");

    habits.push({ id: Date.now(), name, emoji: selectedEmoji, completedDates: [] });
    saveHabits();
    renderHabits();
    input.value = "";
    showMessage("Habit added successfully!");
});

document.querySelectorAll(".emoji").forEach((btn) =>
    btn.addEventListener("click", () => {
        document.querySelectorAll(".emoji").forEach((b) => b.classList.remove("selected"));
        btn.classList.add("selected");
        selectedEmoji = btn.dataset.emoji;
    })
);

document.querySelectorAll(".filter-btn").forEach((btn) =>
    btn.addEventListener("click", () => {
        document.querySelectorAll(".filter-btn").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        currentFilter = btn.dataset.filter;
        renderHabits();
    })
);

async function getQuote() {
    const textEl = document.getElementById("quoteText");
    const authorEl = document.getElementById("quoteAuthor");
    const fallback = [
        { quote: "Great things are done by a series of small things brought together.", author: "Vincent van Gogh" },
        { quote: "It always seems impossible until it's done.", author: "Nelson Mandela" },
        { quote: "The secret of getting ahead is getting started.", author: "Mark Twain" }
    ];
    try {
        const res = await fetch("https://dummyjson.com/quotes/random");
        if (!res.ok) throw new Error();
        const data = await res.json();
        textEl.textContent = data.quote;
        authorEl.textContent = `- ${data.author}`;
    } catch {
        const q = fallback[Math.floor(Math.random() * fallback.length)];
        textEl.textContent = q.quote;
        authorEl.textContent = `- ${q.author}`;
    }
}

loadHabits();
renderHabits();
getQuote();