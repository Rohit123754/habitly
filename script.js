// Default habits for a new user
const defaultHabits = [
    { id: 1, name: "Read Books", emoji: "📚", completedDates: [] },
    { id: 2, name: "Drink Water", emoji: "💧", completedDates: [] },
    { id: 3, name: "Exercise", emoji: "🏃", completedDates: [] },
    { id: 4, name: "Meditation", emoji: "🧘", completedDates: [] },
    { id: 5, name: "Practice Coding", emoji: "💻", completedDates: [] }
];

let habits = [];
let selectedEmoji = "📚";
const today = new Date().toLocaleDateString("en-CA");

document.getElementById("todayDate").textContent = new Date().toLocaleDateString("en-IN", {
    weekday: "long", day: "numeric", month: "long", year: "numeric"
});

// Load saved habits from localStorage
function loadHabits() {
    try {
        const savedHabits = localStorage.getItem("habitlyHabits");
        if (savedHabits) {
            habits = JSON.parse(savedHabits);
            if (!Array.isArray(habits)) habits = defaultHabits;
        } else {
            habits = defaultHabits;
        }
    } catch (error) {
        habits = defaultHabits;
    }
}

// Save habits in localStorage
function saveHabits() {
    try {
        localStorage.setItem("habitlyHabits", JSON.stringify(habits));
    } catch (error) {
        showMessage("Could not save your habits. Please check browser storage.");
    }
}

// Keep habit names safe when showing them on the page
function safeText(text) {
    return text.replace(/[&<>"']/g, function (character) {
        return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;" }[character];
    });
}

// Create and show all habit cards
function renderHabits() {
    const habitList = document.getElementById("habitList");
    const emptyMessage = document.getElementById("emptyMessage");
    let cards = "";

    habits.forEach(function (habit) {
        const isDone = habit.completedDates.includes(today);
        cards += `
            <div class="habit-card">
                <h3>${habit.emoji} ${safeText(habit.name)}</h3>
                <p>${isDone ? "Completed today!" : "Keep going. You can do it!"}</p>
                <button class="${isDone ? "completed" : ""}" onclick="toggleHabit(${habit.id})">
                    ${isDone ? "Completed" : "Complete"}
                </button>
                <button class="delete-button" onclick="deleteHabit(${habit.id})">Delete</button>
            </div>
        `;
    });

    habitList.innerHTML = cards;
    emptyMessage.textContent = habits.length === 0 ? "No habits yet. Add your first habit above!" : "";
    updateSummary();
}

// Update the completed habits count
function updateSummary() {
    let doneCount = 0;
    habits.forEach(function (habit) {
        if (habit.completedDates.includes(today)) doneCount++;
    });
    document.getElementById("doneToday").textContent = doneCount + "/" + habits.length;
}

function showMessage(message) {
    document.getElementById("message").textContent = message;
}

// Add a new habit. The form also works when Enter is pressed.
document.getElementById("habitForm").addEventListener("submit", function (event) {
    event.preventDefault();
    const habitInput = document.getElementById("habitInput");
    const habitName = habitInput.value.trim();

    if (habitName === "") {
        showMessage("Please enter a habit name.");
        return;
    }

    const alreadyExists = habits.some(function (habit) {
        return habit.name.toLowerCase() === habitName.toLowerCase();
    });

    if (alreadyExists) {
        showMessage("This habit already exists.");
        return;
    }

    habits.push({ id: Date.now(), name: habitName, emoji: selectedEmoji, completedDates: [] });
    saveHabits();
    renderHabits();
    habitInput.value = "";
    showMessage("Habit added successfully!");
});

// Choose an emoji for the new habit
const emojiButtons = document.querySelectorAll(".emoji");
emojiButtons.forEach(function (button) {
    button.addEventListener("click", function () {
        emojiButtons.forEach(function (item) { item.classList.remove("selected"); });
        button.classList.add("selected");
        selectedEmoji = button.dataset.emoji;
    });
});

// Complete or undo today's habit
function toggleHabit(id) {
    const habit = habits.find(function (item) { return item.id === id; });
    if (habit.completedDates.includes(today)) {
        habit.completedDates = habit.completedDates.filter(function (date) { return date !== today; });
    } else {
        habit.completedDates.push(today);
    }
    saveHabits();
    renderHabits();
}

// Delete a habit after asking for confirmation
function deleteHabit(id) {
    if (confirm("Are you sure you want to delete this habit?")) {
        habits = habits.filter(function (habit) { return habit.id !== id; });
        saveHabits();
        renderHabits();
    }
}

// Get a random quote. Show a local quote if the request fails.
async function getQuote() {
    const quoteText = document.getElementById("quoteText");
    const quoteAuthor = document.getElementById("quoteAuthor");
    quoteText.textContent = "Loading...";

    const fallbackQuotes = [
        { quote: "Great things are done by a series of small things brought together.", author: "Vincent van Gogh" },
        { quote: "It always seems impossible until it's done.", author: "Nelson Mandela" },
        { quote: "The secret of getting ahead is getting started.", author: "Mark Twain" }
    ];

    try {
        const response = await fetch("https://dummyjson.com/quotes/random");
        if (!response.ok) throw new Error("Could not load quote");
        const data = await response.json();
        quoteText.textContent = data.quote;
        quoteAuthor.textContent = "- " + data.author;
    } catch (error) {
        const quote = fallbackQuotes[Math.floor(Math.random() * fallbackQuotes.length)];
        quoteText.textContent = quote.quote;
        quoteAuthor.textContent = "- " + quote.author;
    }
}

// Start the app
loadHabits();
renderHabits();
getQuote();
