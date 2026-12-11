"use strict";

const byId = (id) => document.getElementById(id);
const connect = byId("connect");
const callback = new URL(location.pathname, location.origin).href;
const storageKey = "switchyard-access";
const pendingKey = "switchyard-pkce";
let apiKey = sessionStorage.getItem(storageKey);
let activeJob;
let selected = 0;
let turn = -23;
const reports = new Map();
const floors = [
  {
    name: "Signal Desk",
    service: "A research studio that turns a question into a short evidence brief.",
    agent: "Floret",
    model: "community/pollinations-ai/floret",
    task: "Write a concise research brief. Separate sourced facts from assumptions. Include links for claims you verified and one question the owner should resolve.",
    example: "What should a small repair café measure during its first month?",
  },
  {
    name: "Plainspoken Studio",
    service: "A communications shop that drafts plain-language outreach for owner review.",
    agent: "Floret",
    model: "community/pollinations-ai/floret",
    task: "Draft one concise outreach message and two subject lines. Do not send anything or contact anybody. Flag any assumptions for the owner.",
    example: "Draft an invitation for a neighborhood tool library open house.",
  },
  {
    name: "API Workshop",
    service: "A development consultancy that researches Pollinations implementation questions.",
    agent: "Polli",
    model: "community/pollinations-ai/polli",
    task: "Write a short technical memo about Pollinations. Prefer official docs and source links. Include implementation steps and the decision the owner must make.",
    example: "How should a static web app connect users to Pollinations Pay?",
  },
];

function update(message) {
  connect.textContent = apiKey ? "Disconnect Pollinations" : "Connect Pollinations";
  byId("run").disabled = Boolean(activeJob) || !apiKey;
  byId("status").textContent = message ?? (activeJob ? "The agent is working…" :
    apiKey ? "Ready to run a job." : "Connect Pollinations to run a job.");
}

function showReport() {
  const report = reports.get(selected);
  byId("review").hidden = !report;
  byId("report").textContent = report?.text ?? "";
  byId("approve").disabled = Boolean(report?.reviewed);
  byId("approve").textContent = report?.reviewed ? "Reviewed" : "Mark reviewed";
}

function visit(index) {
  selected = Math.min(floors.length - 1, Math.max(0, index));
  const office = floors[selected];
  byId("floor").textContent = `Floor ${selected + 1}`;
  byId("company").textContent = office.name;
  byId("services").textContent = office.service;
  byId("agent").textContent = `Pollinations agent · ${office.agent}`;
  byId("brief").placeholder = office.example;
  byId("brief").value = office.draft ?? "";
  byId("down").disabled = selected === 0;
  byId("up").disabled = selected === floors.length - 1;
  for (const level of byId("tower").children) {
    level.setAttribute("aria-current", String(Number(level.dataset.floor) === selected));
  }
  showReport();
}

for (let index = floors.length - 1; index >= 0; index -= 1) {
  const level = document.createElement("button");
  level.type = "button";
  level.className = "level";
  level.dataset.floor = index;
  level.textContent = `${index + 1} · ${floors[index].name}`;
  level.addEventListener("click", () => visit(index));
  byId("tower").append(level);
}
byId("down").addEventListener("click", () => visit(selected - 1));
byId("up").addEventListener("click", () => visit(selected + 1));
for (const [id, step] of [["left", -12], ["right", 12]]) {
  byId(id).addEventListener("click", () => {
    turn = Math.max(-46, Math.min(46, turn + step));
    byId("tower").style.setProperty("--turn", `${turn}deg`);
  });
}
byId("brief").addEventListener("input", (event) => {
  floors[selected].draft = event.target.value;
});
byId("approve").addEventListener("click", () => {
  const report = reports.get(selected);
  if (report) report.reviewed = true;
  showReport();
});

byId("job").addEventListener("submit", async (event) => {
  event.preventDefault();
  const brief = byId("brief").value.trim();
  if (!apiKey || activeJob || !brief) return;
  const index = selected;
  const office = floors[index];
  const controller = new AbortController();
  activeJob = controller;
  update();
  const timer = setTimeout(() => controller.abort(), 120_000);
  let message;
  try {
    const response = await fetch("https://gen.pollinations.ai/v1/chat/completions", {
      method: "POST",
      signal: controller.signal,
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        model: office.model,
        messages: [
          { role: "system", content: `${office.task} Use text only. Return a draft for a human to review. Do not perform transactions, access accounts, or send messages.` },
          { role: "user", content: brief },
        ],
      }),
    });
    if (response.status === 402) throw new Error("Check your balance and approved job budget.");
    if (response.status === 401 || response.status === 403) throw new Error("Reconnect Pollinations and check agent access.");
    if (!response.ok) throw new Error(`The agent returned HTTP ${response.status}. Try again shortly.`);
    const data = await response.json();
    const content = data.choices?.[0]?.message?.content;
    if (typeof content !== "string") throw new Error("The agent returned an empty report.");
    const report = content.replace(/<details\s+type="tool_calls"[^>]*>[\s\S]*?<\/details>/gi, "").trim();
    if (!report) throw new Error("The agent did not return a final report. Try again.");
    if (report.includes("https://enter.pollinations.ai/grant?") && /API key.*isn.t allowed/i.test(report)) {
      throw new Error("The agent needs permission to use its underlying model. Disconnect, then reconnect and keep the requested models selected.");
    }
    if (controller.signal.aborted) return;
    reports.set(index, { text: report, reviewed: false });
    if (selected === index) showReport();
    message = `${office.name} finished. Visit floor ${index + 1} to review the report.`;
  } catch (error) {
    message = controller.signal.aborted
      ? apiKey ? "The job timed out. Try again." : "Disconnected from Pollinations."
      : error.message;
  } finally {
    clearTimeout(timer);
    activeJob = undefined;
    update(message);
  }
});

function showApplication() {
  const name = localStorage.getItem("switchyard-company");
  byId("receipt").textContent = name ? `Saved application for ${name}.` : "";
}
byId("apply").addEventListener("submit", (event) => {
  event.preventDefault();
  const name = byId("name").value.trim();
  const pitch = byId("pitch").value.trim();
  if (!name || !pitch) {
    byId("receipt").textContent = "Enter a company name and a short pitch.";
    return;
  }
  localStorage.setItem("switchyard-company", name);
  localStorage.setItem("switchyard-pitch", pitch);
  showApplication();
});
visit(0);
showApplication();
