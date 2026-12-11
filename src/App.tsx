import { useMemo, useState } from "react";
import {
  Archive, Bell, Check, CheckCheck, CirclePlus, Image, Menu, MessageCircle,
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
        <footer className="sidebar-footer"><button><Archive size={17} /> Архив</button><button><Users size={17} /> Контакты</button><button><Bell size={17} /> Уведомления</button></footer>
      </aside>

      <section className={`conversation ${mobileChat ? "conversation-visible" : ""}`}>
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
      </section>
      <aside className="details-panel"><div className="details-top"><span>ИНФОРМАЦИЯ</span><button className="icon-button"><X size={18} /></button></div><div className={`avatar avatar-xl avatar-${activeChat.color}`}>{activeChat.initials}</div><h2>{activeChat.name}</h2><p>{activeChat.online ? "В сети" : "Профиль контакта"}</p><div className="detail-divider" /><div className="detail-item"><span>Тип чата</span><strong>{activeChat.group ? "Групповой" : "Личный"}</strong></div><div className="detail-item"><span>Уведомления</span><strong>Включены</strong></div><div className="detail-note">Это начальная версия интерфейса. Подключение аккаунтов и серверной синхронизации добавим следующим этапом.</div></aside>
    </main>
  );
}