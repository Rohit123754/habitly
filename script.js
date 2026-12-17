// Default habits for first-time users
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

// Helper to get a date in YYYY-MM-DD format (local time, not UTC)
function getDateString(daysAgo = 0) {
    const date = new Date();
    date.setDate(date.getDate() - daysAgo);
    return date.toLocaleDateString("en-CA");
}

const today = getDateString(0);

// Returns the last 7 days as an array of date strings (oldest to today)
function getLastSevenDays() {
    const days = [];
    for (let i = 6; i >= 0; i--) {
        days.push(getDateString(i));
    }
    return days;
}

// Show today's date in the header
document.getElementById("todayDate").textContent = new Date().toLocaleDateString("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric"
});

// Escape special characters so user input can't break the HTML
function safeText(text) {
    return text.replace(/[&<>"']/g, function (char) {
        const replacements = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        };
        return replacements[char];
    });
}

// Show feedback message below the form
function showMessage(message) {
    document.getElementById("message").textContent = message;
}

// Load habits from localStorage, or fall back to defaults if empty/corrupted
function loadHabits() {
    try {
        const saved = localStorage.getItem("habitlyHabits");
        if (saved) {
            const parsed = JSON.parse(saved);
            if (Array.isArray(parsed)) {
                habits = parsed.map(function (habit) {
                    return {
                        ...habit,
                        completedDates: Array.isArray(habit.completedDates) ? habit.completedDates : []
                    };
                });
                return;
            }
        }
    } catch (error) {
        // If localStorage fails or has invalid JSON, start with default habits
    }

    habits = defaultHabits.map(function (habit) {
        return { ...habit, completedDates: [] };
    });
}

// Save current habits array to localStorage
function saveHabits() {
    try {
        localStorage.setItem("habitlyHabits", JSON.stringify(habits));
    } catch (error) {
        showMessage("Could not save your habits. Please check browser storage.");
    }
}

// Count consecutive days completed (if today isn't done yet, check from yesterday)
function calculateStreak(completedDates) {
    let streak = 0;
    let daysAgo = completedDates.includes(today) ? 0 : 1;

    while (completedDates.includes(getDateString(daysAgo))) {
        streak++;
        daysAgo++;
    }

    return streak;
}

// Update the 3 summary cards at the top
function updateSummary() {
    const doneTodayCount = habits.filter(function (habit) {
        return habit.completedDates.includes(today);
    }).length;

    let bestStreak = 0;
    habits.forEach(function (habit) {
        const current = calculateStreak(habit.completedDates);
        if (current > bestStreak) {
            bestStreak = current;
        }
    });

    const lastSevenDays = getLastSevenDays();
    let totalDone = 0;

    habits.forEach(function (habit) {
        habit.completedDates.forEach(function (date) {
            if (lastSevenDays.includes(date)) {
                totalDone++;
            }
        });
    });

    const totalPossible = habits.length * 7;
    const weekPercent = totalPossible === 0 ? 0 : Math.round((totalDone / totalPossible) * 100);

    document.getElementById("doneToday").textContent = doneTodayCount + "/" + habits.length;
    document.getElementById("bestStreak").textContent = bestStreak + " Days";
    document.getElementById("thisWeek").textContent = weekPercent + "%";
}

// Draw the 7-day progress bar chart
function updateWeeklyChart() {
    const chart = document.getElementById("weeklyChart");
    const lastSevenDays = getLastSevenDays();

    const barsHTML = lastSevenDays.map(function (date) {
        const completedCount = habits.filter(function (habit) {
            return habit.completedDates.includes(date);
        }).length;

        const percent = habits.length === 0 ? 0 : Math.round((completedCount / habits.length) * 100);
        const dayName = new Date(date + "T00:00:00").toLocaleDateString("en-IN", { weekday: "short" });
        const todayClass = date === today ? " today" : "";

        return `
            <div class="chart-item${todayClass}">
                <span class="chart-value">${percent}%</span>
                <div class="chart-bar">
                    <div class="bar-fill" style="height: ${percent}%"></div>
                </div>
                <span class="chart-label">${dayName}</span>
            </div>
        `;
    }).join("");

    chart.innerHTML = barsHTML;
}

// Render habit cards based on the active filter
function renderHabits() {
    const habitList = document.getElementById("habitList");
    const emptyMessage = document.getElementById("emptyMessage");

    const filteredHabits = habits.filter(function (habit) {
        const isDone = habit.completedDates.includes(today);
        if (currentFilter === "done") return isDone;
        if (currentFilter === "pending") return !isDone;
        return true;
    });

    habitList.innerHTML = filteredHabits.map(function (habit) {
        const isDone = habit.completedDates.includes(today);
        const streak = calculateStreak(habit.completedDates);

        return `
            <div class="habit-card">
                <h3>${habit.emoji} ${safeText(habit.name)}</h3>
                <p>🔥 Streak: ${streak} days</p>
                <p>${isDone ? "Completed today!" : "Keep going. You can do it!"}</p>
                <button class="${isDone ? "completed" : ""}" onclick="toggleHabit(${habit.id})">
                    ${isDone ? "Completed" : "Complete"}
                </button>
                <button class="delete-button" onclick="deleteHabit(${habit.id})">
                    Delete
                </button>
            </div>
        `;
    }).join("");

    // Show a helpful message if nothing matches
    if (filteredHabits.length === 0) {
        emptyMessage.textContent = habits.length === 0
            ? "No habits yet. Add your first habit above!"
            : "No habits found in this filter.";
    } else {
        emptyMessage.textContent = "";
    }

    updateSummary();
    updateWeeklyChart();
}

// Toggle today's completion status for a habit
function toggleHabit(id) {
    const habit = habits.find(function (item) {
        return item.id === id;
    });
    if (!habit) return;

    if (habit.completedDates.includes(today)) {
        habit.completedDates = habit.completedDates.filter(function (date) {
            return date !== today;
        });
    } else {
        habit.completedDates.push(today);
    }

    saveHabits();
    renderHabits();
}

// Delete a habit after asking for confirmation
function deleteHabit(id) {
    if (!confirm("Are you sure you want to delete this habit?")) return;

    habits = habits.filter(function (habit) {
        return habit.id !== id;
    });

    saveHabits();
    renderHabits();
}

// Handle adding a new habit
document.getElementById("habitForm").addEventListener("submit", function (event) {
    event.preventDefault();

    const input = document.getElementById("habitInput");
    const name = input.value.trim();

    if (name === "") {
        showMessage("Please enter a habit name.");
        return;
    }

    const alreadyExists = habits.some(function (habit) {
        return habit.name.toLowerCase() === name.toLowerCase();
    });

    if (alreadyExists) {
        showMessage("This habit already exists.");
        return;
    }

    habits.push({
        id: Date.now(),
        name: name,
        emoji: selectedEmoji,
        completedDates: []
    });

    saveHabits();
    renderHabits();
    input.value = "";
    showMessage("Habit added successfully!");
});

// Emoji picker buttons
const emojiButtons = document.querySelectorAll(".emoji");
emojiButtons.forEach(function (button) {
    button.addEventListener("click", function () {
        emojiButtons.forEach(function (btn) {
            btn.classList.remove("selected");
        });
        button.classList.add("selected");
        selectedEmoji = button.dataset.emoji;
    });
});

// Filter buttons (All, Done Today, Pending)
const filterButtons = document.querySelectorAll(".filter-btn");
filterButtons.forEach(function (button) {
    button.addEventListener("click", function () {
        filterButtons.forEach(function (btn) {
            btn.classList.remove("active");
        });
        button.classList.add("active");
        currentFilter = button.dataset.filter;
        renderHabits();
    });
});

// Fetch a random daily quote, with local fallbacks if offline
async function getQuote() {
    const quoteText = document.getElementById("quoteText");
    const quoteAuthor = document.getElementById("quoteAuthor");

    const fallbackQuotes = [
        {
            quote: "Great things are done by a series of small things brought together.",
            author: "Vincent van Gogh"
        },
        {
            quote: "It always seems impossible until it's done.",
            author: "Nelson Mandela"
        },
        {
            quote: "The secret of getting ahead is getting started.",
            author: "Mark Twain"
        }
    ];

    try {
        const response = await fetch("https://dummyjson.com/quotes/random");
        if (!response.ok) {
            throw new Error("Quote API request failed");
        }
        const data = await response.json();
        quoteText.textContent = data.quote;
        quoteAuthor.textContent = "- " + data.author;
    } catch (error) {
        const randomIndex = Math.floor(Math.random() * fallbackQuotes.length);
        const fallback = fallbackQuotes[randomIndex];
        quoteText.textContent = fallback.quote;
        quoteAuthor.textContent = "- " + fallback.author;
    }
}

// Start the app
loadHabits();
renderHabits();
getQuote();