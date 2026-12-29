// Движок. Для новых команд этот файл трогать не нужно
const $ = id => document.getElementById(id);
const screenEl = $("screen"), out = $("out"), input = $("in"), line = $("line");
const COMMANDS = {};
const history = [];
let hPos = 0, busy = true, fast = false, waiting = null;

// cmd("имя", "текст ответа", "описание")
// cmd("имя", { desc, hidden, run: async (t, args) => {} })
function cmd(name, def, desc) {
  if (typeof def === "string") def = { desc, run: t => t.print(def) };
  if (typeof def === "function") def = { desc, run: def };
  COMMANDS[name.toLowerCase()] = def;
}

const scroll = () => screenEl.scrollTop = screenEl.scrollHeight;
const t = {
  sleep: ms => new Promise(r => setTimeout(r, fast ? 0 : ms)),
  async print(text = "", cls = "") {
    const el = document.createElement("div");
    el.className = cls;
    out.append(el);
    for (let i = 0; i < text.length && !fast && CONFIG.speed; i++) {
      el.textContent += text[i];
      scroll();
      await t.sleep(CONFIG.speed);
    }
    el.textContent = text;
    scroll();
  },
  ask(question, { secret = false } = {}) {
    return new Promise(resolve => {
      $("prompt").textContent = question;
      input.type = secret ? "password" : "text";
      line.classList.remove("busy");
      input.focus();
      waiting = value => {
        waiting = null;
        line.classList.add("busy");
        input.type = "text";
        t.echo(question + " " + (secret ? "*".repeat(value.length) : value));
        resolve(value);
      };
    });
  },
  echo(text) {
    const el = document.createElement("div");
    el.className = "dim";
    el.textContent = text;
    out.append(el);
    scroll();
  },
  clear: () => out.textContent = "",
  glitch() {
    screenEl.classList.remove("glitch");
    void screenEl.offsetWidth;
    screenEl.classList.add("glitch");
  },
  set(key, value) { try { localStorage.setItem("arg:" + key, JSON.stringify(value)); } catch {} },
  get(key) { try { return JSON.parse(localStorage.getItem("arg:" + key)); } catch { return null; } },
  async boot() {
    t.clear();
    for (const item of CONFIG.boot) {
      const b = typeof item === "string" ? { text: item } : item;
      await t.sleep(b.wait || 100);
      if (b.glitch) t.glitch();
      await t.print(b.text, b.cls);
    }
    t.set("booted", true);
  }
};

function ready() {
  busy = false; fast = false;
  $("prompt").textContent = CONFIG.prompt;
  line.classList.remove("busy");
  input.focus();
  scroll();
}

async function run(raw) {
  busy = true;
  line.classList.add("busy");
  t.echo(CONFIG.prompt + " " + raw);
  const [name, ...args] = raw.trim().split(/\s+/);
  if (name) {
    history.push(raw); hPos = history.length;
    const key = name.toLowerCase();
    try {
      if (Object.hasOwn(COMMANDS, key)) await COMMANDS[key].run(t, args);
      else await t.print(`Команда не найдена: ${name}`, "err");
    } catch (e) {
      console.error(e);
      await t.print("Сбой выполнения команды", "err");
    }
  }
  ready();
}

document.addEventListener("keydown", e => {
  if (busy && !waiting) { if (e.key === "Enter" || e.key === "Escape") fast = true; e.preventDefault(); return; }
  input.focus();
  if (e.key === "Enter") {
    e.preventDefault();
    const v = input.value; input.value = "";
    waiting ? waiting(v) : run(v);
  } else if (!waiting && (e.key === "ArrowUp" || e.key === "ArrowDown")) {
    e.preventDefault();
    hPos = Math.max(0, Math.min(history.length, hPos + (e.key === "ArrowUp" ? -1 : 1)));
    input.value = history[hPos] || "";
  } else if (!waiting && e.key === "Tab") {
    e.preventDefault();
    const found = Object.keys(COMMANDS).filter(n => !COMMANDS[n].hidden && n.startsWith(input.value.toLowerCase()));
    if (found.length === 1) input.value = found[0] + " ";
    else if (found.length) t.echo(found.join("  "));
  }
});
screenEl.addEventListener("click", () => {
  if (busy && !waiting) fast = true;
  else if (!String(getSelection())) input.focus();
});

async function start() {
  document.title = CONFIG.title;
  line.classList.add("busy");
  if (!(CONFIG.showBootOnce && t.get("booted"))) await t.boot();
  ready();
}
