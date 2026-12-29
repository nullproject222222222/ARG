// Всё, что видно при запуске, редактируется здесь
const CONFIG = {
  title: "NODE-07",
  prompt: "guest@node07:~$",
  speed: 12,            // мс на символ, 0 = мгновенно
  showBootOnce: false,  // true = загрузка только при первом визите
  // строка: просто текст; объект: { text, cls: "dim|warn|err", wait: мс, glitch: true }
  boot: [
    { text: "NODE-07 BIOS v2.3", cls: "dim" },
    { text: "Проверка памяти... OK", wait: 400 },
    { text: "Монтирование архива... OK", wait: 600 },
    { text: "ВНИМАНИЕ: обнаружен неизвестный сеанс", cls: "warn", wait: 900, glitch: true },
    "",
    "Введите help для списка команд."
  ]
};
