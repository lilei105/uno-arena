# UNO Arena

A browser-based UNO-inspired card game with a 3D table, animated turns, AI opponents, sound effects, and voice callouts.

## Features

- Play against 1 to 7 AI opponents
- Three AI difficulty levels: Easy, Normal, and Hard
- Spectator mode where your seat is controlled by a Hard AI
- Random AI names and visible AI difficulty badges
- 3D-style table layout with animated play and draw effects
- UNO call and challenge mechanics
- Optional sound effects and replaceable `.wav` voice announcements
- Runs as a static web page with no build step

## How To Run

Open `index.html` directly in a browser, or serve the folder locally:

```bash
python -m http.server 4173
```

Then open:

```text
http://127.0.0.1:4173/index.html
```

## Project Structure

```text
index.html   Main UI markup
styles.css   3D table, cards, layout, and animations
app.js       Game rules, AI logic, audio, voice, and interactions
assets/voice Replaceable voice cue .wav files
```

## Notes

This is a fan-made web game inspired by UNO mechanics. It does not use official UNO artwork or branding assets.
