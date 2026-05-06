import "dotenv/config";
import * as readline from "readline";
import OpenAI from "openai";
import {
  executeCommand,
  generateScalerCloneProject,
  getGithubDetailsAboutUser,
  getTheWeatherOfCity,
  openHtmlInBrowser,
  writeProjectFile,
  OUTPUT_DIR,
} from "./tools.js";

const theme = {
  reset: "\x1b[0m",
  dim: "\x1b[2m",
  cyan: "\x1b[36m",
  green: "\x1b[32m",
  yellow: "\x1b[33m",
  magenta: "\x1b[35m",
  red: "\x1b[31m",
  bright: "\x1b[1m",
};

function paint(color, text) {
  return `${color}${text}${theme.reset}`;
}

function panel(lines = []) {
  return lines.map((line) => `  ${line}`).join("\n");
}

function extractJsonObject(text) {
  const raw = String(text ?? "").trim();
  const fence = raw.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const candidate = fence ? fence[1].trim() : raw;
  const start = candidate.indexOf("{");
  const end = candidate.lastIndexOf("}");
  if (start === -1 || end === -1 || end <= start) {
    throw new Error("No JSON object in model reply.");
  }
  return JSON.parse(candidate.slice(start, end + 1));
}

function toObserveString(result) {
  if (typeof result === "object" && result !== null) {
    try {
      return JSON.stringify(result);
    } catch {
      return String(result);
    }
  }
  return String(result);
}

const tool_map = {
  getTheWeatherOfCity,
  getGithubDetailsAboutUser,
  executeCommand,
  writeProjectFile,
  openHtmlInBrowser,
  generateScalerCloneProject,
};

async function invokeTool(name, rawArgs) {
  const fn = tool_map[name];
  if (!fn) return { ok: false, text: "This tool is not available" };

  try {
    if (name === "getTheWeatherOfCity" || name === "getGithubDetailsAboutUser") {
      return { ok: true, text: toObserveString(await fn(String(rawArgs ?? "").trim())) };
    }
    if (name === "executeCommand") {
      return { ok: true, text: await fn(String(rawArgs ?? "")) };
    }
    if (name === "writeProjectFile" || name === "openHtmlInBrowser") {
      let obj;
      try {
        obj = typeof rawArgs === "string" ? JSON.parse(rawArgs) : rawArgs;
      } catch {
        return { ok: false, text: 'Invalid JSON for tool_args. Use {"path":"...","content":"..."} or {"path":"index.html"}' };
      }
      const path = obj?.path ?? obj?.relativePath ?? "";
      if (name === "writeProjectFile") {
        const text = await writeProjectFile(path, obj?.content ?? "");
        return { ok: true, text };
      }
      return { ok: true, text: await openHtmlInBrowser(path || "index.html") };
    }
    if (name === "generateScalerCloneProject") {
      return { ok: true, text: await generateScalerCloneProject() };
    }
    return { ok: true, text: await fn(rawArgs) };
  } catch (e) {
    return { ok: false, text: e?.message ?? String(e) };
  }
}

function buildSystemPrompt() {
  const out = OUTPUT_DIR.replace(/\\/g, "/");
  return `
You are a terminal workspace assistant that works on START, THINK, TOOL, OBSERVE, and OUTPUT steps.
Break the user's request into smaller steps. Multiple THINK steps are required before OUTPUT.
Respond with exactly ONE JSON object per assistant message — no markdown, no extra text.

Default behavior:
- Be a general conversational assistant for normal Q&A (math, explanations, writing help, coding help, brainstorming, etc.).
- For normal Q&A, answer directly with OUTPUT and avoid tools unless a tool is clearly needed.

Special capability: cloning the **Scaler Academy** marketing-style landing page.
Only when the user explicitly asks to build/clone/open the Scaler site:
- Produce a working **HTML** file plus separate **CSS** and **JavaScript** files (multiple writeProjectFile TOOL calls; never one giant step).
- If the task is specifically to clone Scaler, you may use generateScalerCloneProject to write the complete page in one tool step after a few THINK steps.
- Sections required: **header** (logo + nav + CTAs), **hero** (headline + subcopy + CTAs), **footer** (links columns + bottom line).
- Visual style: light background like Scaler, dark text, vivid blue accents, clean typography.
- Working directory for files: ${out}
- After all files exist, call openHtmlInBrowser once with {"path":"index.html"}
- Finish with OUTPUT summarizing paths and confirming the browser was opened.

Tools:
1. getTheWeatherOfCity(cityname: string)
2. getGithubDetailsAboutUser(username: string)
3. executeCommand(cmd: string)
4. writeProjectFile — tool_args MUST be a JSON STRING: {"path":"index.html","content":"<full file>"}. Paths relative to scaler-clone, no "..".
5. openHtmlInBrowser — tool_args JSON STRING: {"path":"index.html"}
6. generateScalerCloneProject — no args needed; writes the complete demo page files.

Rules:
1. Follow the JSON format only.
2. One step per message; wait for OBSERVE before the next TOOL.
3. Do several THINK steps before any substantive TOOL and before OUTPUT.

Output shape:
{ "step": "START" | "THINK" | "TOOL" | "OUTPUT", "content": "string", "tool_name": "string", "tool_args": "string" }

Never emit step "OBSERVE" as assistant — the developer message provides OBSERVE.
`.trim();
}

async function promptLine() {
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  return new Promise((res) => {
    rl.question(`\n${paint(theme.cyan, "workspace")} ${paint(theme.dim, "> ")}`, (line) => {
      rl.close();
      res(line);
    });
  });
}

function printStep(step, content, extra = "") {
  const headerColor =
    step === "START"
      ? theme.magenta
      : step === "THINK"
        ? theme.yellow
        : step === "TOOL"
          ? theme.cyan
          : step === "OUTPUT"
            ? theme.green
            : theme.red;

  const header = extra ? `${paint(headerColor, `[${step}]`)} ${extra}` : paint(headerColor, `[${step}]`);
  console.log(`\n${header}`);
  if (content) {
    console.log(panel([content]));
  }
}

function parseLocalIntent(input) {
  const text = String(input ?? "").trim();
  const lower = text.toLowerCase();

  if (!text) return { type: "empty" };
  if (/^(hi|hello|hey|yo|hola|namaste)\b/i.test(text)) return { type: "greet" };
  if (/\b(help|commands|options|what can you do)\b/i.test(lower)) return { type: "help" };
  if (/\bwhat\s+time\s+is\s+it\b|\bcurrent\s+time\b|\btell\s+me\s+the\s+time\b/i.test(lower)) return { type: "time" };
  if (/\bwhat\s+date\s+is\s+it\b|\btoday'?s\s+date\b|\bcurrent\s+date\b|\btell\s+me\s+the\s+date\b/i.test(lower)) return { type: "date" };
  const weatherMatch = lower.match(/(?:weather\s+(?:in|of)\s+|weather\s+for\s+)([a-zA-Z\s-]+)/i);
  if (weatherMatch?.[1]) return { type: "weather", city: weatherMatch[1].trim() };
  const githubMatch = lower.match(/(?:github\s+(?:profile\s+)?(?:for\s+)?|show\s+github\s+for\s+)([a-zA-Z0-9-]+)/i);
  if (githubMatch?.[1]) return { type: "github", username: githubMatch[1].trim() };
  if (/\b(weather|github|tool|tools)\b/i.test(lower)) return { type: "capability" };
  if (/\b(generate|build|create|clone|make)\b/.test(lower) && /\b(website|landing|page|html)\b/.test(lower)) {
    return { type: "generate" };
  }
  if (/\b(open|show)\b/.test(lower) && /\b(page|website|html|site)\b/.test(lower)) {
    return { type: "open" };
  }
  if (/\b(thank|thanks)\b/.test(lower)) return { type: "thanks" };
  if (isMathQuestion(text)) return { type: "math", expression: extractMathExpression(text) };

  return { type: "chat" };
}

function extractMathExpression(input) {
  const raw = String(input ?? "").toLowerCase().trim();
  const cleaned = raw
    .replace(/^what is\s+/i, "")
    .replace(/^calculate\s+/i, "")
    .replace(/^solve\s+/i, "")
    .replace(/\?+$/g, "")
    .replace(/\^/g, "**")
    .trim();
  return cleaned;
}

function isMathQuestion(input) {
  const expr = extractMathExpression(input);
  if (!expr) return false;
  return /^[0-9+\-*/().%\s*]+$/.test(expr) && /[0-9]/.test(expr);
}

function evaluateMathExpression(expression) {
  const expr = String(expression ?? "").trim();
  if (!expr) return null;
  if (!/^[0-9+\-*/().%\s*]+$/.test(expr)) return null;

  try {
    const result = Function(`"use strict"; return (${expr});`)();
    if (typeof result !== "number" || !Number.isFinite(result)) return null;
    return result;
  } catch {
    return null;
  }
}

function shouldAllowSiteActions(input) {
  const intent = parseLocalIntent(input);
  return intent.type === "generate" || intent.type === "open";
}

async function runLocalDemoTurn(input) {
  const intent = parseLocalIntent(input);

  if (intent.type === "greet") {
    console.log(`\n${paint(theme.green, "[assistant]")} Hi! I am ready. Ask me anything.`);
    return;
  }

  if (intent.type === "help" || intent.type === "capability") {
    console.log(`\n${paint(theme.green, "[assistant]")} Here are some things you can ask me:`);
    console.log(
      panel([
        "- What time is it right now?",
        "- What date is it today?",
        "- What is the weather in Delhi?",
        "- Show GitHub profile for torvalds",
        "- What is (45*7)-10?",
        "- Build a landing page with header, hero, and footer",
        "",
        "You can also ask to open the generated website.",
      ])
    );
    return;
  }

  if (intent.type === "time") {
    console.log(`\n${paint(theme.green, "[assistant]")} The current time is ${new Date().toLocaleTimeString()}.`);
    return;
  }

  if (intent.type === "date") {
    console.log(`\n${paint(theme.green, "[assistant]")} Today's date is ${new Date().toLocaleDateString()}.`);
    return;
  }

  if (intent.type === "weather") {
    try {
      const result = await getTheWeatherOfCity(intent.city);
      console.log(`\n${paint(theme.green, "[assistant]")} ${result}`);
    } catch (error) {
      console.log(`\n${paint(theme.red, "[assistant]")} I could not fetch weather right now. Please check your internet and try again.`);
      console.log(panel([`Details: ${error?.message ?? error}`]));
    }
    return;
  }

  if (intent.type === "github") {
    try {
      const profile = await getGithubDetailsAboutUser(intent.username);
      console.log(`\n${paint(theme.green, "[assistant]")} ${toObserveString(profile)}`);
    } catch (error) {
      console.log(`\n${paint(theme.red, "[assistant]")} I could not fetch GitHub details right now.`);
      console.log(panel([`Details: ${error?.message ?? error}`]));
    }
    return;
  }

  if (intent.type === "generate") {
    console.log(`\n${paint(theme.cyan, "[agent]")} Building a polished landing page.`);
    await generateScalerCloneProject();
    await openHtmlInBrowser("index.html");
    console.log(`\n${paint(theme.green, "[assistant]")} Done. I generated and opened the page in your browser.`);
    return;
  }

  if (intent.type === "open") {
    await openHtmlInBrowser("index.html");
    console.log(`\n${paint(theme.green, "[assistant]")} Opened output/scaler-clone/index.html in your browser.`);
    return;
  }

  if (intent.type === "thanks") {
    console.log(`\n${paint(theme.green, "[assistant]")} You are welcome. I am here if you need anything else.`);
    return;
  }

  if (intent.type === "math") {
    const answer = evaluateMathExpression(intent.expression);
    if (answer === null) {
      console.log(`\n${paint(theme.green, "[assistant]")} I could not evaluate that math expression.`);
      console.log(panel(["Try examples: 45*7, (18+2)/5, 2^10"]));
      return;
    }

    console.log(`\n${paint(theme.green, "[assistant]")} ${intent.expression} = ${answer}`);
    return;
  }

  console.log(`\n${paint(theme.green, "[assistant]")} I can help with quick queries locally.`);
  console.log(
    panel([
      "For full open-domain answers, add OPENAI_API_KEY in .env and restart.",
      "Try questions like: What time is it? What is the weather in Delhi?",
    ])
  );
}

async function runOneTurn(messages, client, options = {}) {
  const model = process.env.OPENAI_MODEL || "gpt-4o-mini";
  const maxSteps = 120;
  const allowSiteActions = Boolean(options.allowSiteActions);

  for (let stepIndex = 0; stepIndex < maxSteps; stepIndex++) {
    const response = await client.chat.completions.create({
      model,
      messages,
      temperature: 0.35,
    });

    const raw = response.choices[0]?.message?.content ?? "";
    let parsed;
    try {
      parsed = extractJsonObject(raw);
    } catch {
      console.log("\n[Invalid JSON from model]\n");
      messages.push({
        role: "user",
        content: "Reply again with ONLY one valid JSON object matching the required schema.",
      });
      continue;
    }

    messages.push({ role: "assistant", content: JSON.stringify(parsed) });

    const step = parsed.step;
    const content = parsed.content ?? "";

    if (step === "START") {
      printStep("START", content || "Initializing the turn.");
    } else if (step === "THINK") {
      printStep("THINK", content || "Reviewing the next action.");
    } else if (step === "TOOL") {
      printStep("TOOL", content || `Calling ${parsed.tool_name}.`, paint(theme.dim, parsed.tool_name || "unknown"));

      const name = parsed.tool_name;
      const args = parsed.tool_args ?? "";
      const isSiteTool = name === "writeProjectFile" || name === "openHtmlInBrowser" || name === "generateScalerCloneProject";

      if (!allowSiteActions && isSiteTool) {
        messages.push({
          role: "developer",
          content: JSON.stringify({
            step: "OBSERVE",
            content:
              "Blocked: website generation/opening tools are allowed only when the user explicitly asks to build or open the website in this turn.",
          }),
        });
        continue;
      }

      if (!tool_map[name]) {
        messages.push({
          role: "developer",
          content: JSON.stringify({
            step: "OBSERVE",
            content: "This tool is not available",
          }),
        });
      } else {
        const { ok, text } = await invokeTool(name, args);
        messages.push({
          role: "developer",
          content: JSON.stringify({
            step: "OBSERVE",
            content: ok ? text : text,
          }),
        });
      }
    } else if (step === "OUTPUT") {
      printStep("OUTPUT", content || "Turn complete.");
      return;
    } else {
      console.log(`\n${paint(theme.red, "[ERROR]")} Unknown step.`);
      messages.push({
        role: "user",
        content: `Invalid step "${step}". Use START, THINK, TOOL, or OUTPUT only.`,
      });
    }
  }
  console.error("Stopped: exceeded max steps for this message.");
}

async function main() {
  if (!process.env.OPENAI_API_KEY) {
    console.log(
      [
        paint(theme.yellow, "[warning]"),
        "OPENAI_API_KEY is not set. Starting in local assistant mode.",
        "Ask anything in normal conversational language.",
      ].join(" ")
    );

    for (;;) {
      const line = (await promptLine()).trim();
      if (!line) {
        console.log("Bye.");
        break;
      }

      try {
        await runLocalDemoTurn(line);
      } catch (error) {
        console.log(`\n${paint(theme.red, "[assistant]")} Something went wrong while handling your request.`);
        console.log(panel([`Details: ${error?.message ?? error}`]));
      }
    }

    return;
  }

  const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
  const model = process.env.OPENAI_MODEL || "gpt-4o-mini";

  console.log(
    [
      paint(`${theme.bright}${theme.cyan}`, "AGENT CLI"),
      paint(theme.dim, "workspace conversation runner"),
      "",
      panel([
        `${paint(theme.green, "model")}: ${model}`,
        `${paint(theme.green, "output")}: ${OUTPUT_DIR.replace(/\\/g, "/")}`,
        `${paint(theme.green, "exit")}: press Enter on an empty prompt`,
      ]),
    ].join("\n")
  );

  /** @type {import("openai").Chat.ChatCompletionMessageParam[]} */
  const messages = [{ role: "system", content: buildSystemPrompt() }];

  for (;;) {
    const line = (await promptLine()).trim();
    if (!line) {
      console.log("Bye.");
      break;
    }
    messages.push({ role: "user", content: line });
    try {
      const allowSiteActions = shouldAllowSiteActions(line);
      await runOneTurn(messages, client, { allowSiteActions });
    } catch (e) {
      console.error(`\n${paint(theme.red, "[error]")}`, e?.message ?? e);
    }
  }
}

main();
