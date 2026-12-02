# 🌍 Kosovo Explorer Quiz

A colourful geography quiz about Kosovo for kids (up to 9th grade).

## ▶️ How to start

1. Double-click **`start.bat`**.
2. The quiz opens in your browser at http://127.0.0.1:8000.
3. Keep the black window open while playing. Close it (or press `Ctrl+C`) to stop.

The scores are saved in **`data/results.json`**, and the leaderboard is built from that file.

> No Python? You can still open `public/index.html` directly.
> The quiz works the same, but scores are only saved in that browser.

## 🎮 Features

- Register your name, then press **Start Quiz** (3-2-1-GO countdown)
- **20 questions** with answers A, B, C and D, and a **20-second timer** for each one
- Green ✓ for a correct answer and red ✗ for a wrong one, with confetti and sounds
- A "💡 Did you know?" fact after every question
- Progress bar 🚀, score ⭐ and a 🔥 streak counter
- Results page with stars, your time, your best streak and a review of every answer
- **Play Again** gives you new questions: 51 questions in the bank, and the ones you've seen least come first. The A–D order is shuffled every time.
- **Leaderboard** (top 10): most correct answers wins, and the faster time breaks a tie. Each player appears once, with their best game.
- Keyboard: `A` `B` `C` `D` (or `1`–`4`) to answer, `Enter` for the next question
- 🔊 / 🔇 sound button, works on phones and tablets

## 🛠️ Options

```
py server.py --port 9000      # use another port
py server.py --host 0.0.0.0   # let other computers on the same Wi-Fi play
py server.py --no-browser     # don't open the browser
```

To clear the leaderboard, replace the contents of `data/results.json` with `{"results": []}`.

## ✏️ Adding questions

Open `public/js/questions.js`. Each question has a unique `id`, and the **correct answer must be first** in `options`. The game shuffles the answers itself.

## 📁 Files

```
start.bat            double-click to play
server.py            small server (Python standard library only)
data/results.json    saved scores
public/index.html    the page
public/css/style.css design and animations
public/js/app.js     quiz logic
public/js/questions.js  question bank
public/js/storage.js    saving and the leaderboard
public/js/sound.js      sound effects (generated, no files needed)
public/js/confetti.js   confetti 🎉
```
