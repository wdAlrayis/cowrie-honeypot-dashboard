"use strict";

const verified = {
  label: "Verified lab summary", kind: "summary",
  counts: {
    "cowrie.client.kex": 2,
    "cowrie.client.size": 2,
    "cowrie.client.var": 2,
    "cowrie.client.version": 2,
    "cowrie.command.input": 4,
    "cowrie.log.closed": 2,
    "cowrie.login.success": 2,
    "cowrie.session.closed": 2,
    "cowrie.session.connect": 2,
    "cowrie.session.params": 2
  },
  sources: [["192.168.100.20", 2]],
  commands: ["whoami", "pwd", "ls", "exit"].map(input => ({
    input, source: "192.168.100.20", timestamp: null
  })),
  skipped: 0
};

function parseCowrie(text) {
  const clean = text.trim().replace(/^\uFEFF/, "");
  const candidates = [];
  let skipped = 0;
  if (!clean) throw new Error("The selected file is empty.");
  if (clean.startsWith("[")) {
    const array = JSON.parse(clean);
    if (!Array.isArray(array)) throw new Error("Expected an array of events.");
    candidates.push(...array);
  } else {
    for (const line of clean.split(/\r?\n/)) {
      if (!line.trim()) continue;
      try { candidates.push(JSON.parse(line)); }
      catch { skipped++; }
    }
  }
  const events = [];
  for (const item of candidates) {
    if (item && typeof item === "object" &&
        typeof item.eventid === "string" && item.eventid.startsWith("cowrie.")) {
      events.push(item);
    } else { skipped++; }
  }
  if (!events.length) throw new Error("No valid Cowrie events were found.");
  return { events, skipped };
}

function summarise(events, label, skipped = 0) {
  const counts = Object.create(null);
  const sourceCounts = new Map();
  const commands = [];
  for (const event of events) {
    counts[event.eventid] = (counts[event.eventid] || 0) + 1;
    if (event.eventid === "cowrie.session.connect") {
      const source = typeof event.src_ip === "string" ? event.src_ip : "Unknown";
      sourceCounts.set(source, (sourceCounts.get(source) || 0) + 1);
    }
    if (event.eventid === "cowrie.command.input") {
      commands.push({
        input: typeof event.input === "string" ? event.input : "(input not provided)",
        source: typeof event.src_ip === "string" ? event.src_ip : null,
        timestamp: typeof event.timestamp === "string" ? event.timestamp : null
      });
    }
  }
  return {
    label, kind: "import", counts,
    sources: [...sourceCounts].sort((a,b) => b[1]-a[1] || a[0].localeCompare(b[0])),
    commands, skipped
  };
}

function render(data) {
  const $ = id => document.getElementById(id);
  const set = (id, value) => { $(id).textContent = String(value); };
  const count = name => data.counts[name] || 0;
  const entries = Object.entries(data.counts).sort((a,b) => b[1]-a[1] || a[0].localeCompare(b[0]));
  const total = entries.reduce((sum, item) => sum + item[1], 0);
  set("total", total);
  set("connections", count("cowrie.session.connect"));
  set("success", count("cowrie.login.success"));
  set("failed", count("cowrie.login.failed"));
  set("commands-count", count("cowrie.command.input"));
  set("dataset-label", data.label);
  set("dataset-detail", total + " recorded events · " + entries.length + " event categories");
  set("categories", entries.length + " categories");
  set("command-label", data.commands.length + " captured");
  $("reset").hidden = data.kind === "summary";
  $("event-chart").replaceChildren();
  $("sources").replaceChildren();
  $("command-rows").replaceChildren();

  function make(tag, className, content) {
    const el = document.createElement(tag);
    if (className) el.className = className;
    if (content !== undefined) el.textContent = content;
    return el;
  }
  const max = Math.max(1, ...entries.map(e => e[1]));
  for (const [name, amount] of entries) {
    const row = make("div", "chart-row");
    const label = make("span", "event-name", name.replace(/^cowrie\./, ""));
    const track = make("div", "bar-track");
    const bar = make("div", "bar" + (amount === max ? " top" : ""));
    bar.style.width = (amount / max * 100) + "%";
    track.setAttribute("aria-label", name + ": " + amount + " events");
    track.append(bar);
    row.append(label, track, make("span", "event-count", String(amount)));
    $("event-chart").append(row);
  }
  if (!data.sources.length) $("sources").append(make("p", "empty", "No connection sources in this dataset."));
  for (const [source, amount] of data.sources) {
    const row = make("div", "source");
    row.append(make("address", "", source), make("span", "", amount + (amount === 1 ? " connection" : " connections")));
    $("sources").append(row);
  }
  if (!data.commands.length) {
    const row = make("tr"), cell = make("td", "empty", "No command-input events in this dataset.");
    cell.colSpan = 4; row.append(cell); $("command-rows").append(row);
  } else {
    data.commands.forEach((cmd, i) => {
      const row = make("tr");
      for (const value of [String(i + 1), cmd.input, cmd.source || "—", cmd.timestamp || "Not transcribed"]) {
        row.append(make("td", "", value));
      }
      $("command-rows").append(row);
    });
  }
}

if (typeof document !== "undefined") {
  const input = document.getElementById("log-file");
  const status = document.getElementById("status");
  render(verified);
  input.addEventListener("change", async () => {
    const file = input.files[0];
    if (!file) return;
    try {
      if (file.size > 25 * 1024 * 1024) throw new Error("Choose a log file smaller than 25 MB.");
      const parsed = parseCowrie(await file.text());
      render(summarise(parsed.events, "Imported: " + file.name, parsed.skipped));
      status.classList.remove("error");
      status.textContent = "Analysed " + parsed.events.length + " valid Cowrie events locally." +
        (parsed.skipped ? " Skipped " + parsed.skipped + " invalid or unrelated records." : "");
    } catch (error) {
      status.classList.add("error");
      status.textContent = "Could not import file: " + error.message + " The previous dataset is still displayed.";
    } finally { input.value = ""; }
  });
  document.getElementById("reset").addEventListener("click", () => {
    render(verified);
    status.classList.remove("error");
    status.textContent = "Showing the verified initial lab results. Import a Cowrie log to analyse a new dataset.";
  });
}

if (typeof module !== "undefined" && module.exports) {
  module.exports = { parseCowrie, summarise, verified };
}