/**
 * Interactive product demo on the hero mockup. The markup in index.astro is the
 * first paint and the no-JS version; this script makes every control in it act
 * like the app (vasyaapp 1.15): accounts and folders on the rail, arranged by
 * drag and drop and the right-click menu as in vasyaapp 1.18, search and
 * tabs over the chat list, chats, sending text, voice and attachments, the chat
 * menu, in-chat search, QR and settings, bulk leave of channels, and the agent
 * column that reads the open chat and drafts a reply. Invented data only; the
 * only request is the agent accent colours from themes.marketmaker.cc. Texts
 * follow <html lang> (en/ru); static strings come from window.translations.
 */
import {
  applyDrop, FOLDER_COLORS, folderLabel, folderOf, newFolderWith, nudge, railKey, takeOutOfFolder, ungroup, updateFolder,
  type FolderColor, type RailFolderEntry, type RailItem, type RailLayout,
} from './railLayout';
import { bump, createRailDrag, flip } from './railDrag';

type Lang = 'en' | 'ru';
type Kind = 'user' | 'group' | 'channel';
type L2 = Record<Lang, string>;
type MsgType = 'text' | 'voice' | 'photo' | 'file';
interface Msg { out: boolean; text: string; time: string; type?: MsgType; secs?: number }
interface Chat {
  id: string;
  kind: Kind;
  title: L2;
  letter: string;
  time: string;
  star?: boolean;
  unread?: number;
  muted?: boolean;
  /** Created in the demo by the visitor: no one else is in it. */
  own?: boolean;
  /** The original chat keeps its voice-message story in the markup. */
  story?: boolean;
  msgs: Record<Lang, Msg[]>;
  replies: Record<Lang, string[]>;
}

const m = (out: boolean, text: string, time: string): Msg => ({ out, text, time });

const CHATS: Chat[] = [
  {
    id: 'artem', kind: 'user', title: { en: 'Artem (Project Lead)', ru: 'Артем (тимлид)' }, letter: 'A', time: '10:30', unread: 2, star: true, story: true,
    msgs: { en: [], ru: [] },
    replies: { en: ['Sounds good!', 'Let me check and get back to you.', '👍'], ru: ['Отлично!', 'Сейчас проверю и отвечу.', '👍'] },
  },
  {
    id: 'lena', kind: 'user', title: { en: 'Lena Petrova', ru: 'Лена Петрова' }, letter: 'L', time: '12:04',
    msgs: {
      en: [m(false, 'The feature looks great!', '12:04'), m(true, 'Thanks! I will send you the build tonight.', '12:05')],
      ru: [m(false, 'Фича выглядит отлично!', '12:04'), m(true, 'Спасибо! Вечером пришлю сборку.', '12:05')],
    },
    replies: { en: ['Nice, keep going.', 'Got it, thanks!'], ru: ['Класс, продолжайте.', 'Получила, спасибо!'] },
  },
  {
    id: 'work', kind: 'group', title: { en: 'Work Group', ru: 'Рабочий чат' }, letter: 'W', time: '11:58', unread: 3,
    msgs: {
      en: [m(false, 'Meeting in 5 mins', '11:58'), m(true, 'Joining now.', '11:59')],
      ru: [m(false, 'Встреча через 5 минут', '11:58'), m(true, 'Уже подключаюсь.', '11:59')],
    },
    replies: { en: ['See you there.', 'Agenda is in the doc.'], ru: ['Ждем.', 'Повестка в документе.'] },
  },
  ...([
    ['news', 'Daily News', 'Ежедневные новости', 'D', '09:12', 'Markets open higher today', 'Рынки сегодня открылись ростом'],
    ['crypto', 'Crypto Signals', 'Крипто сигналы', 'C', '08:40', 'BTC breaks resistance!!!', 'BTC пробивает сопротивление!!!'],
    ['deals', 'Hot Deals', 'Горячие скидки', 'H', 'Yesterday', '-70% only today', '-70% только сегодня'],
    ['memes', 'Memes Daily', 'Мемы каждый день', 'M', 'Yesterday', 'New batch is here', 'Свежая подборка'],
    ['promo', 'Casino Promo', 'Казино промо', 'K', 'Mon', 'FREE SPINS for you', 'БЕСПЛАТНЫЕ ВРАЩЕНИЯ для вас'],
    ['jobs', 'Remote Jobs', 'Удаленная работа', 'R', 'Mon', '120 new vacancies', '120 новых вакансий'],
  ] as const).map(([id, en, ru, letter, time, pen, pru]): Chat => ({
    id, kind: 'channel', title: { en, ru }, letter, time, unread: 1 + (id.length % 4),
    msgs: { en: [m(false, pen, time)], ru: [m(false, pru, time)] },
    replies: { en: [], ru: [] },
  })),
  {
    id: 'dev', kind: 'group', title: { en: 'Open Source Devs', ru: 'Опенсорс разработчики' }, letter: 'O', time: 'Sun',
    msgs: { en: [m(false, 'PR merged, thanks all', 'Sun')], ru: [m(false, 'PR влит, всем спасибо', 'Sun')] },
    replies: { en: ['Merged.'], ru: ['Влито.'] },
  },
];

/** The other accounts on the rail. Invented people and places only. */
const WA: Chat[] = [
  {
    id: 'mom', kind: 'user', title: { en: 'Mom', ru: 'Мама' }, letter: 'M', time: '13:20', unread: 1, star: true,
    msgs: { en: [m(false, 'Are you coming on Sunday?', '13:20')], ru: [m(false, 'В воскресенье приедешь?', '13:20')] },
    replies: { en: ['Great, I will bake a pie.', 'Call me when you leave.'], ru: ['Отлично, испеку пирог.', 'Позвони, как выедешь.'] },
  },
  {
    id: 'family', kind: 'group', title: { en: 'Family', ru: 'Семья' }, letter: 'F', time: '12:47',
    msgs: { en: [m(false, 'Photos from the weekend are in the album', '12:47')], ru: [m(false, 'Фото с выходных в альбоме', '12:47')] },
    replies: { en: ['❤️'], ru: ['❤️'] },
  },
  {
    id: 'house', kind: 'group', title: { en: 'Our building', ru: 'Наш дом' }, letter: 'B', time: '10:05', unread: 12, muted: true,
    msgs: { en: [m(false, 'No water tomorrow from 10 to 14', '10:05')], ru: [m(false, 'Завтра с 10 до 14 не будет воды', '10:05')] },
    replies: { en: ['Thanks for the heads-up.'], ru: ['Спасибо, что предупредили.'] },
  },
  {
    id: 'max', kind: 'user', title: { en: 'Max', ru: 'Макс' }, letter: 'M', time: '09:18',
    msgs: { en: [m(false, 'Football on Thursday?', '09:18')], ru: [m(false, 'Футбол в четверг?', '09:18')] },
    replies: { en: ['Great, 7 pm at the usual place.', 'Bring the ball.'], ru: ['Отлично, в 19:00 на старом месте.', 'Мяч с тебя.'] },
  },
];

const TGW: Chat[] = [
  {
    id: 'design', kind: 'group', title: { en: 'Design team', ru: 'Дизайн' }, letter: 'D', time: '12:30',
    msgs: {
      en: [m(false, 'New mockups for the settings page are ready', '12:30'), m(true, 'Looking now', '12:31')],
      ru: [m(false, 'Новые макеты страницы настроек готовы', '12:30'), m(true, 'Смотрю', '12:31')],
    },
    replies: { en: ['Thanks, fixing them now.'], ru: ['Спасибо, сейчас поправим.'] },
  },
  {
    id: 'oleg', kind: 'user', title: { en: 'Oleg (CTO)', ru: 'Олег (CTO)' }, letter: 'O', time: '11:15', star: true,
    msgs: { en: [m(false, 'Can you review my PR before lunch?', '11:15')], ru: [m(false, 'Посмотришь мой PR до обеда?', '11:15')] },
    replies: { en: ['Thanks!', 'Merging after your review.'], ru: ['Спасибо!', 'Волью после твоего ревью.'] },
  },
  {
    id: 'standup', kind: 'group', title: { en: 'Daily standup', ru: 'Ежедневный созвон' }, letter: 'S', time: '10:00', unread: 2,
    msgs: { en: [m(false, 'Call starts in 10 minutes', '10:00')], ru: [m(false, 'Созвон через 10 минут', '10:00')] },
    replies: { en: ['Waiting for you.'], ru: ['Ждем.'] },
  },
  {
    id: 'releases', kind: 'channel', title: { en: 'Release notes', ru: 'Релизы' }, letter: 'R', time: '09:40',
    msgs: { en: [m(false, 'Version 2.4 is out', '09:40')], ru: [m(false, 'Вышла версия 2.4', '09:40')] },
    replies: { en: [], ru: [] },
  },
];

const MAIL: Chat[] = [
  {
    id: 'anna', kind: 'user', title: { en: 'Anna Smirnova', ru: 'Анна Смирнова' }, letter: 'A', time: '12:02', unread: 1,
    msgs: { en: [m(false, 'Contract draft attached. Can we sign on Friday?', '12:02')], ru: [m(false, 'Черновик договора во вложении. Подпишем в пятницу?', '12:02')] },
    replies: { en: ['Great, see you on Friday.', 'Thanks!'], ru: ['Отлично, до пятницы.', 'Спасибо!'] },
  },
  {
    id: 'team', kind: 'group', title: { en: 'Team (5 people)', ru: 'Команда (5 человек)' }, letter: 'T', time: '10:44',
    msgs: { en: [m(false, 'Offsite agenda for next week', '10:44')], ru: [m(false, 'Повестка выезда на следующей неделе', '10:44')] },
    replies: { en: ['Great.'], ru: ['Отлично.'] },
  },
  {
    id: 'hotel', kind: 'user', title: { en: 'Hotel booking', ru: 'Бронь отеля' }, letter: 'H', time: '09:31',
    msgs: { en: [m(false, 'Your booking for 12 to 14 March is confirmed', '09:31')], ru: [m(false, 'Бронь на 12-14 марта подтверждена', '09:31')] },
    replies: { en: [], ru: [] },
  },
];

/** What the agent says about each chat: the gist, and a draft when a reply makes sense. */
const NOTES: Record<string, { gist: L2; draft?: L2 }> = {
  artem: {
    gist: { en: 'Artem praises the local transcription and suggests discussing the release tomorrow at 11. You agreed.', ru: 'Артем хвалит локальную расшифровку и зовет завтра в 11 обсудить релиз. Вы согласились.' },
    draft: { en: 'I will send the agenda by tonight so the call takes half an hour.', ru: 'Скину повестку на завтра к вечеру, чтобы созвон занял полчаса.' },
  },
  lena: {
    gist: { en: 'Lena likes the feature; you promised to send the build tonight.', ru: 'Лене нравится фича, вы обещали сборку вечером.' },
    draft: { en: 'Lena, the build is ready, the link is in your email. Waiting for your feedback.', ru: 'Лена, сборка готова, ссылка в почте. Жду отзыв.' },
  },
  work: {
    gist: { en: 'The meeting starts in 5 minutes and you are joining.', ru: 'Встреча через 5 минут, вы подключаетесь.' },
    draft: { en: 'I will be 2 minutes late, start without me.', ru: 'Опоздаю на 2 минуты, начинайте без меня.' },
  },
  dev: {
    gist: { en: 'The PR was merged and the team says thanks.', ru: 'PR влит, команда благодарит.' },
    draft: { en: 'Thanks for the review! Next PR tomorrow.', ru: 'Спасибо за ревью! Следующий PR завтра.' },
  },
  mom: {
    gist: { en: 'Mom asks whether you are coming on Sunday.', ru: 'Мама спрашивает, приедете ли в воскресенье.' },
    draft: { en: 'Yes, I will come for lunch. What should I bring?', ru: 'Да, приеду к обеду. Что привезти?' },
  },
  family: {
    gist: { en: 'New weekend photos are in the album.', ru: 'В альбоме новые фото с выходных.' },
    draft: { en: 'Great photos! Saving them.', ru: 'Классные фото! Сохраню себе.' },
  },
  house: {
    gist: { en: 'No water tomorrow from 10 to 14.', ru: 'Завтра с 10 до 14 не будет воды.' },
    draft: { en: 'Thanks for the heads-up.', ru: 'Спасибо, что предупредили.' },
  },
  max: {
    gist: { en: 'Max invites you to football on Thursday.', ru: 'Макс зовет на футбол в четверг.' },
    draft: { en: 'I am in. What time?', ru: 'Я в деле. Во сколько?' },
  },
  design: {
    gist: { en: 'Mockups for the settings page are ready and you are reviewing them.', ru: 'Готовы макеты страницы настроек, вы их смотрите.' },
    draft: { en: 'Done. I left two comments right in the file.', ru: 'Посмотрел. Два комментария оставил прямо в файле.' },
  },
  oleg: {
    gist: { en: 'Oleg asks for a review of his PR before lunch.', ru: 'Олег просит ревью PR до обеда.' },
    draft: { en: 'I will review it by 1 pm and get back to you.', ru: 'Посмотрю до 13:00 и отпишусь.' },
  },
  standup: {
    gist: { en: 'The call starts in 10 minutes.', ru: 'Созвон через 10 минут.' },
    draft: { en: 'Joining in a minute.', ru: 'Буду через минуту.' },
  },
  anna: {
    gist: { en: 'Anna sent a contract draft and suggests signing on Friday.', ru: 'Анна прислала черновик договора и предлагает подписать в пятницу.' },
    draft: { en: 'Anna, Friday works. I will read the contract by Thursday.', ru: 'Анна, пятница подходит. Прочитаю договор до четверга.' },
  },
  team: {
    gist: { en: 'The agenda for next week\u2019s offsite.', ru: 'Повестка выезда на следующей неделе.' },
    draft: { en: 'Thanks, I read the agenda. No questions.', ru: 'Спасибо, повестку посмотрел. Вопросов нет.' },
  },
  hotel: {
    gist: { en: 'Your booking for 12 to 14 March is confirmed.', ru: 'Бронь на 12-14 марта подтверждена.' },
  },
};

type AccId = 'tg' | 'wa' | 'tgw' | 'mail';
type AccKind = 'telegram' | 'whatsapp' | 'email';
const ACC: Record<AccId, { kind: AccKind; name: L2; handle: string; where: L2 }> = {
  tg: { kind: 'telegram', name: { en: 'Alex Ivanov', ru: 'Алекс Иванов' }, handle: '@vasya_demo', where: { en: 'Telegram', ru: 'Telegram' } },
  wa: { kind: 'whatsapp', name: { en: 'Alex Ivanov', ru: 'Алекс Иванов' }, handle: '+7 900 000-00-00', where: { en: 'WhatsApp', ru: 'WhatsApp' } },
  tgw: { kind: 'telegram', name: { en: 'Nord Studio', ru: 'Nord Studio' }, handle: '@vasya_demo_work', where: { en: 'Telegram, Work', ru: 'Telegram, Работа' } },
  mail: { kind: 'email', name: { en: 'Nord Studio', ru: 'Nord Studio' }, handle: 'nord@example.com', where: { en: 'Email, Work', ru: 'Почта, Работа' } },
};

const clone = (list: Chat[]): Chat[] =>
  list.map((c) => ({ ...c, msgs: { en: [...c.msgs.en], ru: [...c.msgs.ru] }, replies: { ...c.replies } }));
const freshStore = (): Record<AccId, Chat[]> => ({ tg: clone(CHATS), wa: clone(WA), tgw: clone(TGW), mail: clone(MAIL) });
const firstChat = (list: Chat[]) => (list.find((c) => c.kind !== 'channel') ?? list[0])?.id ?? '';

const AGENTS = { claude: 'Claude Code', codex: 'Codex' } as const;
type AgentId = keyof typeof AGENTS;

const T = {
  en: {
    all: 'All', contacts: 'Contacts', favorites: 'Favorites', noChats: 'No chats found',
    selected: (n: number) => n + ' selected', allChannels: (n: number) => 'All channels (' + n + ')', clear: 'Clear',
    leave: (n: number) => 'Leave ' + n, confirm: (n: number) => 'Leave ' + n + ' chats?',
    confirmNote: 'You will leave all of them. This cannot be undone.', cancel: 'Cancel', close: 'Close',
    running: (d: number, n: number) => 'Leaving ' + d + ' of ' + n,
    done: (n: number) => 'Left ' + n + ' chats. The real app does the same for your Telegram.', restart: 'Restart demo',
    placeholder: 'Write a message...', readOnly: 'Channel: read only', typing: 'typing…',
    online: 'online', group: 'group', channel: 'channel', email: 'email', emptyChat: 'No messages yet. Write the first one.',
    voice: 'Voice message', photo: 'Photo', recording: 'Recording', recHint: 'click the mic again to send',
    myVoice: 'I will call you back in five minutes, I am driving.', play: 'Play voice message', pause: 'Pause',
    attachPhoto: 'Photo or Video', attachDoc: 'Document', attachCamera: 'Camera', docName: 'Contract.pdf', docSize: '240 KB',
    newGroup: 'New group', newChannel: 'New channel',
    info: 'Info', mute: 'Mute', unmute: 'Unmute', deleteLeave: 'Delete and Leave',
    mutedNote: 'Notifications for this chat are off', unmutedNote: 'Notifications for this chat are on',
    deleteConfirm: (t: string) => 'Delete "' + t + '" and leave?', deleteNote: 'The chat disappears from the list. Nothing in the demo is sent anywhere.',
    msearch: 'Search messages', found: (n: number) => n + ' found',
    qrTitle: 'My QR Code', qrHint: { telegram: 'Scan with your phone camera or Telegram to open my profile', whatsapp: 'Scan with your phone camera to start a WhatsApp chat with me', email: '' },
    qrNote: 'In the demo the code opens vasya.app', qrNone: 'Email has no QR code. Share the address instead.',
    settings: 'Settings', language: 'Language', transcribe: 'Voice message transcription', agent: 'Agent',
    addAccount: 'Add account', mail: 'Email', addNote: (n: string) => 'In the app this opens the ' + n + ' sign-in. Accounts in the demo are invented.',
    account: 'Account', messages: 'Messages',
    banner: (a: string) => 'Demo: the answers are scripted. In the app, your own ' + a + ' runs here on your subscription.',
    ask: 'What is this chat about and what should I reply?',
    reading: (t: string, n: number) => 'Reading "' + t + '": ' + n + (n === 1 ? ' message.' : ' messages.'),
    gist: 'Gist:', draft: 'Draft reply:', insert: 'Insert into the message field',
    inserted: 'Inserted. Edit it and press Enter: you always send.',
    lastPost: (t: string) => 'Last post: ' + t,
    channelNote: 'This is a channel, replies are off. To leave many channels at once, click the checklist icon above the chats.',
    emptyNote: 'The chat is empty, there is nothing to reply to yet.', ownNote: 'This is your new chat, nobody else is in it yet.',
    noReply: 'This is an automated message, no reply needed.',
    canned: (a: string) => 'In the demo my answers are scripted. In the app ' + a + ' sees the open chat, answers questions about it and drafts replies. You always send.',
    railNew: 'New folder', railMoveTo: (n: string) => 'Move to ' + n, railRemove: 'Remove from folder',
    railSettings: 'Folder settings', railOpen: 'Open folder', railClose: 'Close folder', railUngroup: 'Ungroup',
    railName: 'Folder name', railColor: 'Folder color',
  },
  ru: {
    all: 'Все', contacts: 'Контакты', favorites: 'Избранное', noChats: 'Чаты не найдены',
    selected: (n: number) => 'Выбрано: ' + n, allChannels: (n: number) => 'Все каналы (' + n + ')', clear: 'Сбросить',
    leave: (n: number) => 'Выйти из ' + n, confirm: (n: number) => 'Выйти из чатов: ' + n + '?',
    confirmNote: 'Вы выйдете из всех. Отменить нельзя.', cancel: 'Отмена', close: 'Закрыть',
    running: (d: number, n: number) => 'Выход: ' + d + ' из ' + n,
    done: (n: number) => 'Вышли из чатов: ' + n + '. В настоящем приложении так же с вашим Telegram.', restart: 'Заново',
    placeholder: 'Написать сообщение...', readOnly: 'Канал: только чтение', typing: 'печатает…',
    online: 'в сети', group: 'группа', channel: 'канал', email: 'почта', emptyChat: 'Сообщений пока нет. Напишите первое.',
    voice: 'Голосовое сообщение', photo: 'Фото', recording: 'Запись', recHint: 'нажмите микрофон, чтобы отправить',
    myVoice: 'Перезвоню через пять минут, сейчас за рулем.', play: 'Слушать голосовое', pause: 'Пауза',
    attachPhoto: 'Фото или Видео', attachDoc: 'Документ', attachCamera: 'Камера', docName: 'Договор.pdf', docSize: '240 КБ',
    newGroup: 'Новая группа', newChannel: 'Новый канал',
    info: 'Инфо', mute: 'Без звука', unmute: 'Со звуком', deleteLeave: 'Удалить и выйти',
    mutedNote: 'Уведомления этого чата выключены', unmutedNote: 'Уведомления этого чата включены',
    deleteConfirm: (t: string) => 'Удалить "' + t + '" и выйти?', deleteNote: 'Чат исчезнет из списка. В демо ничего никуда не отправляется.',
    msearch: 'Поиск сообщений', found: (n: number) => 'Найдено: ' + n,
    qrTitle: 'Мой QR-код', qrHint: { telegram: 'Отсканируйте камерой телефона или Telegram, чтобы открыть мой профиль', whatsapp: 'Отсканируйте камерой телефона, чтобы начать со мной чат в WhatsApp', email: '' },
    qrNote: 'В демо код ведет на vasya.app', qrNone: 'У почты нет QR-кода. Дайте адрес.',
    settings: 'Настройки', language: 'Язык', transcribe: 'Расшифровка голосовых', agent: 'Агент',
    addAccount: 'Добавить аккаунт', mail: 'Почта', addNote: (n: string) => 'В приложении здесь откроется вход: ' + n + '. Аккаунты в демо выдуманные.',
    account: 'Аккаунт', messages: 'Сообщений',
    banner: (a: string) => 'Демо: ответы заготовлены. В приложении здесь работает ваш ' + a + ' по вашей подписке.',
    ask: 'Что в этом чате и что ответить?',
    reading: (t: string, n: number) => 'Читаю чат "' + t + '", сообщений: ' + n + '.',
    gist: 'Суть:', draft: 'Черновик ответа:', insert: 'Вставить в поле ввода',
    inserted: 'Вставлено. Поправьте и нажмите Enter: отправляете всегда вы.',
    lastPost: (t: string) => 'Последний пост: ' + t,
    channelNote: 'Это канал, ответить в него нельзя. Чтобы выйти из многих каналов разом, нажмите значок списка над чатами.',
    emptyNote: 'Чат пустой, отвечать пока не на что.', ownNote: 'Это ваш новый чат, в нем пока никого нет.',
    noReply: 'Это автоматическое письмо, ответ не нужен.',
    canned: (a: string) => 'В демо ответы заготовлены. В приложении ' + a + ' видит открытый чат, отвечает на вопросы о нем и пишет черновики. Отправляете всегда вы.',
    railNew: 'Новая папка', railMoveTo: (n: string) => 'Переместить в папку ' + n, railRemove: 'Убрать из папки',
    railSettings: 'Настройки папки', railOpen: 'Развернуть папку', railClose: 'Свернуть папку', railUngroup: 'Расформировать',
    railName: 'Название папки', railColor: 'Цвет папки',
  },
};

/** QR code of https://vasya.app (25x25 modules, ECC M), dark modules as one path. */
const QR_PATH = 'M0 0h7v1h-7zM8 0h1v1h-1zM11 0h2v1h-2zM14 0h3v1h-3zM18 0h7v1h-7zM0 1h1v1h-1zM6 1h1v1h-1zM8 1h1v1h-1zM10 1h2v1h-2zM18 1h1v1h-1zM24 1h1v1h-1zM0 2h1v1h-1zM2 2h3v1h-3zM6 2h1v1h-1zM8 2h1v1h-1zM11 2h2v1h-2zM15 2h2v1h-2zM18 2h1v1h-1zM20 2h3v1h-3zM24 2h1v1h-1zM0 3h1v1h-1zM2 3h3v1h-3zM6 3h1v1h-1zM10 3h2v1h-2zM18 3h1v1h-1zM20 3h3v1h-3zM24 3h1v1h-1zM0 4h1v1h-1zM2 4h3v1h-3zM6 4h1v1h-1zM8 4h1v1h-1zM11 4h1v1h-1zM14 4h1v1h-1zM16 4h1v1h-1zM18 4h1v1h-1zM20 4h3v1h-3zM24 4h1v1h-1zM0 5h1v1h-1zM6 5h1v1h-1zM10 5h3v1h-3zM16 5h1v1h-1zM18 5h1v1h-1zM24 5h1v1h-1zM0 6h7v1h-7zM8 6h1v1h-1zM10 6h1v1h-1zM12 6h1v1h-1zM14 6h1v1h-1zM16 6h1v1h-1zM18 6h7v1h-7zM10 7h4v1h-4zM0 8h1v1h-1zM3 8h7v1h-7zM13 8h1v1h-1zM15 8h1v1h-1zM17 8h1v1h-1zM20 8h1v1h-1zM22 8h3v1h-3zM0 9h1v1h-1zM2 9h2v1h-2zM5 9h1v1h-1zM8 9h2v1h-2zM12 9h2v1h-2zM15 9h1v1h-1zM19 9h5v1h-5zM0 10h1v1h-1zM3 10h2v1h-2zM6 10h1v1h-1zM8 10h3v1h-3zM13 10h1v1h-1zM15 10h4v1h-4zM21 10h1v1h-1zM24 10h1v1h-1zM0 11h1v1h-1zM2 11h1v1h-1zM5 11h1v1h-1zM11 11h3v1h-3zM16 11h1v1h-1zM18 11h2v1h-2zM21 11h4v1h-4zM0 12h1v1h-1zM3 12h2v1h-2zM6 12h2v1h-2zM9 12h1v1h-1zM12 12h2v1h-2zM15 12h2v1h-2zM18 12h1v1h-1zM24 12h1v1h-1zM0 13h2v1h-2zM4 13h2v1h-2zM13 13h5v1h-5zM20 13h1v1h-1zM23 13h1v1h-1zM0 14h3v1h-3zM6 14h1v1h-1zM9 14h5v1h-5zM15 14h2v1h-2zM18 14h1v1h-1zM20 14h5v1h-5zM0 15h1v1h-1zM2 15h4v1h-4zM10 15h2v1h-2zM15 15h1v1h-1zM17 15h1v1h-1zM19 15h1v1h-1zM21 15h2v1h-2zM24 15h1v1h-1zM0 16h1v1h-1zM6 16h3v1h-3zM14 16h1v1h-1zM16 16h5v1h-5zM22 16h2v1h-2zM8 17h1v1h-1zM10 17h5v1h-5zM16 17h1v1h-1zM20 17h1v1h-1zM22 17h2v1h-2zM0 18h7v1h-7zM8 18h1v1h-1zM11 18h1v1h-1zM16 18h1v1h-1zM18 18h1v1h-1zM20 18h1v1h-1zM24 18h1v1h-1zM0 19h1v1h-1zM6 19h1v1h-1zM8 19h2v1h-2zM12 19h1v1h-1zM14 19h1v1h-1zM16 19h1v1h-1zM20 19h1v1h-1zM23 19h2v1h-2zM0 20h1v1h-1zM2 20h3v1h-3zM6 20h1v1h-1zM8 20h3v1h-3zM12 20h9v1h-9zM24 20h1v1h-1zM0 21h1v1h-1zM2 21h3v1h-3zM6 21h1v1h-1zM8 21h2v1h-2zM14 21h5v1h-5zM23 21h2v1h-2zM0 22h1v1h-1zM2 22h3v1h-3zM6 22h1v1h-1zM9 22h1v1h-1zM12 22h1v1h-1zM14 22h2v1h-2zM20 22h5v1h-5zM0 23h1v1h-1zM6 23h1v1h-1zM9 23h2v1h-2zM14 23h1v1h-1zM17 23h1v1h-1zM19 23h2v1h-2zM22 23h3v1h-3zM0 24h7v1h-7zM8 24h3v1h-3zM13 24h2v1h-2zM16 24h1v1h-1zM18 24h1v1h-1zM21 24h1v1h-1zM24 24h1v1h-1z';

const svg = (body: string, size = 18) =>
  '<svg aria-hidden="true" width="' + size + '" height="' + size + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' + body + '</svg>';
const IC = {
  check: '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>',
  muted: svg('<polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="23" y1="9" x2="17" y2="15"/><line x1="17" y1="9" x2="23" y2="15"/>', 14),
  photo: svg('<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/>'),
  doc: svg('<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/>'),
  camera: svg('<path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/>'),
  group: svg('<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>'),
  channel: svg('<path d="M3 11l18-5v12L3 14v-3z"/><path d="M11.6 16.8a3 3 0 1 1-5.8-1.6"/>'),
  info: svg('<circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/>'),
  bell: svg('<path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/>'),
  trash: svg('<polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/>'),
  send: svg('<line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/>', 20),
  search: svg('<circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>', 16),
  x: svg('<line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>', 16),
  // Rail menu icons, as in vasyaapp's AccountSwitcher.
  newFolder: svg('<path d="M3 7.5A2.5 2.5 0 0 1 5.5 5h3.6l2 2h7.4A2.5 2.5 0 0 1 21 9.5v8a2.5 2.5 0 0 1-2.5 2.5h-13A2.5 2.5 0 0 1 3 17.5zM12 11v6M9 14h6"/>', 16),
  takeOut: svg('<path d="M3 7.5A2.5 2.5 0 0 1 5.5 5h3.6l2 2h7.4A2.5 2.5 0 0 1 21 9.5v8a2.5 2.5 0 0 1-2.5 2.5h-13A2.5 2.5 0 0 1 3 17.5zM9 14h6"/>', 16),
  pencil: svg('<path d="M12 20h9M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4z"/>', 16),
  down: svg('<path d="M6 9l6 6 6-6"/>', 16),
  up: svg('<path d="M18 15l-6-6-6 6"/>', 16),
  ungroup: svg('<path d="M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z"/>', 16),
};
const BARS = [8, 14, 18, 12, 16, 20, 14, 10, 16, 18, 12, 8, 14, 16, 10, 12];

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);
const lang = (): Lang => (document.documentElement.lang === 'ru' ? 'ru' : 'en');
const tr = (key: string): string => ((window as unknown as { translations?: Record<Lang, Record<string, string>> }).translations?.[lang()]?.[key]) ?? '';
const now = () => new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
const sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
const fmt = (s: number) => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');
const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export function initDemo(): void {
  const root = document.querySelector<HTMLElement>('.appMockup');
  if (!root) return;
  const $ = <E extends HTMLElement = HTMLElement>(sel: string) => root.querySelector<E>(sel);
  const list = $('.chatList');
  const filters = $('.chatFilters');
  const inner = $('.messageListInner');
  const msgList = $('.messageList');
  const header = $('.chatHeader');
  const headerTitle = $('.chatHeaderTitle');
  const headerStatus = $('.chatHeaderStatus');
  const inputInner = $('.messageInputInner');
  const input = $<HTMLInputElement>('.demoInput');
  const search = $<HTMLInputElement>('.searchInput');
  const searchClear = $('.searchClear');
  const selectBtn = $('.demoSelectBtn');
  const attachBtn = $<HTMLButtonElement>('.attachBtn');
  const micBtn = $<HTMLButtonElement>('.micBtn');
  const dock = $('.agentDock');
  const dockRail = $('.dockRail');
  const dockLog = $('.dockLog');
  const dockTerm = $('.dockTerm');
  const dockForm = $<HTMLFormElement>('.dockPrompt');
  const dockInput = $<HTMLInputElement>('.dockInput');
  const seesWhat = $('.dockSeesWhat');
  const seesWhere = $('.dockSeesWhere');
  if (!list || !filters || !inner || !msgList || !header || !headerTitle || !headerStatus || !inputInner || !input || !search
    || !searchClear || !selectBtn || !attachBtn || !micBtn || !dock || !dockRail || !dockLog || !dockTerm || !dockForm
    || !dockInput || !seesWhat || !seesWhere) return;
  const storyHtml = inner.innerHTML; // the voice-message story; its data-t texts are re-applied on render
  /** Fill the story texts in the page language. The demo owns them, so the page-wide language pass cannot drop the quotes. */
  function translateStory() {
    inner!.querySelectorAll<HTMLElement>('[data-t]').forEach((e) => {
      const v = tr(e.dataset.t!);
      if (!v) return;
      e.textContent = e.classList.contains('transcription') ? '"' + v + '"' : v;
      e.removeAttribute('data-t');
    });
  }
  translateStory();
  const micHtml = micBtn.innerHTML;

  let store = freshStore();
  let acc: AccId = 'tg';
  let chats = store.tg;
  let openId = 'artem';
  let filter: 'all' | 'user' | 'star' = 'all';
  let query = '';
  let selecting = false;
  let busy = false;
  let created = 0;
  let agent: AgentId = 'claude';
  let transcribe = true;
  const picked = new Set<string>();
  let anchor: string | null = null;

  // ---- elements the static markup does not need -----------------------------
  const el = (tag: string, cls: string, html = '') => {
    const e = document.createElement(tag);
    e.className = cls;
    if (html) e.innerHTML = html;
    return e;
  };
  const bar = el('div', 'demoBar');
  bar.hidden = true;
  filters.after(bar);
  const overlay = el('div', 'demoOverlay');
  overlay.hidden = true;
  root.appendChild(overlay);
  const menu = el('div', 'demoMenu');
  menu.hidden = true;
  menu.setAttribute('role', 'menu');
  root.appendChild(menu);
  const toast = el('div', 'demoToast');
  toast.setAttribute('role', 'status');
  root.appendChild(toast);
  const recInfo = el('div', 'recInfo');
  recInfo.hidden = true;
  inputInner.appendChild(recInfo);
  const msBar = el('div', 'msgSearch', IC.search + '<input class="msgSearchInput" type="text" autocomplete="off" spellcheck="false" maxlength="60" /><span class="msgSearchCount"></span><button class="iconBtn" type="button" data-a="msearch-close">' + IC.x + '</button>');
  msBar.hidden = true;
  header.after(msBar);
  const msInput = msBar.querySelector<HTMLInputElement>('.msgSearchInput')!;
  const msCount = msBar.querySelector<HTMLElement>('.msgSearchCount')!;
  let mq: string | null = null;

  const cur = () => chats.find((c) => c.id === openId);
  const setChats = (next: Chat[]) => { chats = next; store[acc] = next; };
  const canWrite = (c?: Chat) => !!c && (c.kind !== 'channel' || !!c.own);
  const statusOf = (c: Chat) => {
    const L = T[lang()];
    return c.kind === 'channel' ? L.channel : c.kind === 'group' ? L.group : ACC[acc].kind === 'email' ? L.email : L.online;
  };
  const msgCount = (c: Chat) => c.msgs[lang()].length + (c.story ? 4 : 0);
  const lastText = (c: Chat) => {
    const L = T[lang()];
    const last = c.msgs[lang()].at(-1);
    if (!last) return c.story ? L.voice : '';
    return last.type === 'voice' ? L.voice : last.type === 'photo' ? L.photo : last.type === 'file' ? L.docName : last.text;
  };

  // ---- rendering --------------------------------------------------------------
  const inTab = (c: Chat) => (filter === 'all' ? true : filter === 'star' ? !!c.star : c.kind === 'user');
  const matches = (c: Chat) => !query || c.title[lang()].toLowerCase().includes(query) || lastText(c).toLowerCase().includes(query);
  const visible = () => chats.filter((c) => inTab(c) && matches(c));
  const leavable = (c: Chat) => c.kind !== 'user';

  function renderFilters() {
    const L = T[lang()];
    const unread = chats.reduce((s, c) => s + (c.muted ? 0 : c.unread ?? 0), 0);
    const tabs: Array<[typeof filter, string]> = [['all', L.all], ['user', L.contacts], ['star', L.favorites]];
    filters!.innerHTML = tabs
      .map(([k, label]) => '<button class="filterBtn demoFilter' + (filter === k ? ' filterActive' : '') + '" type="button" data-f="' + k + '" aria-pressed="' + (filter === k) + '">'
        + '<span>' + esc(label) + '</span>' + (k === 'all' && unread ? '<span class="filterBadge">' + unread + '</span>' : '') + '</button>')
      .join('');
  }

  function renderList() {
    const L = T[lang()];
    const rows = visible();
    list!.innerHTML = rows.length
      ? rows.map((c) => {
          const on = picked.has(c.id);
          const cls = 'chatItem demoChat' + (c.id === openId && !selecting ? ' chatSelected' : '') + (selecting ? ' selecting' : '') + (on ? ' picked' : '') + (selecting && !leavable(c) ? ' locked' : '');
          return '<div class="' + cls + '" role="button" tabindex="0" data-id="' + c.id + '">'
            + (selecting ? '<span class="selBox' + (on ? ' on' : '') + '">' + (on ? IC.check : '') + '</span>' : '')
            + '<div class="chatAvatar">' + esc(c.letter) + '</div><div class="chatInfo">'
            + '<div class="chatInfoTop"><span class="chatTitle">' + esc(c.title[lang()]) + (c.muted ? '<span class="mutedIcon" aria-label="' + esc(L.mute) + '">' + IC.muted + '</span>' : '') + '</span><span class="chatTime">' + esc(timeLabel(c.time)) + '</span></div>'
            + '<div class="chatInfoBottom"><div class="chatPreview">' + esc(lastText(c)) + '</div>' + (c.unread ? '<div class="unreadCount' + (c.muted ? ' muted' : '') + '">' + c.unread + '</div>' : '') + '</div>'
            + '</div></div>';
        }).join('')
      : '<div class="demoEmpty">' + esc(L.noChats) + '</div>';
  }

  function renderBar() {
    const L = T[lang()];
    bar.hidden = !selecting;
    root!.classList.toggle('selectingMode', selecting);
    selectBtn!.classList.toggle('active', selecting);
    if (!selecting) return;
    const channels = visible().filter((c) => c.kind === 'channel');
    bar.innerHTML = '<div class="demoBarTop"><b>' + esc(L.selected(picked.size)) + '</b><button class="demoLink" type="button" data-a="exit">' + esc(L.cancel) + '</button></div>'
      + '<div class="demoBarRow"><button class="demoChip" type="button" data-a="allch"' + (channels.length ? '' : ' disabled') + '>' + esc(L.allChannels(channels.length)) + '</button>'
      + '<button class="demoChip" type="button" data-a="clear"' + (picked.size ? '' : ' disabled') + '>' + esc(L.clear) + '</button></div>'
      + '<button class="demoLeave" type="button" data-a="leave"' + (picked.size ? '' : ' disabled') + '>' + esc(L.leave(picked.size)) + '</button>';
  }

  function voiceHtml(secs: number, played = false) {
    const L = T[lang()];
    return '<div class="voiceMessage" data-secs="' + secs + '"><button class="voicePlayBtn" type="button" aria-label="' + esc(L.play) + '">▶</button>'
      + '<div class="waveform">' + BARS.map((h) => '<div class="waveformBar' + (played ? ' played' : '') + '" style="height: ' + h + 'px"></div>').join('') + '</div>'
      + '<div class="voiceMetaInfo">' + fmt(secs) + '</div></div>';
  }

  /** List times are stored in English ("Yesterday", "Mon"); show them in the page language. */
  const timeLabel = (t: string) => (lang() === 'ru' ? ({ Yesterday: 'Вчера', Mon: 'Пн' } as Record<string, string>)[t] ?? t : t);

  function bubble(msg: Msg): string {
    const L = T[lang()];
    let body = '';
    if (msg.type === 'voice') body = voiceHtml(msg.secs ?? 4) + (msg.text ? '<div class="transcription">' + esc(msg.text) + '</div>' : '');
    else if (msg.type === 'photo') body = '<div class="demoPhoto" role="img" aria-label="' + esc(L.photo) + '"></div>';
    else if (msg.type === 'file') body = '<div class="demoFile"><span class="demoFileIcon">PDF</span><span class="demoFileText"><b class="demoFileName">' + esc(L.docName) + '</b><small>' + esc(L.docSize) + '</small></span></div>';
    else body = '<div class="messageText">' + esc(msg.text) + '</div>';
    return '<div class="message ' + (msg.out ? 'outgoing' : 'incoming') + ' msg' + (msg.type ? ' ' + msg.type + 'Msg' : '') + '"><div class="messageBubble">' + body
      + '<div class="messageMeta">' + esc(msg.time) + (msg.out ? ' <span class="ticks">✓✓</span>' : '') + '</div></div></div>';
  }

  function renderHeader() {
    const c = cur();
    headerTitle!.textContent = c ? c.title[lang()] : '';
    headerStatus!.textContent = c ? statusOf(c) : '';
    seesWhat!.textContent = c ? c.title[lang()] : '';
    seesWhere!.textContent = ACC[acc].where[lang()];
  }

  function renderInput() {
    const c = cur();
    const ok = canWrite(c);
    input!.disabled = !ok;
    attachBtn!.disabled = !ok;
    micBtn!.disabled = !ok;
    input!.placeholder = c && !ok ? T[lang()].readOnly : T[lang()].placeholder;
  }

  /** Marks the newest bubble so only it animates in. */
  const freshLast = () => inner!.querySelector('.message:last-child')?.classList.add('fresh');

  function renderChat(scroll = true) {
    stopVoice();
    const c = cur();
    renderHeader();
    renderInput();
    if (!c) { inner!.innerHTML = ''; return; }
    let html = c.story ? storyHtml : '';
    html += c.msgs[lang()].map(bubble).join('');
    inner!.innerHTML = html || '<div class="demoEmptyChat">' + esc(T[lang()].emptyChat) + '</div>';
    if (c.story) {
      translateStory();
      const play = inner!.querySelector<HTMLElement>('.voicePlayBtn');
      play?.setAttribute('aria-label', T[lang()].play);
      inner!.querySelector<HTMLElement>('.voiceMessage')?.setAttribute('data-secs', '12');
    }
    if (mq) highlight();
    if (scroll) msgList!.scrollTop = msgList!.scrollHeight;
  }

  const renderAll = () => {
    renderFilters();
    renderList();
    renderBar();
    renderChat(false);
  };

  // ---- small UI pieces: toast, menu, modal ----------------------------------
  let toastTimer = 0;
  function say(text: string) {
    toast.textContent = text;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => toast.classList.remove('show'), 3600);
  }

  let menuFor: HTMLElement | null = null;
  function openMenu(trigger: HTMLElement, items: Array<[string, string, string, boolean?]>, place: 'down' | 'up' | 'right', align: 'start' | 'end' = 'start') {
    if (menuFor === trigger) return closeMenu();
    engage();
    menu.innerHTML = items.map(([a, icon, label, danger]) => '<button class="demoMenuItem' + (danger ? ' danger' : '') + '" type="button" role="menuitem" data-a="' + a + '">' + icon + '<span>' + esc(label) + '</span></button>').join('');
    menu.hidden = false;
    const R = root!.getBoundingClientRect();
    const r = trigger.getBoundingClientRect();
    menu.style.top = menu.style.bottom = menu.style.left = menu.style.right = '';
    if (place === 'right') {
      menu.style.left = r.right - R.left + 8 + 'px';
      menu.style.top = Math.min(r.top - R.top, R.height - menu.offsetHeight - 8) + 'px';
    } else {
      if (place === 'down') menu.style.top = r.bottom - R.top + 6 + 'px';
      else menu.style.bottom = R.bottom - r.top + 6 + 'px';
      if (align === 'end') menu.style.right = Math.max(8, R.right - r.right) + 'px';
      else menu.style.left = Math.max(8, r.left - R.left) + 'px';
    }
    menuFor = trigger;
    trigger.setAttribute('aria-expanded', 'true');
    menu.querySelector<HTMLElement>('button')?.focus({ preventScroll: true });
  }
  function closeMenu() {
    menu.hidden = true;
    menu.innerHTML = '';
    menuFor?.setAttribute('aria-expanded', 'false');
    menuFor = null;
  }

  let modalKind = '';
  function modal(html: string, kind = '') {
    closeMenu();
    overlay.innerHTML = '<div class="demoModal" role="dialog" aria-modal="true">' + html + '</div>';
    overlay.hidden = false;
    modalKind = kind;
    overlay.querySelector<HTMLElement>('[data-focus], .demoModalBtns button')?.focus({ preventScroll: true });
  }
  const closeModal = () => { overlay.hidden = true; overlay.innerHTML = ''; modalKind = ''; };

  // ---- interactions -------------------------------------------------------------
  function engage() {
    root!.classList.add('play', 'live');
  }

  function openChat(id: string) {
    engage();
    closeMenu();
    openId = id;
    const c = cur();
    if (c) c.unread = 0;
    root!.classList.add('mobileChat');
    renderFilters();
    renderList();
    renderChat();
    agentFollow();
  }

  // ---- rail: accounts and folders, arranged as in the app ---------------------------
  // The markup is the first paint; from here the rail is drawn from `layout` (railLayout.ts,
  // a copy of the app's rules). Drag and drop, the right-click menu and Alt+Up/Down change the
  // layout; moved items glide to their new places. Nothing is stored: a reload starts over.
  const railList = $('.railList')!;
  const railAdd = railList.querySelector<HTMLElement>('.railAdd')!;
  // What an open folder without a name shows on its head.
  const glyph = '<svg aria-hidden="true" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M6 15l6-6 6 6" /></svg>';
  const accInfo = new Map<string, { kind: string; label: string; face: string; badge: string; color: string; letter: string }>();
  railList.querySelectorAll<HTMLElement>('.railAcc').forEach((b) => {
    const face = b.querySelector<HTMLElement>('.railFace')!;
    accInfo.set(b.dataset.acc!, {
      kind: b.dataset.kind!, label: b.getAttribute('aria-label') ?? '', face: face.outerHTML,
      badge: b.querySelector('.railBadge')?.outerHTML ?? '', color: face.style.getPropertyValue('--c'), letter: face.textContent ?? '',
    });
  });
  /** A folder's starting name is a translation key until the visitor renames it. */
  const folderKey = new Map<string, string>();
  let layout: RailLayout = Array.from(railList.children).flatMap((node): RailLayout => {
    if (!(node instanceof HTMLElement)) return [];
    if (node.classList.contains('railAcc')) return [{ kind: 'account', id: node.dataset.acc! }];
    if (!node.classList.contains('railFolder')) return [];
    const id = node.dataset.folder!;
    const key = node.querySelector<HTMLElement>('.railFolderTitle[data-t]')?.dataset.t;
    if (key) folderKey.set(id, key);
    const accounts = Array.from(node.querySelectorAll<HTMLElement>('.railAcc')).map((b) => b.dataset.acc!);
    return [{ kind: 'folder', id, name: '', color: 'blue', open: node.classList.contains('open'), accounts }];
  });
  const railIds = () => [...accInfo.keys()];
  let folderSeq = 0;
  const folderById = (id: string) => layout.find((e): e is RailFolderEntry => e.kind === 'folder' && e.id === id);
  const folderName = (f: RailFolderEntry) => f.name.trim() || (folderKey.has(f.id) ? tr(folderKey.get(f.id)!) : '');
  const folderText = (f: RailFolderEntry) => folderName(f) || folderLabel(f, (id) => accInfo.get(id)?.label ?? '');
  const railEl = (key: string) => railList.querySelector<HTMLElement>('[data-rail-key="' + key + '"]');

  function accButton(id: string, inFolder?: string) {
    const a = accInfo.get(id)!;
    const key = 'a:' + id;
    return '<button class="railAcc" type="button" data-acc="' + id + '" data-kind="' + a.kind + '" data-rail-key="' + key + '" data-flip="' + key + '"'
      + (inFolder ? ' data-in="' + inFolder + '"' : '') + ' aria-label="' + esc(a.label) + '" aria-keyshortcuts="Alt+ArrowUp Alt+ArrowDown">' + a.face + a.badge + '</button>';
  }
  function folderHtml(f: RailFolderEntry) {
    const key = 'f:' + f.id;
    const name = folderName(f);
    const text = esc(folderText(f));
    // A tile of up to four faces; with more, three and a count.
    const faces = f.accounts.length > 4 ? f.accounts.slice(0, 3) : f.accounts;
    const more = f.accounts.length - faces.length;
    const minis = faces.map((id) => '<span class="railMini" style="--c: ' + accInfo.get(id)!.color + '">' + esc(accInfo.get(id)!.letter) + '</span>').join('')
      + (more > 0 ? '<span class="railMini railMore">+' + more + '</span>' : '');
    return '<div class="railFolder' + (f.open ? ' open' : '') + '" data-folder="' + f.id + '" data-rail-key="' + key + '" data-flip="' + key + '" data-color="' + f.color + '" role="group" aria-label="' + text + '">'
      + '<button class="railFolderHead" type="button" data-rail-head="' + f.id + '" aria-expanded="' + f.open + '" aria-label="' + text + '" title="' + text + '" aria-keyshortcuts="Alt+ArrowUp Alt+ArrowDown">'
      + '<span class="railFolderGrid">' + minis + '</span><span class="railFolderTitle">' + (name ? esc(name) : glyph) + '</span></button>'
      + (name ? '<span class="railFolderCaption">' + esc(name) + '</span>' : '')
      + '<div class="railFolderBody"' + (f.open ? '' : ' inert') + '><div class="railFolderInner"><div class="railFolderList">'
      + f.accounts.map((id) => accButton(id, f.id)).join('') + '</div></div></div></div>';
  }
  /** Draws the rail from the layout. */
  function buildRail() {
    railList.innerHTML = layout.map((e) => (e.kind === 'account' ? accButton(e.id) : folderHtml(e))).join('');
    railList.appendChild(railAdd);
    paintRail();
  }
  /** Redraws one folder in place (its name or colour changed). */
  function refreshFolder(id: string) {
    const f = folderById(id);
    const node = railEl('f:' + id);
    if (!f || !node) return;
    node.outerHTML = folderHtml(f);
    paintRail();
  }
  /** Marks the open account, and a closed folder that holds it. */
  function paintRail() {
    railList.querySelectorAll<HTMLElement>('.railAcc').forEach((b) => {
      const on = b.dataset.acc === acc;
      b.classList.toggle('active', on);
      b.setAttribute('aria-pressed', String(on));
    });
    railList.querySelectorAll<HTMLElement>('.railFolder').forEach((f) => {
      const head = f.querySelector<HTMLElement>('.railFolderHead');
      const inside = f.querySelector<HTMLElement>('.railAcc.active');
      head?.classList.toggle('hasActive', !!inside && !f.classList.contains('open'));
      if (head && inside) head.style.setProperty('--ring', getComputedStyle(inside).getPropertyValue('--ring'));
    });
  }
  /** Applies a layout change; moved items glide to their new places. */
  function commit(change: (l: RailLayout, ids: string[]) => RailLayout, from?: { key: string; rect: DOMRect }) {
    const next = change(layout, railIds());
    if (next === layout && !from) return false;
    flip(railList, () => { layout = next; buildRail(); }, from);
    return next !== layout || !!from;
  }
  /** Opens or closes a folder in place, so its unfolding animates. */
  function setOpen(id: string, open: boolean) {
    layout = updateFolder(layout, id, { open });
    const node = railEl('f:' + id);
    if (!node) return;
    node.classList.toggle('open', open);
    node.querySelector('.railFolderHead')?.setAttribute('aria-expanded', String(open));
    const body = node.querySelector<HTMLElement>('.railFolderBody');
    if (body) body.inert = !open;
    paintRail();
  }

  // Folder settings: name and colour, beside the rail.
  const pop = el('div', 'railPop');
  pop.hidden = true;
  root.appendChild(pop);
  pop.setAttribute('role', 'dialog');
  let popFor: string | null = null;
  function closePop() {
    pop.hidden = true;
    pop.innerHTML = '';
    popFor = null;
  }
  function openSettings(id: string) {
    closeMenu();
    const f = folderById(id);
    const head = railList.querySelector<HTMLElement>('[data-rail-head="' + id + '"]');
    if (!f || !head) return;
    const L = T[lang()];
    pop.setAttribute('aria-label', L.railSettings);
    pop.dataset.color = f.color;
    const hint = folderLabel({ name: '', accounts: f.accounts }, (a) => accInfo.get(a)?.label ?? '') || L.railName;
    pop.innerHTML = '<input class="railPopName" type="text" maxlength="64" autocomplete="off" spellcheck="false" aria-label="' + esc(L.railName) + '" placeholder="' + esc(hint) + '" value="' + esc(folderName(f)) + '" />'
      + '<div class="railSwatches" role="radiogroup" aria-label="' + esc(L.railColor) + '">'
      + FOLDER_COLORS.map((c, i) => '<button class="railSwatch" type="button" role="radio" data-color="' + c + '" aria-checked="' + (f.color === c) + '" aria-label="' + esc(L.railColor + ' ' + (i + 1)) + '"></button>').join('')
      + '</div>';
    pop.hidden = false;
    popFor = id;
    const R = root!.getBoundingClientRect();
    const r = head.getBoundingClientRect();
    const rail = head.closest('.rail')!.getBoundingClientRect();
    pop.style.left = rail.right - R.left + 10 + 'px';
    pop.style.top = Math.max(8, Math.min(r.top - R.top - 6, R.height - pop.offsetHeight - 8)) + 'px';
    pop.querySelector<HTMLInputElement>('.railPopName')!.focus({ preventScroll: true });
  }
  pop.addEventListener('input', (e) => {
    const t = e.target as HTMLInputElement;
    if (!popFor || !t.matches('.railPopName')) return;
    folderKey.delete(popFor);
    layout = updateFolder(layout, popFor, { name: t.value });
    refreshFolder(popFor);
  });
  pop.addEventListener('click', (e) => {
    const sw = (e.target as HTMLElement).closest<HTMLElement>('.railSwatch');
    if (!sw || !popFor) return;
    const color = sw.dataset.color as FolderColor;
    layout = updateFolder(layout, popFor, { color });
    pop.dataset.color = color;
    pop.querySelectorAll('.railSwatch').forEach((b) => b.setAttribute('aria-checked', String(b === sw)));
    refreshFolder(popFor);
  });
  pop.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') { e.preventDefault(); closePop(); }
  });

  // The right-click menu of an account or a folder.
  let menuItem: RailItem | null = null;
  function railMenu(item: RailItem, trigger: HTMLElement) {
    closePop();
    engage();
    const L = T[lang()];
    let items: Array<[string, string, string, boolean?]>;
    if (item.kind === 'folder') {
      const f = folderById(item.id);
      if (!f) return;
      items = [['rail-settings', IC.pencil, L.railSettings], ['rail-toggle', f.open ? IC.up : IC.down, f.open ? L.railClose : L.railOpen], ['rail-ungroup', IC.ungroup, L.railUngroup]];
    } else {
      const host = folderOf(layout, item.id);
      const others = layout.filter((e): e is RailFolderEntry => e.kind === 'folder' && e.id !== host?.id);
      items = [
        ['rail-new', IC.newFolder, L.railNew],
        ...others.map((f): [string, string, string] => ['rail-move:' + f.id, '<span class="railDot" data-color="' + f.color + '"></span>', L.railMoveTo(folderText(f))]),
        ...(host ? [['rail-out', IC.takeOut, L.railRemove] as [string, string, string]] : []),
      ];
    }
    menuItem = item;
    openMenu(trigger, items, 'right');
  }
  function railAction(a: string) {
    const item = menuItem;
    closeMenu();
    if (!item) return;
    if (a === 'rail-new') {
      const id = 'f' + ++folderSeq;
      commit((l, ids) => newFolderWith(l, ids, item.id, id));
      return openSettings(id);
    }
    if (a.startsWith('rail-move:')) {
      const id = a.slice('rail-move:'.length);
      commit((l, ids) => applyDrop(l, ids, item, { at: 'into', folder: id }, ''));
      return bump(railList.querySelector('[data-rail-head="' + id + '"]'));
    }
    if (a === 'rail-out') return void commit((l, ids) => takeOutOfFolder(l, ids, item.id));
    if (a === 'rail-settings') return openSettings(item.id);
    if (a === 'rail-toggle') return setOpen(item.id, !folderById(item.id)?.open);
    if (a === 'rail-ungroup') return void commit((l) => ungroup(l, item.id));
  }

  const drag = createRailDrag({
    list: railList,
    drop: (item, drop, from) => {
      engage();
      closeMenu();
      closePop();
      const id = 'f' + (folderSeq + 1);
      const before = layout;
      commit((l, ids) => applyDrop(l, ids, item, drop, id), { key: railKey(item), rect: from });
      // A new folder asks for its name at once: "Work", "Home".
      if (drop.at === 'merge' && layout !== before) {
        folderSeq++;
        openSettings(id);
      }
      if (drop.at === 'into') bump(railList.querySelector('[data-rail-head="' + drop.folder + '"]'));
    },
    open: (id) => setOpen(id, true),
    menu: (item) => {
      const node = railEl(railKey(item));
      const trigger = item.kind === 'folder' ? node?.querySelector<HTMLElement>('[data-rail-head]') : node;
      if (trigger) railMenu(item, trigger);
    },
  });
  const railItemAt = (t: HTMLElement): [RailItem, HTMLElement] | null => {
    const b = t.closest<HTMLElement>('.railAcc');
    if (b && railList.contains(b)) return [{ kind: 'account', id: b.dataset.acc! }, b];
    const head = t.closest<HTMLElement>('[data-rail-head]');
    if (head && railList.contains(head)) return [{ kind: 'folder', id: head.dataset.railHead! }, head];
    return null;
  };
  railList.addEventListener('pointerdown', (e) => {
    const hit = railItemAt(e.target as HTMLElement);
    if (hit) drag.press(e, hit[0], hit[1]);
  });
  railList.addEventListener('contextmenu', (e) => {
    const hit = railItemAt(e.target as HTMLElement);
    if (!hit) return;
    e.preventDefault();
    if (drag.dragging() || drag.busy()) return;
    railMenu(hit[0], hit[1]);
  });
  railList.addEventListener('keydown', (e) => {
    if (!e.altKey || (e.key !== 'ArrowUp' && e.key !== 'ArrowDown')) return;
    const hit = railItemAt(e.target as HTMLElement);
    if (!hit) return;
    e.preventDefault();
    const [item] = hit;
    commit((l, ids) => nudge(l, ids, item, e.key === 'ArrowUp' ? -1 : 1));
    const node = railEl(railKey(item));
    (item.kind === 'folder' ? node?.querySelector<HTMLElement>('[data-rail-head]') : node)?.focus({ preventScroll: true });
  });

  function resetView() {
    filter = 'all';
    query = '';
    search!.value = '';
    searchClear!.hidden = true;
    selecting = false;
    picked.clear();
    anchor = null;
    closeMsearch();
    stopRec(false);
    closeMenu();
    closeModal();
    closePop();
  }

  function switchAccount(id: AccId) {
    if (busy || !(id in store)) return;
    engage();
    if (id !== acc) {
      store[acc] = chats;
      acc = id;
      chats = store[id];
      openId = firstChat(chats);
      resetView();
    }
    root!.classList.remove('mobileChat');
    paintRail();
    renderAll();
    msgList!.scrollTop = msgList!.scrollHeight;
    agentFollow();
  }

  function toggleFolder(head: HTMLElement) {
    const id = head.dataset.railHead;
    if (id) setOpen(id, !folderById(id)?.open);
  }

  function toggle(id: string, shift: boolean) {
    const c = chats.find((x) => x.id === id);
    if (!c || !leavable(c)) return;
    if (shift && anchor) {
      const ids = visible().filter(leavable).map((x) => x.id);
      const a = ids.indexOf(anchor);
      const b = ids.indexOf(id);
      if (a >= 0 && b >= 0) {
        for (let i = Math.min(a, b); i <= Math.max(a, b); i++) picked.add(ids[i]);
        anchor = id;
        return renderSel();
      }
    }
    if (!picked.delete(id)) picked.add(id);
    anchor = id;
    renderSel();
  }
  const renderSel = () => { renderList(); renderBar(); };

  function setSelecting(on: boolean) {
    engage();
    selecting = on;
    picked.clear();
    anchor = null;
    if (on) root!.classList.remove('mobileChat');
    renderFilters();
    renderSel();
  }

  function setQuery(v: string) {
    query = v.trim().toLowerCase();
    searchClear!.hidden = !v;
    renderSel();
  }

  function pushOut(c: Chat, en: Msg, ru: Msg) {
    c.msgs.en.push(en);
    c.msgs.ru.push(ru);
    c.time = en.time;
  }

  async function replyTo(c: Chat) {
    if (c.own || !c.replies[lang()].length) return;
    if (openId === c.id) headerStatus!.textContent = T[lang()].typing;
    await sleep(1100);
    const i = Math.floor(Math.random() * c.replies.en.length);
    const t = now();
    c.msgs.en.push(m(false, c.replies.en[i], t));
    c.msgs.ru.push(m(false, c.replies.ru[i] ?? c.replies.en[i], t));
    if (openId === c.id && chats.includes(c)) { renderChat(); freshLast(); }
    if (chats.includes(c)) renderList();
  }

  function send() {
    const text = input!.value.trim();
    const c = cur();
    if (!text || !canWrite(c)) return;
    engage();
    input!.value = '';
    const t = now();
    pushOut(c!, m(true, text, t), m(true, text, t));
    renderChat();
    freshLast();
    renderList();
    void replyTo(c!);
  }

  function attach(kind: 'photo' | 'file') {
    const c = cur();
    if (!canWrite(c)) return;
    const t = now();
    const msg: Msg = { out: true, text: '', time: t, type: kind };
    pushOut(c!, msg, { ...msg });
    renderChat();
    freshLast();
    renderList();
    void replyTo(c!);
  }

  // Voice playback: 3x speed so a 12 s message plays in 4 s.
  let playing: { btn: HTMLElement; timer: number } | null = null;
  function stopVoice() {
    if (!playing) return;
    clearInterval(playing.timer);
    const box = playing.btn.closest<HTMLElement>('.voiceMessage');
    playing.btn.textContent = '▶';
    playing.btn.setAttribute('aria-label', T[lang()].play);
    box?.querySelectorAll('.waveformBar').forEach((b) => b.classList.remove('played'));
    const meta = box?.querySelector<HTMLElement>('.voiceMetaInfo');
    if (box && meta) meta.textContent = fmt(Number(box.dataset.secs) || 4);
    box?.closest('.messageBubble')?.querySelector('.transcription')?.classList.remove('reading');
    playing = null;
  }
  function playVoice(btn: HTMLElement) {
    engage();
    if (playing?.btn === btn) return stopVoice();
    stopVoice();
    const box = btn.closest<HTMLElement>('.voiceMessage');
    if (!box) return;
    const secs = Number(box.dataset.secs) || 4;
    const bars = [...box.querySelectorAll<HTMLElement>('.waveformBar')];
    const meta = box.querySelector<HTMLElement>('.voiceMetaInfo');
    box.closest('.messageBubble')?.querySelector('.transcription')?.classList.add('reading');
    btn.textContent = '❚❚';
    btn.setAttribute('aria-label', T[lang()].pause);
    const start = performance.now();
    const total = (secs * 1000) / 3;
    const tick = () => {
      const f = Math.min(1, (performance.now() - start) / total);
      bars.forEach((b, i) => b.classList.toggle('played', i < Math.round(f * bars.length)));
      if (meta) meta.textContent = fmt(f * secs);
      if (f >= 1) stopVoice();
    };
    playing = { btn, timer: window.setInterval(tick, 100) };
    tick();
  }

  // Voice recording: click the mic, click again (or wait 4 s) to send.
  let rec: { start: number; timer: number } | null = null;
  function startRec() {
    const c = cur();
    if (!canWrite(c) || rec) return;
    engage();
    stopVoice();
    const L = T[lang()];
    inputInner!.classList.add('rec');
    micBtn!.classList.add('recording');
    micBtn!.innerHTML = IC.send;
    micBtn!.setAttribute('aria-label', L.recHint);
    recInfo.hidden = false;
    const start = performance.now();
    const tick = () => {
      const s = (performance.now() - start) / 1000;
      recInfo.innerHTML = '<span class="recDot"></span><b>' + fmt(s) + '</b><span class="recHint">' + esc(L.recording + ', ' + L.recHint) + '</span>';
      if (s >= 4) stopRec(true);
    };
    rec = { start, timer: window.setInterval(tick, 200) };
    tick();
  }
  function stopRec(sendIt: boolean) {
    if (!rec) return;
    clearInterval(rec.timer);
    const secs = Math.max(1, Math.round((performance.now() - rec.start) / 1000));
    rec = null;
    inputInner!.classList.remove('rec');
    micBtn!.classList.remove('recording');
    micBtn!.innerHTML = micHtml;
    micBtn!.setAttribute('aria-label', 'Record voice message');
    recInfo.hidden = true;
    if (!sendIt) return;
    const c = cur();
    if (!c || !canWrite(c)) return;
    const t = now();
    const en: Msg = { out: true, text: '', time: t, type: 'voice', secs };
    const ru: Msg = { ...en };
    pushOut(c, en, ru);
    renderChat();
    freshLast();
    renderList();
    // The transcript arrives a moment later, as in the app.
    setTimeout(() => {
      en.text = T.en.myVoice;
      ru.text = T.ru.myVoice;
      if (openId === c.id) {
        renderChat();
        inner!.querySelector('.message:last-child .transcription')?.classList.add('fresh');
      }
      void replyTo(c);
    }, 700);
  }

  function newChat(kind: 'group' | 'channel') {
    created++;
    const n = chats.filter((c) => c.own && c.kind === kind).length + 1;
    const base = kind === 'group' ? { en: T.en.newGroup, ru: T.ru.newGroup } : { en: T.en.newChannel, ru: T.ru.newChannel };
    const title = n > 1 ? { en: base.en + ' ' + n, ru: base.ru + ' ' + n } : base;
    const c: Chat = { id: 'own' + created, kind, own: true, title, letter: base.en[4] ?? 'N', time: now(), msgs: { en: [], ru: [] }, replies: { en: [], ru: [] } };
    c.letter = title[lang()].charAt(0).toUpperCase();
    setChats([c, ...chats]);
    filter = 'all';
    query = '';
    search!.value = '';
    searchClear!.hidden = true;
    openChat(c.id);
    input!.focus({ preventScroll: true });
  }

  function toggleMute() {
    const c = cur();
    if (!c) return;
    c.muted = !c.muted;
    closeMenu();
    renderFilters();
    renderList();
    say(c.muted ? T[lang()].mutedNote : T[lang()].unmutedNote);
  }

  function showInfo() {
    const c = cur();
    if (!c) return;
    const L = T[lang()];
    modal('<div class="demoInfo"><div class="chatAvatar demoInfoAvatar">' + esc(c.letter) + '</div><h4>' + esc(c.title[lang()]) + '</h4><p>' + esc(statusOf(c)) + '</p></div>'
      + '<dl class="demoRows"><dt>' + esc(L.account) + '</dt><dd>' + esc(ACC[acc].where[lang()]) + '</dd><dt>' + esc(L.messages) + '</dt><dd>' + msgCount(c) + '</dd></dl>'
      + '<div class="demoModalBtns"><button class="demoChip" type="button" data-a="mclose">' + esc(L.close) + '</button></div>', 'info');
  }

  function askDelete() {
    const c = cur();
    if (!c) return;
    const L = T[lang()];
    modal('<h4>' + esc(L.deleteConfirm(c.title[lang()])) + '</h4><p>' + esc(L.deleteNote) + '</p>'
      + '<div class="demoModalBtns"><button class="demoChip" type="button" data-a="mcancel">' + esc(L.cancel) + '</button><button class="demoLeave" type="button" data-a="mdelete">' + esc(L.deleteLeave) + '</button></div>', 'delete');
  }
  function doDelete() {
    const c = cur();
    closeModal();
    if (!c) return;
    setChats(chats.filter((x) => x !== c));
    openId = firstChat(chats);
    root!.classList.remove('mobileChat');
    renderAll();
    agentFollow();
  }

  function showQr() {
    const L = T[lang()];
    const a = ACC[acc];
    const face = root!.querySelector<HTMLElement>('.railAcc[data-acc="' + acc + '"] .railFace');
    const color = face ? getComputedStyle(face).getPropertyValue('--c') : '';
    const head = '<div class="demoInfo"><div class="chatAvatar demoInfoAvatar" style="background:' + esc(color.trim() || 'var(--accent-color)') + '">' + esc(a.name.en.charAt(0)) + '</div><h4>' + esc(a.name[lang()]) + '</h4><p>' + esc(a.handle) + '</p></div>';
    const body = a.kind === 'email'
      ? '<p class="demoQrNote">' + esc(L.qrNone) + '</p>'
      : '<div class="demoQr"><svg viewBox="0 0 25 25" shape-rendering="crispEdges" role="img" aria-label="QR"><path d="' + QR_PATH + '"/></svg></div><p>' + esc(L.qrHint[a.kind]) + '</p><p class="demoQrNote">' + esc(L.qrNote) + '</p>';
    modal('<h4>' + esc(L.qrTitle) + '</h4>' + head + body + '<div class="demoModalBtns"><button class="demoChip" type="button" data-a="mclose">' + esc(L.close) + '</button></div>', 'qr');
  }

  function showSettings() {
    const L = T[lang()];
    const seg = (name: string, opts: Array<[string, string]>, on: string) =>
      '<div class="demoSeg" role="group">' + opts.map(([v, label]) => '<button type="button" data-a="set-' + name + '" data-v="' + v + '" aria-pressed="' + (v === on) + '">' + esc(label) + '</button>').join('') + '</div>';
    modal('<h4>' + esc(L.settings) + '</h4><div class="demoSettings">'
      + '<div class="demoSetRow"><span>' + esc(L.language) + '</span>' + seg('lang', [['en', 'English'], ['ru', 'Русский']], lang()) + '</div>'
      + '<div class="demoSetRow"><span>' + esc(L.agent) + '</span>' + seg('agent', [['claude', AGENTS.claude], ['codex', AGENTS.codex]], agent) + '</div>'
      + '<label class="demoSetRow"><span>' + esc(L.transcribe) + '</span><input class="demoSwitch" type="checkbox" data-a="set-transcribe"' + (transcribe ? ' checked' : '') + ' /></label>'
      + '</div><div class="demoModalBtns"><button class="demoChip" type="button" data-a="mclose" data-focus>' + esc(L.close) + '</button></div>', 'settings');
  }

  async function leaveFlow() {
    if (busy || !picked.size) return;
    const L = T[lang()];
    const ids = [...picked];
    const names = ids.slice(0, 4).map((id) => chats.find((c) => c.id === id)?.title[lang()] ?? '').join(', ');
    modal('<h4>' + esc(L.confirm(ids.length)) + '</h4><p>' + esc(names) + (ids.length > 4 ? ' +' + (ids.length - 4) : '') + '<br>' + esc(L.confirmNote) + '</p>'
      + '<div class="demoModalBtns"><button class="demoChip" type="button" data-a="mcancel">' + esc(L.cancel) + '</button><button class="demoLeave" type="button" data-a="mgo">' + esc(L.leave(ids.length)) + '</button></div>', 'leave');
  }

  async function runLeave() {
    const ids = [...picked];
    busy = true;
    for (let i = 0; i < ids.length; i++) {
      const L = T[lang()];
      modal('<h4>' + esc(L.running(i, ids.length)) + '</h4><div class="demoProgress"><div style="width:' + (i / ids.length) * 100 + '%"></div></div>', 'running');
      list!.querySelector<HTMLElement>('[data-id="' + ids[i] + '"]')?.classList.add('leaving');
      await sleep(reduced() ? 120 : 420);
      setChats(chats.filter((c) => c.id !== ids[i]));
      picked.delete(ids[i]);
      if (openId === ids[i]) openId = firstChat(chats);
      renderFilters();
      renderSel();
    }
    busy = false;
    const L = T[lang()];
    modal('<h4>' + esc(L.done(ids.length)) + '</h4><div class="demoModalBtns"><button class="demoChip" type="button" data-a="mclose">OK</button><button class="demoChip" type="button" data-a="restart">' + esc(L.restart) + '</button></div>', 'done');
    selecting = false;
    renderAll();
    agentFollow();
  }

  function restart() {
    store = freshStore();
    acc = 'tg';
    chats = store.tg;
    openId = 'artem';
    resetView();
    paintRail();
    renderAll();
    agentFollow();
  }

  // ---- in-chat search -------------------------------------------------------
  function openMsearch() {
    engage();
    closeMenu();
    if (mq !== null) return closeMsearch();
    mq = '';
    msBar.hidden = false;
    msInput.value = '';
    msInput.placeholder = T[lang()].msearch;
    msCount.textContent = '';
    msInput.focus({ preventScroll: true });
  }
  function closeMsearch() {
    if (mq === null) return;
    mq = null;
    msBar.hidden = true;
    renderChat(false);
  }
  function highlight() {
    const q = (mq ?? '').toLowerCase();
    let n = 0;
    if (q) {
      inner!.querySelectorAll<HTMLElement>('.messageText, .transcription, .demoFileName').forEach((box) => {
        const walker = document.createTreeWalker(box, NodeFilter.SHOW_TEXT);
        const nodes: Text[] = [];
        while (walker.nextNode()) nodes.push(walker.currentNode as Text);
        nodes.forEach((node) => {
          const s = node.data;
          const low = s.toLowerCase();
          if (!low.includes(q)) return;
          const frag = document.createDocumentFragment();
          let i = 0;
          let j: number;
          while ((j = low.indexOf(q, i)) >= 0) {
            frag.append(s.slice(i, j));
            const mark = document.createElement('mark');
            mark.textContent = s.slice(j, j + q.length);
            frag.append(mark);
            n++;
            i = j + q.length;
          }
          frag.append(s.slice(i));
          node.replaceWith(frag);
        });
      });
    }
    msCount.textContent = q ? T[lang()].found(n) : '';
    const first = inner!.querySelector('mark');
    if (first) msgList!.scrollTop += first.getBoundingClientRect().top - msgList!.getBoundingClientRect().top - 60;
  }

  // ---- agent column ------------------------------------------------------------
  let runId = 0;
  let lastKey = '';
  const accent: Partial<Record<AgentId, string>> = {};
  const dockShown = () => getComputedStyle(dock!).display !== 'none';
  const runKey = () => acc + ':' + openId + ':' + lang() + ':' + agent + ':' + msgCount(cur() ?? ({ msgs: { en: [], ru: [] } } as unknown as Chat));

  function loadAccent() {
    fetch('https://themes.marketmaker.cc/index/themes.json')
      .then((r) => r.json())
      .then((data: unknown) => {
        const all = (Array.isArray(data) ? data : (data as { themes?: unknown[] }).themes ?? []) as Array<{ id: string; dark?: string[] }>;
        (Object.keys(AGENTS) as AgentId[]).forEach((id) => {
          const th = all.find((x) => x.id === id);
          if (th?.dark?.[2]) accent[id] = th.dark[2];
        });
        paintAgent();
      })
      .catch(() => undefined);
  }
  function paintAgent() {
    if (accent[agent]) root!.style.setProperty('--agentAccent', accent[agent]!);
    else root!.style.removeProperty('--agentAccent');
    root!.querySelectorAll<HTMLElement>('.dockTab').forEach((b) => {
      const on = b.dataset.agent === agent;
      b.classList.toggle('active', on);
      b.setAttribute('aria-selected', String(on));
    });
  }

  function line(parent: HTMLElement, cls: string, html: string) {
    const e = el('div', 'dockLine ' + cls, html);
    parent.appendChild(e);
    dockTerm!.scrollTop = dockTerm!.scrollHeight;
    return e;
  }
  const bullet = (text: string) => '<span class="dockBullet">●</span><span>' + esc(text) + '</span>';

  function newSession() {
    runId++;
    lastKey = '';
    dockLog!.innerHTML = '';
    const name = AGENTS[agent];
    line(dockLog!, 'dockBanner', '<b>' + esc(name) + '</b><span>' + esc(T[lang()].banner(name)) + '</span>');
  }

  /** Start a run in the agent column. A newer run cancels this one and removes what it left half done. */
  function startRun(): [HTMLElement, number] {
    if (!dockLog!.childElementCount) newSession();
    dockLog!.querySelectorAll('.dockRun.pending').forEach((r) => r.remove());
    const runs = dockLog!.querySelectorAll('.dockRun');
    if (runs.length >= 3) runs[0].remove();
    const run = el('div', 'dockRun pending');
    dockLog!.appendChild(run);
    return [run, ++runId];
  }

  async function agentRun(prompt?: string) {
    const [run, id] = startRun();
    await agentSteps(run, id, prompt);
    if (id === runId) run.classList.remove('pending');
  }

  async function agentSteps(run: HTMLElement, id: number, prompt?: string) {
    const alive = async (ms: number) => { await sleep(reduced() ? 0 : ms); return id === runId; };
    const L = T[lang()];
    const c = cur();
    lastKey = runKey();
    const ask = line(run, 'dockAsk', '');
    const q = prompt ?? L.ask;
    if (prompt || reduced()) ask.textContent = '› ' + q;
    else {
      for (let i = 1; i <= q.length; i++) {
        ask.textContent = '› ' + q.slice(0, i);
        if (!(await alive(18))) return;
      }
    }
    const think = line(run, 'dockThink', '<span class="dockSpin"></span>');
    if (!(await alive(500))) return think.remove();
    think.remove();
    if (!c) return void line(run, 'dockOut', bullet(L.emptyNote));
    const name = c.title[lang()];
    line(run, 'dockOut', bullet(L.reading(name, msgCount(c))));
    if (!(await alive(450))) return;
    if (c.kind === 'channel' && !c.own) {
      line(run, 'dockOut', bullet(L.lastPost(lastText(c))));
      if (!(await alive(350))) return;
      return void line(run, 'dockOut dockMuted', bullet(L.channelNote));
    }
    if (!msgCount(c)) return void line(run, 'dockOut', bullet(L.emptyNote));
    if (c.own) return void line(run, 'dockOut', bullet(L.ownNote));
    const note = NOTES[c.id];
    const gist = note?.gist[lang()] ?? lastText(c);
    line(run, 'dockOut', bullet(L.gist + ' ' + gist));
    if (!(await alive(450))) return;
    const draft = note?.draft?.[lang()];
    if (!draft) return void line(run, 'dockOut dockMuted', bullet(L.noReply));
    line(run, 'dockOut', bullet(L.draft));
    line(run, 'dockDraft', esc(draft));
    const btn = line(run, 'dockActionsLine', '<button class="dockInsert" type="button" data-a="dock-insert">' + esc(L.insert) + '</button>');
    btn.querySelector<HTMLElement>('button')!.dataset.draft = draft;
  }

  /** Re-run when what the agent sees changed and the column is on screen. */
  let followTimer = 0;
  function agentFollow() {
    clearTimeout(followTimer);
    if (!dockShown()) {
      if (lastKey && lastKey !== runKey()) dockRail!.classList.add('ping');
      return;
    }
    followTimer = window.setTimeout(() => { if (runKey() !== lastKey) void agentRun(); }, 150);
  }

  function openDock() {
    engage();
    root!.classList.remove('dockClosed');
    root!.classList.add('dockOpen');
    dockRail!.classList.remove('ping');
    if (runKey() !== lastKey) void agentRun();
  }
  function closeDock() {
    root!.classList.add('dockClosed');
    root!.classList.remove('dockOpen');
  }
  function setAgent(id: AgentId) {
    if (id === agent) return;
    agent = id;
    paintAgent();
    newSession();
    if (dockShown()) void agentRun();
  }
  function insertDraft(text: string) {
    const c = cur();
    if (!canWrite(c)) return;
    input!.value = text;
    if (!window.matchMedia('(min-width: 1280px)').matches) closeDock();
    root!.classList.add('mobileChat');
    input!.focus({ preventScroll: true });
    say(T[lang()].inserted);
  }
  function askAgent(text: string) {
    engage();
    const t = text.trim();
    if (!t) return;
    if (/ответ|ответь|черновик|напиши|draft|reply|answer|write/i.test(t)) return void agentRun(t);
    const [run, id] = startRun();
    line(run, 'dockAsk', esc('› ' + t));
    const think = line(run, 'dockThink', '<span class="dockSpin"></span>');
    setTimeout(() => {
      think.remove();
      if (id !== runId) return;
      line(run, 'dockOut', bullet(T[lang()].canned(AGENTS[agent])));
      run.classList.remove('pending');
    }, reduced() ? 0 : 600);
  }

  // ---- events (delegated) ---------------------------------------------------------
  const kindName = (k: AccKind) => (k === 'telegram' ? 'Telegram' : k === 'whatsapp' ? 'WhatsApp' : T[lang()].mail);
  const badge = (k: AccKind) => root!.querySelector('.railAcc[data-kind="' + k + '"] .railBadge')?.innerHTML ?? '';

  function action(a: string, t: HTMLElement): void {
    if (a.startsWith('rail-')) return railAction(a);
    const L = T[lang()];
    switch (a) {
      case 'exit': return setSelecting(false);
      case 'allch': visible().filter((c) => c.kind === 'channel').forEach((c) => picked.add(c.id)); return renderSel();
      case 'clear': picked.clear(); return renderSel();
      case 'leave': return void leaveFlow();
      case 'mcancel': case 'mclose': return closeModal();
      case 'mgo': return void runLeave();
      case 'mdelete': return doDelete();
      case 'restart': return restart();
      case 'search-clear': search!.value = ''; setQuery(''); return search!.focus({ preventScroll: true });
      case 'add': return openMenu(t, (['telegram', 'whatsapp', 'email'] as AccKind[]).map((k) => ['add-' + k, '<span class="demoMenuBadge">' + badge(k) + '</span>', kindName(k)]), 'right');
      case 'add-telegram': case 'add-whatsapp': case 'add-email': closeMenu(); return say(L.addNote(kindName(a.slice(4) as AccKind)));
      case 'qr': return showQr();
      case 'settings': return showSettings();
      case 'set-lang': { const v = t.dataset.v; (window as unknown as { setLanguage?: (l: string) => void }).setLanguage?.(v ?? 'en'); return; }
      case 'set-agent': setAgent(t.dataset.v as AgentId); return showSettings();
      case 'newchat': return openMenu(t, [['new-group', IC.group, L.newGroup], ['new-channel', IC.channel, L.newChannel]], 'down', 'end');
      case 'new-group': closeMenu(); return newChat('group');
      case 'new-channel': closeMenu(); return newChat('channel');
      case 'back': root!.classList.remove('mobileChat'); return;
      case 'msearch': return openMsearch();
      case 'msearch-close': return closeMsearch();
      case 'more': {
        const c = cur();
        if (!c) return;
        return openMenu(t, [['m-info', IC.info, L.info], ['m-mute', IC.bell, c.muted ? L.unmute : L.mute], ['m-delete', IC.trash, L.deleteLeave, true]], 'down', 'end');
      }
      case 'm-info': return showInfo();
      case 'm-mute': return toggleMute();
      case 'm-delete': return askDelete();
      case 'attach': return openMenu(t, [['a-photo', IC.photo, L.attachPhoto], ['a-doc', IC.doc, L.attachDoc], ['a-camera', IC.camera, L.attachCamera]], 'up');
      case 'a-photo': case 'a-camera': closeMenu(); return attach('photo');
      case 'a-doc': closeMenu(); return attach('file');
      case 'mic': return rec ? stopRec(true) : startRec();
      case 'dock-open': return openDock();
      case 'dock-close': return closeDock();
      case 'dock-restart': newSession(); return void agentRun();
      case 'dock-insert': return insertDraft(t.dataset.draft ?? '');
    }
  }

  root.addEventListener('click', (e) => {
    const t = e.target as HTMLElement;
    if (menuFor && !t.closest('.demoMenu') && !menuFor.contains(t)) closeMenu();
    if (popFor && !t.closest('.railPop')) closePop();
    if (t === overlay && !busy) return closeModal();
    const act = t.closest<HTMLElement>('[data-a]');
    if (act && act.dataset.a !== 'set-transcribe') {
      if ((act as HTMLButtonElement).disabled) return;
      return action(act.dataset.a!, act);
    }
    if (t.closest('.demoSelectBtn')) return setSelecting(!selecting);
    const tab = t.closest<HTMLElement>('.dockTab');
    if (tab) return setAgent(tab.dataset.agent as AgentId);
    const play = t.closest<HTMLElement>('.voicePlayBtn');
    if (play) return playVoice(play);
    const accBtn = t.closest<HTMLElement>('.railAcc');
    if (accBtn) return switchAccount(accBtn.dataset.acc as AccId);
    const folderHead = t.closest<HTMLElement>('.railFolderHead');
    if (folderHead) return toggleFolder(folderHead);
    const caption = t.closest<HTMLElement>('.railFolderCaption');
    if (caption) return setOpen(caption.closest<HTMLElement>('.railFolder')!.dataset.folder!, true);
    const f = t.closest<HTMLElement>('.demoFilter');
    if (f) { engage(); filter = f.dataset.f as typeof filter; renderFilters(); return renderSel(); }
    const row = t.closest<HTMLElement>('.demoChat');
    if (row && !busy) return selecting ? toggle(row.dataset.id!, e.shiftKey) : openChat(row.dataset.id!);
  });
  root.addEventListener('change', (e) => {
    const t = e.target as HTMLInputElement;
    if (t.dataset.a === 'set-transcribe') {
      transcribe = t.checked;
      root.classList.toggle('noTranscribe', !transcribe);
    }
  });
  search.addEventListener('input', () => { engage(); setQuery(search.value); });
  search.addEventListener('focus', () => root.classList.remove('mobileChat'));
  msInput.addEventListener('input', () => { mq = msInput.value.trim(); renderChat(false); });
  dockForm.addEventListener('submit', (e) => {
    e.preventDefault();
    askAgent(dockInput.value);
    dockInput.value = '';
  });
  root.addEventListener('keydown', (e) => {
    const t = e.target as HTMLElement;
    if (e.key === 'Escape') {
      if (popFor) { const id = popFor; closePop(); return railList.querySelector<HTMLElement>('[data-rail-head="' + id + '"]')?.focus({ preventScroll: true }); }
      if (!menu.hidden) { const f = menuFor; closeMenu(); return f?.focus({ preventScroll: true }); }
      if (!overlay.hidden && !busy) return closeModal();
      if (rec) return stopRec(false);
      if (t === msInput) return closeMsearch();
      if (t === search && search.value) { search.value = ''; return setQuery(''); }
      return;
    }
    if (e.key === 'Enter' && t === input) return send();
    if ((e.key === 'Enter' || e.key === ' ') && t.matches('.demoChat')) {
      e.preventDefault();
      t.click();
    }
  });
  document.addEventListener('keydown', (e) => {
    if (e.ctrlKey && (e.key === '\x60' || e.code === 'Backquote')) {
      e.preventDefault();
      dockShown() ? closeDock() : openDock();
    }
  });
  document.addEventListener('click', (e) => {
    if (menuFor && !root.contains(e.target as Node)) closeMenu();
    // A menu item that opened the settings is already gone from the page: not a click outside.
    if (popFor && (e.target as Node).isConnected && !root.contains(e.target as Node)) closePop();
  });

  // Follow the page language switcher.
  new MutationObserver(() => {
    closePop();
    buildRail();
    renderAll();
    if (modalKind === 'settings') showSettings();
    else if (modalKind === 'qr') showQr();
    else if (modalKind === 'info') showInfo();
    closeMenu();
    if (mq !== null) msInput.placeholder = T[lang()].msearch;
    if (dockShown()) { newSession(); void agentRun(); }
  }).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });

  // First paint keeps the story animation; the sidebar and header are live at once.
  buildRail();
  renderFilters();
  renderList();
  renderHeader();
  renderInput();
  paintAgent();
  loadAccent();

  // The agent reads the open chat once the story has played.
  const io = new IntersectionObserver((entries) => {
    if (!entries.some((e) => e.isIntersecting)) return;
    io.disconnect();
    const playsStory = document.documentElement.classList.contains('js') && !reduced();
    setTimeout(() => { if (!dockLog!.childElementCount && dockShown()) void agentRun(); }, playsStory ? 6200 : 300);
  }, { threshold: 0.35 });
  io.observe(root);
}
