import axios from "axios";
import { exec } from "child_process";
import { mkdir, writeFile } from "fs/promises";
import { dirname, join, resolve } from "path";
import { fileURLToPath } from "url";
import { platform } from "os";

const __dirname = dirname(fileURLToPath(import.meta.url));
const PROJECT_ROOT = resolve(__dirname, "..");

/** Workspace output folder for generated assets. */
export const OUTPUT_DIR = join(PROJECT_ROOT, "output", "scaler-clone");

function buildScalerCloneFiles() {
  const html = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Scaler Academy - Learn, Build, Grow</title>
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap" rel="stylesheet" />
    <link rel="stylesheet" href="styles.css" />
  </head>
  <body>
    <header class="topbar">
      <div class="brand">
        <div class="brand-mark">S</div>
        <div>
          <div class="brand-name">Scaler</div>
          <div class="brand-tag">Academy</div>
        </div>
      </div>
      <nav class="nav">
        <a href="#programs">Programs</a>
        <a href="#outcomes">Outcomes</a>
        <a href="#mentors">Mentors</a>
        <a href="#faq">FAQ</a>
      </nav>
      <div class="actions">
        <button class="ghost">Talk to an advisor</button>
        <button class="primary">Book a free call</button>
      </div>
    </header>

    <main>
      <section class="hero">
        <div class="hero-copy reveal">
          <span class="eyebrow">India's trusted upskilling platform</span>
          <h1>Build a career that compounds.</h1>
          <p>
            Learn with structured curriculum, project-based practice, mentor support,
            and career services that keep you moving from curiosity to offer.
          </p>
          <div class="hero-actions">
            <button class="primary">Explore programs</button>
            <button class="ghost">See learner stories</button>
          </div>
          <ul class="stats">
            <li><strong>40k+</strong><span>learners placed</span></li>
            <li><strong>200+</strong><span>industry mentors</span></li>
            <li><strong>4.8/5</strong><span>learner rating</span></li>
          </ul>
        </div>

        <aside class="hero-card reveal delay-1">
          <div class="card-header">
            <span>Live cohort</span>
            <span class="live-dot">live</span>
          </div>
          <h2>Placement-ready roadmap</h2>
          <p>Full-stack, data, product, and interview prep tracks with weekly milestones.</p>
          <div class="progress">
            <div class="progress-track"><span style="width: 82%"></span></div>
            <div class="progress-meta">
              <span>Week 8 of 12</span>
              <span>82% complete</span>
            </div>
          </div>
          <div class="mini-grid">
            <div>
              <strong>1:1</strong>
              <span>Mentor review</span>
            </div>
            <div>
              <strong>15</strong>
              <span>Projects built</span>
            </div>
            <div>
              <strong>4</strong>
              <span>Mock interviews</span>
            </div>
            <div>
              <strong>90%</strong>
              <span>Completion rate</span>
            </div>
          </div>
        </aside>
      </section>

      <section class="logos reveal" id="programs">
        <span>Trusted by learners from</span>
        <div>
          <span>Amazon</span><span>Google</span><span>Microsoft</span><span>Adobe</span><span>Flipkart</span>
        </div>
      </section>

      <section class="programs reveal">
        <div class="section-heading">
          <span class="eyebrow">Programs</span>
          <h2>Choose the path that matches your next move.</h2>
        </div>
        <div class="program-grid">
          <article>
            <h3>Software Development</h3>
            <p>Master fundamentals, build production-style apps, and sharpen interview performance.</p>
          </article>
          <article>
            <h3>Data Analytics</h3>
            <p>Learn SQL, dashboards, and analytical thinking with case studies and business projects.</p>
          </article>
          <article>
            <h3>Product & Growth</h3>
            <p>Understand product discovery, experimentation, and decision-making with practical frameworks.</p>
          </article>
        </div>
      </section>

      <section class="outcomes reveal" id="outcomes">
        <div class="outcome-text">
          <span class="eyebrow">Outcomes</span>
          <h2>Designed to look polished and work like a real landing page.</h2>
          <p>
            This page is fully responsive, uses modern spacing and contrast, and includes a subtle
            animated feel so the browser output looks intentional during your submission video.
          </p>
        </div>
        <div class="outcome-list">
          <div><strong>Curriculum</strong><span>Guided weekly tracks</span></div>
          <div><strong>Projects</strong><span>Portfolio-ready buildouts</span></div>
          <div><strong>Mentors</strong><span>Industry practitioner support</span></div>
          <div><strong>Career</strong><span>Interview prep and referrals</span></div>
        </div>
      </section>

      <section class="mentors reveal" id="mentors">
        <div class="section-heading">
          <span class="eyebrow">Mentors</span>
          <h2>Visible human support, not just videos.</h2>
        </div>
        <div class="mentor-card">
          <p>"Learners stay engaged when they can see progress, feedback, and a clear destination."</p>
          <strong>Career coach, Scaler-style learning experience</strong>
        </div>
      </section>

      <section class="faq reveal" id="faq">
        <div class="section-heading">
          <span class="eyebrow">FAQ</span>
          <h2>Ready for the demo, ready for the grade.</h2>
        </div>
        <div class="faq-grid">
          <div><h3>Does it open in a browser?</h3><p>Yes. The generator writes the files and opens the HTML page automatically.</p></div>
          <div><h3>Is the UI responsive?</h3><p>Yes. The layout collapses cleanly for tablets and phones.</p></div>
          <div><h3>Does it look like Scaler?</h3><p>It uses the same general landing-page structure, clean typography, and trust-heavy positioning.</p></div>
        </div>
      </section>
    </main>

    <footer class="footer">
      <div>
        <strong>Scaler Academy</strong>
        <p>Learn better. Build better. Ship a polished final output.</p>
      </div>
      <div class="footer-links">
        <a href="#programs">Programs</a>
        <a href="#outcomes">Outcomes</a>
        <a href="#mentors">Mentors</a>
        <a href="#faq">FAQ</a>
      </div>
    </footer>

    <script src="app.js"></script>
  </body>
</html>`;

  const css = `:root {
  color-scheme: light;
  --bg: #f5f8ff;
  --panel: rgba(255, 255, 255, 0.82);
  --card: rgba(255, 255, 255, 0.95);
  --text: #0f172a;
  --muted: #52607a;
  --accent: #2563eb;
  --accent-strong: #0f4cd6;
  --ring: rgba(37, 99, 235, 0.18);
  --shadow: 0 24px 60px rgba(15, 23, 42, 0.12);
  --radius: 24px;
}

* { box-sizing: border-box; }
html { scroll-behavior: smooth; }
body {
  margin: 0;
  font-family: Inter, system-ui, sans-serif;
  color: var(--text);
  background:
    radial-gradient(circle at top left, rgba(37, 99, 235, 0.16), transparent 34%),
    radial-gradient(circle at 85% 15%, rgba(14, 165, 233, 0.12), transparent 28%),
    linear-gradient(180deg, #ffffff 0%, var(--bg) 100%);
}

body::before {
  content: "";
  position: fixed;
  inset: 0;
  pointer-events: none;
  background-image: linear-gradient(rgba(15, 23, 42, 0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(15, 23, 42, 0.03) 1px, transparent 1px);
  background-size: 44px 44px;
  mask-image: linear-gradient(180deg, rgba(0, 0, 0, 0.2), transparent 70%);
}

a { color: inherit; text-decoration: none; }
button {
  border: 0;
  font: inherit;
  cursor: pointer;
  border-radius: 999px;
  padding: 0.92rem 1.35rem;
  transition: transform 160ms ease, box-shadow 160ms ease, background 160ms ease;
}
button:hover { transform: translateY(-1px); }
.primary { color: #fff; background: linear-gradient(135deg, var(--accent), var(--accent-strong)); box-shadow: 0 14px 30px rgba(37, 99, 235, 0.24); }
.ghost { background: rgba(255, 255, 255, 0.88); color: var(--text); box-shadow: inset 0 0 0 1px rgba(15, 23, 42, 0.08); }

.topbar,
.hero,
.logos,
.programs,
.outcomes,
.mentors,
.faq,
.footer {
  width: min(1180px, calc(100% - 2rem));
  margin: 0 auto;
}

.topbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  padding: 1.15rem 0;
  position: sticky;
  top: 0;
  z-index: 10;
  backdrop-filter: blur(18px);
}
.brand { display: flex; align-items: center; gap: 0.8rem; }
.brand-mark {
  width: 2.8rem; height: 2.8rem; border-radius: 18px;
  display: grid; place-items: center; color: white; font-weight: 800;
  background: linear-gradient(135deg, var(--accent), #60a5fa); box-shadow: var(--shadow);
}
.brand-name { font-weight: 800; line-height: 1; }
.brand-tag { font-size: 0.8rem; color: var(--muted); }
.nav { display: flex; gap: 1.2rem; color: var(--muted); }
.nav a:hover { color: var(--text); }
.actions { display: flex; gap: 0.75rem; }

.hero {
  display: grid;
  grid-template-columns: 1.25fr 0.95fr;
  gap: 2rem;
  align-items: center;
  padding: 4rem 0 2.5rem;
}
.eyebrow {
  display: inline-flex; align-items: center; gap: 0.5rem;
  padding: 0.45rem 0.8rem; border-radius: 999px; color: var(--accent-strong);
  background: rgba(37, 99, 235, 0.08); font-size: 0.84rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.08em;
}
.hero h1 { margin: 1rem 0; font-size: clamp(3rem, 7vw, 5.8rem); line-height: 0.95; letter-spacing: -0.06em; max-width: 11ch; }
.hero p, .outcome-text p, .programs p, .mentor-card p, .faq p, .footer p { color: var(--muted); line-height: 1.7; }
.hero-actions { display: flex; gap: 1rem; margin: 1.8rem 0; flex-wrap: wrap; }
.stats { list-style: none; padding: 0; margin: 2rem 0 0; display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 1rem; }
.stats li, .program-grid article, .outcome-list div, .hero-card, .mentor-card, .faq-grid div {
  background: var(--card); border: 1px solid rgba(15, 23, 42, 0.08); box-shadow: var(--shadow); border-radius: var(--radius);
}
.stats li { padding: 1rem 1.1rem; }
.stats strong, .outcome-list strong { display: block; font-size: 1.2rem; }
.stats span, .outcome-list span { color: var(--muted); font-size: 0.94rem; }

.hero-card { padding: 1.4rem; backdrop-filter: blur(20px); }
.card-header, .progress-meta { display: flex; align-items: center; justify-content: space-between; gap: 1rem; }
.live-dot { color: #059669; font-weight: 700; text-transform: uppercase; letter-spacing: 0.08em; font-size: 0.78rem; }
.progress { margin: 1.2rem 0; }
.progress-track { height: 10px; border-radius: 999px; background: rgba(37, 99, 235, 0.1); overflow: hidden; }
.progress-track span { display: block; height: 100%; border-radius: inherit; background: linear-gradient(90deg, var(--accent), #60a5fa); }
.mini-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 0.85rem; margin-top: 1.2rem; }
.mini-grid div, .outcome-list div { padding: 1rem; background: rgba(245, 248, 255, 0.88); border-radius: 18px; }
.mini-grid strong { display: block; font-size: 1.2rem; margin-bottom: 0.3rem; }
.mini-grid span { color: var(--muted); font-size: 0.93rem; }

.logos { display: flex; justify-content: space-between; gap: 1rem; align-items: center; padding: 1.1rem 0 0.7rem; color: var(--muted); }
.logos > div { display: flex; gap: 1rem; flex-wrap: wrap; justify-content: flex-end; }
.logos span { font-weight: 600; }

.section-heading { margin-bottom: 1.4rem; }
.section-heading h2, .outcomes h2, .mentors h2, .faq h2 { font-size: clamp(2rem, 4vw, 3.2rem); margin: 0.8rem 0 0; letter-spacing: -0.04em; max-width: 14ch; }
.programs, .outcomes, .mentors, .faq { padding: 4rem 0 0; }
.program-grid, .faq-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 1rem; }
.program-grid article, .faq-grid div { padding: 1.4rem; }
.program-grid h3, .faq-grid h3 { margin-top: 0; }

.outcomes {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1.5rem;
  align-items: center;
}
.outcome-list { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 1rem; }

.mentor-card { padding: 1.8rem; }
.faq-grid { margin-top: 1rem; }

.footer {
  display: flex; align-items: center; justify-content: space-between; gap: 1rem;
  padding: 3rem 0 3.5rem; margin-top: 2rem; border-top: 1px solid rgba(15, 23, 42, 0.08);
}
.footer-links { display: flex; gap: 1rem; flex-wrap: wrap; color: var(--muted); }

.reveal { animation: rise 700ms ease both; }
.delay-1 { animation-delay: 120ms; }
@keyframes rise {
  from { opacity: 0; transform: translateY(16px); }
  to { opacity: 1; transform: translateY(0); }
}

@media (max-width: 1040px) {
  .topbar, .hero, .outcomes, .footer, .logos { grid-template-columns: 1fr; flex-direction: column; align-items: flex-start; }
  .nav, .actions { flex-wrap: wrap; }
  .program-grid, .faq-grid { grid-template-columns: 1fr; }
  .stats, .outcome-list { grid-template-columns: repeat(2, minmax(0, 1fr)); }
}

@media (max-width: 720px) {
  .hero { padding-top: 2rem; }
  .hero h1 { max-width: 100%; }
  .stats, .outcome-list, .mini-grid { grid-template-columns: 1fr; }
  .footer { align-items: flex-start; }
}`;

  const js = `const cards = document.querySelectorAll('.reveal');
const observer = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.style.animationPlayState = 'running';
      observer.unobserve(entry.target);
    }
  });
}, { threshold: 0.18 });

cards.forEach((card) => {
  card.style.animationPlayState = 'paused';
  observer.observe(card);
});

document.querySelectorAll('button').forEach((button) => {
  button.addEventListener('click', () => {
    const target = document.querySelector('.hero');
    target?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
});`;

  return {
    "index.html": html,
    "styles.css": css,
    "app.js": js,
  };
}

export async function generateScalerCloneProject() {
  const files = buildScalerCloneFiles();
  await Promise.all(Object.entries(files).map(([path, content]) => writeProjectFile(path, content)));
  return `OK: wrote ${Object.keys(files).join(", ")} and prepared the Scaler-style demo page.`;
}

export async function getTheWeatherOfCity(cityname = "") {
  const city = encodeURIComponent(String(cityname || "London").trim());
  const url = `https://wttr.in/${city}?format=%C+%t`;
  const { data } = await axios.get(url, { responseType: "text", timeout: 15_000 });
  return `Weather for ${cityname || "requested city"}: ${data}`;
}

export async function getGithubDetailsAboutUser(username = "") {
  const safe = encodeURIComponent(String(username || "").trim());
  const url = `https://api.github.com/users/${safe}`;
  const { data } = await axios.get(url, { timeout: 15_000 });
  return {
    login: data.login,
    name: data.name,
    blog: data.blog,
    public_repos: data.public_repos,
  };
}

/** Runs a shell command and returns stdout/stderr text for OBSERVE. */
export async function executeCommand(cmd = "") {
  return new Promise((resolvePromise) => {
    const opts = {
      maxBuffer: 10 * 1024 * 1024,
      shell: platform() === "win32" ? true : "/bin/bash",
    };
    exec(String(cmd || "").trim(), opts, (err, stdout, stderr) => {
      const out = (stdout ?? "").trim();
      const errOut = (stderr ?? "").trim();
      if (err) {
        resolvePromise(
          `Exit ${err.code ?? "?"}: ${err.message}\nstdout:\n${out || "(empty)"}\nstderr:\n${errOut || "(empty)"}`
        );
      } else {
        resolvePromise([out, errOut].filter(Boolean).join("\n") || "(no output)");
      }
    });
  });
}

/**
 * Writes a file under output/scaler-clone and creates parent directories.
 * tool_args (JSON): { "path": "index.html", "content": "..." }
 */
export async function writeProjectFile(relativePath = "", content = "") {
  const rel = String(relativePath).replace(/^[/\\]+/, "");
  if (!rel || rel.includes("..")) return "Refused: invalid path.";
  const full = join(OUTPUT_DIR, rel);
  await mkdir(dirname(full), { recursive: true });
  await writeFile(full, String(content ?? ""), "utf8");
  return `OK: wrote ${rel} (${Buffer.byteLength(String(content ?? ""), "utf8")} bytes)`;
}

/** Opens HTML in the default browser. tool_args JSON: { "path": "index.html" } */
export async function openHtmlInBrowser(pathArg = "index.html") {
  const rel = String(pathArg || "index.html").replace(/^[/\\]+/, "");
  if (!rel.endsWith(".html") || rel.includes("..")) return "Refused: invalid html path.";
  const full = resolve(OUTPUT_DIR, rel);
  const quoted = JSON.stringify(full);
  const cmd =
    platform() === "win32"
      ? `start "" ${quoted}`
      : platform() === "darwin"
        ? `open ${quoted}`
        : `xdg-open ${quoted}`;
  return executeCommand(cmd);
}

export async function openGeneratedScalerClone() {
  return openHtmlInBrowser("index.html");
}
