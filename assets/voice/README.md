# Voice Cue Files

UNO Arena plays local `.wav` files from this folder for voice announcements.

You can replace any file with your own recording as long as the file name stays the same.

Recommended format:

- `.wav`
- Short clips, ideally under 2 seconds
- Normalized volume
- No long silence at the beginning

## Cue Map

| File | Event |
| --- | --- |
| `start_1.wav`, `start_2.wav` | Normal game start |
| `spectator_start.wav` | Spectator mode start |
| `your_turn_1.wav`, `your_turn_2.wav`, `your_turn_3.wav` | Player turn begins |
| `uno_1.wav`, `uno_2.wav` | Player presses UNO |
| `player_uno.wav` | Player successfully called UNO |
| `ai_uno.wav` | AI calls UNO |
| `uno_reminder.wav` | Reminder before playing down to one card |
| `penalty_1.wav`, `penalty_2.wav` | UNO penalty |
| `challenge_prompt.wav` | AI forgot UNO and can be challenged |
| `challenge_success.wav` | UNO challenge succeeded |
| `challenge_missed.wav` | Challenge chance was missed |
| `challenge_timeout.wav` | Challenge window expired |
| `draw_1.wav`, `draw_2.wav` | Player draws a card |
| `draw_two.wav` | +2 effect |
| `draw_four.wav` | +4 effect |
| `skip.wav` | Skip effect |
| `reverse.wav` | Reverse effect |
| `color_change.wav` | AI changes color |
| `color_red.wav`, `color_yellow.wav`, `color_green.wav`, `color_blue.wav` | Player chooses a color |
| `toggle_on.wav` | Sound is enabled |
| `win_1.wav`, `win_2.wav` | Player wins |
| `lose_1.wav`, `lose_2.wav` | AI wins |
