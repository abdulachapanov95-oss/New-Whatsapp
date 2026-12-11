import { useMemo, useState } from "react";
import {
  Archive, Bell, Check, CheckCheck, CirclePlus, Gamepad2, Image, Menu, MessageCircle,
  MoreHorizontal, Paperclip, Phone, Search, Send, Settings, Smile, Users,
  Video, X
} from "lucide-react";

type Chat = {
  id: number;
  name: string;
  initials: string;
  color: string;
  message: string;
  time: string;
  unread?: number;
  online?: boolean;
  group?: boolean;
};

const initialChats: Chat[] = [
  { id: 1, name: "Александр", initials: "А", color: "violet", message: "Отлично, договорились!", time: "12:42", unread: 2, online: true },
  { id: 2, name: "Рабочая команда", initials: "РК", color: "blue", message: "Мария: отправила документы", time: "11:18", unread: 4, group: true },
  { id: 3, name: "Мама ❤️", initials: "М", color: "rose", message: "Не забудь позвонить", time: "Вчера" },
  { id: 4, name: "Данияр", initials: "Д", color: "green", message: "Спасибо большое 🙌", time: "Вчера", online: true },
  { id: 5, name: "Идеи и заметки", initials: "ИЗ", color: "amber", message: "Сохранённое сообщение", time: "Пн", group: true },
];

type Message = { id: number; text: string; time: string; mine: boolean };

export default function App() {
  const [chats, setChats] = useState(initialChats);
  const [activeId, setActiveId] = useState(1);
  const [search, setSearch] = useState("");
  const [draft, setDraft] = useState("");
  const [mobileChat, setMobileChat] = useState(false);
  const [gamesOpen, setGamesOpen] = useState(false);
  const [game, setGame] = useState<"menu" | "tic" | "rps">("menu");
  const [tic, setTic] = useState<(string | null)[]>(Array(9).fill(null));
  const [ticTurn, setTicTurn] = useState("X");
  const [rpsChoice, setRpsChoice] = useState("");
  const [rpsResult, setRpsResult] = useState("");
  const [rpsScore, setRpsScore] = useState({ you: 0, bot: 0, draw: 0 });
  const [messages, setMessages] = useState<Record<number, Message[]>>({
    1: [
      { id: 1, text: "Привет! Как дела?", time: "12:35", mine: false },
      { id: 2, text: "Всё отлично, спасибо! А у тебя?", time: "12:37", mine: true },
      { id: 3, text: "Тоже хорошо. Посмотрел новый проект?", time: "12:39", mine: false },
      { id: 4, text: "Да, выглядит очень интересно 🔥", time: "12:40", mine: true },
      { id: 5, text: "Отлично, договорились!", time: "12:42", mine: false },
    ],
  });
  const activeChat = chats.find((chat) => chat.id === activeId) ?? chats[0];
  const visibleChats = useMemo(
    () => chats.filter((chat) => chat.name.toLowerCase().includes(search.toLowerCase())),
    [chats, search]
  );

  function sendMessage() {
    const text = draft.trim();
    if (!text) return;
    const now = new Date().toLocaleTimeString("ru-RU", { hour: "2-digit", minute: "2-digit" });
    setMessages((current) => ({
      ...current,
      [activeId]: [...(current[activeId] ?? []), { id: Date.now(), text, time: now, mine: true }],
    }));
    setChats((current) => current.map((chat) => chat.id === activeId ? { ...chat, message: text, time: now } : chat));
    setDraft("");
  }

  const activeMessages = messages[activeId] ?? [];
  const ticWinner = [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]].map(([a,b,c]) => tic[a] && tic[a] === tic[b] && tic[a] === tic[c] ? tic[a] : null).find(Boolean);
  const ticDraw = !ticWinner && tic.every(Boolean);
  function playTic(index: number) {
    if (tic[index] || ticWinner || ticDraw) return;
    const next = [...tic]; next[index] = ticTurn; setTic(next); setTicTurn(ticTurn === "X" ? "O" : "X");
  }
  function resetTic() { setTic(Array(9).fill(null)); setTicTurn("X"); }
  function playRps(choice: string) {
    const choices = ["Камень", "Ножницы", "Бумага"];
    const bot = choices[Math.floor(Math.random() * choices.length)];
    const win = choice === bot ? "Ничья!" : (choices.indexOf(choice) - choices.indexOf(bot) + 3) % 3 === 2 ? "Ты выиграл! 🎉" : "Компьютер выиграл";
    setRpsChoice(choice); setRpsResult(`${win} Компьютер выбрал: ${bot}.`);
    setRpsScore(s => ({ you: s.you + (win.startsWith("Ты") ? 1 : 0), bot: s.bot + (win.startsWith("Компьютер") ? 1 : 0), draw: s.draw + (win.startsWith("Ничья") ? 1 : 0) }));
  }

  return (
    <main className="app-shell">
      <aside className={`sidebar ${mobileChat ? "sidebar-hidden" : ""}`}>
        <header className="sidebar-header">
          <div className="brand"><div className="brand-mark"><MessageCircle size={21} /></div><span>new<span className="brand-light">whatsapp</span></span></div>
          <div className="header-actions">
            <button className="icon-button" aria-label="Новое сообщение"><CirclePlus size={19} /></button>
            <button className="icon-button" aria-label="Меню"><MoreHorizontal size={20} /></button>
          </div>
        </header>
        <div className="profile-strip">
          <div className="avatar avatar-me">Я</div>
          <div className="profile-copy"><strong>Мой профиль</strong><span>На связи</span></div>
          <button className="icon-button" aria-label="Настройки"><Settings size={18} /></button>
        </div>
        <button className="games-shortcut" onClick={() => { setGamesOpen(true); setGame("menu"); setMobileChat(true); }}><Gamepad2 size={18} /><span><strong>Игры</strong><small>Открыть игровую комнату</small></span><span className="games-shortcut-arrow">→</span></button>
        <div className="search-wrap"><Search size={17} /><input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Поиск чатов..." /><kbd>⌘ K</kbd></div>
        <div className="section-heading"><span>СООБЩЕНИЯ</span><button className="text-button">Все чаты</button></div>
        <nav className="chat-list">
          {visibleChats.map((chat) => (
            <button key={chat.id} className={`chat-row ${activeId === chat.id ? "chat-active" : ""}`} onClick={() => { setActiveId(chat.id); setMobileChat(true); }}>
              <div className={`avatar avatar-${chat.color}`}>{chat.initials}{chat.online && <i className="online-dot" />}</div>
              <div className="chat-info"><div className="chat-top"><strong>{chat.name}</strong><time>{chat.time}</time></div><div className="chat-bottom"><span>{chat.message}</span>{chat.unread ? <b className="unread">{chat.unread}</b> : null}</div></div>
            </button>
          ))}
          {visibleChats.length === 0 && <p className="empty-search">Ничего не найдено</p>}
        </nav>
        <footer className="sidebar-footer"><button><Users size={17} /> Контакты</button><button><Bell size={17} /> Уведомления</button></footer>
      </aside>

      <section className={`conversation ${mobileChat ? "conversation-visible" : ""}`}>
        {gamesOpen ? <div className="games-page">
          <header className="games-header"><div><span className="games-eyebrow">NEW WHATSAPP ARCADE</span><h1>Игровая комната 🎮</h1><p>Немного отдыха прямо в мессенджере</p></div><button className="games-back" onClick={() => { setGamesOpen(false); setMobileChat(false); }}>Вернуться в чаты</button></header>
          {game === "menu" ? <div className="game-cards">
            <button className="game-card" onClick={() => setGame("tic")}><span className="game-art">⭕ ❌</span><strong>Крестики-нолики</strong><small>Сыграй вдвоём на одном устройстве</small><span className="game-play">Играть <span>→</span></span></button>
            <button className="game-card" onClick={() => setGame("rps")}><span className="game-art">✊ ✋ ✌️</span><strong>Камень, ножницы, бумага</strong><small>Сразись с компьютером</small><span className="game-play">Играть <span>→</span></span></button>
          </div> : <div className="game-stage">
            <button className="game-back-link" onClick={() => setGame("menu")}>← Все игры</button>
            {game === "tic" ? <><h2>Крестики-нолики</h2><p className="game-status">{ticWinner ? `Победили ${ticWinner}!` : ticDraw ? "Ничья!" : `Ход игрока ${ticTurn}`}</p><div className="tic-board">{tic.map((cell, i) => <button key={i} className={`tic-cell ${cell === "X" ? "tic-x" : "tic-o"}`} onClick={() => playTic(i)}>{cell}</button>)}</div><button className="game-primary" onClick={resetTic}>↻ Новая игра</button></> :
            <><h2>Камень, ножницы, бумага</h2><p className="game-status">Твой счёт: {rpsScore.you} · Компьютер: {rpsScore.bot} · Ничьи: {rpsScore.draw}</p><div className="rps-choices">{[["Камень","✊"],["Ножницы","✌️"],["Бумага","✋"]].map(([name,emoji]) => <button key={name} onClick={() => playRps(name)}><span>{emoji}</span>{name}</button>)}</div>{rpsResult && <div className="rps-result"><strong>{rpsChoice}</strong><p>{rpsResult}</p></div>}<button className="game-primary" onClick={() => {setRpsChoice("");setRpsResult("");setRpsScore({you:0,bot:0,draw:0});}}>Сбросить счёт</button></>}
          </div>}
        </div> : <>

        <header className="conversation-header">
          <button className="icon-button mobile-back" onClick={() => setMobileChat(false)} aria-label="Назад"><Menu size={20} /></button>
          <div className={`avatar avatar-${activeChat.color}`}>{activeChat.initials}</div>
          <div className="conversation-person"><strong>{activeChat.name}</strong><span>{activeChat.online ? "● В сети" : activeChat.group ? "Групповой чат" : "Был(а) недавно"}</span></div>
          <div className="conversation-actions"><button className="icon-button" aria-label="Аудиозвонок"><Phone size={18} /></button><button className="icon-button" aria-label="Видеозвонок"><Video size={19} /></button><button className="icon-button" aria-label="Поиск"><Search size={19} /></button><button className="icon-button" aria-label="Ещё"><MoreHorizontal size={20} /></button></div>
        </header>
        <div className="message-area">
          <div className="date-pill">Сегодня</div>
          {activeMessages.map((message) => (
            <div key={message.id} className={`message-line ${message.mine ? "message-mine" : ""}`}>
              <div className="bubble">{message.text}<div className="message-meta"><time>{message.time}</time>{message.mine && <CheckCheck size={14} />}</div></div>
            </div>
          ))}
          {activeMessages.length === 0 && <div className="empty-conversation"><div className="empty-icon"><MessageCircle size={28} /></div><strong>Начните общение</strong><span>Напишите первое сообщение в этом чате</span></div>}
        </div>
        <form className="composer" onSubmit={(e) => { e.preventDefault(); sendMessage(); }}>
          <button type="button" className="icon-button attach-button" aria-label="Прикрепить файл"><Paperclip size={20} /></button>
          <button type="button" className="icon-button attach-button" aria-label="Добавить изображение"><Image size={19} /></button>
          <input value={draft} onChange={(e) => setDraft(e.target.value)} placeholder="Напишите сообщение..." />
          <button type="button" className="icon-button emoji-button" aria-label="Эмодзи"><Smile size={20} /></button>
          <button type="submit" className="send-button" aria-label="Отправить"><Send size={17} /></button>
        </form>
        </>}
      </section>
      <aside className="details-panel"><div className="details-top"><span>ИНФОРМАЦИЯ</span><button className="icon-button"><X size={18} /></button></div><div className={`avatar avatar-xl avatar-${activeChat.color}`}>{activeChat.initials}</div><h2>{activeChat.name}</h2><p>{activeChat.online ? "В сети" : "Профиль контакта"}</p><div className="detail-divider" /><div className="detail-item"><span>Тип чата</span><strong>{activeChat.group ? "Групповой" : "Личный"}</strong></div><div className="detail-item"><span>Уведомления</span><strong>Включены</strong></div><div className="detail-note">Это начальная версия интерфейса. Подключение аккаунтов и серверной синхронизации добавим следующим этапом.</div></aside>
    </main>
  );
}