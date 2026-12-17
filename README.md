# Habitly - CodGen Week 3

A simple habit tracker made with HTML, CSS, and vanilla JavaScript.

## Files
- `index.html` - page structure
- `style.css` - page design, weekly chart styling, and responsive layout
- `script.js` - habit CRUD, streak calculation, weekly chart, filters, localStorage, and daily quote

## How to run
1. Keep all three files in the same folder.
2. Open this folder in VS Code.
3. Open `index.html` with Live Server.

## Features
- Add a habit and choose an emoji
- Complete or undo a habit for today
- Delete a habit after confirmation
- Real streak counting for each habit (resets on a missed day)
- Weekly progress bar chart (last 7 days) with today highlighted
- Live summary stats: Done Today, Best Streak, and This Week completion rate
- Filter habits by All, Done Today, and Pending (stays applied after updates)
- Save habits automatically with `localStorage`
- Daily quote with a fallback if the internet request fails

Habit data is saved locally in your browser. The daily quote requires an internet connection.