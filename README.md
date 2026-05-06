# AGENT CLI

AGENT CLI is a terminal-first conversational assistant for command-line workflows, utility lookups, and simple website generation tasks.

## Demo Video

Watch the walkthrough here: https://youtu.be/HBGa8kORZP8

## Features

- Natural-language chat in the terminal
- Structured agent flow: START -> THINK -> TOOL -> OBSERVE -> OUTPUT
- Built-in utilities for:
  - Weather lookup
  - GitHub profile lookup
  - Command execution
- Website generation that writes real HTML, CSS, and JavaScript files, then opens the result in the browser

## Requirements

- Node.js 18 or newer

## Terminal Commands

Run these commands from the project root in a terminal:

```bash
npm install
npm start
npm run demo
```

If you prefer the direct Node entrypoints, you can also run:

```bash
node src/index.js
node src/demo.js
```

## Optional AI Configuration

For full open-domain conversational responses, create a `.env` file from `.env.example` and set:

```bash
OPENAI_API_KEY=your_key_here
OPENAI_MODEL=gpt-4o-mini
```

If no API key is provided, the app starts in local assistant mode with command and utility support.

## What You Can Ask

These examples work in terminal/local mode:

- What time is it right now?
- What date is it today?
- What is the weather in Delhi?
- What is (45*7)-10?
- Open the generated website

## Generated Output

Website files are written to:

- `output/scaler-clone/index.html`
- `output/scaler-clone/styles.css`
- `output/scaler-clone/app.js`

## Troubleshooting

- If the browser does not open, manually open `output/scaler-clone/index.html`.
- If `npm start` exits, confirm dependencies are installed and rerun the command from the project root.
- For full conversational coverage, ensure `OPENAI_API_KEY` is set.
