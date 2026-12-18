/* Partitura — public demo mode (?demo).
   Isolated storage, English interface, sample boards. The owner's real app at the same address is untouched. */
(()=>{
const q=new URLSearchParams(location.search);
const TOUR=q.has('tour');const T2=TOUR&&q.has('tour2');
/* --- virtual time for frame-by-frame rendering (?vt): the page's clock only moves when the renderer says so --- */
if(q.has('vt')){
  const rST=window.setTimeout.bind(window),rCT=window.clearTimeout.bind(window),rNow=performance.now.bind(performance),rDateNow=Date.now;
  const base=rDateNow();let vnow=0,seq=0;const timers=new Map();let rafs=[];let rafId=0;
  const VT=window.__vt={get now(){return vnow},done:false,log:[],music:null,frames:0};
  performance.now=()=>vnow;Date.now=()=>base+vnow;
  {const RD=Date;window.Date=class extends RD{constructor(...a){if(a.length)super(...a);else super(base+vnow)}static now(){return base+vnow}};}
  window.setTimeout=(fn,ms=0,...args)=>{const id=++seq;timers.set(id,{t:vnow+Math.max(0,+ms||0),fn,args,iv:0,o:seq});return id};
  window.setInterval=(fn,ms=0,...args)=>{const id=++seq;const iv=Math.max(1,+ms||0);timers.set(id,{t:vnow+iv,fn,args,iv,o:seq});return id};
  window.clearTimeout=window.clearInterval=id=>{timers.delete(id)};
  window.requestAnimationFrame=fn=>{const id=++rafId;rafs.push({id,fn});return id};
  window.cancelAnimationFrame=id=>{rafs=rafs.filter(r=>r.id!==id)};
  window.requestIdleCallback=fn=>window.setTimeout(()=>fn({didTimeout:false,timeRemaining:()=>10}),1);
  const mc=new MessageChannel();const mq=[];mc.port1.onmessage=()=>mq.shift()?.();const flush=()=>new Promise(r=>{mq.push(r);mc.port2.postMessage(0)});
  const runFn=f=>{try{typeof f.fn==='function'?f.fn(...f.args):0}catch(e){console.warn('vt timer',e)}};
  /* advance the clock by dt ms: fire due timers in order, then one animation frame, then sync CSS animations */
  VT.step=async dt=>{const target=vnow+dt;
    for(let guard=0;guard<5000;guard++){let next=null;for(const[id,t]of timers)if(t.t<=target&&(!next||t.t<next[1].t||(t.t===next[1].t&&t.o<next[1].o)))next=[id,t];
      if(!next)break;const[id,t]=next;vnow=Math.max(vnow,t.t);if(t.iv){t.t+=t.iv;t.o=++seq}else timers.delete(id);runFn(t);await flush()}
    vnow=target;const list=rafs;rafs=[];for(const r of list){try{r.fn(vnow)}catch(e){console.warn('vt raf',e)}}await flush();
    for(const a of document.getAnimations()){try{if(a.animationName==='vtKeep')continue;if(a._v0===undefined){a._v0=vnow-(a.currentTime||0);a.pause()}a.currentTime=Math.max(0,vnow-a._v0)}catch{}}
    await flush();VT.frames++;return VT.done};
  /* an invisible 1px element that animates for real keeps the compositor producing frames, so screenshots never wait */
  const keep=()=>{const st=document.createElement('style');st.textContent='@keyframes vtKeep{from{opacity:.011}to{opacity:.012}}#vtk{position:fixed;left:0;top:0;width:1px;height:1px;background:#000;animation:vtKeep .1s linear infinite alternate;pointer-events:none;z-index:2147483647}';document.head.append(st);const d=document.createElement('div');d.id='vtk';document.body.append(d)};
  if(document.body)keep();else document.addEventListener('DOMContentLoaded',keep);
}
if(TOUR&&q.has('hold'))try{sessionStorage.booted='1'}catch{}
if(TOUR&&q.has('lt')){window._lt=[];try{new PerformanceObserver(l=>l.getEntries().forEach(e=>_lt.push([e.startTime|0,e.duration|0,(e.attribution?.[0]?.containerSrc||'')]))).observe({type:'longtask',buffered:true})}catch{}}
if(q.has('demo')&&!TOUR)sessionStorage.partituraDemo='1';
if(q.has('nodemo'))delete sessionStorage.partituraDemo;
const IS_DEMO=TOUR||sessionStorage.partituraDemo==='1';
try{if(q.has('en'))window.localStorage.lang='en';if(q.has('ru'))window.localStorage.lang='ru'}catch{}
let LANG_EN=false;try{LANG_EN=window.localStorage.lang==='en'}catch{}
if(!IS_DEMO&&!LANG_EN)return;
window.EN=true;if(IS_DEMO){window.DEMO=true;window.TOUR=TOUR}
/* --- separate storage: demo data never mixes with real boards --- */
const real=window.localStorage,P=TOUR?'tour:':'demo:';const DB=TOUR?'boards-app-tour':'boards-app-demo';
if(IS_DEMO){
if(TOUR){const ks=[];for(let i=0;i<real.length;i++){const k=real.key(i);if(k&&k.startsWith(P))ks.push(k)}ks.forEach(k=>real.removeItem(k));indexedDB.deleteDatabase(DB)}
const keys=()=>{const o=[];for(let i=0;i<real.length;i++){const k=real.key(i);if(k&&k.startsWith(P))o.push(k.slice(P.length))}return o};
const store=new Proxy({},{get:(_,k)=>{if(k==='getItem')return n=>real.getItem(P+n);if(k==='setItem')return(n,v)=>real.setItem(P+n,String(v));if(k==='removeItem')return n=>real.removeItem(P+n);
    if(k==='clear')return()=>keys().forEach(n=>real.removeItem(P+n));if(k==='key')return i=>keys()[i]??null;if(k==='length')return keys().length;if(typeof k!=='string')return undefined;const v=real.getItem(P+k);return v===null?undefined:v},
  set:(_,k,v)=>{real.setItem(P+k,String(v));return true},deleteProperty:(_,k)=>{real.removeItem(P+k);return true},has:(_,k)=>real.getItem(P+k)!==null,ownKeys:()=>keys(),getOwnPropertyDescriptor:(_,k)=>{const v=real.getItem(P+k);return v===null?undefined:{value:v,enumerable:true,configurable:true,writable:true}}});
try{Object.defineProperty(window,'localStorage',{value:store,configurable:true})}catch(e){console.warn('demo storage',e)}
const _open=indexedDB.open.bind(indexedDB);indexedDB.open=(n,v)=>_open(n==='boards-app'?DB:n,v);
/* --- defaults for visitors --- */
const ls=window.localStorage;if(!ls.demoV){ls.demoV='1';ls.myName='Guest';ls.sfx='1';ls.sfxVol='0.45';ls.bootOff='1';ls.kinds='1';ls.live='0';ls.cnPal='orange';ls.glassV='concrete26';ls.glass='concrete';ls.jp='0'}if(TOUR)ls.bootOff='0';
document.title='Partitura — live demo';document.documentElement.classList.add('demo')}
document.documentElement.lang='en';
/* --- English dates --- */
for(const m of['toLocaleDateString','toLocaleString','toLocaleTimeString']){const f=Date.prototype[m];Date.prototype[m]=function(l,...a){return f.call(this,l==='ru'?'en-US':l,...a)}}
/* --- interface dictionary --- */
const D={
'монтирую':'mounting','синхронизация':'sync','локально':'local','p2p-канал':'p2p channel','слушаю пиров':'listening','выключен':'off','шрифты · палитры · кана .. ок':'fonts · palettes · kana .. ok','оператор':'operator','гость':'guest','нажмите любую клавишу':'press any key','ДОСКИ · ИДЕИ · КОМАНДА':'BOARDS · IDEAS · TEAM',
'Документ':'Document','Горизонтальная':'Horizontal bar','Спидометр':'Gauge','Прогресс проекта':'Project progress','Узел майнд-карты':'Mind map node','Треугольник':'Triangle',
'Добро пожаловать':'Welcome','Это ваша личная доска: всё хранится в этом браузере, регистрация не нужна. Синхронизацию между устройствами и работу в команде можно включить позже в настройках.':'This is your own board: everything is stored in this browser, no sign-up needed. Sync between devices and teamwork can be turned on later in Settings.',
'Как вас зовут':'Your name','Название первой доски':'Name of your first board','С чего начать':'Start from','Гайд ↗':'Guide ↗','Гайд':'Guide','Посмотреть демо':'See the demo','Пропустить':'Skip','Создать доску':'Create board',
'Мой проект':'My project','Доска создана — она хранится в этом браузере':'Board created — it is stored in this browser','Бирки важности':'Priority tags','Бирки: названия и цвета…':'Tags: names and colours…','Надпись берётся из названия зоны':'The text comes from the zone name',
'Надпись на бирке — это название зоны на доске. Переименуйте зону или впишите название здесь; цвет бирки и зоны выбирается ниже.':'A tag shows the name of its zone on the board. Rename the zone or type a name here; pick the colour of the tag and the zone below.',
' · зона на доске':' · zone on this board',' · зоны нет — для всех досок':' · no zone — used on all boards','Создать зоны на доске':'Create zones on the board','Язык интерфейса · Language':'Interface language · Language',
'Пошаговая инструкция ↗':'Step-by-step guide ↗','Создайте свой приватный репозиторий на GitHub (например ':'Create your own private GitHub repository (e.g. ','ваш-логин':'your-login','Например, Аня':'e.g. Anna',
'Карточка':'Card','удалена':'deleted','+ задача':'+ task','+ пункт':'+ item','ASCII-арт…':'ASCII art…','ASCII-арт':'ASCII art','· сейчас на доске':'· on the board now','Авто: «':'Auto: «','Авто: все задачи доски':'Auto: all tasks on the board',
'Адрес ссылки:':'Link address:','Янв':'Jan','Фев':'Feb','Мар':'Mar','Апр':'Apr','Арт: точки или ASCII':'Art: dots or ASCII','Без заливки':'No fill','Без имени':'No name','Без названия':'Untitled','Без оценки':'No priority','Без подложки':'No backing','Без цвета':'No color',
'В работе':'In progress','Важность (клавиши 1, 2, 3, 0)':'Priority (keys 1, 2, 3, 0)','Вернуть (Ctrl+Shift+Z)':'Redo (Ctrl+Shift+Z)','Верёвка':'Rope','Видео':'Video','Вручную (ползунок)':'Manual (slider)','Выберите дату':'Pick a date','Выделение (V)':'Select (V)','Выделить всё':'Select all',
'Выполнено':'Done','Выпрямить':'Straighten','Выровнять и распределить':'Align and distribute','Галерея, текст и картинки в символы':'Gallery, text and images to characters','Голоса':'Votes','Голосовать':'Vote','Гость':'Guest','Готово':'Done','Дальше':'Next','Двойной клик — переименовать':'Double-click to rename',
'Дедлайн':'Deadline','Диаграмма':'Chart','Добавить':'Add','Доска не найдена':'Board not found','Другие карточки…':'More cards…','Дублировать (Ctrl+D)':'Duplicate (Ctrl+D)','Дублировать':'Duplicate','Ещё: прогресс, дедлайн, таймер, ссылка, заголовок…':'More: progress, deadline, timer, link, heading…','Ещё':'More',
'Жирный':'Bold','Заголовок':'Heading','Закрепить (нельзя сдвинуть и удалить)':'Lock (can’t move or delete)','Закрыть (Esc)':'Close (Esc)','Залить раздел плотной подложкой':'Fill the section with a solid backing','Залить':'Fill','Заметка':'Note','Здесь пусто':'Nothing here yet',
'Зона: Разобрать':'Zone: Inbox','Зона:':'Zone:','ИИ-помощник':'AI assistant','Идея…':'Idea…','Изгиб по умолчанию (двойной клик по точке)':'Default curve (double-click the point)','Имя':'Name','Исполнитель':'Assignee','Канбан':'Kanban','Карандаш (P)':'Pen (P)',
'Карандаш — рисуйте мышью или пальцем · Shift — прямые · Esc — выход':'Pen — draw with mouse or finger · Shift for straight lines · Esc to exit','Карточка закреплена — снимите замок, чтобы удалить':'The card is locked — unlock it to delete','Карточки здесь теряют оценку':'Cards here lose their priority','Карточки, перенесённые сюда, получат эту оценку':'Cards moved here get this priority',
'Клавиша 0':'Key 0','Клавиша':'Key','Кнопка-ссылка':'Link button','Комментариев пока нет — начните обсуждение':'No comments yet — start the discussion','Комментарии':'Comments','Комментарий… (Enter — отправить)':'Comment… (Enter to send)','Лупа':'Magnifier','Менее важно':'Less important','Мои':'Mine','Музыка':'Music',
'На задний план':'Send to back','На неделе':'This week','На передний план':'Bring to front','Надо сделать':'To do','Назад':'Back','Название раздела':'Section name','Название ссылки':'Link title','Настроить точечный арт':'Adjust dot art','Натянуть':'Pull tight','Не нужно':'Not needed',
'Не удалось добавить картинку':'Couldn’t add the image','Необходимо':'Must have','Нечего отменять':'Nothing to undo','Ничего не найдено':'Nothing found','Обсудить':'Discuss','Обсуждение':'Discussion','Объединить в раздел':'Group into a section','Обычный раздел':'Regular section','Открепить':'Unlock','Открытые':'Open',
'Открыть в новой вкладке':'Open in a new tab','Открыть':'Open','Отменить (Ctrl+Z)':'Undo (Ctrl+Z)','Отменить':'Undo','Очистить':'Clear','Палитра из картинки':'Palette from image','Палитра':'Palette','Палитры':'Palettes','Переименовать подпись «':'Rename label «','Переименовать, сделать поддоской, удалить…':'Rename, nest, delete…',
'Перейти:':'Go to:','Пин и верёвка (I): нажмите — пин, протяните — верёвка':'Pin & rope (I): click for a pin, drag for a rope','Пин':'Pin','Повернуть (Shift — шагами по 15°)':'Rotate (Shift — 15° steps)','Подложка карточки':'Card backing','Подложка':'Backing','Подпись на линии:':'Label on the line:','Подпись…':'Label…','Подпись':'Label',
'Пока нет изменений':'No changes yet','Показать «Не нужно»':'Show “Not needed”','Показать всё':'Fit all','Показать поддоски':'Show sub-boards','Показать подпись над карточкой':'Show label above the card','Приложения: музыка, видео, Pinterest, Figma…':'Embeds: music, video, Pinterest, Figma…','Приложение':'Embed',
'Прогресс':'Progress','Проект':'Project','Просрочено':'Overdue','Пунктир':'Dashed','Развернуть поддоски':'Expand sub-boards','Раздел':'Section','Разложить по зонам':'Sort into zones','Референсы и таймер':'References & timer','Референс':'Image','Рисунок':'Drawing','Рука (H, пробел)':'Hand (H, space)',
'Рука — двигайте холст · Esc — выход':'Hand — move the canvas · Esc to exit','Свернуть поддоски':'Collapse sub-boards','Связь удалена':'Connection removed','Сделать зоной сортировки':'Make it a sorting zone','Сегодня':'Today','Синхронизация не настроена — нажмите, чтобы настроить':'Sync is off in the demo','Синхронизация…':'Syncing…',
'Скопировано:':'Copied:','Скрыть «Не нужно»':'Hide “Not needed”','Скрыть поддоски':'Hide sub-boards','Скрыть подпись над карточкой':'Hide label above the card','Создаст зоны и разложит карточки по оценкам':'Creates zones and sorts cards by priority','Сортировка по важности':'Sort by priority','Список':'List','Сплошная':'Solid',
'Спросить ИИ об этом':'Ask AI about this','Спросить ИИ':'Ask AI','Срок и исполнитель':'Due date & assignee','Срок':'Due','Ссылка на сайт или другую доску':'Link to a site or another board','Ссылка:':'Link:','Ссылка':'Link','Стикер':'Sticky','Стрелка / связь (A)':'Arrow / connect (A)','Стрелка':'Arrow',
'Стрелка: от карточки к карточке — связь; от карточки в пустоту — новый стикер; на пустом месте — линия':'Arrow: card to card connects them; card to empty space makes a new sticky; on empty canvas draws a line','Таймер':'Timer','Таймлайн задач (диаграмма Ганта)':'Task timeline (Gantt chart)','Таймлайн задач':'Task timeline','Текст без подложки (T)':'Text (T)','Текст без подложки':'Text',
'Текст заметки…':'Note text…','Текст кнопки':'Button text','Текст на кнопке:':'Button text:','Текст: шрифт, размер, стиль':'Text: font, size, style','Текст':'Text','Толщина':'Thickness','Тяните, чтобы переставить':'Drag to reorder','Тяните: на другую доску — сделать поддоской, между досками — переставить, на холст — кнопка-ссылка':'Drag onto a board to nest it, between boards to reorder, onto the canvas for a link button',
'Увеличение':'Zoom','Удалить (Del)':'Delete (Del)','Удалить':'Delete','Уже связаны':'Already connected','Фигуры, майнд-карта, диаграммы, таймлайн (D)':'Shapes, mind map, charts, timeline (D)','Фигура':'Shape','Форма':'Shape','Цвет текста':'Text color','Цвет':'Color','Цвет, градиент и анимация ASCII':'ASCII color, gradient and animation',
'Чек-лист':'Checklist','Шрифт кнопки':'Button font','Шрифт, размер, жирный, курсив, выравнивание, цвет':'Font, size, bold, italic, alignment, color','дедлайн сегодня':'deadline today','только что':'just now','мин назад':'min ago','ч назад':'h ago','просрочено на':'overdue by','из':'of',
'добавил(а)':'added','изменил(а)':'edited','проголосовал(а)':'voted','прокомментировал(а)':'commented','связал(а) карточки':'connected cards','на связи — правки видны мгновенно':'is online — edits appear instantly','% задач':'% of tasks','задач':'tasks',
'Без исполнителя':'No assignee','Без срока':'No due date','Вернуть выделенные':'Restore selected','Вернуть пины':'Restore pins','Выделенный текст':'Selected text','Вырезать':'Cut','Копировать':'Copy','Зачёркнутый':'Strikethrough','Курсив':'Italic','Подчёркнутый':'Underline','Нумерованный список':'Numbered list','Убрать оформление':'Clear formatting',
'Шрифт и размер всей карточки…':'Font and size of the whole card…','Шрифт, размер и стиль карточки…':'Font, size and style of the card…','В этой карточке оформление общее для всего текста':'Formatting applies to all text in this card','Главная идея':'Main idea','Готовность проекта':'Project readiness','Задачи':'Tasks','Идея':'Idea',
'Настройки':'Settings','Проекты':'Projects','Терминал (` или Ё)':'Terminal (`)','Терминал':'Terminal','Поиск (Ctrl+K)':'Search (Ctrl+K)','Поиск по всем проектам…':'Search all projects…','Структура: доска и её поддоски':'Structure: board and sub-boards','Активность':'Activity','Задачи по людям':'Tasks by person','Задачи по срокам':'Tasks by due date',
'Мини-карта':'Minimap','Отдалить (−)':'Zoom out (−)','Масштаб 100%':'Zoom 100%','Приблизить (+)':'Zoom in (+)','Показать всё (Shift+1)':'Fit all (Shift+1)','Назад к предыдущей доске':'Back to previous board','Название проекта':'Project name','+ Новый':'+ New','Новый проект':'New project','Выберите шаблон — всё можно изменить.':'Pick a template — you can change everything.',
'Пустая доска':'Empty board','Мудборд':'Moodboard','Управление проектом':'Project management','Исследование':'Research','Майнд-карта':'Mind map','Блок-схема':'Flowchart','Мозговой штурм':'Brainstorm','Чистый холст':'Blank canvas','Референсы, палитра, музыка':'References, palette, music','Канбан, дедлайн, прогресс, риски':'Kanban, deadline, progress, risks',
'Детективная доска: пины и верёвки':'Detective board: pins and ropes','Tab — ветка, Enter — соседняя идея':'Tab — branch, Enter — sibling idea','Процесс, решения, данные':'Process, decisions, data','Вопросы, стикеры, голосование':'Questions, stickies, voting',
'Поддоски':'Sub-boards','Показать или скрыть поддоски':'Show or hide sub-boards','Создать поддоску':'Create a sub-board','Сделать поддоской…':'Make it a sub-board…','Сделать главной (без родителя)':'Make it top-level','Переименовать':'Rename','Удалить доску':'Delete board','История доски…':'Board history…','Доступ…':'Access…',
'Ваше имя — его видят участники команды':'Your name — teammates see it','Звуки интерфейса':'Interface sounds','Звуки интерфейса в стиле 90-х':'Interface sounds','Цвет интерфейса':'Interface color','Сигнальный оранжевый':'Signal orange','Жёлтая разметка':'Road-marking yellow','Хаки':'Khaki','Холодная сталь':'Cold steel','Ржавчина':'Rust','Кость — без цвета':'Bone — no color',
'ASCII-заставка при запуске':'ASCII boot screen','Новые картинки — с подложкой и подписью (иначе просто фото)':'New images with a backing and caption (otherwise plain photo)','Показывать подпись типа над карточками («Заметка», «Референс»…)':'Show the type label above cards (“Note”, “Image”…)',
'ИИ-помощник (Claude)':'AI assistant','Сервис':'Provider','Ключ API':'API key','Модель':'Model','Адрес сервера':'Server address','Сохранить':'Save','Закрыть':'Close','Локальная модель (Ollama, LM Studio)':'Local model (Ollama, LM Studio)','OpenRouter — сотни моделей':'OpenRouter — hundreds of models',
'Ключ: console.anthropic.com → API Keys. Хранится только на этом устройстве и уходит только в api.anthropic.com.':'Key: console.anthropic.com → API Keys. Stored only on this device and sent only to api.anthropic.com.',
'Ключ: platform.openai.com → API keys. Хранится только на этом устройстве и уходит только в api.openai.com.':'Key: platform.openai.com → API keys. Stored only on this device and sent only to api.openai.com.',
'Ключ: aistudio.google.com → Get API key. Хранится только на этом устройстве и уходит только в Google.':'Key: aistudio.google.com → Get API key. Stored only on this device and sent only to Google.',
'Ключ: console.groq.com → API Keys. Очень быстрые открытые модели. Картинки с доски не отправляются.':'Key: console.groq.com → API Keys. Very fast open models. Board images aren’t sent.',
'Один ключ — модели разных компаний. Ключ: openrouter.ai → Keys. Модель пишется как «компания/модель».':'One key, models from many vendors. Key: openrouter.ai → Keys. Model format: “vendor/model”.',
'Без ключа и интернета. Ollama: адрес http://localhost:11434/v1, запустите с OLLAMA_ORIGINS=* . LM Studio: http://localhost:1234/v1, включите CORS в настройках сервера.':'No key, no internet. Ollama: http://localhost:11434/v1, start with OLLAMA_ORIGINS=* . LM Studio: http://localhost:1234/v1, enable CORS in server settings.',
'Подключите ИИ: выберите сервис и добавьте ключ API. Подойдут Claude, OpenAI, Gemini, Groq, OpenRouter или локальная модель.':'Connect AI: choose a provider and add an API key. Claude, OpenAI, Gemini, Groq, OpenRouter or a local model.',
'Открыть настройки':'Open settings','Анализ':'Analyze','Итог, риски, следующие шаги':'Summary, risks, next steps','Идеи':'Ideas','6 идей стикерами на доску':'6 ideas as stickies','Разбить на задачи':'Break into tasks','Чек-лист со сроками':'Checklist with due dates','Что упущено?':'What’s missing?','Слепые зоны и вопросы':'Blind spots and questions',
'Спросите что угодно о доске… (Enter — отправить)':'Ask anything about the board… (Enter to send)','Контекст':'Context','Вся доска «':'Whole board «','Выделено карточек:':'Selected cards:','нажмите, чтобы взять всю доску':'click to use the whole board',
'Таймер для команды':'Team timer','25 мин · помидор':'25 min · pomodoro','мин':'min','Найти референсы':'Find references','Что ищем?':'What are we looking for?','Понравившиеся картинки перетаскивайте прямо на доску.':'Drag images you like straight onto the board.','Google Картинки':'Google Images',
'Точечный арт':'Dot art','Точечный арт…':'Dot art…','Картинка, текст или эмодзи из точек — как на референсах':'An image, text or emoji made of dots','Текст → ASCII':'Text → ASCII','Любой текст крупными символами':'Any text in big characters','Картинка → ASCII':'Image → ASCII','Из выделенной картинки':'From the selected image','Сначала выделите картинку':'Select an image first',
'Галерея — точечные картинки':'Gallery — dot pictures','Свой эмодзи…':'Your own emoji…','Любой эмодзи станет точечной картинкой':'Any emoji becomes a dot picture','Рамки, разделители, схемы':'Frames, dividers, diagrams','Стиль':'Style','Блоки █':'Blocks █','Градиент ░▒▓█':'Gradient ░▒▓█','Брайль ⣿ — тонко и чётко':'Braille ⣿ — fine and crisp','Символы .:-=+#@':'Characters .:-=+#@',
'Котик':'Cat','Лиса':'Fox','Сова':'Owl','Панда':'Panda','Ракета':'Rocket','Планета':'Planet','Горы':'Mountains','Луна':'Moon','Сердце':'Heart','Цветок':'Flower','Гриб':'Mushroom','Робот':'Robot','Кофе':'Coffee','Кактус':'Cactus','Кролик':'Rabbit','Звезда':'Star','Лампочка':'Light bulb','Нота':'Note','Огонь':'Fire','Арбуз':'Watermelon','Алмаз':'Diamond','Гитара':'Guitar',
'Случайная гармоничная':'Random harmony','Из картинки':'From an image','От своего цвета…':'From your color…','По настроению (ИИ)…':'From a mood (AI)…','Опишите настроение или тему палитры:':'Describe the mood or theme of the palette:','Скопировать как CSS-переменные':'Copy as CSS variables','CSS-переменные скопированы':'CSS variables copied','Нажмите, чтобы скопировать':'Click to copy','Скопировано':'Copied',
'Фигуры':'Shapes','Новая майнд-карта':'New mind map','Диаграммы':'Charts','Узел майнд-карты':'Mind-map node','Прямоугольник (шаг)':'Rectangle (step)','Ромб (решение)':'Diamond (decision)','Овал (начало/конец)':'Oval (start/end)','Параллелограмм (ввод/вывод)':'Parallelogram (input/output)','Цилиндр (база данных)':'Cylinder (database)','Шестиугольник (подготовка)':'Hexagon (preparation)','Треугольник':'Triangle','Круги':'Circles','Скруглённый':'Rounded',
'Тип диаграммы':'Chart type','Столбчатая':'Bar','Линейная':'Line','Круговая':'Pie','Кольцевая':'Donut','Радар':'Radar','С областями':'Area','Источник данных':'Data source','Свои данные':'Custom data','Прогресс доски (%)':'Board progress (%)','Задачи: готово / открыто':'Tasks: done / open','Канбан по колонкам':'Kanban by column','Открытые задачи по людям':'Open tasks by person','Нет данных':'No data','+ значение':'+ value',
'Строится сам из задач со сроками · зелёные — готово, красные — просрочено':'Built from tasks with due dates · green is done, red is overdue','Задайте задачам сроки (иконка 👤 у задачи) — они появятся здесь':'Give tasks due dates (👤 icon on a task) and they show up here',
'Выровнять':'Align','Распределить':'Distribute','По левому краю':'Left','По центру (горизонтально)':'Center (horizontal)','По правому краю':'Right','По верхнему краю':'Top','По середине (вертикально)':'Middle (vertical)','По нижнему краю':'Bottom','Равные промежутки по горизонтали':'Even horizontal spacing','Равные промежутки по вертикали':'Even vertical spacing',
'Шрифт':'Font','Размер':'Size','Обычный':'Regular','Моноширинный':'Monospace','Рукописный':'Handwritten','С засечками':'Serif','Каллиграфия':'Calligraphy','Узкий':'Condensed','По центру':'Center','По ширине':'Justify','Стиль и выравнивание':'Style and alignment',
'Выделите часть текста — и стиль применится только к ней':'Select part of the text and the style applies only to it','Жирный, курсив, подчёркивание и цвет применятся к выделенному фрагменту':'Bold, italic, underline and color apply to the selected text',
'Связанные задачи обновлены:':'Linked tasks updated:','(на других досках:':'(on other boards:','Связана с задачами с тем же названием (':'Linked to tasks with the same name (','\nВыполнение общее. Нажмите, чтобы отвязать эту задачу':'\nThey complete together. Click to unlink this task','Задача отвязана — выполняется отдельно. Нажмите, чтобы снова связать с задачами «':'Task unlinked — it completes on its own. Click to link it again with «','эта доска':'this board',
'печатает…':'is typing…','только здесь':'local only','только просмотр':'view only','Только просмотр':'View only','Тяните — вместе с содержимым. Alt или Ctrl — только сам раздел':'Drag to move with its contents. Hold Alt or Ctrl to move just the section',
'двойной клик — добавить что угодно':'double-click to add anything','колесо — зум, зажатое колесо — камера':'wheel to zoom, hold the wheel to pan','> доска пуста_':'> the board is empty_','пуста_':'is empty_','[N] стикер   [T] текст   [F] раздел':'[N] sticky   [T] text   [F] section','[D] фигуры и диаграммы   [I] пин':'[D] shapes & charts   [I] pin',
'Ctrl+V — картинка, ссылка, видео':'Ctrl+V — image, link, video','Добавляю видео…':'Adding video…','Не удалось добавить видео':'Couldn’t add the video','Видео ещё загружается с GitHub…':'Video is still loading…','Название':'Title',
'🎉 Выполнено на 100%!':'🎉 100% done!','Фокус (помидор)':'Focus (pomodoro)','⏰ Время вышло:':'⏰ Time’s up:','Минуты':'Minutes','Пауза':'Pause','Сбросить':'Reset','Старт':'Start','Играть / пауза':'Play / pause','Перемотка':'Seek','Громкость':'Volume',
'Обновить':'Refresh','Отмена':'Cancel','Ошибка':'Error','Позже':'Later','Подробнее…':'Details…','Сравнить':'Compare','Эквалайзер':'Equalizer','Ровно':'Flat','Бас':'Bass','Вокал':'Vocal','Рок':'Rock','Электроника':'Electronic','Акустика':'Acoustic','Ночью тихо':'Quiet night',
'Вставьте ссылку…':'Paste a link…','Встроить приложение':'Embed an app','Музыка, видео, дизайн, документы':'Music, video, design, documents','Проще всего — скопировать ссылку и нажать Ctrl+V прямо на холсте. Картинки из Pinterest и других сайтов можно перетаскивать на доску из браузера.':'Easiest: copy a link and press Ctrl+V on the canvas. Images from Pinterest and other sites can be dragged onto the board.',
'Свой трек с эквалайзером':'Your own track with an equalizer','mp3, m4a, ogg, wav, flac — или перетащите файл на холст':'mp3, m4a, ogg, wav, flac — or drop a file on the canvas','Google Документы/Таблицы':'Google Docs/Sheets','Google Docs/Таблицы':'Google Docs/Sheets','Google Карты':'Google Maps','Яндекс Музыка':'Yandex Music',
'Создать вложенную доску':'Create a nested board','Убрать ссылку':'Remove link','Ссылка на сайт':'Link to a site','Или на доску':'Or to a board','Вложенная доска':'Nested board','Выберите, куда ведёт':'Choose where it leads','Нажмите — перейти · тяните — переместить · правый клик — изменить':'Click to open · drag to move · right-click to edit','Кнопка':'Button',
'Тяните рамку и её углы · «Готово» — сохранить':'Drag the frame and its corners · “Done” to save','Тяните, чтобы изменить изгиб · двойной клик — сбросить':'Drag to bend · double-click to reset',
'Структура досок':'Board structure','Эта ветка':'This branch','Все доски':'All boards','Ссылка или кнопка на доску без родителя делает её поддоской текущей. Родителя можно сменить в списке проектов (☰ → ⋯).':'A link or button to a top-level board makes it a sub-board of the current one. Change the parent in the project list (☰ → ⋯).',
'Перейти к родительской доске':'Go to the parent board','Новая поддоска':'New sub-board','Название доски:':'Board name:','Родитель для «':'Parent for «','Выбрать родительскую доску':'Choose a parent board','Доски':'Boards','Доска':'Board',
'Важность':'Priority','Разобрать':'Inbox','Зоны «Необходимо», «Менее важно», «Не нужно»':'Zones “Must have”, “Less important”, “Not needed”','Зоны готовы — перетаскивайте в них карточки или жмите 1, 2, 3 на выделенных':'Zones are ready — drag cards into them or press 1, 2, 3 on selected cards','Разложено карточек:':'Cards sorted:','· перетаскивайте между зонами':'· drag between zones',
'Выделите карточки или отметьте важность клавишами 1, 2, 3':'Select cards or set priority with keys 1, 2, 3','Карточки «Не нужно» скрыты':'“Not needed” cards are hidden','Карточки «Не нужно» снова видны':'“Not needed” cards are visible again',
'Неделя':'Week','Открыто':'Open','Люди':'People','Задачи нет':'No tasks','задач нет':'no tasks','до':'until','Сохранено':'Saved','Обновлено':'Updated','Импортировано':'Imported','Импорт из tldraw':'tldraw import','Импортировано из tldraw:':'Imported from tldraw:','объектов':'objects',
'История:':'History:','История хранится в репозитории GitHub. Сначала настройте синхронизацию.':'History lives in the GitHub repository — sync isn’t available in the demo.','Права нужны только для общей работы. Сначала настройте синхронизацию с GitHub в настройках.':'Access rights are for teamwork with GitHub sync — not available in the demo.',
'ИЕРОГЛИФЫ — СОСТОЯНИЕ':'KANJI — STATUS','НОМЕРА':'NUMBERS','срочно — важность «Необходимо»':'urgent — priority “Must have”','просрочено — дедлайн или срок задачи прошёл':'overdue — the deadline or a task due date has passed','готово — все задачи закрыты':'done — all tasks closed','новая — создана за последние сутки':'new — created in the last 24 hours','без знака — всё спокойно':'no mark — all calm',
'№ — порядковый номер карточки на этой доске: по времени создания, не меняется и не повторяется.':'№ is the card’s number on this board: assigned by creation time, never changes or repeats.','Он же стоит в штрихкоде P-№. Обращайтесь по нему: go 12, done 12, prio 12 must.':'It’s also on the barcode P-№. Use it: go 12, done 12, prio 12 must.',
'КОМАНДЫ ／ コマンド':'COMMANDS','список команд':'list commands','доски (дерево)':'boards (tree)','перейти: cd <название> | cd .. | cd /':'go: cd <name> | cd .. | cd /','где я':'where am I','todo <текст> — добавить задачу':'todo <text> — add a task','find <текст> — поиск по всем доскам':'find <text> — search all boards','open <N> — открыть результат поиска':'open <N> — open a search result',
'zoom <процент>':'zoom <percent>','показать всё':'fit all','статистика доски':'board stats','заставка «дождь каны»':'“kana rain” screensaver','отменить':'undo','вернуть':'redo','синхронизировать':'sync','кто я':'who am I','дата и время':'date and time','echo <текст>':'echo <text>','очистить экран':'clear screen','закрыть терминал':'close terminal',
'карточки доски с номерами и состоянием':'cards on the board with numbers and status','go <№> или #<№> — показать карточку':'go <№> or #<№> — show a card','done <№> — закрыть все задачи в карточке':'done <№> — close all tasks in a card','prio <№> must|should|nope|0 — важность':'prio <№> must|should|nope|0 — priority',
'del <№> — удалить карточку (Ctrl+Z вернёт)':'del <№> — delete a card (Ctrl+Z restores)','что значат номера и иероглифы':'what the numbers and kanji mean','— цвет интерфейса':'— interface color','ai <вопрос> — спросить ИИ о доске':'ai <question> — ask AI about the board','[модель] — выбрать ИИ':'[model] — choose the AI',
'access — права доступа к текущей доске':'access — access rights for this board','live — состояние совместной работы и переподключение':'live — collaboration status and reconnect','history — версии доски: вернуть пины или карточки':'history — board versions: restore pins or cards',
'new <тип> [текст] — sticky, note, text, todo, kanban, frame, shape, timer, chart':'new <type> [text] — sticky, note, text, todo, kanban, frame, shape, timer, chart','Tab — дополнение, ↑↓ — история, ` (Ё) — открыть/закрыть терминал':'Tab — complete, ↑↓ — history, ` — open/close the terminal',
'help — список команд · ls — доски · new sticky Идея — создать стикер':'help — commands · ls — boards · new sticky Idea — create a sticky','go <№> — показать · legend — что значат иероглифы':'go <№> — show · legend — what the kanji mean','команда не найдена:':'command not found:','на доске нет карточек':'no cards on the board','нет карточки №':'no card №','— cards покажет список':'— cards shows the list',
'синхронизация не настроена':'sync is off in the demo','ваш доступ:':'your access:','владелец':'owner','все соавторы — редакторы':'all collaborators are editors','ИИ не подключён — настройки или agent <сервис>':'AI isn’t connected — Settings or agent <provider>','думает':'is thinking','показываю всё':'showing everything','отменено':'undone','возвращено':'redone',
'точечный арт:':'dot art:','✓ задача добавлена в «':'✓ task added to «','доска «':'board «','карточек':'cards','готово':'done','цвет:':'color:','масштаб':'zoom','тип?':'type?','ничего не найдено':'nothing found','нет такого результата':'no such result','уже на верхнем уровне':'already at the top level','доска не найдена:':'board not found:','ошибка:':'error:',
'у вас и так все права, оператор ;)':'you already have every right, operator ;)','открыл окно истории':'opened the history window','гость':'guest','done работает для чек-листов и канбанов':'done works for checklists and kanbans','— все задачи закрыты':'— all tasks closed','— всё перенесено в «':'— everything moved to «','последнюю колонку':'the last column',
'важность: must | should | nope | 0':'priority: must | should | nope | 0','удалена · Ctrl+Z вернёт':'deleted · Ctrl+Z restores','без оценки':'no priority','в канбане нет колонок':'the kanban has no columns',
'Задачи с одинаковым названием':'Tasks with the same name','Сохранено в GitHub':'Saved to GitHub','Скопировано':'Copied','Удалено объектов:':'Objects deleted:','Укажите своё имя в настройках, чтобы видеть свои задачи':'Set your name in Settings to see your tasks','Выберите карточку на доске':'Select a card on the board',
'Подсказка':'Tip','Как пользоваться:':'How to use:','день':'day','дня':'days','дней':'days','дедлайн через':'deadline in','дн':'d','без дедлайна':'no deadline','готово ':'done ','задачи ':'tasks ','досок ':'boards ',
'Бетон':'Concrete','Любая гармония':'Any harmony','До 3 дней':'Within 3 days','Позже':'Later','Без срока':'No due date','Открыто':'Open','Готовность проекта':'Project readiness','Таймлайн задач':'Task timeline','Комплементарная':'Complementary','Триада':'Triad','Аналоговая':'Analogous','Сплит-комплемент':'Split complementary','Монохром':'Monochrome','Обновить картинку':'Refresh image','или двойной клик по ней':'or double-click it','boot — показать заставку загрузки':'boot — show the boot screen','заголовок':'heading','раздел':'section','канбан':'kanban','чек-лист':'checklist','прогресс':'progress','дедлайн':'deadline','заметка':'note','стикер':'sticky','палитра':'palette','референс':'image','фигура':'shape','рисунок':'drawing','таймер':'timer','ссылка':'link','видео':'video','+ цвет':'+ color','Закрепить — не менять при обновлении':'Lock — keep on refresh','Изменить цвет':'Change color','Убрать':'Remove','Заменить незакреплённые цвета':'Replace unlocked colors','Владелец доски дал вам доступ только на просмотр':'The board owner gave you view-only access','Экспорт — резервная копия всех досок (.json)':'Export — backup of all boards (.json)','Импорт — резервная копия .json или файл tldraw .tldr':'Import — .json backup or a tldraw .tldr file','Например, Аня':'For example, Alex','Пригласить друга':'Invite a friend','Отключить синхронизацию':'Turn off sync','Статус доски':'Board status','Настроение фона:':'Background mood:','Аврора':'Aurora','Экспорт':'Export','Импорт (.json, tldraw)':'Import (.json, tldraw)','Резервная копия .json или файл tldraw .tldr':'.json backup or a tldraw .tldr file','Этикетки на тёмном бетоне, тихий рельеф':'Labels on dark concrete, a quiet relief','ПРИНЯТО':'ACCEPTED'
,'Изучаю доску…':'Studying the board…','Следующие шаги':'Next steps','Следующие шаги (ИИ)':'Next steps (AI)','+ Чек-листом на доску':'+ Add as a checklist','+ Стикерами на доску':'+ Add as stickies','+ Заметкой на доску':'+ Add as a note',
'Добавлено на доску':'Added to the board','Добавлено ✓':'Added ✓','Придумываю идеи…':'Thinking up ideas…','Риски':'Risks','Риски (ИИ)':'Risks (AI)','Идеи от ИИ':'AI ideas','Идеи':'Ideas','Анализ':'Analysis',
'Составляю план…':'Making a plan…','Чек-лист добавлен на доску':'Checklist added to the board','Вопрос: ':'Question: ','Думаю…':'Thinking…','Ищу слепые зоны…':'Looking for blind spots…',
'Вопросы, на которые стоит ответить':'Questions worth answering','Итог, риски, следующие шаги':'Summary, risks, next steps','6 идей стикерами на доску':'6 ideas as stickies','Чек-лист со сроками':'Checklist with due dates','Слепые зоны и вопросы':'Blind spots and questions',
'Нажмите, чтобы анализировать всю доску':'Click to analyse the whole board','нажмите, чтобы взять всю доску':'click to use the whole board','ИИ:':'AI:','сейчас:':'now:','[модель]':'[model]',' — добавьте ключ в настройках':' — add a key in Settings','ИИ: ':'AI: ','Выделенная картинка':'Selected image','Эмодзи…':'Emoji…','Источник':'Source','Дизеринг':'Dither','Полутон':'Halftone','Силуэт':'Silhouette','Квадраты':'Squares','Два тона':'Two tones',
'Свечение':'Glow','Инверсия':'Invert','Тёмный фон':'Dark background','Фоновые точки':'Background dots','Детали':'Detail','Контраст':'Contrast','Точка':'Dot','На доску':'To the board',
'Лунный':'Moon','Облака':'Clouds','Неон-розовый':'Neon pink','Фосфор':'Phosphor','Янтарь':'Amber','Агат':'Agate','Лёд':'Ice','Белый':'White','Чёрный':'Black','Выберите картинку, текст или эмодзи':'Pick an image, text or emoji','Итог':'Summary','Цвета оригинала':'Original colours','Устройства соединяются напрямую. Для знакомства они оставляют зашифрованные записки в ветке live вашего репозитория — сторонние сервисы не нужны; ключ шифрования хранится там же.':'Devices connect directly. To find each other they leave encrypted notes in the live branch of your repository — no third-party services; the encryption key is stored there too.','знакомство через ветку live в репозитории':'meeting point: the live branch of your repository','на связи: ':'connected: ','живая работа недоступна: ':'live work unavailable: ','live — состояние совместной работы · live restart — переподключиться':'live — live-work status · live restart — reconnect',' ✓ на связи':' ✓ connected',' … подключается':' … connecting','пока никого — подождите 5–10 секунд':'nobody yet — give it 5–10 seconds','не соединяется дольше минуты? live restart':'not connected after a minute? live restart','канал: ':'channel: ','подключён':'connected','участники: ':'participants: ','журнал:':'log:','переподключаюсь…':'reconnecting…','связь с ':'lost connection to ',' прервалась':''
};
const PL={'день':['day','days'],'поддоска':['sub-board','sub-boards'],'доска':['board','boards'],'карточка':['card','cards'],'участником':['participant','participants'],'задача':['task','tasks'],'объект':['object','objects']};
const CYR=/[А-Яа-яЁё]/;const EX=new Map();for(const[k,v]of Object.entries(D))EX.set(k.trim(),v);
const PH=Object.entries(D).filter(([k])=>k.trim().length>=4).sort((a,b)=>b[0].length-a[0].length);const memo=new Map();
function tr(s){if(!s||!CYR.test(s))return s;if(memo.has(s))return memo.get(s);const t=s.trim();let r;
  if(EX.has(t))r=s.replace(t,EX.get(t));else{r=s;for(const[k,v]of PH){if(r.includes(k)){r=r.split(k).join(v);if(!CYR.test(r))break}}}
  r=r.replace(/(\s)до(\s)/g,'$1until$2').replace(/(^|\s)из(\s)/g,'$1of$2').replace(/^Мои(\s|$)/,'Mine$1').replace(/(\d)\s?мин/g,'$1 min').replace(/(\d)\s?мин(?![а-я])/g,'$1 min').replace(/(^|\s)пин(\s|$)/g,'$1pin$2');if(memo.size>4000)memo.clear();memo.set(s,r);return r}
window.demoTr=tr;
const SKIP='[contenteditable],.txt,.rt,textarea,input,.ttl,#boardTitle';
function walk(root){if(!root)return;if(root.nodeType===3){const p=root.parentElement;if(p&&!p.closest(SKIP)){const n=tr(root.nodeValue);if(n!==root.nodeValue)root.nodeValue=n}return}
  if(root.nodeType!==1)return;if(root.matches?.(SKIP)&&!root.matches('input,textarea'))return;attrs(root);
  const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT|NodeFilter.SHOW_ELEMENT,{acceptNode:n=>n.nodeType===1?(n.matches(SKIP)&&!n.matches('input,textarea')?NodeFilter.FILTER_REJECT:NodeFilter.FILTER_SKIP):NodeFilter.FILTER_ACCEPT});
  let n;while((n=w.nextNode())){const p=n.parentElement;const v=tr(n.nodeValue);if(v!==n.nodeValue)n.nodeValue=v}
  for(const e of root.querySelectorAll?.('[title],[placeholder],[data-ph],[aria-label]')||[])attrs(e)}
function attrs(e){for(const a of['title','placeholder','data-ph','aria-label']){const v=e.getAttribute?.(a);if(v&&CYR.test(v)){const n=tr(v);if(n!==v)e.setAttribute(a,n)}}}
let mo=null;
function startTr(){walk(document.body);mo=new MutationObserver(ms=>{for(const m of ms){if(m.type==='characterData'){const p=m.target.parentElement;if(p&&!p.closest(SKIP)){const v=tr(m.target.nodeValue);if(v!==m.target.nodeValue)m.target.nodeValue=v}}
    else if(m.type==='attributes')attrs(m.target);else for(const n of m.addedNodes)walk(n)}});
  mo.observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['title','placeholder','data-ph','aria-label']})}
for(const f of['prompt','confirm','alert']){const o=window[f];window[f]=(m,...a)=>o.call(window,tr(String(m??'')),...a.map(x=>typeof x==='string'?tr(x):x))}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',startTr);else startTr();

/* --- runs after the app is loaded (called from extras.js before startup) --- */
window.enInit=function(){{const st=document.createElement('style');st.textContent=`.rows .rt:empty:before{content:'Item'!important}.kt .rt:empty:before{content:'Task'!important}.lq[data-glass=concrete] #cards>.card[data-done]:not(.bare)>.bd:after{content:'ACCEPTED'!important}`;document.head.append(st)}window.plural=function(n,a,b,c){const p=PL[a];if(p)return Math.abs(n)===1?p[0]:p[1];return a};try{plural=window.plural}catch{}};
window.demoInit=function(){
  window.enInit();
  /* banner */
  const bar=document.createElement('div');bar.id='demoBar';
  bar.innerHTML='<b>Live demo</b><span>Everything you do stays in this browser</span><a href="project/" target="_blank" rel="noopener">About the project ↗</a><button type="button">Reset demo</button>';
  bar.querySelector('button').onclick=()=>{if(!confirm('Reset the demo to its starting boards?'))return;const k=[];for(let i=0;i<real.length;i++){const x=real.key(i);if(x?.startsWith(P))k.push(x)}k.forEach(x=>real.removeItem(x));
    const r=indexedDB.deleteDatabase('boards-app-demo');r.onsuccess=r.onerror=r.onblocked=()=>location.replace(location.pathname+'?demo')};
  if(!TOUR)document.body.append(bar);else{document.documentElement.classList.add('demo-shot','demo-tour');{const _s=sfx;sfx=function(k){if(!tourSound||!tourSeen||document.hidden)return;return _s(k)}}setTimeout(runTour,150)}
  /* settings: hide GitHub sync, teamwork and invites — not available in the demo */
  const s=document.getElementById('settings');if(s){let hide=false;for(const el of[...s.querySelectorAll(':scope > *, :scope form > *')]){const t=el.textContent||'';
      if(el.tagName==='H4'&&/Синхронизация|GitHub/.test(t))hide=true;else if(el.tagName==='H4'&&/ИИ-помощник/.test(t))hide=false;else if(el.tagName==='H4'&&/Работа в команде/.test(t))hide=true;
      if(hide&&!el.querySelector?.('#sSave'))el.style.display='none'}
    for(const id of['sOff','inviteBtn','sOwner','sRepo','sToken','sLive'])document.getElementById(id)?.closest('label,div,button')?.style.setProperty('display','none');document.getElementById('sOff')&&(document.getElementById('sOff').style.display='none')}
  document.getElementById('sync')?.style.setProperty('display','none');
  const st=document.createElement('style');st.textContent=`.lq[data-glass=concrete] #cards>.card[data-done]:not(.bare)>.bd:after{content:'ACCEPTED'!important}.rows .rt:empty:before{content:'Item'!important}.kt .rt:empty:before{content:'Task'!important}`;document.head.append(st);
  {const _o=openBoard;openBoard=function(...a){const r=_o.apply(this,a);setTimeout(()=>window.demoArt(),700);return r}}
  /* screenshot helpers: ?demo&shot&board=Moodboard&cli=cards&sel=kanban */
  if(q.has('shot')){document.documentElement.classList.add('demo-shot');const t=q.get('board');
    setTimeout(()=>{if(t){const b=Object.values(boards).find(x=>x.title===t);if(b)openBoard(b.id)}setTimeout(async()=>{await window.demoArt?.();fitView(true,true);
      /* headless screenshots can't play YouTube: show the video's cover instead */
      for(const f of document.querySelectorAll('.t-embed iframe')){const m=(f.src||'').match(/youtube\.com\/embed\/([\w-]+)/);if(m){const i=new Image();i.src='https://i.ytimg.com/vi/'+m[1]+'/hqdefault.jpg';i.style.cssText='width:100%;height:100%;object-fit:cover;display:block';f.replaceWith(i)}}
      const c=q.get('cli');if(c){openCli();for(const l of c.split(';'))cliRun(l)}const sl=q.get('sel');if(sl){const it=Object.values(board().items).find(i=>i.type===sl);if(it)setSel([it.id])}},900)},600)}
};
/* --- auto tour for the project page (?demo&tour) --- */
let tourSound=false,tourSeen=true;
addEventListener('message',e=>{if(e.origin!==location.origin)return;const d=e.data||{};if('tourSound'in d)tourSound=!!d.tourSound;if('tourVisible'in d)tourSeen=!!d.tourVisible;
  try{if(tourSound&&tourSeen){sfxInit();if(sfxCtx.state==='suspended')sfxCtx.resume()}else if(typeof sfxCtx!=='undefined'&&sfxCtx&&sfxCtx.state==='running')sfxCtx.suspend()}catch{}});
async function runTour(){const W=ms=>new Promise(r=>setTimeout(r,ms));const R=(a,b)=>a+Math.random()*(b-a);
  HTMLDialogElement.prototype.showModal=function(){this.show()};
  const VTM=q.has('vt');if(VTM){const V=window.__vt;tourSound=true;tone=function(...a){V.log.push(['t',V.now,a])};swoosh=function(...a){V.log.push(['s',V.now,a])};V.music={start:V.now}}
  const INREC=q.has('inrec');const REC=q.has('rec')||INREC;let rec=null,chunks=[],music=null;
  if(REC)tourSound=true;
  {const _s=sfx;sfx=function(k){if(!tourSound||!tourSeen||document.hidden)return;if(k==='type')k='key';return _s(k)}}
  parent?.postMessage({tourReady:true},location.origin);
    let recDest=null;
  const audioSetup=()=>{try{sfxCtx??=new AudioContext();const a=sfxCtx;recDest=a.createMediaStreamDestination();
    const _c=AudioNode.prototype.connect;AudioNode.prototype.connect=function(t,...r){const res=_c.call(this,t,...r);if(t===a.destination&&this.context===a)try{_c.call(this,recDest)}catch{}return res};
    sfxInit();if(a.state==='suspended')a.resume();music=startMusic(a)}catch(e){console.warn('audio',e)}};
  const HOLD=q.has('hold');if(HOLD){window.parent.postMessage('tour-ready','*');await new Promise(r=>addEventListener('message',e=>{if(e.data==='tour-go')r()}))}
  if(INREC){try{const P=window.parent,a=P.tourCtx;sfxCtx=a;recDest=P.tourDest;const _c=P.AudioNode.prototype.connect;P.AudioNode.prototype.connect=function(t,...r){const res=_c.call(this,t,...r);if(t===a.destination)try{_c.call(this,recDest)}catch{}return res};
    sfxInit();if(a.state==='suspended')a.resume();music=startMusic(a)}catch(e){console.warn('audio',e)}}
  else if(REC){audioSetup();try{const st=await navigator.mediaDevices.getDisplayMedia({video:{frameRate:30,width:1920,height:1080},audio:false,preferCurrentTab:true,selfBrowserSurface:'include'});
    const ms=new MediaStream([...st.getVideoTracks(),...(recDest?recDest.stream.getAudioTracks():[])]);
    const mt=['video/webm;codecs=vp8,opus','video/webm'].find(t=>MediaRecorder.isTypeSupported(t));
    rec=new MediaRecorder(ms,{mimeType:mt,videoBitsPerSecond:9e6,audioBitsPerSecond:160000});rec.ondataavailable=e=>e.data.size&&chunks.push(e.data);rec.start(1000)}catch(e){document.title='REC-ERROR '+e.message;return}}
  const snd=f=>{if(!tourSound||!tourSeen||document.hidden)return;try{sfxInit();f()}catch{}};
  const mclick=()=>snd(()=>{tone(3400,.012,{vol:.12,type:'square',atk:.001});tone(170,.03,{vol:.16,atk:.001});tone(2600,.01,{vol:.07,type:'square',at:.085,atk:.001})});
  const whoosh=(d,ms)=>{if(d<110)return;snd(()=>swoosh(Math.min(.42,ms/1000*.7),260+Math.min(600,d*.3),1300+Math.min(1800,d*1.4),{vol:Math.min(.13,.035+d/9000)}))};
  /* overlays */
  const mkEl=(id,html)=>{const e=document.createElement('div');e.id=id;if(html)e.innerHTML=html;document.body.append(e);return e};
  const cur_=mkEl('tourCur','<svg width="26" height="30" viewBox="0 0 18 20"><path d="M2 2l13 6.5-6 1.5-2.5 6z" fill="#e2561d" stroke="#fff" stroke-width="1.4" stroke-linejoin="round"/></svg>');
  const chapEl=mkEl('tourChap');const keys=mkEl('tourKeys');const callEl=mkEl('tourCall','<span></span>');
  const NS='http://www.w3.org/2000/svg';const lead=document.createElementNS(NS,'svg');lead.id='tourLead';lead.innerHTML='<line/><circle r="5"/><circle class="o" r="10"/>';document.body.append(lead);
  const rub=document.createElementNS(NS,'svg');rub.id='tourRub';rub.innerHTML='<line stroke="#e2561d" stroke-width="2.5" stroke-dasharray="7 5" stroke-linecap="round"/>';document.body.append(rub);
  const chap=t=>{chapEl.classList.remove('on');setTimeout(()=>{chapEl.textContent=t;chapEl.classList.add('on')},180)};
  let callUntil=0;const untell=async()=>{const d=callUntil-performance.now();if(d>0)await W(d);callUntil=0;callEl.classList.remove('on');lead.classList.remove('on')};
  /* callout next to the object: text box + leader line + dot on the object */
  const tell=async(t,text,o={})=>{await untell();if(t instanceof Element){t=vis(t);if(!t)return}if(t&&!o.noMove)await to(t);let x,y;if(t instanceof Element){const r=t.getBoundingClientRect();x=r.left+r.width*(o.fx??.5);y=r.top+r.height*(o.fy??.12)}else if(t)[x,y]=scr(t[0],t[1]);else{x=innerWidth/2;y=innerHeight/2}
    callEl.querySelector('span').textContent=text;const bw=callEl.offsetWidth,bh=callEl.offsetHeight;const V=innerWidth,H=innerHeight;
    const cands=[[x+(o.dx??70),y-(o.dy??110)-bh],[x-(o.dx??70)-bw,y-(o.dy??110)-bh],[x+(o.dx??70),y+(o.dy??90)],[x-(o.dx??70)-bw,y+(o.dy??90)]];
    const ok=([bx,by])=>bx>18&&by>70&&bx+bw<V-18&&by+bh<H-120;let [bx,by]=cands.find(ok)||cands[0];bx=Math.max(18,Math.min(V-bw-18,bx));by=Math.max(70,Math.min(H-bh-120,by));
    callEl.style.left=bx+'px';callEl.style.top=by+'px';const ax=x<bx?bx:x>bx+bw?bx+bw:bx+bw/2,ay=y<by?by:by+bh;
    const ln=lead.querySelector('line');ln.setAttribute('x1',ax);ln.setAttribute('y1',ay);ln.setAttribute('x2',x);ln.setAttribute('y2',y);const L=Math.hypot(x-ax,y-ay);ln.style.strokeDasharray=L;ln.style.strokeDashoffset=L;
    for(const c of lead.querySelectorAll('circle')){c.setAttribute('cx',x);c.setAttribute('cy',y)}
    lead.classList.add('on');requestAnimationFrame(()=>{ln.style.strokeDashoffset=0});const sp=callEl.querySelector('span');sp.textContent='';sp.style.minWidth=(bw-32)+'px';sp.style.minHeight=(bh-24)+'px';callUntil=performance.now()+160+text.length*22+Math.max(1600,text.length*60);const my=++tell.n;
    /* the text types itself while the cursor keeps working */
    (async()=>{await W(160);if(my!==tell.n)return;callEl.classList.add('on');for(const c of text){if(my!==tell.n)return;sp.textContent+=c;await W(c===' '?14:24)}})();if(o.hold)await W(o.hold)};tell.n=0;
  const kc=async(...k)=>{keys.innerHTML=k.map(x=>`<kbd>${x}</kbd>`).join('<b>+</b>');keys.classList.add('on');sfx('key');clearTimeout(kc.t);kc.t=setTimeout(()=>keys.classList.remove('on'),1100);await W(260)};
  let cx=innerWidth*.6,cy=innerHeight*.72;const setC=(x,y)=>{cx=x;cy=y;cur_.style.transform=`translate(${x}px,${y}px)`};setC(cx,cy);
  const vr=()=>vp.getBoundingClientRect();const scr=(wx,wy)=>{const r=vr();return[r.left+view.x+wx*view.s,r.top+view.y+wy*view.s]};
  /* a hidden target (hover-only button, closed menu) has no box — aim at its nearest visible parent instead of the screen corner */
  const vis=el=>{let e=el,d=0;while(e&&e!==document.body){const r=e.getBoundingClientRect();if(r.width>2&&r.height>2&&getComputedStyle(e).visibility!=='hidden'){if(e!==el)(window.__miss??=[]).push([(performance.now()/1000).toFixed(1),el.className||el.tagName,(el.textContent||'').slice(0,30)]);return e}e=e.parentElement;d++}(window.__miss??=[]).push([(performance.now()/1000).toFixed(1),'NONE',el?.className||'']);return null};
  const pt=t=>{if(t instanceof Element){t=vis(t);if(!t)return[cx,cy];const r=t.getBoundingClientRect();return[r.left+r.width*R(.42,.58),r.top+r.height*R(.45,.62)]}return scr(t[0],t[1])};
  const glide=(x,y,ms,follow)=>new Promise(res=>{const x0=cx,y0=cy,dx=x-x0,dy=y-y0,d=Math.hypot(dx,dy)||1;const bend=R(-.2,.2)*d,mx=x0+dx/2-dy/d*bend,my=y0+dy/2+dx/d*bend;
    const os=Math.min(9,d*.025),ox=x+dx/d*os,oy=y+dy/d*os;const t0=performance.now();
    const f=n=>{const k=Math.max(0,Math.min(1,(n-t0)/ms));const e=k<.5?4*k*k*k:1-Math.pow(-2*k+2,3)/2;const u=1-e;const px=u*u*x0+2*u*e*mx+e*e*ox,py=u*u*y0+2*u*e*my+e*e*oy;setC(px,py);follow?.(px,py);if(k<1)requestAnimationFrame(f);else res()};requestAnimationFrame(f)});
  const to=async(t,o={})=>{const[x,y]=pt(t);const d=Math.hypot(x-cx,y-cy);const ms=o.ms||Math.max(240,Math.min(1050,220+d*.6))*R(.9,1.12);whoosh(d,ms);await glide(x,y,ms,o.follow);
    await new Promise(r=>{const t0=performance.now(),sx=cx,sy=cy;const f=n=>{const k=Math.min(1,(n-t0)/90);setC(sx+(x-sx)*k,sy+(y-sy)*k);if(k<1)requestAnimationFrame(f);else r()};requestAnimationFrame(f)});
    if(!(t instanceof Element))vp.dispatchEvent(new PointerEvent('pointerover',{bubbles:true,pointerType:'mouse'}));if(t instanceof Element){t.dispatchEvent(new PointerEvent('pointerover',{bubbles:true,pointerType:'mouse'}));t.classList.add('tour-hover');setTimeout(()=>t.classList.remove('tour-hover'),700)}await W(R(40,120))};
  const tap=async()=>{cur_.classList.add('tap');mclick();const rp=document.createElement('div');rp.className='tourRip';rp.style.left=cx+'px';rp.style.top=cy+'px';document.body.append(rp);setTimeout(()=>rp.remove(),600);await W(110);cur_.classList.remove('tap');await W(R(70,140))};
  const dtap=async()=>{await tap();await W(20);await tap()};
  const click=async(el,o)=>{if(!el)return;await to(el,o);await tap();el.click()};
  const idle=async ms=>{const end=performance.now()+ms;while(performance.now()<end){const s=Math.min(end-performance.now(),R(300,700));await glide(cx+R(-14,14),cy+R(-9,9),s)}};
  const dockBtn=re=>[...document.querySelectorAll('#dock button')].find(b=>re.test((b.dataset.tip||'')+' '+(b.title||'')));
  const ctxBtn=re=>[...document.querySelectorAll('#ctx button')].find(b=>re.test((b.title||'')+' '+(b.textContent||'')));
  const menuItem=re=>[...document.querySelectorAll('.pop button')].find(b=>re.test(b.textContent||''));
  const look=async(x,y,w,h,ms=1100,max=1.1)=>{await untell();const V=vr(),pad=80;const s=Math.min(max,Math.min((V.width-pad*2)/w,(V.height-pad*2-90)/h));const t={s,x:V.width/2-(x+w/2)*s,y:V.height/2+35-(y+h/2)*s},f={...view},t0=performance.now();
    snd(()=>swoosh(ms/1000*.6,200,900,{vol:.05}));
    await new Promise(res=>{const st=n=>{const k=Math.max(0,Math.min(1,(n-t0)/ms)),e=k<.5?4*k*k*k:1-Math.pow(-2*k+2,3)/2;view={x:f.x+(t.x-f.x)*e,y:f.y+(t.y-f.y)*e,s:f.s+(t.s-f.s)*e};applyView();if(k<1)requestAnimationFrame(st);else res()};requestAnimationFrame(st)})};
  /* pan so that the view centre sits on world point (cwx,cwy) — the dock drops new cards there */
  const centreOn=async(cwx,cwy,ms=800)=>{await untell();const s=view.s,t={s,x:vp.clientWidth/2-cwx*s,y:vp.clientHeight/2-cwy*s},f={...view},t0=performance.now();snd(()=>swoosh(ms/1000*.6,200,900,{vol:.05}));
    await new Promise(res=>{const st=n=>{const k=Math.max(0,Math.min(1,(n-t0)/ms)),e=k<.5?4*k*k*k:1-Math.pow(-2*k+2,3)/2;view={x:f.x+(t.x-f.x)*e,y:f.y+(t.y-f.y)*e,s};applyView();if(k<1)requestAnimationFrame(st);else res()};requestAnimationFrame(st)})};
  const typeEl=async(el,text,ms=36,typo=true)=>{if(!el)return;const inp=el.matches('input,textarea');const add=c=>{if(inp)el.value+=c;else el.textContent+=c;if(inp)el.dispatchEvent(new Event('input',{bubbles:true}))};
    const del=()=>{if(inp)el.value=el.value.slice(0,-1);else el.textContent=el.textContent.slice(0,-1);if(inp)el.dispatchEvent(new Event('input',{bubbles:true}))};
    let did=!typo;for(const ch of text){if(!did&&/[a-z]/.test(ch)&&Math.random()<.06&&text.length>8){did=true;add('qwertyuiop'[Math.random()*10|0]);sfx('key');await W(ms+300);del();sfx('key');await W(ms+60)}
      add(ch);sfx('key');await W(ms+(ch===' '?R(20,60):0)+R(0,30))}};
  const card=it=>elOf(it.id);const T=sel=>document.querySelector(sel);
  const soft=d=>{if(!d?.open)return;d.classList.add('tour-dlg');document.body.classList.add('tour-dim')};
  const unsoft=d=>{d.classList.remove('tour-dlg');document.body.classList.remove('tour-dim')};
  const newest=async fn=>{const before=new Set(Object.keys(board().items));await fn();await W(120);return Object.values(board().items).filter(i=>!before.has(i.id)&&i.type[0]!=='_').pop()};
  const blur=()=>{document.activeElement?.blur?.();setSel([]);closePops()};
  const still=fn=>{const r=Math.random;Math.random=()=>.5;try{return fn()}finally{Math.random=r}};
  const move=async(it,x,y,ms)=>{const el=card(it);const hdl=el.querySelector('.hd')||el;await to(hdl);cur_.classList.add('tap');mclick();sfx('tool');
    const x0=it.x,y0=it.y,[sx,sy]=[cx,cy];const d=Math.hypot(x-x0,y-y0)*view.s;ms=ms||Math.max(450,Math.min(1100,300+d*.7));whoosh(d,ms);const t0=performance.now();document.body.classList.add('dragging');
    await new Promise(res=>{const f=n=>{const k=Math.max(0,Math.min(1,(n-t0)/ms)),e=k<.5?4*k*k*k:1-Math.pow(-2*k+2,3)/2;it.x=Math.round(x0+(x-x0)*e);it.y=Math.round(y0+(y-y0)*e);place(el,it);
      setC(sx+(x-x0)*e*view.s,sy+(y-y0)*e*view.s);drawLinks();if(k<1)requestAnimationFrame(f);else res()};requestAnimationFrame(f)});
    document.body.classList.remove('dragging');cur_.classList.remove('tap');edit(it,{x:it.x,y:it.y});sfx('copy');await W(R(120,220))};
  /* resize by dragging the corner handle */
  const resize=async(it,w,h,ms=900)=>{setSel([it.id]);await W(200);const hd=T('#selbox .hdl[data-d=se]');if(hd)await to(hd);cur_.classList.add('tap');mclick();
    const w0=it.w,h0=it.h||480,[sx,sy]=[cx,cy],t0=performance.now();await new Promise(res=>{const f=n=>{const k=Math.max(0,Math.min(1,(n-t0)/ms)),e=k<.5?4*k*k*k:1-Math.pow(-2*k+2,3)/2;it.w=Math.round(w0+(w-w0)*e);it.h=Math.round(h0+(h-h0)*e);place(card(it),it);try{buildSel()}catch{}
      setC(sx+(it.w-w0)*view.s,sy+(it.h-h0)*view.s);if(k<1)requestAnimationFrame(f);else res()};requestAnimationFrame(f)});cur_.classList.remove('tap');edit(it,{w:it.w,h:it.h});sfx('copy');await W(200)};
  const rubber=async(a,b,mk)=>{const[x1,y1]=pt(card(a));await to(card(a),{});await tap();const ln=rub.querySelector('line');ln.setAttribute('x1',x1);ln.setAttribute('y1',y1);ln.setAttribute('x2',x1);ln.setAttribute('y2',y1);rub.classList.add('on');
    await to(card(b),{follow:(x,y)=>{ln.setAttribute('x2',x);ln.setAttribute('y2',y)}});await tap();rub.classList.remove('on');mk();sfx('ok');await W(250)};
  /* double-click the empty canvas → the add menu → the card appears exactly there */
  const dbl=async(tx,ty,re)=>{await to([tx+8,ty+8]);await dtap();const[sx,sy]=scr(tx,ty);showAddMenu(sx,sy,{x:tx,y:ty});sfx('open');await W(420);const mi=menuItem(re);await to(mi);await tap();const it=await newest(()=>mi.click());closePops();return it};
  const typeTitle=async(it,text)=>{const tt=card(it).querySelector('input.ttl');if(!tt)return;await to(tt);await tap();tt.focus();tt.select?.();tt.value='';await typeEl(tt,text);const k=it.type==='frame'?'title':'title';edit(it,{[k]:text})};
  const cliType=async cmd=>{const inp=T('#cli input');for(const ch of cmd){inp.value+=ch;sfx('key');await W(R(38,85))}await W(R(180,320));await kc('Enter');sfx('ok');still(()=>cliRun(inp.value));inp.value='';await W(300)};
  const noOf=it=>board().items[it.id]?.no;
  /* ===== second tour (?tour2): the AI agent, boards and sub-boards, and more ===== */
  const tour2=async()=>{const B=()=>board();const find=f=>Object.values(B().items).find(i=>!i.del&&i.type&&f(i));const trx=window.demoTr||(s=>s);
    {const _a=addItem;addItem=function(d,...a){if(d?.title)d.title=trx(d.title);return _a.call(this,d,...a)}}
    {const _p=placeGroup;placeGroup=function(t,...a){return _p.call(this,trx(t),...a)}}
    localStorage.ai=JSON.stringify({prov:'anthropic',keys:{anthropic:'demo',openai:'demo'},models:{anthropic:'claude-opus-5-5',openai:'gpt-5'},urls:{}});
    /* scripted agent answers: the video has no API key, so replies are written in advance */
    aiCall=async o=>{const t=o.text||'';await W(2100);
      if(/Проанализируй/.test(t))return{summary:'Opening is about a third ready. The bar fit-out is due in 2 days and the espresso machine is not ordered yet — both block the first test day.',
        next_steps:['Order the espresso machine today','Confirm the fit-out date with Leo','Book the latte art class for the new baristas','Run a test day with friends a week before opening'],
        risks:['Machine delivery can take two weeks','Only one person on the fit-out','No backup roaster'],
        ideas:['Neighbour preview night','Student hour'],questions:['Who signs off the menu prices?','How many cups a day do we need to break even?']};
      if(/Предложи 6/.test(t))return{ideas:[{title:'Neighbour preview',text:'Free coffee for the street the night before opening.'},{title:'Punch card',text:'Opening-week card: the 5th cup is on us.'},
        {title:'Cup art feed',text:'Post one latte art photo a day on Instagram.'},{title:'Student hour',text:'10% off from 3 to 5 pm near the campus.'},
        {title:'Bean subscription',text:'Roaster’s beans delivered every two weeks.'},{title:'Chalkboard window',text:'A new hand-drawn line on the window every morning.'}]};
      if(/Разбей/.test(t))return{title:'Neighbour preview',tasks:[{text:'Make the guest list',days:0},{text:'Print invitations',days:1},{text:'Plan a tasting menu',days:2},{text:'Ask Mia to run the bar',days:2},{text:'Post the date on Instagram',days:3}]};
      if(/Ответь коротко, до 8 строк/.test(t))return'Order the espresso machine — delivery can take two weeks.\nIt blocks the test day and the barista training.\nSuggestion: order today and rent a machine as a backup.';
      return'**Cut or postpone**\n- Cocoa and filter — open with four espresso drinks\n- A loyalty app — start with a paper punch card\n**Keep**\n- The espresso machine and the fit-out: nothing opens without them'};
    const tile=re=>[...wins.ai.querySelectorAll('.tile')].find(b=>re.test(b.textContent));
    const aiWait=async()=>{await W(200);while(wins.ai?._busy)await W(100);sfx('aidone');await W(250)};
    const closeW=async k=>{const x=wins[k]?.querySelector('.win-h .cb');if(x){await click(x);sfx('close')}else closeWin(k);await W(300)};
    const added=async fn=>{const before=new Set(Object.keys(B().items));await fn();return Object.values(B().items).filter(i=>!before.has(i.id)&&i.type&&i.type[0]!=='_'&&!i.del)};
    const ytCover=()=>{for(const f of document.querySelectorAll('.t-embed iframe')){const m=(f.src||'').match(/youtube\.com\/embed\/([\w-]+)/);if(m){const i=new Image();i.src='https://i.ytimg.com/vi/'+m[1]+'/hqdefault.jpg';i.style.cssText='width:100%;height:100%;object-fit:cover;display:block';f.replaceWith(i)}}};
    const kTask=(kb,re)=>card(kb)?.querySelector(`.kt[data-tid="${kb.cols.flatMap(c=>c.tasks).find(t=>re.test(t.text))?.id}"]`);

    cur_.style.opacity=0;await W(300);while(T('#boot'))await W(100);await W(200);
    await look(-60,-170,1520,1080,10,.9);await W(300);cur_.style.transition='opacity .4s';cur_.style.opacity=1;
    /* ---------- 01 AI AGENT ---------- */
    chap('01 · AI AGENT');
    await tell([640,-110],'Part two: the same coffee shop, a few weeks later',{hold:500});await idle(700);
    {const aib=dockBtn(/AI|ИИ/);await tell(aib,'An AI agent that works with your board',{fy:0});await click(aib);sfx('open');await W(600);await untell()}
    await tell(wins.ai,'Claude, OpenAI, Gemini, Groq, OpenRouter — or a local model',{fy:.12});await idle(700);
    await click(tile(/Analy|Анализ/));sfx('aigo');await W(150);await tell(wins.ai,'It reads every card, task, comment and image…',{fy:.3});await aiWait();
    await tell(wins.ai.querySelector('.ai-out'),'…then gives a summary, risks and next steps',{fy:.06});await idle(1500);
    {const ch=wins.ai.querySelector('.ai-out .chip');let nc=[];if(ch){await tell(ch,'One click puts the plan on the board',{fy:.5});nc=await added(()=>click(ch));sfx('add');await W(500)}
      await untell();await closeW('ai');const it=nc[0];if(it){const el=card(it);await look(it.x-260,it.y-160,(el?.offsetWidth||320)+520,(el?.offsetHeight||300)+320,1100,.95);await tell(el,'A real checklist — tick it like any other',{fy:.2});
        const cb=el.querySelector('input[type=checkbox]');if(cb){await click(cb);paintAll()}await idle(800)}}
    await look(-60,-170,1520,1080,1100,.9);
    {const kb=find(i=>i.type==='kanban');await to(card(kb).querySelector('.hd')||card(kb));await tap();setSel([kb.id]);sfx('tool');await W(450);
      const ab=ctxBtn(/Ask AI|Спросить ИИ/);await tell(ab,'Select cards — the agent focuses on them',{fy:0});await click(ab);sfx('open');await W(600);await untell();
      await tell(wins.ai.querySelector('.ctx2')||wins.ai,'Context: just the kanban',{fy:.5,hold:300});await click(tile(/Idea|Идеи/));sfx('aigo');
      const nw=await added(aiWait);await untell();await closeW('ai');blur();const fr=nw.find(i=>i.type==='frame')||nw[0];
      if(fr){const r=itemBox(fr);await look(r.x-60,r.y-80,r.w+120,r.h+160,1200,.95);await tell(card(fr),'Six ideas land next to it as stickies',{fy:.06});await idle(1300)}}
    {const st=find(i=>i.type==='sticky'&&/Neighbour preview/.test(i.text||''));if(st){await untell();await to(card(st));await tap();setSel([st.id]);sfx('tool');await W(400);
      const ab=ctxBtn(/Ask AI|Спросить ИИ/);await click(ab);sfx('open');await W(500);await tell(tile(/tasks|задачи/i),'Break any idea into dated tasks',{fy:.5});await click(tile(/tasks|задачи/i));sfx('aigo');
      const nw=await added(aiWait);await untell();await closeW('ai');blur();const td=nw.find(i=>i.type==='todo');
      if(td){const a=itemBox(st),b2=itemBox(td);const x=Math.min(a.x,b2.x),y=Math.min(a.y,b2.y);await look(x-80,y-80,Math.max(a.x+a.w,b2.x+b2.w)-x+160,Math.max(a.y+a.h,b2.y+b2.h)-y+160,1100,.95);
        await tell(card(td),'Linked to the idea with an arrow, each task with a due date',{fy:.15});await idle(1300)}}}
    {await untell();const aib=dockBtn(/AI|ИИ/);await click(aib);sfx('open');await W(500);const ta=wins.ai.querySelector('textarea');await tell(ta,'Or just ask',{fy:.5});await to(ta);await tap();ta.focus();
      await typeEl(ta,'What can we cut to open on time?',38);await kc('Enter');ta.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',bubbles:true}));sfx('aigo');await untell();await aiWait();
      await tell(wins.ai.querySelector('.ai-out'),'Answers come from this board, not generic advice',{fy:.1});await idle(1800);await untell();await closeW('ai')}
    {await look(-60,-170,1520,1080,900,.9);await kc('`');openCli();sfx('open');await W(350);await tell(T('#cli'),'The agent lives in the terminal too',{fy:.1});
      await cliType('agent openai gpt-5');await idle(500);await cliType('agent anthropic claude-opus-5-5');await idle(300);
      await cliType('ai which task is riskiest?');await W(2400);await idle(1800);await untell();T('#cli').hidden=true;sfx('close');blur()}
    /* ---------- 02 BOARDS ---------- */
    chap('02 · BOARDS');
    {const main=B();const st=find(i=>i.type==='sticky'&&/^Fit-out/.test(i.text||''));await look(-60,-170,1520,1080,800,.9);
      await to(card(st));await tap();setSel([st.id]);sfx('tool');await W(450);
      const lb=ctxBtn(/Link|Ссылка/);await tell(lb,'Any card can open its own sub-board',{fy:0});await click(lb);sfx('open');await W(500);
      const nb=menuItem(/nested board|вложенную доску/);await tell(nb,'Create a nested board from it',{fy:.5});await click(nb);sfx('add');await W(500);await untell();blur();
      const badge=card(st).querySelector('.lnk-b');if(badge){await tell(badge,'The card now carries a link to its board',{fy:.5});await idle(700);await click(badge);sfx('board');await W(1000)}
      await untell();fitView(true,true);
      const cr=T('#crumbs .crumb');if(cr){await tell(cr,'Breadcrumbs: you are one level down',{fy:.5});await idle(600)}
      const s1=await dbl(-120,-40,/Sticky|Стикер/);{const tx=card(s1).querySelector('.txt');await to(tx);await typeEl(tx,'Electrician on Tuesday');edit(s1,{text:'Electrician on Tuesday'});blur()}
      const s2=await dbl(160,-40,/Sticky|Стикер/);{const tx=card(s2).querySelector('.txt');await to(tx);await typeEl(tx,'12 seats + window bar');edit(s2,{text:'12 seats + window bar'});blur()}
      await untell();const cr2=T('#crumbs .crumb');if(cr2){await tell(cr2,'One click back up',{fy:.5});await click(cr2);sfx('board');await W(900)}await untell();
      await look(-60,-170,1520,1080,10,.9);await W(300);
      const tb=T('#treeBtn');await tell(tb,'The structure of the whole project',{fy:.5});await click(tb);sfx('open');await W(700);await untell();
      const tw=wins.tree;if(tw){await tell(tw,'Every sub-board with its own progress',{fy:.3});await idle(1500);
        const row=[...tw.querySelectorAll('.trow .tx')].find(e=>/Staff/.test(e.textContent));if(row){await untell();await click(row);sfx('board');await W(900)}await closeW('tree')}}
    /* inside a sub-board: timeline, chart, video, linked tasks */
    ytCover();fitView(true,true);await W(800);ytCover();
    {const g=find(i=>i.type==='gantt');if(g){await tell(card(g),'The timeline draws itself from task dates and people',{fy:.2});await idle(1500)}
      const em=find(i=>i.type==='embed');if(em){await tell(card(em),'Paste a YouTube link — the training video plays on the board',{fy:.3});await idle(1500)}
      const kb=find(i=>i.type==='kanban');const tsk=kTask(kb,/Hire 2 baristas/);const nx=tsk?.querySelector('button[title="Next"],button[title="Дальше"]');
      if(nx){await tell(tsk,'Both baristas hired — move the task to Done…',{fy:.5});await click(nx);sfx('copy');await W(900);await tell(card(kb),'…the same task on the main board is done too',{fy:.1});await idle(1500)}await untell()}
    {await kc('`');openCli();sfx('open');await W(350);await tell(T('#cli'),'Walk the tree from the terminal',{fy:.1});await cliType('ls');await idle(1200);await cliType('cd ..');await W(900);await untell();T('#cli').hidden=true;sfx('close');
      await look(-60,-170,1520,1080,10,.9);await W(300);const kb=find(i=>i.type==='kanban');const t=kTask(kb,/Hire 2 baristas/);if(t){await tell(t,'Back on the main board: already in Done',{fy:.5});await idle(1300)}
      const pr=find(i=>i.type==='progress');if(pr){await tell(card(pr),'Progress counts it as well',{fy:.3});await idle(1100)}await untell()}
    /* ---------- 03 MAKE ---------- */
    chap('03 · MAKE');
    {const pal=find(i=>i.type==='palette');await look(pal.x-520,pal.y-300,1200,760,1100,.95);const pc=()=>card(pal);
      const rb=()=>[...pc().querySelectorAll('.pl-a button')].find(b=>/Refresh|Обновить/.test(b.textContent));
      await tell(pc(),'Palettes: roll new harmonies…',{fy:.1});await click(rb());sfx('ok');await W(800);await click(rb());sfx('ok');await W(700);
      await tell(pc().querySelectorAll('.sw .s')[0],'…lock the colours you like…',{fy:.5});await click(pc().querySelectorAll('.lockb')[0]);await W(350);await click(pc().querySelectorAll('.lockb')[1]);await W(300);
      await tell(rb(),'…and only the rest change',{fy:.5});await click(rb());sfx('ok');await W(800);await click(rb());sfx('ok');await idle(700);await untell();
      await to(pc().querySelector('.hd')||pc());await tap();setSel([pal.id]);sfx('tool');await W(400);
      const lk=ctxBtn(/Lock|Закрепить/);if(lk){await tell(lk,'Pin a card in place so nobody moves it by accident',{fy:0});await click(lk);sfx('ok');await idle(900)}await untell();blur();
      const tm=await dbl(pal.x+400,pal.y+20,/Timer|Таймер/);await typeTitle(tm,'Deep work');blur();await W(200);
      const sb=card(tm).querySelector('.tctl .btn');await tell(sb,'A focus timer the whole team can see',{fy:.5});await click(sb);sfx('ok');await idle(1800);await untell()}
    /* ---------- outro ---------- */
    chap('04 · DONE');await to([innerWidth*.8,innerHeight*.8]);await look(-80,-220,1900,1500,1500,.85);await idle(1800)};
  try{if(T2)await tour2();else{
    /* ---------- 00 OPEN THE APP ---------- */
    cur_.style.opacity=0;if(HOLD){sessionStorage.removeItem('booted');bootScreen()}await W(300);while(T('#boot'))await W(100);await W(300);cur_.style.transition='opacity .4s';cur_.style.opacity=1;welcome();soft(T('#welcome'));sfx('dlg');$('#wLang')&&($('#wLang').style.visibility='hidden');await W(400);chap('00 · START');
    await tell(T('#welcome h3'),'First visit: a short welcome — no sign-up',{fy:.5});
    {const n=T('#wName');await to(n);await tap();n.value='';await typeEl(n,'Sam',70,false);const t=T('#wTitle');await to(t);await tap();await typeEl(t,'Grain — coffee shop',40);
      const e=[...document.querySelectorAll('#wTpl .wt')].find(b=>/Empty|Пустая/.test(b.textContent));await tell(e,'Pick a template — or start empty',{fy:.5});await click(e);await W(300);await untell();await click(T('#wGo'));unsoft(T('#welcome'));sfx('board')}
    await W(700);
    const b=board();view.s=1;view.x=vp.clientWidth/2-380;view.y=vp.clientHeight/2+40;applyView();
    /* ---------- 01 CAPTURE ---------- */
    chap('01 · CAPTURE');
    const hd=await dbl(0,-160,/^Heading|^Заголовок/);edit(hd,{w:720});place(card(hd),hd);
    await tell(card(hd),'Double-click empty space → pick what to add');{const el=card(hd).querySelector('.txt');await to(el);await tap();el.textContent='';await typeEl(el,'Grain — coffee shop',40);edit(hd,{text:'Grain — coffee shop'})}
    blur();
    const st=[];
    {await centreOn(105,10+120,600);const sb=dockBtn(/Sticky|Стикер/);await tell(sb,'Or take a card from the dock',{fy:0});await to(sb);await tap();const s=await newest(()=>still(()=>sb.click()));await untell();
      const tx=card(s).querySelector('.txt');await to(tx);await typeEl(tx,'Near the campus');edit(s,{text:'Near the campus'});blur();st.push(s)}
    {const[sx,sy]=scr(260,40);await to([260,40]);await tap();showCanvasMenu(sx,sy);sfx('open');await tell(T('.pop'),'Right-click works too',{fy:.1});await W(300);const mi=menuItem(/Sticky|Стикер/);await to(mi);await tap();
      const s=await newest(()=>mi.click());closePops();await untell();const tx=card(s).querySelector('.txt');await to(tx);await typeEl(tx,'Six drinks, no food');edit(s,{text:'Six drinks, no food'});blur();st.push(s)}
    await look(-40,-190,1220,580,700);{const s=await dbl(860,250,/Sticky|Стикер/);const tx=card(s).querySelector('.txt');await to(tx);await typeEl(tx,'Budget: 40k');edit(s,{text:'Budget: 40k'});blur();st.push(s)}
    await to(card(st[0]));await tap();setSel([st[0].id]);await W(350);
    {const cb=ctxBtn(/^(Цвет|Colou?r)\b/);if(cb){await tell(cb,'Select a card → its toolbar: colour, priority, links…',{fy:0});await click(cb);sfx('open');await W(420);const sw=[...document.querySelectorAll('.pop.swatches button')][4];await click(sw)}}
    await W(250);blur();await untell();
    await to(card(st[1]));await tap();setSel([st[1].id]);await W(300);await kc('Del');deleteSel();sfx('del');await tell([330,120],'Deleted by mistake?',{hold:500});await kc('Ctrl','Z');undo();sfx('undo');await tell(card(st[1]),'Ctrl+Z — it’s back',{hold:700});blur();
    const fr=await dbl(-30,-60,/Section|Раздел/);await W(250);
    await tell(card(fr),'A section groups cards — drag its corner to resize',{fx:.9,fy:.95});await resize(fr,820,300);
    {const ti=card(fr).querySelector('.ttl');await to(ti);await tap();ti.focus();await typeEl(ti,'Ideas',70,false);edit(fr,{title:'Ideas'})}blur();
    await tell(card(st[2]),'Drag the stray idea in');await move(st[2],540,40);await untell();
    /* ---------- 02 PLAN ---------- */
    chap('02 · PLAN');await look(-40,-190,1220,520,900);
    const td=await dbl(830,-60,/Checklist|Чек-лист/);await typeTitle(td,'Before opening');
    const rowsTxt=['Sign the lease','Buy an espresso machine','Hire 2 baristas'];
    for(let i=0;i<rowsTxt.length;i++){let row=td.rows[i];if(!row){const ad=card(td).querySelector('.addrow');if(i===1)await tell(ad,'+ item adds a line');await click(ad);await W(200);row=td.rows[td.rows.length-1]}
      const rt=card(td).querySelector(`li[data-rid="${row.id}"] .rt`)||card(td).querySelectorAll('.rows .rt')[i];await to(rt);await tap();await typeEl(rt,rowsTxt[i],30);edit(td,()=>row.text=rowsTxt[i])}
    blur();await untell();await W(200);
    await look(-40,-190,1220,940,900);
    {await centreOn(-30+330,330+120,700);const kb_=dockBtn(/Kanban|Канбан/);await tell(kb_,'A kanban from the dock',{fy:0});await to(kb_);await tap();var kb=await newest(()=>still(()=>kb_.click()));await untell()}
    await typeTitle(kb,'Opening plan');
    for(const t of['Hire 2 baristas','Design the menu','Order cups and beans']){const ad=card(kb).querySelectorAll('.kc')[0].querySelector('.addrow');await click(ad);await W(200);
      const task=kb.cols[0].tasks[kb.cols[0].tasks.length-1];const rt=card(kb).querySelector(`.kt[data-tid="${task.id}"] .rt`);if(rt)await typeEl(rt,t,30);edit(kb,()=>task.text=t)}
    blur();await W(250);
    {const mt=kb.cols[0].tasks.find(t=>t.text==='Design the menu');const nx=card(kb).querySelector(`.kt[data-tid="${mt.id}"] button[title="Next"],.kt[data-tid="${mt.id}"] button[title="Дальше"]`);
      await tell(nx,'Started on it — move it along',{fy:.5});await click(nx);sfx('copy');await W(600);await untell()}
    await look(-40,-190,1220,1060,900);
    const dl=await dbl(830,330,/Deadline|Дедлайн/);await typeTitle(dl,'Grand opening');await tell(card(dl),'A deadline counts the days down',{fy:.4});blur();await idle(500);
    const pr=await dbl(830,600,/Progress|Прогресс/);await typeTitle(pr,'Ready to open');await tell(card(pr),'Progress counts every task on the board',{fy:.4});blur();await idle(500);
    {const ab=dockBtn(/Arrow|Стрелка/);await tell(ab,'Arrow tool: connect cards',{fy:0});await click(ab);await kc('A');await untell()}
    await rubber(td,pr,()=>addConn(td.id,pr.id,'arrow'));await rubber(kb,dl,()=>addConn(kb.id,dl.id,'arrow'));
    {const sb=dockBtn(/Select|Выделение/);await click(sb)}
    {const row=td.rows.find(r=>r.text==='Hire 2 baristas');const chk=card(td).querySelector(`li[data-rid="${row.id}"] input[type=checkbox]`);await tell(chk,'Tick a task once…',{fy:.5});await click(chk);paintAll();await W(500);
      await tell(card(kb).querySelectorAll('.kc')[2],'…the same task on the kanban moves to Done',{fy:.2});await to(card(kb).querySelectorAll('.kc')[2]);await idle(900);await tell(card(pr),'…and progress goes up',{fy:.4});await to(card(pr));await idle(900)}
    /* ---------- 03 VISUALIZE ---------- */
    chap('03 · VISUALIZE');await look(-40,-190,1700,1060,1000,.85);
    await to([1260,40]);await kc('Ctrl','V');addItem({type:'image',src:'demo/dot-flower.png',ar:1,w:300,bare:true,noFocus:true,noSelect:true},1220,-60);sfx('add');await tell([1370,-40],'Paste a picture straight onto the board');await idle(900);
    await look(-60,780,1500,560,1000,.95);
    {const db=dockBtn(/Shapes|Фигуры|diagram/i);await tell(db,'Shapes, mind maps and charts live here',{fy:0});await click(db);sfx('open');await W(420);const mi=menuItem(/mind map|майнд-карт/i);await to(mi);await tap();
      const _sn=spotNear;spotNear=()=>[-30,860];const c=await newest(()=>mi.click());spotNear=_sn;closePops();await untell();
      if(c){const tx=card(c).querySelector('.txt');if(tx){await to(tx);await tap();tx.textContent='';await typeEl(tx,'Grain',60,false)}edit(c,{text:'Grain'});rerenderCard(c.id);
        for(const t of['Students','Slow mornings','Takeaway']){setSel([c.id]);await kc('Tab');if(t==='Students')await tell(card(c),'Tab adds a branch',{fy:.2});const n=await newest(()=>mindChild(c,'child'));if(n){const tx=card(n).querySelector('.txt');if(tx){await to(tx);tx.textContent='';await typeEl(tx,t,32,false)}edit(n,{text:t});rerenderCard(n.id)}}
        blur();await untell()}}
    /* chart: create, fill, switch type, switch source */
    {const db=dockBtn(/Shapes|Фигуры|diagram/i);await click(db);sfx('open');await W(420);const mi=[...document.querySelectorAll('.pop button')].find(b=>/^\s*Bar|Столбчат/i.test(b.textContent));
      await tell(mi,'Charts: start with a bar chart',{fy:.5});await to(mi);await tap();const _sn=spotNear;spotNear=()=>[830,900];var ch=await newest(()=>mi.click());spotNear=_sn;closePops();await untell()}
    if(ch){await look(560,820,900,620,900,1);setSel([ch.id]);await W(300);await typeTitle(ch,'Budget, k');
      await tell(card(ch).querySelector('.ced'),'Type your own numbers — the chart redraws as you type',{fy:.1});
      const vals=[['Rent','18'],['Espresso machine','9'],['Furniture','7'],['Beans & cups','4']];
      for(let i=0;i<vals.length;i++){let rows=card(ch).querySelectorAll('.ced .r');let r=rows[i+1];if(!r){const ad=card(ch).querySelector('.ced .addrow');await click(ad);await W(250);rows=card(ch).querySelectorAll('.ced .r');r=rows[i+1]}
        if(!r)break;const inp=j=>card(ch).querySelectorAll('.ced .r')[i+1]?.querySelectorAll('input')[j];
        for(const j of[0,1]){let e=inp(j);await to(e);await tap();e.value='';e.dispatchEvent(new Event('input',{bubbles:true}));let acc='';for(const c of vals[i][j]){acc+=c;e=inp(j);if(!e)break;e.value=acc;e.dispatchEvent(new Event('input',{bubbles:true}));sfx('key');await W(j?110:R(40,70))}}
        edit(ch,()=>{ch.data??=[];ch.data[i]={l:vals[i][0],v:+vals[i][1]}});rerenderCard(ch.id);setSel([ch.id]);await W(250)}
      const ks=card(ch).querySelector('.ced select');await tell(ks,'Switch the type: bar → donut → line…',{fy:.5});await to(ks);await tap();ks.value='donut';ks.dispatchEvent(new Event('change',{bubbles:true}));sfx('ok');await idle(1200);
      const ss=card(ch).querySelectorAll('.ced select')[1];if(ss){await tell(ss,'…or feed it from your tasks: kanban columns, people, deadlines',{fy:.5});await to(ss);await tap();ss.value='kanban';ss.dispatchEvent(new Event('change',{bubbles:true}));sfx('ok');await idle(1400);
        const ss2=card(ch).querySelectorAll('.ced select')[1];if(ss2){await to(ss2);await tap();ss2.value='manual';ss2.dispatchEvent(new Event('change',{bubbles:true}));sfx('ok');await W(500)}}
      blur();await untell()}
    /* ---------- 04 DECIDE ---------- */
    chap('04 · DECIDE');await look(-40,-190,1700,1060,1000,.85);
    await to(card(st[2]));await tap();setSel([st[2].id]);await W(380);
    {const pb=ctxBtn(/Важность|Priority|Importance/i);if(pb){await tell(pb,'Rate what matters',{fy:0});await click(pb);sfx('open');await W(420);const mi=menuItem(/Must have|Необходимо/);if(mi)await click(mi);else setPrio([st[2]],'must')}else setPrio([st[2]],'must')}
    blur();await tell(card(st[2]),'A tag hangs from the card — and swings',{fy:.98,dy:60});await move(st[2],st[2].x+30,st[2].y+8,380);await idle(600);
    await to(card(st[1]));await tap();setSel([st[1].id]);await W(250);await kc('2');setPrio([st[1]],'should');blur();await tell(card(st[1]),'Keys 1 · 2 · 3 do the same',{fy:.98,dy:60});await idle(500);
    await to(card(st[2]));await tap();setSel([st[2].id]);await W(250);
    {const pb=ctxBtn(/Важность|Priority|Importance/i);await click(pb);sfx('open');await W(420);const mi=menuItem(/Tags: names|Бирки: названия/);await click(mi);sfx('open');await W(450)}
    {const w=wins.ptags;if(w){const inp=w.querySelector('.ptrow input');await tell(inp,'Name the tags and pick their colour',{fy:.5});await to(inp);await tap();inp.select();await W(200);inp.value='';inp.dispatchEvent(new Event('input'));
      for(const ch of'Priority'){inp.value+=ch;inp.dispatchEvent(new Event('input'));sfx('key');await W(R(45,90))}
      const bl=w.querySelectorAll('.ptrow .ptsw button')[3];await click(bl);await W(700);await untell();const x=w.querySelector('.win-h .cb');await click(x)}}
    blur();
    {const pb=dockBtn(/Pin|Пин/);await tell(pb,'Pins and ropes — like an investigation wall',{fy:0});await click(pb);await kc('I');await untell()}
    const pins=[];for(const s of[st[0],st[2]]){const el=card(s);await to(el.querySelector('.hd')||el);await tap();const p=addItem({type:'pin',x:s.x+100,y:s.y+12,on:s.id,dx:100,dy:12,color:'#e2561d',noFocus:true,noSelect:true},s.x+100,s.y+12);sfx('tool');pins.push(p);await W(250)}
    await rubber(pins[0],pins[1],()=>addConn(pins[0].id,pins[1].id,'rope','#e2561d'));{const sb=dockBtn(/Select|Выделение/);await click(sb)}await idle(500);
    /* ---------- 05 TEAM ---------- */
    chap('05 · TEAM');
    {/* a teammate joins: live cursor, typing indicator, her card and comment */
      const mia={x:1500,y:900};const mc=(x,y,ms)=>new Promise(res=>{const x0=mia.x,y0=mia.y,t0=performance.now();const f=n=>{const k=Math.max(0,Math.min(1,(n-t0)/ms)),e=k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2;mia.x=x0+(x-x0)*e;mia.y=y0+(y-y0)*e;showCursor('mia','Mia',{b:cur,x:mia.x,y:mia.y});if(k<1)requestAnimationFrame(f);else res()};requestAnimationFrame(f)});
      showCursor('mia','Mia',{b:cur,x:mia.x,y:mia.y});sfx('ok');await tell([mia.x,mia.y],'Mia joins — teammates edit the same board live',{hold:300,noMove:true});
      await mc(1260,360,1300);await untell();const ms=addItem({type:'sticky',text:'',c:4,w:210,noFocus:true,noSelect:true},1210,330);sfx('add');
      const tx=card(ms).querySelector('.txt');for(const c of'Latte art class for staff?'){tx.textContent+=c;cmTyping(ms.id,'Mia');if(tx.textContent.length%5===0)showCursor('mia','Mia',{b:cur,x:1262+tx.textContent.length*2.2,y:362+(tx.textContent.length%10?3:0)});await W(R(55,110))}edit(ms,{text:'Latte art class for staff?'});
      await tell(card(ms),'You see her cursor and “Mia is typing…”',{hold:900,noMove:true});
      await mc(st[2].x+150,st[2].y+60,1000);const cm={id:uid(),type:'_cmt',item:st[2].id,text:'Can we fit the machine in 40k?',by:'Mia'};put(board(),cm);stamp(cm);cm.by='Mia';touch(board());paintMeta();sfx('ok');
      await tell(card(st[2]),'She leaves a comment',{hold:600,noMove:true});
      await to(card(st[2]));await tap();setSel([st[2].id]);await W(350);
      const cb=ctxBtn(/Обсудить|Discuss/);if(cb){await click(cb);sfx('open');await W(500);const ta=wins.comments?.querySelector('textarea');if(ta){await tell(ta,'Reply right on the card',{fy:.5});await to(ta);await tap();await typeEl(ta,'Yes, if we buy it used',34);await kc('Enter');ta.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',bubbles:true}));sfx('ok');await idle(900)}
        const x=wins.comments?.querySelector('.win-h .cb');if(x)await click(x)}
      setSel([st[2].id]);await W(300);const vb=ctxBtn(/Голосовать|Vote/);if(vb){await tell(vb,'…and vote',{fy:0});await click(vb);sfx('check');await W(600)}
      blur();await untell();await mc(1700,1100,900)}
    await kc('Ctrl','K');openSearch();soft(T('#search'));sfx('dlg');await W(350);{const qi=T('#q');await tell(qi,'Ctrl+K searches every board',{fy:.5});await to(qi);await typeEl(qi,'barista',70,false);await idle(1000);T('#search').close();unsoft(T('#search'));sfx('dlgx');await untell()}
    /* ---------- 06 TERMINAL ---------- */
    chap('06 · TERMINAL');await centreOn(1330,760,800);await kc('`');openCli();sfx('open');await W(350);await tell(T('#cli'),'Every card has a number — the terminal speaks it',{fy:.1});
    await cliType('find barista');await idle(600);await untell();
    await cliType('new sticky Loyalty card: every 10th coffee free');await W(500);
    {const loy=Object.values(board().items).find(i=>i.type==='sticky'&&/Loyalty/.test(i.text||''));if(loy){await tell(card(loy),'Created from the terminal',{fy:.3,hold:500});await cliType('prio '+noOf(loy)+' must');await idle(500)}}
    await cliType('go '+noOf(td));await idle(600);
    await cliType('done '+noOf(td));await tell(card(td),'done — the whole checklist is accepted',{fy:.3});await idle(1000);
    await cliType('stats');await idle(1300);await untell();
    T('#cli').hidden=true;sfx('close');blur();
    /* ---------- outro ---------- */
    chap('07 · DONE');
    await to([innerWidth*.8,innerHeight*.8]);await look(-80,-220,1760,1600,1700,.9);await idle(1800);
    }
    const end=mkEl('tourEnd','<b>Make your own board</b><span>naito33.github.io/partitura</span>');requestAnimationFrame(()=>end.classList.add('on'));await W(3000)}catch(e){console.warn('tour',e);document.title='TOUR-ERROR '+e.message;if(INREC)window.parent.postMessage('tour-error:'+e.message+' @ '+(e.stack||'').split(String.fromCharCode(10))[1],'*')}
  if(VTM){window.__vt.music.stop=window.__vt.now;await W(1600);window.__vt.done=true;return}
  if(INREC){music?.stop();await W(1400);window.parent.postMessage('tour-done','*');return}
  if(rec){music?.stop();await W(1400);rec.stop();await W(800);const blob=new Blob(chunks,{type:'video/webm'});try{await fetch('http://localhost:8766/upload',{method:'POST',body:blob});document.title='REC-DONE '+blob.size}catch(e){document.title='REC-UPLOAD-ERROR '+e.message}return}
  location.reload()}
/* original background music: lo-fi groove in sections (A/B/bridge), fills, breaks and rare guitar-like riffs — generated live, no samples */
function startMusic(a){const out=a.createGain();out.gain.value=0;out.connect(a.destination);out.gain.linearRampToValueAtTime(.32,a.currentTime+2.5);
  const lp=a.createBiquadFilter();lp.type='lowpass';lp.frequency.value=2800;lp.connect(out);
  /* echo for the riffs */
  const dl=a.createDelay();dl.delayTime.value=60/88*.75;const fb=a.createGain();fb.gain.value=.32;const wet=a.createGain();wet.gain.value=.35;dl.connect(fb);fb.connect(dl);dl.connect(wet);wet.connect(lp);
  const bpm=88,b16=60/bpm/4,hz=m=>440*Math.pow(2,(m-69)/12);
  const P={A:[[53,57,60,64],[52,55,59,62],[50,53,57,60],[48,52,55,59]],B:[[50,53,57,60],[55,59,62,65],[52,55,59,62],[57,60,64,67]],C:[[46,50,53,57],[45,48,52,55],[43,46,50,53],[48,52,55,58]]};
  const BASS={A:[41,40,38,36],B:[38,43,40,45],C:[34,33,31,36]};
  const FORM=['A','A','B','A','C','B','A','B'];
  const noise=(()=>{const n=a.sampleRate*.5,buf=a.createBuffer(1,n,a.sampleRate),c=buf.getChannelData(0);for(let i=0;i<n;i++)c[i]=Math.random()*2-1;return buf})();
  const env=(g,t,v,atk,dec)=>{g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+atk);g.gain.exponentialRampToValueAtTime(.0001,t+dec)};
  const kick=(t,v=.9)=>{const o=a.createOscillator(),g=a.createGain();o.frequency.setValueAtTime(120,t);o.frequency.exponentialRampToValueAtTime(42,t+.18);env(g,t,v,.004,.32);o.connect(g);g.connect(lp);o.start(t);o.stop(t+.35)};
  const hat=(t,v,open)=>{const s=a.createBufferSource(),f=a.createBiquadFilter(),g=a.createGain();s.buffer=noise;f.type='highpass';f.frequency.value=7000;env(g,t,v,.002,open?.22:.05);s.connect(f);f.connect(g);g.connect(lp);s.start(t);s.stop(t+(open?.25:.07))};
  const snare=(t,v=.22)=>{const s=a.createBufferSource(),f=a.createBiquadFilter(),g=a.createGain();s.buffer=noise;f.type='bandpass';f.frequency.value=1800;f.Q.value=.8;env(g,t,v,.003,.2);s.connect(f);f.connect(g);g.connect(lp);s.start(t);s.stop(t+.22)};
  const pad=(t,ns,d,v=.028)=>{for(const n of ns)for(const det of[-6,6]){const o=a.createOscillator(),g=a.createGain();o.type='triangle';o.frequency.value=hz(n);o.detune.value=det;g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+.35);g.gain.setValueAtTime(v,t+d-.4);g.gain.linearRampToValueAtTime(.0001,t+d);o.connect(g);g.connect(lp);o.start(t);o.stop(t+d+.05)}};
  const bas=(t,n,d,v=.34)=>{const o=a.createOscillator(),g=a.createGain();o.type='sine';o.frequency.value=hz(n);env(g,t,v,.01,d);o.connect(g);g.connect(lp);o.start(t);o.stop(t+d+.05)};
  const pluck=(t,n,v=.06)=>{const o=a.createOscillator(),g=a.createGain();o.type='sine';o.frequency.value=hz(n);env(g,t,v,.005,.5);o.connect(g);g.connect(lp);o.start(t);o.stop(t+.55)};
  /* guitar-ish riff voice: two detuned saws through a moving filter, slight bend, into the echo */
  const gtr=(t,n,d,v=.07)=>{const f=a.createBiquadFilter(),g=a.createGain();f.type='lowpass';f.Q.value=6;f.frequency.setValueAtTime(2600,t);f.frequency.exponentialRampToValueAtTime(700,t+d);
    for(const det of[-8,7]){const o=a.createOscillator();o.type='sawtooth';o.frequency.setValueAtTime(hz(n-.3),t);o.frequency.linearRampToValueAtTime(hz(n),t+.06);o.detune.value=det;o.connect(f);o.start(t);o.stop(t+d+.05)}
    env(g,t,v,.008,d);f.connect(g);g.connect(lp);g.connect(dl)};
  /* riffs: rhythm (step in bar, 0-15) + scale degree in the chord, picked rarely */
  const RIFFS=[[[0,0],[3,1],[6,2],[8,3],[10,2],[14,1]],[[0,3],[2,2],[4,1],[7,0],[11,1],[12,2]],[[0,2],[1,3],[4,3],[6,2],[9,1],[12,0],[14,1]],[[2,0],[4,2],[5,3],[8,2],[12,3]]];
  let step=0,next=a.currentTime+.1,on=true;const bar=16;let riff=null,riffBar=-1,lastRiffSec=-9;
  const tick=()=>{if(!on)return;while(next<a.currentTime+.25){const t=next,barN=Math.floor(step/bar),i=step%bar,secN=Math.floor(barN/4),sec=FORM[secN%FORM.length],bi=barN%4;
      const ch=P[sec][bi],root=BASS[sec][bi],lastBar=bi===3,brk=secN>0&&secN%6===0&&bi===0;
      if(i===0){pad(t,ch,bar*b16,sec==='C'?.034:.028);if(bi===0&&secN-lastRiffSec>=2&&Math.random()<.45&&secN>0){riff=RIFFS[Math.random()*RIFFS.length|0];riffBar=barN;lastRiffSec=secN}}
      /* bass */
      if(sec==='C'){if(i===0)bas(t,root,b16*12,.3);if(i===12)bas(t,root+7,b16*3,.22)}
      else if(sec==='B'){if(i%4===0)bas(t,i===8?root+12:root,b16*3);if(i===14)bas(t,root+7,b16*2,.25)}
      else{if(i===0||i===10)bas(t,root,b16*5);if(i===6)bas(t,root+7,b16*2)}
      /* drums */
      if(!brk){if(sec==='C'){if(i===0)kick(t,.8);if(i===8)snare(t,.2);if(i%4===2)hat(t,.04)}
        else{if(i===0||i===7||i===10||(sec==='B'&&i===13))kick(t);if(i===4||i===12)snare(t);
          if(sec==='B'){hat(t+(i%2?b16*.12:0),i%4===0?.065:.035,i===14)}else if(i%2===0)hat(t+(i%4===2?b16*.18:0),i%4===0?.07:.045)}
        if(lastBar&&i>=12&&sec!=='C'){snare(t,.08+(i-12)*.05);if(i===15)hat(t,.05,true)}}
      else if(i===0)hat(t,.05,true);
      /* B: soft arpeggio; A: rare pluck notes */
      if(sec==='B'&&i%2===0)pluck(t,ch[(i/2)%4]+12,.035);
      else if(secN>=1&&(i===3||i===9||i===14)&&Math.random()<.45)pluck(t,ch[(i+bi)%4]+12);
      /* the rare riff: plays over two bars, then rests for at least two sections */
      if(riff&&(barN===riffBar||barN===riffBar+1)){for(const[s,deg]of riff)if(s===i)gtr(t,ch[deg]+12+(barN===riffBar+1&&deg===3?2:0),b16*(deg===0?3:2))}
      step++;next+=b16}};
  const iv=setInterval(tick,60);tick();
  return{stop(){const t=a.currentTime;out.gain.cancelScheduledValues(t);out.gain.setValueAtTime(out.gain.value,t);out.gain.linearRampToValueAtTime(0,t+1.2);setTimeout(()=>{on=false;clearInterval(iv)},1400)}}}

window.startMusic=startMusic;
/* --- sample boards --- */
/* part two of the tour: the coffee shop from part one, a few weeks later, with sub-boards */
function coffeeSeed(){const iso=d=>new Date(Date.now()+d*864e5).toISOString().slice(0,10),U=()=>uid();const T=(text,o={})=>({id:U(),text,...o});
  const todo=U(),prog=U();
  TEMPLATES.c2Main={make:()=>[
    {type:'heading',x:0,y:-120,text:'Grain — coffee shop',w:620},
    {type:'frame',x:-40,y:-40,w:1460,h:930,title:'Opening month',fill:true},
    {type:'kanban',x:0,y:40,w:700,title:'Opening tasks',cols:[
      {id:U(),title:'To do',tasks:[T('Order the espresso machine',{due:iso(3),who:'Sam'}),T('Hire 2 baristas',{due:iso(5),who:'Mia'}),T('Print the menu')]},
      {id:U(),title:'In progress',tasks:[T('Fit-out the bar',{due:iso(2),who:'Leo'}),T('Pick a roaster',{due:iso(4),who:'Mia'})]},
      {id:U(),title:'Done',tasks:[T('Sign the lease'),T('Logo and colours')]}]},
    {id:todo,type:'todo',x:740,y:40,w:300,title:'Before opening',c:1,rows:[{id:U(),text:'Order the espresso machine',done:false},{id:U(),text:'Test the menu with friends',done:true},{id:U(),text:'Pick a roaster',done:false},{id:U(),text:'Sign the lease',done:true}]},
    {id:prog,type:'progress',x:740,y:345,w:300,title:'Ready to open',mode:'all',c:3},
    {type:'deadline',x:1080,y:40,w:300,title:'Grand opening',date:iso(12),c:6},
    {type:'note',x:1080,y:315,w:300,html:'<b>Goal</b><ul><li>120 cups a day in the first month</li><li>Regulars known by name by week two</li></ul><b>Rule</b><br>Six drinks, no food — a few things done very well.'},
    {type:'sticky',x:20,y:540,w:220,text:'Fit-out: bar, seating, lights',c:1},
    {type:'sticky',x:270,y:540,w:220,text:'Opening party for the neighbours',c:3},
    {type:'sticky',x:520,y:540,w:220,text:'Loyalty card: every 10th coffee free',c:4},
    {type:'palette',x:1080,y:575,w:300,title:'Grain palette',colors:['#e2561d','#d9a441','#8c9a86','#6b4f3a','#1b1b1a']},
    {type:'_conn',from:todo,to:prog,style:'arrow'}]};
  TEMPLATES.c2Staff={make:()=>[
    {type:'heading',x:0,y:-110,text:'Staff & training',w:620},
    {type:'kanban',x:0,y:0,w:640,title:'Training plan',cols:[
      {id:U(),title:'Planned',tasks:[T('Latte art class',{due:iso(6),who:'Mia'}),T('Grinder calibration',{due:iso(8),who:'Leo'})]},
      {id:U(),title:'Doing',tasks:[T('Hire 2 baristas',{due:iso(5),who:'Mia'}),T('Barista handbook',{due:iso(4),who:'Sam'})]},
      {id:U(),title:'Done',tasks:[T('Food safety course',{due:iso(-2),who:'Leo'}),T('Order uniforms',{due:iso(-1),who:'Sam'})]}]},
    {type:'gantt',x:0,y:380,w:980,title:'Training timeline'},
    {type:'chart',x:680,y:0,w:300,title:'Tasks',kind:'donut',src:'status'},
    {type:'embed',x:1020,y:0,w:420,h:280,url:'https://www.youtube.com/watch?v=TTKAaHc3xSc',svc:'YouTube',src:'https://www.youtube.com/embed/TTKAaHc3xSc'},
    {type:'sticky',x:1020,y:310,w:240,text:'Watch before the latte art class — 12 easy designs',c:4}]};
  TEMPLATES.c2Menu={make:()=>[
    {type:'heading',x:0,y:-110,text:'Menu',w:500},
    {type:'note',x:0,y:0,w:300,html:'<b>Six drinks</b><ul><li>Espresso</li><li>Flat white</li><li>Cappuccino</li><li>Latte</li><li>Filter</li><li>Cocoa</li></ul>'},
    {type:'chart',x:340,y:0,w:360,title:'Price, €',kind:'bar',src:'manual',data:[{l:'Espresso',v:2.5},{l:'Flat white',v:3.8},{l:'Latte',v:4},{l:'Filter',v:3.2}]},
    {type:'palette',x:740,y:0,w:320,title:'Cup & paper',colors:['#f2ebe0','#d9a441','#6b4f3a','#2b2420','#e2561d']},
    {type:'sticky',x:0,y:330,w:220,text:'Oat milk at no extra cost',c:2},{type:'sticky',x:250,y:330,w:220,text:'Seasonal drink every month',c:5}]};
  TEMPLATES.c2Mkt={make:()=>{const c=U(),k=[U(),U(),U(),U()],t=['Audience','Channels','Message','Risks'],sub=[['Students','Remote workers'],['Instagram','Street flyers'],['Slow coffee, fast Wi-Fi'],['High rent']];const out=[
    {type:'heading',x:0,y:-110,text:'Marketing',w:520},
    {id:c,type:'shape',kind:'mind',c:2,x:0,y:190,w:230,h:74,text:'Grain story',fs:20},
    ...k.map((id,i)=>({id,type:'shape',kind:'mind',c:[1,3,4,5][i],x:340,y:i*110+40,w:170,h:56,text:t[i]})),...k.map(id=>({type:'_conn',from:c,to:id,style:'arrow'}))];
    sub.forEach((arr,i)=>arr.forEach((s,j)=>{const id=U();out.push({id,type:'shape',kind:'mind',c:[1,3,4,5][i],x:600,y:i*110+20+j*46,w:190,h:40,text:s,fs:14},{type:'_conn',from:k[i],to:id,style:'arrow'})}));return out}};
  const main=createBoard('Grain — coffee shop','c2Main');
  for(const[t,k]of[['Staff & training','c2Staff'],['Menu','c2Menu'],['Marketing','c2Mkt']]){const x=createBoard(t,k);x.parent=main.id;x.parentAt=now();touch(x)}
  localStorage.cur=main.id;localStorage.demoArtDone='1';return main}
window.demoSeed=function(){if(T2)return coffeeSeed();if(TOUR){const g=createBoard('Grain — coffee shop','empty');localStorage.cur=g.id;localStorage.demoArtDone='1';return g}const iso=d=>new Date(Date.now()+d*864e5).toISOString().slice(0,10),U=()=>uid();
  const T=(text,o={})=>({id:U(),text,...o});
  const k1=U(),todo=U(),note=U(),s1=U(),s2=U(),s3=U(),fr=U(),hd=U(),prog=U(),dl=U(),pal=U(),pa=U(),pb=U(),c1=U(),c2=U();
  TEMPLATES.demoMain={make:()=>[
    {id:hd,type:'heading',x:0,y:-120,text:'Product launch',w:620},
    {id:fr,type:'frame',x:-40,y:-40,w:1460,h:930,title:'Sprint 07',fill:true},
    {id:k1,type:'kanban',x:0,y:40,w:700,title:'Launch tasks',cols:[
      {id:c1,title:'To do',tasks:[T('Write the launch post',{due:iso(3)}),T('Record a 30-second demo video',{due:iso(5)}),T('Collect early feedback')]},
      {id:c2,title:'In progress',tasks:[T('Landing page copy',{due:iso(1)}),T('Pricing table')]},
      {id:U(),title:'Done',tasks:[T('Logo and colors'),T('Beta invite list')]}]},
    {id:todo,type:'todo',x:740,y:40,w:300,title:'Before launch',c:1,rows:[{id:U(),text:'Write the launch post',done:false},{id:U(),text:'Check the site on a phone',done:true},{id:U(),text:'Pricing table',done:false},{id:U(),text:'Logo and colors',done:true}]},
    {id:prog,type:'progress',x:740,y:345,w:300,title:'Launch readiness',mode:'all',c:3},
    {id:dl,type:'deadline',x:1080,y:40,w:300,title:'Public launch',date:iso(12),c:6},
    {id:note,type:'note',x:1080,y:315,w:300,html:'<b>Goal</b><ul><li>500 sign-ups in the first week</li><li>3 case studies from beta users</li></ul><b>Tip</b><br>Tick a task in the checklist — the kanban task with the same name moves to Done too.'},
    {id:s1,type:'sticky',x:20,y:520,w:220,text:'Try it: drag a task by ⋮⋮ to reorder',c:1},
    {id:s2,type:'sticky',x:270,y:520,w:220,text:'Right-click selected text to format it',c:3},
    {id:s3,type:'sticky',x:520,y:520,w:220,text:'Open the terminal with ` and type cards',c:4},
    {id:pal,type:'palette',x:1080,y:575,w:300,title:'Launch palette',colors:['#e2561d','#d9a441','#8c9a86','#7f93a3','#1b1b1a']},
    {id:pa,type:'pin',x:130,y:534,on:s1,dx:110,dy:14,color:'#e2561d'},{id:pb,type:'pin',x:380,y:534,on:s2,dx:110,dy:14,color:'#e2561d'},
    {type:'_conn',from:pa,to:pb,style:'rope',color:'#e2561d'},
    {type:'_conn',from:todo,to:prog,style:'arrow'},{type:'_conn',from:dl,to:note,style:'arrow',label:'why'}]};
  TEMPLATES.demoMood={make:()=>[
    {type:'heading',x:0,y:-110,text:'Moodboard',w:500},
    {type:'sticky',x:0,y:0,w:240,text:'Mood in three words:\nquiet · industrial · warm',c:2},
    {type:'note',x:270,y:0,w:300,html:'<b>Keep</b><ul><li>dot-matrix pictures</li><li>stencil labels</li></ul><b>Avoid</b><ul><li>neon overload</li></ul>'},
    {type:'palette',x:600,y:0,w:320,title:'Concrete & signal',colors:['#222221','#d3d0c8','#e2561d','#d9a441','#7f93a3']},
    {type:'frame',x:-30,y:260,w:980,h:420,title:'References'},
    {type:'image',src:'demo/dot-moon.png',ar:1,w:280,bare:true,x:20,y:340},{type:'image',src:'demo/dot-planet.png',ar:1,w:280,bare:true,x:330,y:340},{type:'image',src:'demo/dot-flower.png',ar:1,w:280,bare:true,x:640,y:340}]};
  const main=createBoard('Product launch','demoMain');const mood=createBoard('Moodboard','demoMood');mood.parent=main.id;mood.parentAt=now();touch(mood);
  TEMPLATES.demoRes={make:()=>{const a=U(),b=U(),c=U(),d=U(),qa=U(),qb=U(),qc=U(),qd=U();return[
    {type:'heading',x:0,y:-90,text:'Research',w:500},
    {id:a,type:'note',x:0,y:60,w:280,html:'<b>Hypothesis</b><br>Small teams want one board for ideas and tasks, not five tools.'},
    {id:b,type:'sticky',x:420,y:0,w:220,text:'Fact 1\n7 of 9 interviewees keep ideas and tasks apart',c:1},
    {id:c,type:'sticky',x:420,y:300,w:220,text:'Fact 2\nThey still lose context between tools',c:5},
    {id:d,type:'note',x:780,y:150,w:280,html:'<b>Conclusion</b><br>Linked tasks and one canvas are the hook.'},
    {id:qa,type:'pin',x:140,y:74,on:a,dx:140,dy:14,color:'#e2561d'},{id:qb,type:'pin',x:530,y:14,on:b,dx:110,dy:14,color:'#e2561d'},
    {id:qc,type:'pin',x:530,y:314,on:c,dx:110,dy:14,color:'#e2561d'},{id:qd,type:'pin',x:920,y:164,on:d,dx:140,dy:14,color:'#e2561d'},
    {type:'_conn',from:qa,to:qb,style:'rope',color:'#e2561d'},{type:'_conn',from:qa,to:qc,style:'rope',color:'#e2561d'},
    {type:'_conn',from:qb,to:qd,style:'rope',color:'#e2561d'},{type:'_conn',from:qc,to:qd,style:'rope',color:'#e2561d'}]}};
  const res=createBoard('Research','demoRes');res.parent=main.id;res.parentAt=now();touch(res);
  /* timeline, charts and an embedded video */
  TEMPLATES.demoPlan={make:()=>[
    {type:'heading',x:0,y:-110,text:'Timeline',w:520},
    {type:'kanban',x:0,y:0,w:640,title:'Release plan',cols:[
      {id:U(),title:'Planned',tasks:[T('Email the waitlist',{due:iso(9),who:'Mia'}),T('Press kit',{due:iso(11),who:'Leo'})]},
      {id:U(),title:'Doing',tasks:[T('Onboarding flow',{due:iso(4),who:'Sam'}),T('Billing page',{due:iso(6),who:'Mia'})]},
      {id:U(),title:'Shipped',tasks:[T('Design system',{due:iso(-3),who:'Leo'}),T('Private beta',{due:iso(-1),who:'Sam'})]}]},
    {type:'gantt',x:0,y:380,w:980,title:'Task timeline'},
    {type:'chart',x:680,y:0,w:300,title:'Sign-ups per week',kind:'bar',src:'manual',data:[{l:'W1',v:40},{l:'W2',v:85},{l:'W3',v:120},{l:'W4',v:210}]},
    {type:'chart',x:1020,y:0,w:280,title:'Tasks',kind:'donut',src:'status'},
    {type:'embed',x:1020,y:330,w:420,h:280,url:'https://www.youtube.com/watch?v=aqz-KE-bpKQ',svc:'YouTube',src:'https://www.youtube.com/embed/aqz-KE-bpKQ'},
    {type:'sticky',x:1020,y:640,w:240,text:'Paste any YouTube, Vimeo, Figma, Spotify or Google Docs link with Ctrl+V — it becomes a live embed',c:4}]};
  /* mind map and flowchart */
  TEMPLATES.demoMap={make:()=>{const c=U(),k=[U(),U(),U(),U()],t=['Audience','Channels','Message','Risks'],sub=[['Indie teams','Students'],['LinkedIn','Product Hunt'],['One board, not five tools'],['Too many features']];const out=[
    {type:'heading',x:0,y:-110,text:'Ideas map',w:520},
    {id:c,type:'shape',kind:'mind',c:2,x:0,y:190,w:230,h:74,text:'Launch story',fs:20},
    ...k.map((id,i)=>({id,type:'shape',kind:'mind',c:[1,3,4,5][i],x:340,y:i*110+40,w:170,h:56,text:t[i]})),...k.map(id=>({type:'_conn',from:c,to:id,style:'arrow'}))];
    sub.forEach((arr,i)=>arr.forEach((s,j)=>{const id=U();out.push({id,type:'shape',kind:'mind',c:[1,3,4,5][i],x:600,y:i*110+20+j*46,w:190,h:40,text:s,fs:14},{type:'_conn',from:k[i],to:id,style:'arrow'})}));
    const a=U(),b=U(),d=U(),e=U(),f=U(),g=U(),Y=620;
    out.push({type:'heading',x:0,y:Y-90,text:'Sign-up flow',w:520},
      {id:a,type:'shape',kind:'ellipse',c:3,x:0,y:Y,w:160,h:76,text:'Visitor'},{id:b,type:'shape',kind:'para',c:4,x:220,y:Y,w:190,h:76,text:'Opens the demo'},
      {id:d,type:'shape',kind:'diamond',c:1,x:470,y:Y-22,w:180,h:120,text:'Likes it?'},{id:e,type:'shape',kind:'rect',c:2,x:720,y:Y,w:180,h:76,text:'Creates a board'},
      {id:f,type:'shape',kind:'rect',c:5,x:460,y:Y+170,w:200,h:84,text:'Reads the project page',fs:13},{id:g,type:'shape',kind:'ellipse',c:3,x:960,y:Y,w:160,h:76,text:'Invites the team'},
      {type:'_conn',from:a,to:b,style:'arrow'},{type:'_conn',from:b,to:d,style:'arrow'},{type:'_conn',from:d,to:e,style:'arrow',label:'yes'},
      {type:'_conn',from:d,to:f,style:'arrow',label:'not yet'},{type:'_conn',from:f,to:b,style:'arrow',bend:{x:0,y:100}},{type:'_conn',from:e,to:g,style:'arrow'});
    return out}};
  /* priority zones, hazard stripes and the ACCEPTED stamp */
  TEMPLATES.demoTriage={make:()=>[
    {type:'heading',x:0,y:-110,text:'Triage',w:520},
    {type:'frame',x:0,y:0,w:400,h:560,title:'Inbox',c:3,inbox:true},{type:'frame',x:440,y:0,w:400,h:560,title:'Must have',c:2,prio:'must'},
    {type:'frame',x:880,y:0,w:400,h:560,title:'Less important',c:1,prio:'should'},{type:'frame',x:1320,y:0,w:400,h:560,title:'Not needed',c:0,prio:'nope'},
    {type:'sticky',x:30,y:80,w:200,text:'Dark mode for exports',c:5},{type:'note',x:30,y:290,w:330,html:'<b>How it works</b><br>Drag a card into a zone, or select it and press 1, 2 or 3. Each priority hangs a tag under the card.'},
    {type:'sticky',x:470,y:80,w:200,text:'Fix sync on slow networks',c:2,prio:'must'},{type:'todo',x:470,y:330,w:330,title:'Security review',prio:'must',rows:[{id:U(),text:'Token scopes',done:true},{id:U(),text:'Access rights',done:true},{id:U(),text:'Encrypted signalling',done:true}]},
    {type:'sticky',x:910,y:80,w:200,text:'Keyboard shortcuts cheat sheet',c:1,prio:'should'},{type:'sticky',x:1130,y:120,w:130,text:'Emoji reactions',c:5,prio:'should'},
    {type:'sticky',x:1350,y:80,w:200,text:'Third color theme',c:6,prio:'nope'}]};
  for(const[t,k]of[['Timeline','demoPlan'],['Ideas map','demoMap'],['Triage','demoTriage']]){const x=createBoard(t,k);x.parent=main.id;x.parentAt=now();touch(x)}
  localStorage.cur=main.id;localStorage.demoArtDone='1';return main};
/* dot-art pictures on the moodboard, made once in the browser */
window.demoArt=async function(){const id=localStorage.demoArtFor;if(!id||localStorage.demoArtDone||cur!==id)return;
  localStorage.demoArtDone='1';const spots=[[0,330,'🌙','moon'],[330,330,'🚀','amber'],[660,330,'🌸','pink']];for(const[x,y,e,pal]of spots){try{await addDotQuick({type:'emoji',v:e},{pal,cols:70},x,y)}catch{}}setSel([]);fitView()};
})();
