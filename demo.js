/* Partitura — public demo mode (?demo).
   Isolated storage, English interface, sample boards. The owner's real app at the same address is untouched. */
(()=>{
const q=new URLSearchParams(location.search);
const TOUR=q.has('tour');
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
const ls=window.localStorage;if(!ls.demoV){ls.demoV='1';ls.myName='Guest';ls.sfx='1';ls.sfxVol='0.45';ls.bootOff='1';ls.kinds='1';ls.live='0';ls.cnPal='orange';ls.glassV='concrete26';ls.glass='concrete';ls.jp='0'}
document.title='Partitura — live demo';document.documentElement.classList.add('demo')}
document.documentElement.lang='en';
/* --- English dates --- */
for(const m of['toLocaleDateString','toLocaleString','toLocaleTimeString']){const f=Date.prototype[m];Date.prototype[m]=function(l,...a){return f.call(this,l==='ru'?'en-US':l,...a)}}
/* --- interface dictionary --- */
const D={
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
window.enInit=function(){window.plural=function(n,a,b,c){const p=PL[a];if(p)return Math.abs(n)===1?p[0]:p[1];return a};try{plural=window.plural}catch{}};
window.demoInit=function(){
  window.enInit();
  /* banner */
  const bar=document.createElement('div');bar.id='demoBar';
  bar.innerHTML='<b>Live demo</b><span>Everything you do stays in this browser</span><a href="project/" target="_blank" rel="noopener">About the project ↗</a><button type="button">Reset demo</button>';
  bar.querySelector('button').onclick=()=>{if(!confirm('Reset the demo to its starting boards?'))return;const k=[];for(let i=0;i<real.length;i++){const x=real.key(i);if(x?.startsWith(P))k.push(x)}k.forEach(x=>real.removeItem(x));
    const r=indexedDB.deleteDatabase('boards-app-demo');r.onsuccess=r.onerror=r.onblocked=()=>location.replace(location.pathname+'?demo')};
  if(!TOUR)document.body.append(bar);else{document.documentElement.classList.add('demo-shot','demo-tour');{const _s=sfx;sfx=function(k){if(!tourSound||!tourSeen||document.hidden)return;return _s(k)}}setTimeout(runTour,1800)}
  /* settings: hide GitHub sync, teamwork and invites — not available in the demo */
  const s=document.getElementById('settings');if(s){let hide=false;for(const el of[...s.querySelectorAll(':scope > *, :scope form > *')]){const t=el.textContent||'';
      if(el.tagName==='H4'&&/Синхронизация|GitHub/.test(t))hide=true;else if(el.tagName==='H4'&&/ИИ-помощник/.test(t))hide=false;else if(el.tagName==='H4'&&/Работа в команде/.test(t))hide=true;
      if(hide&&!el.querySelector?.('#sSave'))el.style.display='none'}
    for(const id of['sOff','inviteBtn','sOwner','sRepo','sToken','sLive'])document.getElementById(id)?.closest('label,div,button')?.style.setProperty('display','none');document.getElementById('sOff')&&(document.getElementById('sOff').style.display='none')}
  document.getElementById('sync')?.style.setProperty('display','none');
  const st=document.createElement('style');st.textContent=`.lq[data-glass=concrete] #cards>.card[data-done]:not(.bare)>.bd:after{content:'ACCEPTED'!important}`;document.head.append(st);
  {const _o=openBoard;openBoard=function(...a){const r=_o.apply(this,a);setTimeout(()=>window.demoArt(),700);return r}}
  /* screenshot helpers: ?demo&shot&board=Moodboard&cli=cards&sel=kanban */
  if(q.has('shot')){document.documentElement.classList.add('demo-shot');const t=q.get('board');
    setTimeout(()=>{if(t){const b=Object.values(boards).find(x=>x.title===t);if(b)openBoard(b.id)}setTimeout(async()=>{await window.demoArt?.();fitView(true,true);
      const c=q.get('cli');if(c){openCli();for(const l of c.split(';'))cliRun(l)}const sl=q.get('sel');if(sl){const it=Object.values(board().items).find(i=>i.type===sl);if(it)setSel([it.id])}},900)},600)}
};
/* --- auto tour for the project page (?demo&tour) --- */
let tourSound=false,tourSeen=true;
addEventListener('message',e=>{if(e.origin!==location.origin)return;const d=e.data||{};if('tourSound'in d)tourSound=!!d.tourSound;if('tourVisible'in d)tourSeen=!!d.tourVisible;
  try{if(tourSound&&tourSeen){sfxInit();if(sfxCtx.state==='suspended')sfxCtx.resume()}else if(typeof sfxCtx!=='undefined'&&sfxCtx&&sfxCtx.state==='running')sfxCtx.suspend()}catch{}});
async function runTour(){const W=ms=>new Promise(r=>setTimeout(r,ms));
  const REC=q.has('rec');let rec=null,chunks=[],music=null;
  if(REC)tourSound=true;
  {const _s=sfx;sfx=function(k){if(!tourSound||!tourSeen||document.hidden)return;if(k==='type')k='key';return _s(k)}}
  parent?.postMessage({tourReady:true},location.origin);
  /* --- audio: app sounds + original background loop, routed into the recording --- */
  let recDest=null;
  const audioSetup=()=>{try{sfxCtx??=new AudioContext();const a=sfxCtx;recDest=a.createMediaStreamDestination();
    const _c=AudioNode.prototype.connect;AudioNode.prototype.connect=function(t,...r){const res=_c.call(this,t,...r);if(t===a.destination&&this.context===a)try{_c.call(this,recDest)}catch{}return res};
    sfxInit();if(a.state==='suspended')a.resume();music=startMusic(a)}catch(e){console.warn('audio',e)}};
  if(REC){audioSetup();try{const st=await navigator.mediaDevices.getDisplayMedia({video:{frameRate:30,width:1920,height:1080},audio:false,preferCurrentTab:true,selfBrowserSurface:'include'});
    const ms=new MediaStream([...st.getVideoTracks(),...(recDest?recDest.stream.getAudioTracks():[])]);
    const mt=['video/webm;codecs=vp9,opus','video/webm;codecs=vp8,opus','video/webm'].find(t=>MediaRecorder.isTypeSupported(t));
    rec=new MediaRecorder(ms,{mimeType:mt,videoBitsPerSecond:4.5e6,audioBitsPerSecond:128000});rec.ondataavailable=e=>e.data.size&&chunks.push(e.data);rec.start(1000);await W(500)}catch(e){document.title='REC-ERROR '+e.message;return}}
  const cur_=document.createElement('div');cur_.id='tourCur';cur_.innerHTML='<svg width="26" height="30" viewBox="0 0 18 20"><path d="M2 2l13 6.5-6 1.5-2.5 6z" fill="#e2561d" stroke="#fff" stroke-width="1.4" stroke-linejoin="round"/></svg>';document.body.append(cur_);
  const cap=document.createElement('div');cap.id='tourCap';cap.innerHTML='<i></i><span></span>';document.body.append(cap);
  let step=0;const say=async(t,hold=0)=>{if(!t){cap.classList.remove('on');return}cap.classList.remove('on');await W(160);step++;cap.querySelector('i').textContent=String(step).padStart(2,'0');cap.querySelector('span').textContent=t;cap.classList.add('on');if(hold)await W(hold)};
  let cx=innerWidth*.55,cy=innerHeight*.7;
  const place_=(x,y,ms=0)=>{cx=x;cy=y;cur_.style.transition=ms?`transform ${ms}ms cubic-bezier(.45,.05,.25,1)`:'none';cur_.style.transform=`translate(${x}px,${y}px)`};
  place_(cx,cy);
  const vr=()=>vp.getBoundingClientRect();const scr=(wx,wy)=>{const r=vr();return[r.left+view.x+wx*view.s,r.top+view.y+wy*view.s]};
  const to=async(t,ms=520)=>{let x,y;if(t instanceof Element){const r=t.getBoundingClientRect();x=r.left+r.width*.5;y=r.top+r.height*.55}else[x,y]=scr(t[0],t[1]);place_(x,y,ms);await W(ms+40)};
  const tap=async()=>{cur_.classList.add('tap');sfx('tick');await W(120);cur_.classList.remove('tap');await W(80)};
  const dockBtn=re=>[...document.querySelectorAll('#dock button')].find(b=>re.test(b.dataset.tip||b.title||''));
  const ctxBtn=re=>[...document.querySelectorAll('#ctx button')].find(b=>re.test(b.title||b.textContent||''));
  const menuItem=re=>[...document.querySelectorAll('.pop button,.pop .mi,.pop [role=menuitem]')].find(b=>re.test(b.textContent||''));
  const look=async(x,y,w,h,ms=1000,max=1.1)=>{const V=vr(),pad=80;const s=Math.min(max,Math.min((V.width-pad*2)/w,(V.height-pad*2-90)/h));const t={s,x:V.width/2-(x+w/2)*s,y:V.height/2+35-(y+h/2)*s},f={...view},t0=performance.now();
    await new Promise(res=>{const st=n=>{const k=Math.max(0,Math.min(1,(n-t0)/ms)),e=k<.5?4*k*k*k:1-Math.pow(-2*k+2,3)/2;view={x:f.x+(t.x-f.x)*e,y:f.y+(t.y-f.y)*e,s:f.s+(t.s-f.s)*e};applyView();if(k<1)requestAnimationFrame(st);else res()};requestAnimationFrame(st)})};
  const typeEl=async(el,text,ms=34)=>{if(!el)return;const inp=el.matches('input,textarea');for(const ch of text){if(inp)el.value+=ch;else el.textContent+=ch;sfx('key');await W(ms+(ch===' '?22:0)+Math.random()*18)}};
  const card=it=>elOf(it.id);const T=sel=>document.querySelector(sel);
  const iso=d=>new Date(Date.now()+d*864e5).toISOString().slice(0,10);
  const move=async(it,x,y,ms=800)=>{const el=card(it);await to(el.querySelector('.hd')||el,450);await tap();sfx('tool');const x0=it.x,y0=it.y,t0=performance.now();document.body.classList.add('dragging');
    await new Promise(res=>{const f=n=>{const k=Math.max(0,Math.min(1,(n-t0)/ms)),e=k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2;it.x=Math.round(x0+(x-x0)*e);it.y=Math.round(y0+(y-y0)*e);place(el,it);
      const r=(el.querySelector('.hd')||el).getBoundingClientRect();place_(r.left+r.width*.5,r.top+r.height*.55);drawLinks();if(k<1)requestAnimationFrame(f);else res()};requestAnimationFrame(f)});
    document.body.classList.remove('dragging');edit(it,{x:it.x,y:it.y});sfx('copy')};
  const sticky=async(t,x,y,c,via)=>{let it;
    if(via==='menu'){const[sx,sy]=scr(x+40,y+40);place_(sx,sy,500);await W(540);await tap();showCanvasMenu(sx,sy);sfx('open');await W(420);const mi=menuItem(/Sticky|Стикер/);if(mi){await to(mi,380);await tap()}closePops();
      it=addItem({type:'sticky',text:'',c,w:210,noFocus:true,noSelect:true},x,y)}
    else{await to(dockBtn(/Sticky|Стикер/),480);await tap();it=addItem({type:'sticky',text:'',c,w:210,noFocus:true,noSelect:true},x,y)}
    await W(220);const tx=card(it).querySelector('.txt');await to(tx,380);await typeEl(tx,t);edit(it,{text:t});await W(220);return it};
  const cliType=async cmd=>{const inp=T('#cli input');for(const ch of cmd){inp.value+=ch;sfx('key');await W(42+Math.random()*25)}await W(220);sfx('ok');cliRun(inp.value);inp.value='';await W(300)};
  const noOf=it=>it.no??board().items[it.id]?.no;
  try{
    const b=board();view.s=1;view.x=vr().width/2-380;view.y=250;applyView();
    await say('Grain — a coffee shop, planned from an empty board',1700);
    /* 1. title from the dock */
    await say('Add a title');await to(dockBtn(/^Text|Текст|Heading|Заголовок/)||dockBtn(/Sticky|Стикер/),480);await tap();
    const hd=addItem({type:'heading',text:'',w:560,noFocus:true,noSelect:true},0,-130);await W(200);
    await to(card(hd).querySelector('.txt')||card(hd),380);await typeEl(card(hd).querySelector('.txt'),'Grain — coffee shop',40);edit(hd,{text:'Grain — coffee shop'});await W(300);
    /* 2. stickies: dock + right-click menu */
    await say('Ideas go on stickies — from the dock or the right-click menu');
    const st=[];st.push(await sticky('Near the campus',0,10,1));st.push(await sticky('Six drinks, no food',240,30,3,'menu'));st.push(await sticky('Budget: 40k',590,250,2));
    /* 3. recolor through the card bar */
    await say('Select a card — its toolbar opens');await to(card(st[0]),420);await tap();setSel([st[0].id]);await W(450);
    const cb=ctxBtn(/^(Цвет|Colou?r)$/);if(cb){await to(cb,420);await tap();cb.click();await W(380);const sw=[...document.querySelectorAll('.pop.swatches button')][4];if(sw){await to(sw,360);await tap();sw.click()}}
    await W(300);setSel([]);closePops();
    /* 4. section */
    await say('Group them in a section, drag the stray one in');const fr=addItem({type:'frame',title:'',w:760,h:250,noFocus:true,noSelect:true},-30,-50);await W(260);
    const ti=card(fr).querySelector('.ttl');await to(ti,420);await tap();await typeEl(ti,'Ideas',60);edit(fr,{title:'Ideas'});ti.dispatchEvent(new Event('input'));await W(200);
    await move(st[2],500,20,850);await W(400);
    /* 5. checklist */
    await look(-40,-150,1180,460,900);await say('A checklist for what must happen first');await to(dockBtn(/Checklist|Чек-лист/),480);await tap();
    const td=addItem({type:'todo',title:'',rows:[],w:300,noFocus:true,noSelect:true},790,-50);await W(260);
    const tt=card(td).querySelector('input.ttl');await to(tt,380);await typeEl(tt,'Before opening');edit(td,{title:'Before opening'});
    for(const r of['Sign the lease','Buy an espresso machine','Hire 2 baristas']){const row={id:uid(),text:'',done:false};edit(td,()=>td.rows.push(row));rerenderCard(td.id);await W(140);
      const rt=card(td).querySelector(`li[data-rid="${row.id}"] .rt`);await to(rt,300);await typeEl(rt,r,30);edit(td,()=>row.text=r);await W(120)}
    rerenderCard(td.id);await W(300);
    /* 6. kanban */
    await look(-40,-150,1180,860,900);await say('Plan the work on a kanban');await to(dockBtn(/Kanban|Канбан/),480);await tap();
    const kb=addItem({type:'kanban',title:'Opening plan',w:740,cols:[{id:uid(),title:'To do',tasks:[]},{id:uid(),title:'In progress',tasks:[]},{id:uid(),title:'Done',tasks:[]}],noFocus:true,noSelect:true},-30,310);await W(300);
    for(const t of['Hire 2 baristas','Design the menu','Order cups and beans']){const task={id:uid(),text:''};edit(kb,()=>kb.cols[0].tasks.push(task));rerenderCard(kb.id);await W(140);
      const rt=card(kb).querySelector(`.kt[data-tid="${task.id}"] .rt`);await to(rt,300);await typeEl(rt,t,30);edit(kb,()=>task.text=t);await W(120)}
    rerenderCard(kb.id);await W(250);
    const mt=kb.cols[0].tasks.find(t=>t.text==='Design the menu');
    const nx=card(kb).querySelector(`.kt[data-tid="${mt.id}"] button[title="Next"],.kt[data-tid="${mt.id}"] button[title="Дальше"]`);await to(nx,420);await tap();nx?.click();sfx('copy');await W(700);
    /* 7. deadline + progress + links */
    await say('Opening date and a progress meter that counts itself');const dl=addItem({type:'deadline',title:'Grand opening',date:iso(30),w:300,noFocus:true,noSelect:true},790,310);sfx('add');await to(card(dl),420);await W(420);
    const pr=addItem({type:'progress',title:'Ready to open',mode:'all',w:300,noFocus:true,noSelect:true},790,570);sfx('add');await to(card(pr),420);await W(500);
    await say('Connect cards with the arrow tool');setTool('arrow');await to(dockBtn(/Arrow|Стрелка/)||card(td),420);await tap();
    await to(card(td),420);await tap();await to(card(pr),600);await tap();addConn(td.id,pr.id,'arrow');sfx('ok');await W(380);
    await to(card(kb),420);await tap();await to(card(dl),600);await tap();addConn(kb.id,dl.id,'arrow');sfx('ok');await W(380);setTool('select');
    /* 8. a reference image */
    await look(-40,-150,1600,1000,900,.8);await say('Paste a reference picture — Ctrl+V');const im=addItem({type:'image',src:'demo/dot-flower.png',ar:1,w:300,bare:true,noFocus:true,noSelect:true},1150,-60);sfx('add');await to(card(im),500);await W(600);
    /* 9. priorities with the real menu */
    await say('Rate what matters — a tag hangs from the card');await to(card(st[2]),450);await tap();setSel([st[2].id]);await W(380);
    let pb=ctxBtn(/Важность|Priority|Importance/i);if(pb){await to(pb,420);await tap();pb.click();await W(450);const mi=menuItem(/Must have|Необходимо/);if(mi){await to(mi,380);await tap();mi.click()}else setPrio([st[2]],'must')}else setPrio([st[2]],'must');
    setSel([]);closePops();await move(st[2],st[2].x+20,st[2].y+6,350);await W(900);
    await to(card(st[1]),450);await tap();setSel([st[1].id]);await W(250);sfx('key');setPrio([st[1]],'should');setSel([]);await W(900);
    /* 10. tag names and colours */
    await say('Rename the tags and pick their colour');tagSettings();sfx('open');await W(500);const w=wins.ptags;if(w){const inp=w.querySelector('.ptrow input');await to(inp,450);await tap();inp.value='';inp.dispatchEvent(new Event('input'));
      for(const ch of'Priority'){inp.value+=ch;inp.dispatchEvent(new Event('input'));sfx('key');await W(55)}
      const bl=w.querySelector('.ptrow .ptsw button');await to(bl,420);await tap();bl.click();await W(900);closeWin('ptags');sfx('close')}
    await to(card(st[2]),450);await W(800);
    /* 11. linked tasks */
    await look(-40,-150,1180,1000,800);await say('Tick a task once — it moves to Done on the kanban too');const row=td.rows.find(r=>r.text==='Hire 2 baristas');
    const chk=card(td).querySelector(`li[data-rid="${row.id}"] input[type=checkbox]`);await to(chk,450);await tap();chk.click();await W(600);
    await to(card(kb).querySelectorAll('.kc')[2],600);await W(900);await to(card(pr),500);await W(800);
    /* 12. terminal as a tool */
    await say('The terminal drives the board: find, create, rate, accept');openCli();sfx('open');await W(350);
    await cliType('find barista');await W(900);
    await cliType('new sticky Loyalty card: every 10th coffee free');await W(700);
    const loy=Object.values(board().items).find(i=>i.type==='sticky'&&/Loyalty/.test(i.text||''));
    if(loy){await move(loy,1180,330,700);await cliType('prio '+noOf(loy)+' must');await W(800)}
    await cliType('go '+noOf(td));await W(900);
    await cliType('done '+noOf(td));await W(1300);
    T('#cli').hidden=true;sfx('close');setSel([]);closePops();
    /* 13. the whole board */
    await say('The whole plan on one board');place_(innerWidth*.82,innerHeight*.86,700);await look(-60,-180,1660,1180,1500,.9);await W(2200);
    await say('Make your own — naito33.github.io/partitura',2600);await say('');await W(400)}catch(e){console.warn('tour',e);document.title='TOUR-ERROR '+e.message}
  if(rec){music?.stop();await W(1400);rec.stop();await W(800);const blob=new Blob(chunks,{type:'video/webm'});try{await fetch('http://localhost:8766/upload',{method:'POST',body:blob});document.title='REC-DONE '+blob.size}catch(e){document.title='REC-UPLOAD-ERROR '+e.message}return}
  location.reload()}
/* original background loop: soft lo-fi groove, generated on the fly (no samples) */
function startMusic(a){const out=a.createGain();out.gain.value=0;out.connect(a.destination);out.gain.linearRampToValueAtTime(.32,a.currentTime+2.5);
  const lp=a.createBiquadFilter();lp.type='lowpass';lp.frequency.value=2600;lp.connect(out);
  const bpm=88,b16=60/bpm/4;const chords=[[53,57,60,64],[52,55,59,62],[50,53,57,60],[48,52,55,59]];const bass=[41,40,38,36];
  const hz=m=>440*Math.pow(2,(m-69)/12);
  const noise=(()=>{const n=a.sampleRate*.5,buf=a.createBuffer(1,n,a.sampleRate),c=buf.getChannelData(0);for(let i=0;i<n;i++)c[i]=Math.random()*2-1;return buf})();
  const env=(g,t,v,atk,dec)=>{g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+atk);g.gain.exponentialRampToValueAtTime(.0001,t+dec)};
  const kick=t=>{const o=a.createOscillator(),g=a.createGain();o.frequency.setValueAtTime(120,t);o.frequency.exponentialRampToValueAtTime(42,t+.18);env(g,t,.9,.004,.32);o.connect(g);g.connect(lp);o.start(t);o.stop(t+.35)};
  const hat=(t,v)=>{const s=a.createBufferSource(),f=a.createBiquadFilter(),g=a.createGain();s.buffer=noise;f.type='highpass';f.frequency.value=7000;env(g,t,v,.002,.05);s.connect(f);f.connect(g);g.connect(lp);s.start(t);s.stop(t+.07)};
  const snare=t=>{const s=a.createBufferSource(),f=a.createBiquadFilter(),g=a.createGain();s.buffer=noise;f.type='bandpass';f.frequency.value=1800;f.Q.value=.8;env(g,t,.22,.003,.2);s.connect(f);f.connect(g);g.connect(lp);s.start(t);s.stop(t+.22)};
  const pad=(t,ns,d)=>{for(const n of ns)for(const det of[-6,6]){const o=a.createOscillator(),g=a.createGain();o.type='triangle';o.frequency.value=hz(n);o.detune.value=det;g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(.028,t+.35);g.gain.setValueAtTime(.028,t+d-.4);g.gain.linearRampToValueAtTime(.0001,t+d);o.connect(g);g.connect(lp);o.start(t);o.stop(t+d+.05)}};
  const bas=(t,n,d)=>{const o=a.createOscillator(),g=a.createGain();o.type='sine';o.frequency.value=hz(n);env(g,t,.34,.01,d);o.connect(g);g.connect(lp);o.start(t);o.stop(t+d+.05)};
  const pluck=(t,n)=>{const o=a.createOscillator(),g=a.createGain();o.type='sine';o.frequency.value=hz(n);env(g,t,.06,.005,.5);o.connect(g);g.connect(lp);o.start(t);o.stop(t+.55)};
  let step=0,next=a.currentTime+.1,on=true;const bar=16;
  const tick=()=>{if(!on)return;while(next<a.currentTime+.25){const s=step%(bar*4),bi=Math.floor(s/bar),i=s%bar,t=next;
      if(i===0)pad(t,chords[bi],bar*b16);
      if(i===0||i===10)bas(t,bass[bi],b16*5);if(i===6)bas(t,bass[bi]+7,b16*2);
      if(i===0||i===7||i===10)kick(t);if(i===4||i===12)snare(t);
      if(i%2===0)hat(t+(i%4===2?b16*.18:0),i%4===0?.07:.045);
      if(step>=bar*4&&(i===3||i===9||i===14)&&Math.random()<.7){const c=chords[bi];pluck(t,c[(i+bi)%4]+12)}
      step++;next+=b16}};
  const iv=setInterval(tick,60);tick();
  return{stop(){const t=a.currentTime;out.gain.cancelScheduledValues(t);out.gain.setValueAtTime(out.gain.value,t);out.gain.linearRampToValueAtTime(0,t+1.2);setTimeout(()=>{on=false;clearInterval(iv)},1400)}}}
/* --- sample boards --- */
window.demoSeed=function(){if(TOUR){const g=createBoard('Grain — coffee shop','empty');localStorage.cur=g.id;localStorage.demoArtDone='1';return g}const iso=d=>new Date(Date.now()+d*864e5).toISOString().slice(0,10),U=()=>uid();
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
