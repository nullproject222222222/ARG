// Твои команды. Добавил строку, обновил страницу, готово
cmd("help", async t => {
  for (const [name, c] of Object.entries(COMMANDS))
    if (!c.hidden) await t.print(`${name.padEnd(10)} ${c.desc || ""}`);
}, "список команд");
cmd("clear", t => t.clear(), "очистить экран");
cmd("reboot", t => t.boot(), "перезагрузка");

// 1. Простая команда с текстом
cmd("about", "Узел 07. Архив закрыт с 14.03.1998.", "об узле");

// 2. «Файлы». lock = пароль
const FILES = {
  "readme.txt": { text: "Если ты это читаешь, они ещё не заметили." },
  "log_07.txt": { text: "03:14. Сигнал повторился.\nКлюч = имя маяка." , lock: "orion" }
};
cmd("ls", async t => {
  for (const [name, f] of Object.entries(FILES)) await t.print(name + (f.lock ? "  [закрыт]" : ""));
}, "список файлов");
cmd("cat", async (t, [name]) => {
  if (!Object.hasOwn(FILES, name ?? "")) return t.print("Использование: cat <файл>", "err");
  const f = FILES[name];
  if (f.lock && (await t.ask("Пароль:", { secret: true })).toLowerCase() !== f.lock)
    return t.print("Доступ запрещён", "err");
  await t.print(f.text);
}, "прочитать файл");

// 3. Секретная команда: не видна в help и по Tab
cmd("wake", { hidden: true, run: async t => {
  t.glitch();
  await t.print("...кто здесь?", "warn");
  const who = await t.ask(">");
  await t.sleep(1000);
  await t.print(`${who}. Мы тебя запомнили.`, "err");
  t.set("awake", true);   // прочитать потом: t.get("awake")
}});
