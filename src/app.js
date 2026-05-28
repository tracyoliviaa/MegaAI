const commandModes = [
  {
    id: "rewrite",
    title: "Rewrite",
    description: "Sharper copy, tone control, instant variants.",
    icon: "sparkles",
    accent: "#8b5cf6",
    prompt: "Rewrite this launch note in a confident, premium SaaS tone.",
  },
  {
    id: "summarize",
    title: "Summarize",
    description: "Compress long context into decisions and next steps.",
    icon: "message",
    accent: "#22d3ee",
    prompt: "Summarize this meeting transcript into decisions, risks, and owners.",
  },
  {
    id: "research",
    title: "Research",
    description: "Cross-check sources and build grounded briefs.",
    icon: "search-file",
    accent: "#f97316",
    prompt: "Research the best go-to-market angle for a desktop AI assistant.",
  },
  {
    id: "voice",
    title: "Voice",
    description: "Hands-free commands for capture and execution.",
    icon: "mic",
    accent: "#34d399",
    prompt: "Listen for commands and turn them into prioritized actions.",
  },
  {
    id: "agent",
    title: "Agent",
    description: "Delegate work across tools, memory, and automations.",
    icon: "bot",
    accent: "#f43f5e",
    prompt: "Create a release checklist and route each step to the right agent.",
  },
];

const providers = [
  { id: "claude", name: "Claude", speciality: "Deep reasoning", latency: "1.4s", status: "ready" },
  { id: "openai", name: "OpenAI", speciality: "Fast drafting", latency: "0.9s", status: "ready" },
  { id: "gemini", name: "Gemini", speciality: "Long context", latency: "1.8s", status: "warming" },
  { id: "local", name: "Local", speciality: "Private notes", latency: "0.4s", status: "ready" },
];

const insights = [
  { label: "Provider uptime", value: "99.98%", trend: "+2.1%" },
  { label: "Tasks accelerated", value: "184", trend: "+37" },
  { label: "Context saved", value: "12.4h", trend: "+4.8h" },
];

const systemCards = [
  {
    title: "Multi-model router",
    body: "Routes each prompt to the best provider for reasoning, speed, privacy, or long-context work.",
    icon: "brain",
  },
  {
    title: "Memory layer",
    body: "Keeps projects, brand voice, decisions, and reusable context close to every workflow.",
    icon: "message",
  },
  {
    title: "Native workspace",
    body: "Designed like a desktop control center with updates, local state, and rapid command loops.",
    icon: "bot",
  },
];

let activityItems = [
  {
    id: 1,
    title: "Launch copy rewritten",
    detail: "3 polished variants generated with founder-led positioning.",
    time: "2m ago",
    status: "complete",
  },
  {
    id: 2,
    title: "Research brief compiled",
    detail: "Compared AI desktop assistants, workflow tools, and command palettes.",
    time: "9m ago",
    status: "complete",
  },
  {
    id: 3,
    title: "Voice note routed",
    detail: "Captured product idea and attached it to the onboarding roadmap.",
    time: "14m ago",
    status: "complete",
  },
];

const state = {
  activeMode: "rewrite",
  activeProvider: "claude",
  isRunning: false,
  voiceActive: false,
};

const sampleInput =
  "We built a desktop AI layer that combines providers, voice commands, research, summaries, and writing workflows in one fast command center.";

const iconPaths = {
  arrow: '<path d="M5 12h14"/><path d="m13 5 7 7-7 7"/>',
  bot: '<path d="M12 8V4H8"/><rect width="16" height="12" x="4" y="8" rx="2"/><path d="M2 14h2"/><path d="M20 14h2"/><path d="M15 13v2"/><path d="M9 13v2"/>',
  brain: '<path d="M8 13a3 3 0 0 1-3-3 3 3 0 0 1 3-3"/><path d="M16 13a3 3 0 0 0 3-3 3 3 0 0 0-3-3"/><path d="M12 5v14"/><path d="M8 7a4 4 0 0 1 8 0"/><path d="M8 17a4 4 0 0 0 8 0"/>',
  check: '<path d="M20 6 9 17l-5-5"/>',
  circle: '<circle cx="12" cy="12" r="9"/>',
  command: '<path d="M18 3a3 3 0 0 0-3 3v12a3 3 0 1 0 3-3H6a3 3 0 1 0 3 3V6a3 3 0 1 0-3 3h12a3 3 0 1 0 0-6Z"/>',
  cpu: '<rect x="5" y="5" width="14" height="14" rx="2"/><path d="M9 9h6v6H9z"/><path d="M9 1v4"/><path d="M15 1v4"/><path d="M9 19v4"/><path d="M15 19v4"/><path d="M1 9h4"/><path d="M1 15h4"/><path d="M19 9h4"/><path d="M19 15h4"/>',
  download: '<path d="M12 3v12"/><path d="m7 10 5 5 5-5"/><path d="M5 21h14"/>',
  loader: '<path d="M21 12a9 9 0 1 1-6.2-8.56"/>',
  message: '<path d="M21 15a4 4 0 0 1-4 4H8l-5 3V7a4 4 0 0 1 4-4h10a4 4 0 0 1 4 4z"/><path d="M8 9h8"/><path d="M8 13h6"/>',
  mic: '<path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><path d="M12 19v3"/>',
  moon: '<path d="M12 3a6 6 0 0 0 9 7 9 9 0 1 1-9-7Z"/>',
  play: '<path d="m8 5 11 7-11 7z"/>',
  plus: '<path d="M12 5v14"/><path d="M5 12h14"/>',
  radio: '<path d="M4.9 19.1A10 10 0 0 1 4.9 4.9"/><path d="M7.8 16.2a6 6 0 0 1 0-8.5"/><circle cx="12" cy="12" r="2"/><path d="M19.1 4.9a10 10 0 0 1 0 14.2"/><path d="M16.2 7.8a6 6 0 0 1 0 8.5"/>',
  "search-file": '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/><circle cx="11" cy="14" r="3"/><path d="m13.2 16.2 2.3 2.3"/>',
  search: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
  settings: '<path d="M12 15.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7Z"/><path d="M19.4 15a1.6 1.6 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.6 1.6 0 0 0-1.8-.3 1.6 1.6 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.2a1.6 1.6 0 0 0-1-1.5 1.6 1.6 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.6 1.6 0 0 0 .3-1.8 1.6 1.6 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.2a1.6 1.6 0 0 0 1.5-1 1.6 1.6 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.6 1.6 0 0 0 1.8.3h.1a1.6 1.6 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.2a1.6 1.6 0 0 0 1 1.5 1.6 1.6 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.6 1.6 0 0 0-.3 1.8v.1a1.6 1.6 0 0 0 1.5 1h.2a2 2 0 1 1 0 4h-.2a1.6 1.6 0 0 0-1.5 1Z"/>',
  shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z"/>',
  sparkles: '<path d="m12 3 1.7 5.3L19 10l-5.3 1.7L12 17l-1.7-5.3L5 10l5.3-1.7Z"/><path d="m19 16 .7 2.3L22 19l-2.3.7L19 22l-.7-2.3L16 19l2.3-.7Z"/>',
  zap: '<path d="M13 2 3 14h8l-1 8 11-14h-8z"/>',
};

const $ = (selector) => document.querySelector(selector);

function icon(name, size = 18, extraClass = "") {
  return `<svg class="${extraClass}" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${iconPaths[name] ?? iconPaths.circle}</svg>`;
}

function getMode() {
  return commandModes.find((item) => item.id === state.activeMode) ?? commandModes[0];
}

function getProvider() {
  return providers.find((item) => item.id === state.activeProvider) ?? providers[0];
}

function getOutput() {
  if (state.activeMode === "summarize") {
    return [
      "Decision: Position the product as a command center for people who work across many AI tools.",
      "Risk: Too many modes can feel complex unless the first action is obvious.",
      "Next step: Open with one premium command bar, then reveal advanced routing progressively.",
    ];
  }

  if (state.activeMode === "research") {
    return [
      "Best angle: Desktop-native speed plus multi-model routing is more differentiated than another chat surface.",
      "Proof points: Provider choice, local context, voice capture, and release automation create a complete work loop.",
      "Market signal: Users want fewer tabs, less copy-paste, and faster handoff from idea to execution.",
    ];
  }

  if (state.activeMode === "voice") {
    return [
      "Listening channel primed for capture, routing, and follow-up.",
      "Detected intent is shown before execution to preserve trust.",
      "Voice actions can become tasks, summaries, briefs, or provider-specific prompts.",
    ];
  }

  if (state.activeMode === "agent") {
    return [
      "Agent plan: collect context, choose provider, execute first draft, verify output, store learning.",
      "Automation hooks: release scripts, auto-updates, memory snapshots, and status reports.",
      "Human control remains visible with queued, running, and completed states.",
    ];
  }

  return [
    "Turn your scattered AI workflow into one premium desktop command center.",
    "Route every task to the best model, keep context alive, and move from thought to finished work faster.",
    "Write, summarize, research, and command by voice without bouncing between tools.",
  ];
}

function hydrateIcons() {
  document.querySelectorAll("[data-icon]").forEach((node) => {
    node.innerHTML = icon(node.dataset.icon);
  });
}

function renderModes() {
  $("[data-mode-list]").innerHTML = commandModes
    .map(
      (item) => `
        <button class="mode-button ${item.id === state.activeMode ? "active" : ""}" data-mode="${item.id}" style="--accent: ${item.accent}">
          ${icon(item.icon)}
          <span>
            <strong>${item.title}</strong>
            <small>${item.description}</small>
          </span>
        </button>
      `,
    )
    .join("");
}

function renderProviders() {
  const pillMarkup = providers
    .map(
      (provider) => `
        <button class="provider-pill ${provider.id === state.activeProvider ? "active" : ""}" data-provider="${provider.id}">
          <span class="status-dot ${provider.status}"></span>
          ${provider.name}
        </button>
      `,
    )
    .join("");

  const rowMarkup = providers
    .map(
      (provider) => `
        <button class="provider-row ${provider.id === state.activeProvider ? "active" : ""}" data-provider="${provider.id}">
          <span class="status-dot ${provider.status}"></span>
          <span>
            <strong>${provider.name}</strong>
            <small>${provider.speciality}</small>
          </span>
          <em>${provider.latency}</em>
        </button>
      `,
    )
    .join("");

  $("[data-provider-pills]").innerHTML = pillMarkup;
  $("[data-provider-rows]").innerHTML = rowMarkup;
}

function renderStatus() {
  $("[data-status-grid]").innerHTML = insights
    .map(
      (item) => `
        <div>
          <span>${item.label}</span>
          <strong>${item.value}</strong>
          <small>${item.trend}</small>
        </div>
      `,
    )
    .join("");
}

function renderSystems() {
  $("[data-system-grid]").innerHTML = systemCards
    .map(
      (card) => `
        <article class="system-card">
          ${icon(card.icon, 22)}
          <h3>${card.title}</h3>
          <p>${card.body}</p>
        </article>
      `,
    )
    .join("");
}

function renderActivity() {
  $("[data-activity-list]").innerHTML = activityItems
    .map(
      (item) => `
        <article class="activity-item">
          ${item.status === "running" ? icon("loader", 18, "spin") : icon("circle")}
          <div>
            <strong>${item.title}</strong>
            <p>${item.detail}</p>
          </div>
          <time>${item.time}</time>
        </article>
      `,
    )
    .join("");
}

function renderOutput() {
  const provider = getProvider();
  $("[data-provider-output]").textContent = `${provider.name} output`;
  $("[data-provider-latency]").textContent = `${provider.latency} average`;

  if (state.isRunning) {
    $("[data-output-body]").innerHTML = `
      <div class="skeleton-group">
        <span></span>
        <span></span>
        <span></span>
      </div>
    `;
    return;
  }

  $("[data-output-body]").innerHTML = `
    <ul class="output-list">
      ${getOutput()
        .map(
          (item) => `
            <li>
              ${icon("check", 17)}
              ${item}
            </li>
          `,
        )
        .join("")}
    </ul>
  `;
}

function renderCommandState() {
  const mode = getMode();
  $("[data-mode-kicker]").textContent = mode.title;
  $("[data-mode-title]").textContent = mode.description;
  $("[data-command-prompt]").textContent = mode.prompt;

  const voiceButton = $("[data-action='voice']");
  voiceButton.classList.toggle("listening", state.voiceActive);
  voiceButton.setAttribute("aria-pressed", String(state.voiceActive));
  $("[data-voice-label]").textContent = state.voiceActive ? "Listening" : "Voice";

  const runButton = $(".run-button");
  runButton.disabled = state.isRunning || !$("#command-input").value.trim();
  $("[data-run-icon]").innerHTML = icon(state.isRunning ? "loader" : "zap", 18, state.isRunning ? "spin" : "");
  $("[data-run-label]").textContent = state.isRunning ? "Routing" : "Run command";
}

function renderApp() {
  renderModes();
  renderProviders();
  renderStatus();
  renderSystems();
  renderActivity();
  renderOutput();
  renderCommandState();
  attachDynamicHandlers();
}

function attachDynamicHandlers() {
  document.querySelectorAll("[data-mode]").forEach((button) => {
    button.addEventListener("click", () => {
      state.activeMode = button.dataset.mode;
      renderApp();
    });
  });

  document.querySelectorAll("[data-provider]").forEach((button) => {
    button.addEventListener("click", () => {
      state.activeProvider = button.dataset.provider;
      renderApp();
    });
  });
}

function runCommand() {
  if (state.isRunning) return;

  state.isRunning = true;
  const mode = getMode();
  const provider = getProvider();
  const optimisticItem = {
    id: Date.now(),
    title: `${mode.title} workflow running`,
    detail: `${provider.name} is processing the active command with routed context.`,
    time: "now",
    status: "running",
  };

  activityItems = [optimisticItem, ...activityItems.slice(0, 3)];
  renderApp();

  window.setTimeout(() => {
    activityItems = activityItems.map((item) =>
      item.id === optimisticItem.id
        ? {
            ...item,
            title: `${mode.title} workflow completed`,
            detail: `${provider.name} produced a polished answer and saved the learning to memory.`,
            status: "complete",
          }
        : item,
    );
    state.isRunning = false;
    renderApp();
  }, 1450);
}

function boot() {
  hydrateIcons();
  $("#command-input").value = sampleInput;
  renderApp();

  document.querySelectorAll("[data-action='run']").forEach((button) => {
    button.addEventListener("click", runCommand);
  });

  $("[data-action='voice']").addEventListener("click", () => {
    state.voiceActive = !state.voiceActive;
    renderCommandState();
  });

  $("#command-input").addEventListener("input", renderCommandState);
}

boot();
