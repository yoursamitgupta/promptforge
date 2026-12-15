<p align="center">
  <img src="icons/icon-128.png" width="96" height="96" alt="PromptForge Logo" style="border-radius: 20px;">
</p>

<h1 align="center">PromptForge</h1>

<p align="center">
  <strong>Stop paying a 4-turn correction tax on every casual AI chat.</strong><br>
  <em>Zero-build, offline-first Manifest V3 prompt optimizer for Claude, ChatGPT, Copilot, Perplexity & Gemini.</em>
</p>

<p align="center">
  <a href="LICENSE"><img src="https://img.shields.io/badge/License-MIT-blue.svg" alt="License: MIT"></a>
  <a href="manifest.json"><img src="https://img.shields.io/badge/Manifest-V3-success.svg" alt="Manifest V3 Ready"></a>
  <a href="#-privacy--zero-telemetry"><img src="https://img.shields.io/badge/Privacy-100%25%20Local%20%7C%20Zero%20Telemetry-purple.svg" alt="100% Private"></a>
  <a href="CONTRIBUTING.md"><img src="https://img.shields.io/badge/PRs-welcome-brightgreen.svg" alt="PRs Welcome"></a>
  <img src="https://img.shields.io/badge/Compatibility-Claude%20%7C%20Copilot%20%7C%20ChatGPT%20%7C%20Perplexity%20%7C%20Gemini-orange.svg" alt="Universal Compatibility">
</p>

---

## 💥 The Problem: The "Casual Prompt" Token Tax

You already know how this goes. You type a quick one-liner into an LLM:
> *"Write a python function to scrape a site"*

And because **over 85% of casual queries leave out libraries, constraints, and output format**, you immediately trigger **"Conversational Drift"**:
1. The model guesses Selenium instead of Playwright, skips retry logic, and writes a three-paragraph lecture you didn't ask for.
2. You burn **3 to 5 corrective turns** steering it back on track:
   - *"No, use Playwright, not Selenium."*
   - *"Add error handling for 429 status codes."*
   - *"Don't explain anything, just output the typed code."*

### 📉 The Hidden Token Math

In chat UIs, **the full conversation history is re-sent on every single turn**—so fixing a vague prompt costs quadratically more than getting it right on turn one:

| Turn | What gets sent to the model | Token Cost (Est.) | Result Quality |
| :--- | :--- | :--- | :--- |
| **Turn 1 (Casual Prompt)** | "Write a python function to scrape a site" | ~25 tokens input + 600 tokens output | ⚠️ Vague / Incomplete |
| **Turn 2 (Correction #1)** | Turn 1 + "No, use Playwright..." | ~650 tokens input + 600 tokens output | ⚠️ Still missing edge cases |
| **Turn 3 (Correction #2)** | Turns 1 & 2 + "Add 429 backoff..." | ~1,300 tokens input + 600 tokens output | ⚠️ Missing type hints |
| **Turn 4 (Correction #3)** | Turns 1, 2, 3 + "Only output typed code" | ~1,950 tokens input + 500 tokens output | ✅ Finally what you wanted |
| **Total Session Consumption** | | **~6,225 tokens** & 10 minutes wasted | |

### ⚡ The PromptForge Way (1-Turn Precision)

With **PromptForge**, hit `Alt + P` inside the chat box to structure your rough thought into a crisp, constraint-complete prompt **before** it ever hits the model:

```text
[Raw Thought] ──> ✨ PromptForge (Alt + P) ──> [1-Turn Precision Prompt] ──> 🎯 Perfect First-Turn Answer
```

- **Session Consumption:** ~250 tokens input + 800 tokens output = **~1,050 tokens total**.
- **Net Efficiency:** **~83% token reduction** (estimated on a 4-turn correction loop), zero conversational drift, and first-turn answers you can actually paste into your editor.

---

## 🎯 Supported Platforms

PromptForge detects active chat editors via DOM observers and attaches directly to:
- 🟣 **Claude.ai** (`div.ProseMirror`, fieldsets)
- 🟢 **ChatGPT** (`chatgpt.com` & `chat.openai.com`)
- 🔵 **Microsoft Copilot** (`copilot.microsoft.com`)
- 🟡 **Perplexity.ai** (`perplexity.ai`)
- 🔴 **Google Gemini** (`gemini.google.com`)

---

## 💎 Core Architecture & Frameworks

Runs **100% offline by default** via deterministic heuristics—or optionally routes through Chrome Built-in AI, local Ollama, or your own cloud API key:

```mermaid
flowchart TD
    HumanInput["🧑 Human Rough Thought<br/>'build auth form in nextjs with tailwind'"] --> Trigger["⚡ Trigger<br/>(Alt + P or Floating Pill)"]
    
    Trigger --> Engine{"Engine Selection"}
    
    Engine -->|Default / Zero Config| Heuristics["🛡️ Algorithmic Heuristics<br/>(Zero Network | 100% Offline)"]
    Engine -->|On-Device AI| ChromeAI["🤖 Chrome Built-in AI<br/>(Local Gemini Nano)"]
    Engine -->|Cloud BYOK| CloudLLM["☁️ Multi-Model Cloud<br/>(Gemini, Claude, GPT-4o, Groq, DeepSeek)"]
    Engine -->|Local Self-Hosted| Ollama["🦙 Ollama Localhost<br/>(Llama 3, Mistral, Qwen)"]

    Heuristics & ChromeAI & CloudLLM & Ollama --> Frameworks{"Select Framework"}

    Frameworks --> F1["🎯 CREATE (Balanced)"]
    Frameworks --> F2["💻 Staff Software Engineer (Code)"]
    Frameworks --> F3["⚡ Token Conserver (Ultra-Dense)"]
    Frameworks --> F4["🧠 Deep Reasoning (Chain-of-Thought)"]
    Frameworks --> F5["📊 Executive Brief (BLUF)"]

    F1 & F2 & F3 & F4 & F5 --> InjectedOutput["🚀 1-Turn Super-Prompt Injected into Active Chat"]
```

### Curated Framework Catalog

| Framework | Best For | Output Blueprint |
| :--- | :--- | :--- |
| **🎯 CREATE (Balanced)** | General queries, learning, explanations | Character (Role) + Request + Examples + Adjustments + Type |
| **💻 Staff Engineer** | Code generation, architecture, refactoring | Strict typing + error boundaries + edge cases + zero chatter |
| **⚡ Token Conserver** | Quick queries, batch jobs, rate-limited tiers | Hyper-dense, direct syntax; strips all preamble and postscript |
| **🧠 Deep Reasoning** | System design, logic puzzles, trade-off studies | First-principles breakdown + assumption audit + counter-proposals |
| **📊 Executive Brief** | Strategic memos, business analysis, planning | BLUF (Bottom-Line Up Front) + core drivers + roadmap + risks |

---

## 🚀 Quickstart (Install in 30 Seconds)

Plain Manifest V3 JavaScript with **zero build step, zero bundler, and zero npm install**:

1. **Clone this repository:**
   ```bash
   git clone https://github.com/yoursamitgupta/promptforge.git
   cd promptforge
   ```
2. **Open Extensions in Chrome:**
   - Navigate to `chrome://extensions/`
   - Enable **Developer mode** (toggle in the top-right corner).
3. **Load the Unpacked Extension:**
   - Click **"Load unpacked"** in the top-left.
   - Select the `promptforge` folder.
4. **Try It Out:**
   - Open [Claude.ai](https://claude.ai) or [ChatGPT](https://chatgpt.com).
   - Type any casual thought into the chat box.
   - Click the floating **"⚡ Forge"** button or press **`Alt + P`**!

---

## 🔒 Privacy & Zero Telemetry

- **100% Offline by Default:** The default Algorithmic Heuristics engine runs completely inside your browser process. No requests are sent over the network.
- **BYOK (Bring Your Own Key):** If you configure cloud providers (Gemini, Claude, OpenAI, Groq, DeepSeek), API calls are dispatched directly from your browser to the respective official endpoints.
- **Zero Third-Party Telemetry:** No analytics scripts, no tracking pixels, no telemetry databases.

---

## 📂 Repository Layout

```text
promptforge/
├── .github/
│   ├── workflows/ci.yml       # Automated Manifest & Code Integrity CI
│   ├── ISSUE_TEMPLATE/        # Structured Bug Report & Feature Request templates
│   └── PULL_REQUEST_TEMPLATE.md
├── manifest.json              # Chrome Manifest V3 specification
├── icons/                     # Multi-resolution SVG-derived PNG icons
├── background/
│   └── service-worker.js      # Background routing, context menus & command listener
├── content/
│   ├── content.js             # Platform DOM observers, HUD modal & synthetic injector
│   └── content.css            # Dark-mode glassmorphic HUD styling
├── popup/
│   ├── popup.html             # Toolbar scratchpad & live token metrics dashboard
│   ├── popup.js
│   └── popup.css
├── options/
│   ├── options.html           # Full settings pane for Model & API configuration
│   ├── options.js
│   └── options.css
└── src/
    ├── ai/
    │   ├── engine.js          # Multi-provider dispatcher (Gemini, Anthropic, OpenAI, Groq, DeepSeek, Ollama)
    │   └── prompts.js         # Meta-prompt definitions & offline heuristic engines
    ├── templates/
    │   └── catalog.js         # Framework definitions (CREATE, BLUF, Staff Eng)
    └── utils/
        └── storage.js         # Type-safe chrome.storage wrapper & metric math
```

---

## 🗺️ Roadmap

- [x] Initial release with Manifest V3 support
- [x] Support for Claude, Copilot, ChatGPT, Perplexity, and Gemini
- [x] Zero-setup Offline Algorithmic Heuristics
- [x] Multi-model cloud dispatch (Gemini 2.0 / 1.5, Claude 3.5, GPT-4o, Groq, DeepSeek, Ollama)
- [x] In-chat HUD with quick framework switching
- [ ] Custom user-authored prompt framework templates
- [ ] Multi-turn prompt chaining for complex multi-agent workflows
- [ ] Firefox Add-on and Safari Extension ports

---

## 🤝 Governance & Contributing

- [ARCHITECTURE.md](ARCHITECTURE.md) — System flow and deterministic execution model
- [SECURITY.md](SECURITY.md) — Privacy model and security disclosure policy
- [CONTRIBUTING.md](CONTRIBUTING.md) — Local development setup, code conventions, and pull request guidelines
- [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md) — Community standards

---

## 📄 License

PromptForge is licensed under the **MIT License**. See the [LICENSE](LICENSE) file for complete details.
