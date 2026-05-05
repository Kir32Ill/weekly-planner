import { useState, useEffect, useCallback } from "react";
import { createClient } from '@supabase/supabase-js';

// --- НАСТРОЙКА SUPABASE ---
// Замени эти данные на свои из Settings -> API в панели Supabase
const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL; 
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY;
const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// Уникальный ID вашей семьи (чтобы данные были общими для вас двоих)
const FAMILY_ID = "our-unique-family-v1"; 

// --- КОНСТАНТЫ ПРИЛОЖЕНИЯ (БЕЗ ИЗМЕНЕНИЙ) ---
const DAYS = ["Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Вс"];
const FULL_DAYS = ["Понедельник", "Вторник", "Среда", "Четверг", "Пятница", "Суббота", "Воскресенье"];

const CATS = {
  work: { c: "#3B82F6" }, dog: { c: "#F59E0B" }, english: { c: "#8B5CF6" },
  dev: { c: "#EC4899" }, home: { c: "#10B981" }, together: { c: "#EF4444" },
  hobby: { c: "#6366F1" }, commute: { c: "#94A3B8" }, sleep: { c: "#1E293B" },
  routine: { c: "#78716C" }, gym: { c: "#F97316" }, cook: { c: "#059669" },
  shop: { c: "#D946EF" },
};

function mkH(t) { return { p: "he", t }; }
function mkS(t) { return { p: "she", t }; }
function mkB(t) { return { p: "both", t }; }

const SCH = [
  [
    { time: "05:50–06:50", cat: "dog", ...mkB("Утренняя прогулка с собакой") },
    { time: "06:50–07:30", cat: "routine", ...mkB("Душ, завтрак, сборы") },
    { time: "07:00–07:30", cat: "routine", ...mkS("Подготовка Конга для собаки") },
    { time: "06:45–08:00", cat: "commute", ...mkS("Дорога в офис") },
    { time: "08:00–17:00", cat: "work", ...mkS("Работа в офисе") },
    { time: "09:00–10:00", cat: "commute", ...mkH("Дорога в офис") },
    { time: "10:00–19:00", cat: "work", ...mkH("Работа в офисе") },
    { time: "17:00–18:15", cat: "commute", ...mkS("Дорога домой") },
    { time: "18:15–19:15", cat: "dog", ...mkS("Вечерняя прогулка с собакой") },
    { time: "19:00–20:00", cat: "commute", ...mkH("Дорога домой") },
    { time: "20:00–21:40", cat: "gym", ...mkH("Тренажёрка (жена с собакой)") },
    { time: "20:00–21:00", cat: "home", ...mkS("Готовка ужина") },
    { time: "21:00–22:00", cat: "english", ...mkB("Занятие английским") },
    { time: "22:00–22:30", cat: "dog", ...mkB("Короткая прогулка") },
    { time: "22:30–23:00", cat: "hobby", ...mkB("Свободное время") },
    { time: "23:00", cat: "sleep", ...mkB("Отбой") },
  ],
  [
    { time: "05:50–06:50", cat: "dog", ...mkH("Утренняя прогулка (муж один)") },
    { time: "06:50–07:40", cat: "routine", ...mkH("Душ, завтрак, сборы") },
    { time: "07:40–08:00", cat: "home", ...mkH("Мини-уборка 20 мин (кухня)") },
    { time: "07:50–08:30", cat: "routine", ...mkS("Подъём, завтрак, кофе") },
    { time: "08:00–17:00", cat: "work", ...mkS("Работа из дома") },
    { time: "09:00–10:00", cat: "commute", ...mkH("Дорога в офис") },
    { time: "10:00–19:00", cat: "work", ...mkH("Работа в офисе") },
    { time: "13:00–14:00", cat: "dog", ...mkS("Дневная прогулка с собакой") },
    { time: "17:00–18:00", cat: "dev", ...mkS("Курсы IT / новая профессия") },
    { time: "18:00–19:00", cat: "dog", ...mkS("Вечерняя прогулка с собакой") },
    { time: "19:00–20:00", cat: "commute", ...mkH("Дорога домой") },
    { time: "20:00–20:30", cat: "dog", ...mkH("Прогулка с собакой (муж)") },
    { time: "20:00–21:40", cat: "gym", ...mkS("Тренажёрка (муж с собакой)") },
    { time: "20:30–21:40", cat: "home", ...mkH("Готовка ужина") },
    { time: "21:40–22:20", cat: "together", ...mkB("Ужин вместе") },
    { time: "22:20–22:40", cat: "dog", ...mkB("Прогулка") },
    { time: "22:40–23:00", cat: "hobby", ...mkB("Свободное время") },
    { time: "23:00", cat: "sleep", ...mkB("Отбой") },
  ],
  [
    { time: "05:50–06:50", cat: "dog", ...mkH("Утренняя прогулка (муж один)") },
    { time: "06:50–07:40", cat: "routine", ...mkH("Душ, завтрак, сборы") },
    { time: "07:50–08:30", cat: "routine", ...mkS("Подъём, завтрак, кофе") },
    { time: "08:00–17:00", cat: "work", ...mkS("Работа из дома") },
    { time: "09:00–10:00", cat: "commute", ...mkH("Дорога в офис") },
    { time: "10:00–19:00", cat: "work", ...mkH("Работа в офисе") },
    { time: "13:00–14:00", cat: "dog", ...mkS("Дневная прогулка с собакой") },
    { time: "17:00–18:00", cat: "dev", ...mkS("Курсы IT") },
    { time: "18:00–19:00", cat: "dog", ...mkS("Вечерняя прогулка") },
    { time: "19:00–20:00", cat: "commute", ...mkH("Дорога домой") },
    { time: "20:00–21:40", cat: "gym", ...mkH("Тренажёрка (жена с собакой)") },
    { time: "20:00–22:00", cat: "cook", ...mkS("МИЛ-ПРЕП: 2 блюда на Ср-Чт") },
    { time: "21:40–22:10", cat: "home", ...mkH("Ужин") },
    { time: "22:10–22:30", cat: "dog", ...mkB("Прогулка перед сном") },
    { time: "22:30–23:00", cat: "hobby", ...mkB("Свободное время") },
    { time: "23:00", cat: "sleep", ...mkB("Отбой") },
  ],
  [
    { time: "05:50–06:50", cat: "dog", ...mkB("Утренняя прогулка с собакой") },
    { time: "06:50–07:30", cat: "routine", ...mkB("Душ, завтрак, сборы") },
    { time: "07:00–07:30", cat: "routine", ...mkS("Подготовка Конга") },
    { time: "06:45–08:00", cat: "commute", ...mkS("Дорога в офис") },
    { time: "08:00–17:00", cat: "work", ...mkS("Работа в офисе") },
    { time: "09:00–10:00", cat: "commute", ...mkH("Дорога в офис") },
    { time: "10:00–19:00", cat: "work", ...mkH("Работа в офисе") },
    { time: "17:00–18:15", cat: "commute", ...mkS("Дорога домой") },
    { time: "18:15–19:15", cat: "dog", ...mkS("Вечерняя прогулка") },
    { time: "19:00–20:00", cat: "commute", ...mkH("Дорога домой") },
    { time: "20:00–20:30", cat: "dog", ...mkH("Прогулка с собакой (муж)") },
    { time: "20:00–21:40", cat: "gym", ...mkS("Тренажёрка (муж с собакой)") },
    { time: "20:30–21:40", cat: "home", ...mkH("Готовка ужина") },
    { time: "21:40–22:20", cat: "together", ...mkB("Ужин вместе") },
    { time: "22:20–22:40", cat: "dog", ...mkB("Прогулка") },
    { time: "22:40–23:00", cat: "hobby", ...mkB("Свободное время") },
    { time: "23:00", cat: "sleep", ...mkB("Отбой") },
  ],
  [
    { time: "05:50–06:50", cat: "dog", ...mkH("Утренняя прогулка (муж один)") },
    { time: "06:50–07:40", cat: "routine", ...mkH("Душ, завтрак, сборы") },
    { time: "07:40–08:00", cat: "home", ...mkH("Мини-уборка (ванная)") },
    { time: "07:50–08:30", cat: "routine", ...mkS("Подъём, завтрак, кофе") },
    { time: "08:00–17:00", cat: "work", ...mkS("Работа из дома") },
    { time: "09:00–10:00", cat: "commute", ...mkH("Дорога в офис") },
    { time: "10:00–19:00", cat: "work", ...mkH("Работа в офисе") },
    { time: "13:00–14:00", cat: "dog", ...mkS("Дневная прогулка") },
    { time: "17:00–18:00", cat: "english", ...mkS("Подготовка к англ. на субботу") },
    { time: "18:00–19:30", cat: "shop", ...mkS("Закупка продуктов на неделю") },
    { time: "18:00–19:00", cat: "dog", ...mkS("Вечерняя прогулка") },
    { time: "19:00–20:00", cat: "commute", ...mkH("Дорога домой") },
    { time: "20:00–21:40", cat: "gym", ...mkH("Тренажёрка (жена с собакой)") },
    { time: "20:00–21:00", cat: "dev", ...mkS("Курсы IT") },
    { time: "21:40–23:00", cat: "together", ...mkB("Пятничный вечер: кино / заказ") },
    { time: "23:00–23:30", cat: "dog", ...mkB("Прогулка перед сном") },
    { time: "23:30", cat: "sleep", ...mkB("Отбой") },
  ],
  [
    { time: "08:00–09:00", cat: "dog", ...mkH("Утренняя прогулка (муж)") },
    { time: "09:00–10:00", cat: "sleep", ...mkB("Досыпаем до 10") },
    { time: "10:00–10:30", cat: "routine", ...mkB("Завтрак не спеша") },
    { time: "10:30–12:00", cat: "english", ...mkB("Занятие английским") },
    { time: "12:00–15:00", cat: "dog", ...mkB("Мещерский лес (2-3 ч)") },
    { time: "15:00–15:30", cat: "home", ...mkB("Обед") },
    { time: "15:30–17:10", cat: "gym", ...mkS("Тренажёрка (муж с собакой)") },
    { time: "15:30–17:00", cat: "together", ...mkH("С собакой: парк / кафе") },
    { time: "17:00–18:00", cat: "home", ...mkB("Генеральная уборка (1 зона)") },
    { time: "18:00–19:00", cat: "dog", ...mkB("Вечерняя прогулка") },
    { time: "19:00–20:00", cat: "home", ...mkB("Ужин") },
    { time: "20:00–22:00", cat: "hobby", ...mkB("PS / книга / сериал") },
    { time: "22:00–22:30", cat: "dog", ...mkB("Прогулка перед сном") },
    { time: "23:00", cat: "sleep", ...mkB("Отбой") },
  ],
  [
    { time: "08:00–09:00", cat: "dog", ...mkH("Утренняя прогулка (муж)") },
    { time: "09:00–10:00", cat: "sleep", ...mkB("Досыпаем до 10") },
    { time: "10:00–11:00", cat: "commute", ...mkB("Дорога к кинологу") },
    { time: "11:00–12:00", cat: "dog", ...mkB("Тренировка с кинологом") },
    { time: "12:00–13:00", cat: "commute", ...mkB("Дорога домой") },
    { time: "13:00–14:00", cat: "home", ...mkB("Обед") },
    { time: "14:00–16:00", cat: "cook", ...mkB("МИЛ-ПРЕП: 2 блюда на Пн-Вт") },
    { time: "16:00–16:30", cat: "home", ...mkB("Подготовка к неделе") },
    { time: "16:30–18:00", cat: "together", ...mkB("Парк / кафе с собакой") },
    { time: "18:00–19:00", cat: "dog", ...mkB("Вечерняя прогулка") },
    { time: "19:00–20:00", cat: "home", ...mkB("Лёгкий ужин") },
    { time: "20:00–22:00", cat: "hobby", ...mkB("Кино / сериал") },
    { time: "22:00–22:30", cat: "dog", ...mkB("Прогулка перед сном") },
    { time: "22:30", cat: "sleep", ...mkB("Ранний отбой") },
  ],
];

const BASE_PRODUCTS = [
  { name: "Йогурт греческий 250г", qty: 14, unit: "шт", price: 85, note: "1/чел/день", ok: true },
  { name: "Кефир 1л", qty: 4, unit: "шт", price: 95, note: "1 стак/чел/день", ok: true },
  { name: "Молоко 0.93л", qty: 4, unit: "шт", price: 95, note: "кофе жены+готовка", ok: true },
  { name: "Огурцы кг", qty: 1.5, unit: "кг", price: 210, note: "200г/день", ok: true },
  { name: "Помидоры кг", qty: 1.5, unit: "кг", price: 250, note: "200г/день", ok: true },
  { name: "Капуста/айсберг", qty: 1, unit: "шт", price: 120, note: "на неделю", ok: true },
  { name: "Морковь кг", qty: 0.7, unit: "кг", price: 80, note: "100г/день", ok: true },
  { name: "Бананы кг", qty: 1.5, unit: "кг", price: 130, note: "1шт/день", ok: true },
  { name: "Яблоки кг", qty: 1.5, unit: "кг", price: 170, note: "1шт/день", ok: true },
  { name: "Груши кг", qty: 1, unit: "кг", price: 220, note: "3-4шт/нед", ok: true },
  { name: "Киви кг", qty: 0.5, unit: "кг", price: 300, note: "4-5шт/нед", ok: true },
  { name: "Апельсины кг", qty: 1.5, unit: "кг", price: 180, note: "1шт/день", ok: true },
  { name: "Минтай кг", qty: 1, unit: "кг", price: 350, note: "4-6 кусков", ok: true },
  { name: "Рис кг", qty: 0.4, unit: "кг", price: 110, note: "1 стакан", ok: true },
  { name: "Гречка кг", qty: 0.4, unit: "кг", price: 120, note: "1 стакан", ok: true },
  { name: "Кус-кус кг", qty: 0.3, unit: "кг", price: 180, note: "1 стакан", ok: true },
];

const RECIPES = [
  { name: "Куриные котлеты", cost: 335, items: "Фарш 400г, батон 2 ломтика, молоко 120мл, масло сливочное 60г, луковица", steps: "1. Батон залить молоком, пробить блендером.\n2. Лук мелко нарезать, обжарить до золотистости на слабом огне под крышкой.\n3. Добавить к фаршу. Натереть замороженное масло на мелкой тёрке.\n4. Перемешать. Смачивать руки водой при формовке (без муки!).\n5. Обжарить до золотистой корочки на среднем огне.\n6. В форму, запекать 20 мин при 190 градусах." },
  { name: "Лепёшки с фаршем", cost: 783, items: "Фарш телячий 150г, куриный 400г, перцы 3 вида, лук, зелень, лепёшки 9-10шт", steps: "1. В блендере измельчить перец с луком и зеленью.\n2. Смешать с фаршем и солью.\n3. Выложить на лепёшки тонким слоем.\n4. Обмотать плёнкой, заморозить.\n5. Не размораживая, обжарить с двух сторон." },
  { name: "Белковые вафли", cost: 495, items: "Филе бедра 720г, мука 3 ст.л., яйца 3шт, сыр 75г, разрыхлитель", steps: "1. Курицу измельчить.\n2. Соединить с мукой, яйцами, тёртым сыром, разрыхлителем.\n3. Выпекать вафли 7-9 мин при 220 градусах.\n4. Заморозить готовыми, потом разогреть.\n5. Сверху: овощи, сыр, яйцо." },
  { name: "Курица Гедлибже", cost: 490, items: "Голень 500г, сметана 400г, лук 150г, кинза, крахмал, специи", steps: "1. Маринуем курицу в специях и масле.\n2. Духовка/аэрогриль 20 мин при 160.\n3. Достать, добавить лук, перемешать - обратно 15 мин при 170.\n4. Сметану смешать с крахмалом, водой, солью.\n5. Залить курицу, ещё 10 мин при 160.\n6. Посыпать зеленью." },
  { name: "Шашлычки куриные", cost: 725, items: "Филе бедра 1кг, перец, лук, зелень, соус чили, майонез", steps: "1. Перец и лук мелким кубиком, измельчить зелень.\n2. Филе крупными кусочками.\n3. Майонез + соус чили, залить курицу + овощи.\n4. В холодильник на час.\n5. На шампур/шпажки с перцем.\n6. Запекать 190 градусов 25-30 мин.\n7. Полить растопленным маслом." },
  { name: "Лепёшки на завтрак", cost: 2040, items: "Фарш куриный 1кг, говяжий 1кг, чеддер 200г, лепёшки 25шт, зелень", steps: "1. Два вида фарша смешать с сыром, зеленью, солью, специями.\n2. Мясные шарики на лепёшки, распределить тонким слоем.\n3. Обернуть плёнкой, заморозить.\n4. Не размораживая, на сковороду - средне-слабый огонь.\n5. Можно сделать ленивые чебуреки: смочить лепёшку водой, начинку на половину, завернуть." },
  { name: "Блины", cost: 135, items: "Яйца 4шт, мука 360г, молоко 200г, масло 50мл, сахар 4 ст.л.", steps: "1. Яйца взбить с сахаром и солью.\n2. Добавить треть муки, перемешать.\n3. Влить молоко и тёплую воду (620г).\n4. Остальную муку.\n5. В конце - растопленное масло.\n6. Жарить на горячей сковороде." },
  { name: "Шашлычки с беконом", cost: 530, items: "Бекон 150г, куриное филе 2шт, соус барбекю", steps: "1. Филе вдоль, хорошо отбить.\n2. Посолить, специи, сверху бекон.\n3. Нарезать полосками, свернуть рулетики.\n4. Нанизать на шпажки.\n5. Запекать 12 мин барбекю или 190 градусов 15 мин." },
  { name: "Куриные стрипсы", cost: 540, items: "Филе 2-3шт, соус, яйца 2шт, панко 100г, мука", steps: "1. Филе полосками, мариновать в соли и соусе.\n2. Обвалять: мука, взбитое яйцо, сухари панко.\n3. Запекать 200 градусов 20 мин (без масла)." },
  { name: "Шницели", cost: 825, items: "Свинина 500г, куриное филе 500г, яйца 3шт, горчица, сметана, панировка", steps: "1. Мясо нарезать, тонко отбить, посолить, поперчить - 20 мин.\n2. Яйца взбить с горчицей, сметаной, солью.\n3. Мука, яичная смесь, панировка.\n4. Подморозить, вакуумировать.\n5. Готовить не размораживая: сковорода слабый огонь под крышкой.\n6. Или духовка 180 градусов 30 мин." },
  { name: "Кордон блю", cost: 590, items: "Фарш куриный 500г, ветчина 122г, сыр 85г, соус 120г", steps: "1. Пергамент, масло, соль, специи.\n2. Тонкий слой фарша.\n3. Смазать соусом, ветчина + сыр.\n4. Завернуть, заморозить.\n5. Жарить на слабом огне под крышкой.\nКБЖУ на штуку: 297/35/16/3 (209г)." },
];

const EXP_CATS = ["Продукты", "Кафе/доставка", "Транспорт", "Дом", "Собака", "Развлечения", "Бытовая химия", "Другое"];

const SAV_REC = [
  { name: "Подушка безопасности", pct: 10, note: "Цель: 3-6 месяцев расходов" },
  { name: "Квартира", pct: 15, note: "Ипотека/первый взнос" },
  { name: "Здоровье", pct: 5, note: "Стоматология, анализы" },
  { name: "Отпуск", pct: 5, note: "1-2 раза в год" },
  { name: "Одежда и обувь", pct: 5, note: "Сезонные обновления" },
  { name: "Косметика", pct: 3, note: "Уход, средства" },
];

const DOG_DEF = [
  { name: "Кинолог", unit: 2500, def: 4, n: "/занятие" },
  { name: "Вкусняшки", unit: 3500, def: 1, n: "/мес" },
  { name: "Корм влажный", unit: 8136, def: 1, n: "/мес" },
  { name: "Корм сухой", unit: 5765, def: 1, n: "/мес" },
  { name: "Ветеринар (копилка)", unit: 2000, def: 1, n: "/мес" },
];

const FIBER = "Норма клетчатки: 25-30г/день. Огурцы 200г + помидоры 200г + капуста 100г + морковь 100г + банан + яблоко + апельсин = 25-28г клетчатки.";

function App() {
  const [view, setView] = useState("schedule");
  const [day, setDay] = useState(() => { const d = new Date().getDay(); return d === 0 ? 6 : d - 1; });
  const [filter, setFilter] = useState("all");
  const [D, setD] = useState({
    done: {}, expenses: [], savPct: {}, selRecipes: [],
    shopChecked: {}, customProducts: [], dogQty: {}, dogDone: {},
    journal: {}, savActual: {},
  });
  const [loaded, setLoaded] = useState(false);
  const [expAmt, setExpAmt] = useState("");
  const [expText, setExpText] = useState("");
  const [expCat, setExpCat] = useState("Продукты");
  const [repView, setRepView] = useState("week");
  const [newProd, setNewProd] = useState({ name: "", qty: "", price: "" });
  const [openRec, setOpenRec] = useState(null);
  const [jText, setJText] = useState("");

  // --- ЛОГИКА SUPABASE (ЗАГРУЗКА И СИНХРОНИЗАЦИЯ) ---
  useEffect(() => {
    const initData = async () => {
      try {
        // 1. Загружаем текущие данные из облака
        const { data, error } = await supabase
          .from('family_planner')
          .select('content')
          .eq('id', FAMILY_ID)
          .single();
        
        if (data) {
          setD(data.content);
        } else if (error && error.code === 'PGRST116') {
          // Если записи еще нет, создаем начальную
          await supabase.from('family_planner').insert({ id: FAMILY_ID, content: D });
        }
      } catch (e) {
        console.error("Load error:", e);
      }
      setLoaded(true);
    };

    initData();

    // 2. ПОДПИСКА НА REALTIME ОБНОВЛЕНИЯ
    const channel = supabase
      .channel('family-changes')
      .on(
        'postgres_changes',
        { event: 'UPDATE', schema: 'public', table: 'family_planner', filter: `id=eq.${FAMILY_ID}` },
        (payload) => {
          setD(payload.new.content); // Пришли новые данные от другого пользователя
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  // --- СОХРАНЕНИЕ В ОБЛАКО ---
  const save = useCallback(async (nd) => {
    setD(nd); // Мгновенное обновление локально
    try {
      await supabase
        .from('family_planner')
        .upsert({ id: FAMILY_ID, content: nd });
    } catch (e) {
      console.error("Save error:", e);
    }
  }, []);

  const tk = () => {
    const d = new Date();
    return d.getFullYear() + "-" + d.getMonth() + "-" + d.getDate();
  };

  const toggle = (di, ti) => {
    const k = tk() + "-" + di + "-" + ti;
    save({ ...D, done: { ...D.done, [k]: !D.done[k] } });
  };

  const isDone = (di, ti) => !!D.done[tk() + "-" + di + "-" + ti];

  const progress = (di) => {
    const t = SCH[di];
    const c = t.filter((_, i) => isDone(di, i)).length;
    return Math.round((c / t.length) * 100);
  };

  const resetDay = (di) => {
    const pfx = tk() + "-" + di + "-";
    const nd = { ...D.done };
    Object.keys(nd).forEach(k => { if (k.startsWith(pfx)) delete nd[k]; });
    save({ ...D, done: nd });
  };

  const jKey = tk() + "-" + day;
  const curJ = (D.journal || {})[jKey] || "";
  useEffect(() => { setJText(curJ); }, [curJ, day]);
  const saveJ = () => { save({ ...D, journal: { ...(D.journal || {}), [jKey]: jText } }); };

  const addExp = () => {
    if (!expAmt) return;
    const e = { text: expText || expCat, amount: Number(expAmt), category: expCat, date: new Date().toISOString() };
    save({ ...D, expenses: [e, ...(D.expenses || [])] });
    setExpText(""); setExpAmt("");
  };

  const toggleShop = (k) => {
    save({ ...D, shopChecked: { ...(D.shopChecked || {}), [k]: !(D.shopChecked || {})[k] } });
  };

  const toggleRec = (n) => {
    const s = D.selRecipes || [];
    save({ ...D, selRecipes: s.includes(n) ? s.filter(x => x !== n) : [...s, n] });
  };

  const addProd = () => {
    if (!newProd.name) return;
    save({
      ...D,
      customProducts: [...(D.customProducts || []),
        { name: newProd.name, qty: Number(newProd.qty) || 1, unit: "шт", price: Number(newProd.price) || 0, note: "", ok: false }],
    });
    setNewProd({ name: "", qty: "", price: "" });
  };

  const setDogQ = (i, v) => { save({ ...D, dogQty: { ...(D.dogQty || {}), [i]: Number(v) } }); };
  const toggleDogDone = (i) => { save({ ...D, dogDone: { ...(D.dogDone || {}), [i]: !(D.dogDone || {})[i] } }); };
  const setSP = (c, v) => { save({ ...D, savPct: { ...(D.savPct || {}), [c]: Number(v) } }); };
  const setSA = (c, v) => { save({ ...D, savActual: { ...(D.savActual || {}), [c]: Number(v) } }); };

  const now = new Date();
  const weekExp = (D.expenses || []).filter(e => (now - new Date(e.date)) / 86400000 < 7);
  const monthExp = (D.expenses || []).filter(e => {
    const d = new Date(e.date);
    return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
  });

  const byCat = (list) => {
    const m = {};
    list.forEach(e => { m[e.category] = (m[e.category] || 0) + e.amount; });
    return m;
  };

  const allProd = [...BASE_PRODUCTS, ...(D.customProducts || [])];
  const baseTotal = allProd.reduce((a, p) => a + p.qty * p.price, 0);
  const selR = RECIPES.filter(r => (D.selRecipes || []).includes(r.name));
  const recTotal = selR.reduce((a, r) => a + r.cost, 0);

  const schedule = SCH[day];
  const filtered = filter === "all" ? schedule : schedule.filter(x => x.p === filter);

  const monthReport = () => {
    const mc = byCat(monthExp);
    const prod = mc["Продукты"] || 0;
    const cafe = mc["Кафе/доставка"] || 0;
    const sum = prod + cafe;
    const ratio = sum > 0 ? Math.round((prod / sum) * 100) : 0;
    const hc = allProd.filter(p => p.ok).length;
    const hp = allProd.length > 0 ? Math.round((hc / allProd.length) * 100) : 0;
    let v1 = "Начните вносить расходы для анализа.";
    if (sum > 0) {
      v1 = ratio >= 70 ? "Отлично! Больше готовите дома." : ratio >= 40 ? "Неплохо, но можно меньше заказывать." : "Много доставок. Мил-преп поможет!";
    }
    const v2 = hp >= 70 ? "Рацион сбалансирован: овощи, фрукты, белок, кисломолочка." : "Добавьте больше овощей и фруктов.";
    return { prod, cafe, ratio, hp, v1, v2 };
  };

  if (!loaded) {
    return (
      <div style={{ display: "flex", justifyContent: "center", alignItems: "center", height: "100vh", fontFamily: "'DM Sans', sans-serif" }}>
        <p style={{ color: "#888" }}>Загрузка...</p>
      </div>
    );
  }

  const pillStyle = (active, color) => ({
    padding: "5px 12px", borderRadius: 8, cursor: "pointer", fontSize: 11,
    fontWeight: active ? 600 : 400, transition: "all .15s", border: "none",
    background: active ? (color || "var(--text-primary, #1a1a1a)") : "var(--bg-secondary, #eee)",
    color: active ? "#fff" : "var(--text-secondary, #888)",
  });

  const cardStyle = (extra) => ({
    padding: "13px 15px", borderRadius: 11, background: "var(--bg-primary, #fff)",
    border: "1.5px solid var(--border-color, #e8e8e8)", marginBottom: 11, ...(extra || {}),
  });

  const inputStyle = (extra) => ({
    padding: "7px 10px", border: "1.5px solid var(--border-color, #ddd)", borderRadius: 7,
    fontSize: 12, background: "var(--bg-primary, #fff)", color: "var(--text-primary, #333)", ...(extra || {}),
  });

  const personLabel = (p) => p === "both" ? "вместе" : p === "she" ? "жена" : "муж";
  const personBg = (p) => p === "both" ? "#DBEAFE" : p === "she" ? "#FCE7F3" : "#E0E7FF";
  const personColor = (p) => p === "both" ? "#1E40AF" : p === "she" ? "#BE185D" : "#3730A3";

  return (
    <div style={{ fontFamily: "'DM Sans', sans-serif", maxWidth: 840, margin: "0 auto", padding: "14px 12px", color: "var(--text-primary, #1a1a1a)", minHeight: "100vh" }}>
      <link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=DM+Serif+Display&display=swap" rel="stylesheet" />

      <div style={{ textAlign: "center", marginBottom: 18 }}>
        <h1 style={{ fontFamily: "'DM Serif Display', serif", fontSize: 26, fontWeight: 400, margin: "0 0 2px" }}>
          {"🐕 Семейный планировщик"}
        </h1>
        <p style={{ color: "#777", fontSize: 11, margin: 0 }}>Муж + Жена + Мини-овчарка</p>
      </div>

      {/* NAV */}
      <div style={{ display: "flex", gap: 2, marginBottom: 12, background: "var(--bg-secondary, #f3f3f3)", borderRadius: 11, padding: 3 }}>
        {["schedule", "finance", "shopping", "recipes", "tips"].map(k => {
          const labels = { schedule: "📅", finance: "💰", shopping: "🛒", recipes: "🍳", tips: "💡" };
          return (
            <button key={k} onClick={() => setView(k)} style={{
              flex: 1, padding: "9px 3px", border: "none", borderRadius: 9, cursor: "pointer", fontSize: 13,
              fontWeight: view === k ? 600 : 400,
              background: view === k ? "var(--bg-primary, #fff)" : "transparent",
              color: view === k ? "var(--text-primary, #1a1a1a)" : "#888",
              boxShadow: view === k ? "0 1px 3px rgba(0,0,0,.1)" : "none",
            }}>
              {labels[k]}
            </button>
          );
        })}
      </div>

      {/* ═══ SCHEDULE ═══ */}
      {view === "schedule" && (
        <div>
          <div style={{ display: "flex", gap: 3, marginBottom: 8, justifyContent: "center" }}>
            {DAYS.map((d, i) => {
              const sel = day === i;
              const isToday = (new Date().getDay() === 0 ? 6 : new Date().getDay() - 1) === i;
              const gymWho = [0, 2, 4].includes(i) ? "М" : [1, 3, 5].includes(i) ? "Ж" : null;
              return (
                <button key={d} onClick={() => setDay(i)} style={{
                  width: 42, minHeight: 50, borderRadius: 9, cursor: "pointer", fontSize: 12, fontWeight: sel ? 700 : 500,
                  border: sel ? "2px solid var(--text-primary, #333)" : "1.5px solid var(--border-color, #e0e0e0)",
                  background: sel ? "var(--text-primary, #1a1a1a)" : "var(--bg-primary, #fff)",
                  color: sel ? "#fff" : "var(--text-primary, #333)",
                  display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 0, padding: "3px 1px",
                }}>
                  <span>{d}</span>
                  {isToday && <div style={{ width: 4, height: 4, borderRadius: "50%", background: sel ? "#F59E0B" : "#EF4444" }} />}
                  {(i === 0 || i === 3) && <span style={{ fontSize: 6, opacity: 0.6 }}>офис</span>}
                  {gymWho && <span style={{ fontSize: 7 }}>{"🏋️" + gymWho}</span>}
                  {i === 6 && <span style={{ fontSize: 6, opacity: 0.6 }}>отдых</span>}
                </button>
              );
            })}
          </div>

          <div style={{ display: "flex", gap: 4, marginBottom: 10, justifyContent: "center" }}>
            {[{ k: "all", l: "Все" }, { k: "he", l: "👤 Муж" }, { k: "she", l: "👩 Жена" }, { k: "both", l: "👫 Вместе" }].map(f => (
              <button key={f.k} onClick={() => setFilter(f.k)} style={pillStyle(filter === f.k)}>{f.l}</button>
            ))}
          </div>

          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8, flexWrap: "wrap", gap: 5 }}>
            <h2 style={{ fontFamily: "'DM Serif Display', serif", fontSize: 19, fontWeight: 400, margin: 0 }}>{FULL_DAYS[day]}</h2>
            <div style={{ display: "flex", gap: 4, flexWrap: "wrap" }}>
              {(day === 0 || day === 3) && <span style={{ background: "#FEF3C7", color: "#92400E", padding: "2px 7px", borderRadius: 6, fontSize: 9, fontWeight: 600 }}>{"🏢 Жена в офисе"}</span>}
              {(day === 5 || day === 6) && <span style={{ background: "#EDE9FE", color: "#5B21B6", padding: "2px 7px", borderRadius: 6, fontSize: 9, fontWeight: 600 }}>{"💤 Сон до 10"}</span>}
            </div>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 3 }}>
            {filtered.map((item) => {
              const ri = schedule.indexOf(item);
              const ct = CATS[item.cat];
              const dn = isDone(day, ri);
              return (
                <div key={ri} onClick={() => toggle(day, ri)} style={{
                  display: "flex", alignItems: "center", gap: 8, padding: "7px 10px", borderRadius: 8,
                  background: dn ? "var(--bg-secondary, #f5f5f5)" : "var(--bg-primary, #fff)",
                  border: "1.5px solid " + (dn ? "var(--border-color, #e0e0e0)" : ct.c + "30"),
                  cursor: "pointer", opacity: dn ? 0.4 : 1,
                }}>
                  <div style={{
                    width: 17, height: 17, borderRadius: 5, flexShrink: 0,
                    border: dn ? "none" : "2px solid " + ct.c,
                    background: dn ? ct.c : "transparent",
                    display: "flex", alignItems: "center", justifyContent: "center",
                  }}>
                    {dn && <span style={{ color: "#fff", fontSize: 10, fontWeight: 700 }}>{"✓"}</span>}
                  </div>
                  <span style={{ fontSize: 10, fontWeight: 600, color: "#888", minWidth: 82 }}>{item.time}</span>
                  <div style={{ flex: 1 }}>
                    <span style={{ fontSize: 12, textDecoration: dn ? "line-through" : "none" }}>{item.t}</span>
                  </div>
                  <span style={{
                    fontSize: 9, padding: "2px 5px", borderRadius: 5, fontWeight: 600, flexShrink: 0,
                    background: personBg(item.p), color: personColor(item.p),
                  }}>
                    {personLabel(item.p)}
                  </span>
                </div>
              );
            })}
          </div>

          {/* Progress */}
          <div style={{ marginTop: 12, padding: "10px 12px", background: "var(--bg-secondary, #f5f5f5)", borderRadius: 9 }}>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 5 }}>
              <span style={{ fontSize: 11, fontWeight: 600 }}>Прогресс</span>
              <span style={{ fontSize: 11, fontWeight: 700 }}>{progress(day)}%</span>
            </div>
            <div style={{ height: 6, borderRadius: 3, background: "var(--border-color, #e0e0e0)", overflow: "hidden" }}>
              <div style={{ height: "100%", width: progress(day) + "%", borderRadius: 3, background: progress(day) === 100 ? "#10B981" : "#3B82F6", transition: "width .3s" }} />
            </div>
            <button onClick={() => resetDay(day)} style={{ marginTop: 7, padding: "4px 10px", border: "1px solid var(--border-color, #ddd)", borderRadius: 6, background: "transparent", fontSize: 10, cursor: "pointer", color: "#888" }}>Сбросить</button>
          </div>

          {/* Journal */}
          <div style={cardStyle({ marginTop: 12 })}>
            <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 7 }}>{"📝 Дневник дня"}</div>
            <textarea
              value={jText}
              onChange={e => setJText(e.target.value)}
              placeholder="Что не получилось сегодня и почему?"
              rows={3}
              style={{ width: "100%", padding: "8px 10px", border: "1.5px solid var(--border-color, #ddd)", borderRadius: 8, fontSize: 12, resize: "vertical", fontFamily: "inherit", background: "var(--bg-primary, #fff)", color: "var(--text-primary, #333)", boxSizing: "border-box" }}
            />
            <div style={{ marginTop: 6, display: "flex", alignItems: "center", gap: 8 }}>
              <button onClick={saveJ} style={{ padding: "6px 14px", border: "none", borderRadius: 7, background: "#3B82F6", color: "#fff", fontSize: 11, fontWeight: 600, cursor: "pointer" }}>Сохранить</button>
              {curJ && curJ === jText && <span style={{ fontSize: 10, color: "#10B981" }}>{"✓ Сохранено"}</span>}
            </div>
          </div>
        </div>
      )}

      {/* ═══ FINANCE ═══ */}
      {view === "finance" && (
        <div>
          <div style={cardStyle()}>
            <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 7 }}>{"➕ Добавить расход"}</div>
            <div style={{ display: "flex", gap: 5, flexWrap: "wrap" }}>
              <input value={expAmt} onChange={e => setExpAmt(e.target.value)} placeholder="Сумма" type="number" style={inputStyle({ width: 80 })} />
              <input value={expText} onChange={e => setExpText(e.target.value)} placeholder="Описание" style={inputStyle({ flex: 1, minWidth: 90 })} />
              <select value={expCat} onChange={e => setExpCat(e.target.value)} style={inputStyle({ fontSize: 11 })}>
                {EXP_CATS.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
              <button onClick={addExp} style={{ padding: "7px 14px", border: "none", borderRadius: 7, background: "#3B82F6", color: "#fff", fontSize: 12, fontWeight: 600, cursor: "pointer" }}>+</button>
            </div>
          </div>

          <div style={cardStyle()}>
            <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 7 }}>{"📊 Отчёт"}</div>
            <div style={{ display: "flex", gap: 4, marginBottom: 8 }}>
              <button onClick={() => setRepView("week")} style={pillStyle(repView === "week", "#3B82F6")}>Неделя</button>
              <button onClick={() => setRepView("month")} style={pillStyle(repView === "month", "#3B82F6")}>Месяц</button>
            </div>
            {(() => {
              const list = repView === "week" ? weekExp : monthExp;
              const total = list.reduce((a, b) => a + b.amount, 0);
              const cats = byCat(list);
              return (
                <div>
                  <div style={{ fontSize: 22, fontWeight: 700, marginBottom: 6 }}>{total.toLocaleString()} ₽</div>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 4 }}>
                    {Object.entries(cats).sort((a, b) => b[1] - a[1]).map(([c, v]) => (
                      <span key={c} style={{ padding: "3px 8px", borderRadius: 7, background: "var(--bg-secondary, #f3f3f3)", fontSize: 10 }}>
                        {c}: {v.toLocaleString()} ₽
                      </span>
                    ))}
                  </div>
                </div>
              );
            })()}
          </div>

          {repView === "month" && (
            <div style={cardStyle({ background: "#F0FDF4", border: "1.5px solid #BBF7D0" })}>
              <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 7 }}>{"🥗 Анализ питания за месяц"}</div>
              {(() => {
                const r = monthReport();
                return (
                  <div>
                    <div style={{ fontSize: 11, marginBottom: 4 }}>
                      {"Продукты: " + r.prod.toLocaleString() + "₽ | Доставки: " + r.cafe.toLocaleString() + "₽ | Домашняя еда: " + r.ratio + "%"}
                    </div>
                    <div style={{ fontSize: 11, color: "#166534", marginBottom: 4 }}>{"💬 " + r.v1}</div>
                    <div style={{ fontSize: 11, color: "#166534" }}>{"🥦 Здоровых продуктов: " + r.hp + "%. " + r.v2}</div>
                  </div>
                );
              })()}
            </div>
          )}

          <div style={cardStyle()}>
            <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 7 }}>{"🐶 Собака"}</div>
            {DOG_DEF.map((d, i) => {
              const qty = (D.dogQty || {})[i] !== undefined ? (D.dogQty || {})[i] : d.def;
              const done = !!(D.dogDone || {})[i];
              return (
                <div key={i} style={{ display: "flex", alignItems: "center", gap: 6, padding: "4px 0", borderBottom: "1px solid var(--border-color, #eee)" }}>
                  <div onClick={() => toggleDogDone(i)} style={{
                    width: 16, height: 16, borderRadius: 4, cursor: "pointer", flexShrink: 0,
                    border: done ? "none" : "2px solid #F59E0B",
                    background: done ? "#F59E0B" : "transparent",
                    display: "flex", alignItems: "center", justifyContent: "center",
                  }}>
                    {done && <span style={{ color: "#fff", fontSize: 9, fontWeight: 700 }}>{"✓"}</span>}
                  </div>
                  <span style={{ flex: 1, fontSize: 11, opacity: done ? 0.5 : 1 }}>{d.name + " " + d.n}</span>
                  <input type="number" value={qty} onChange={e => setDogQ(i, e.target.value)} style={inputStyle({ width: 45, textAlign: "center", fontSize: 11, padding: "3px 4px" })} />
                  <span style={{ fontSize: 11, fontWeight: 600, minWidth: 55, textAlign: "right" }}>{(qty * d.unit).toLocaleString() + " ₽"}</span>
                </div>
              );
            })}
            <div style={{ display: "flex", justifyContent: "space-between", padding: "6px 0 0", fontSize: 12, fontWeight: 700 }}>
              <span>Итого</span>
              <span>{DOG_DEF.reduce((a, d, i) => {
                const q = (D.dogQty || {})[i] !== undefined ? (D.dogQty || {})[i] : d.def;
                return a + q * d.unit;
              }, 0).toLocaleString() + " ₽/мес"}</span>
            </div>
          </div>

          <div style={cardStyle()}>
            <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 7 }}>{"💼 Накопления"}</div>
            <div style={{ fontSize: 11, color: "#666", marginBottom: 8, padding: 8, background: "var(--bg-secondary, #f8f8f8)", borderRadius: 8, lineHeight: 1.4 }}>
              {"💡 Рекомендация финансиста: откладывайте 43% совокупного дохода. Если тяжело — начните с 20% и увеличивайте на 5% каждые 2 месяца."}
            </div>
            {SAV_REC.map(sv => {
              const pct = (D.savPct || {})[sv.name] !== undefined ? (D.savPct || {})[sv.name] : sv.pct;
              const actual = (D.savActual || {})[sv.name] || "";
              return (
                <div key={sv.name} style={{ marginBottom: 8, padding: "5px 0", borderBottom: "1px solid var(--border-color, #f0f0f0)" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 3 }}>
                    <span style={{ fontSize: 12, fontWeight: 500, flex: 1 }}>{sv.name}</span>
                    <input type="number" value={pct} onChange={e => setSP(sv.name, e.target.value)} style={inputStyle({ width: 40, textAlign: "center", fontSize: 11, padding: "3px" })} />
                    <span style={{ fontSize: 10, color: "#888" }}>%</span>
                    <input type="number" value={actual} onChange={e => setSA(sv.name, e.target.value)} placeholder="₽ факт" style={inputStyle({ width: 75, fontSize: 11, padding: "3px 6px" })} />
                  </div>
                  <div style={{ fontSize: 10, color: "#999" }}>{sv.note}</div>
                </div>
              );
            })}
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, fontWeight: 700, paddingTop: 4 }}>
              <span>{"Итого план: " + (Object.values(D.savPct || {}).reduce((a, b) => a + (Number(b) || 0), 0) || 43) + "%"}</span>
              <span>{"Факт: " + Object.values(D.savActual || {}).reduce((a, b) => a + (Number(b) || 0), 0).toLocaleString() + " ₽"}</span>
            </div>
          </div>

          <div style={cardStyle()}>
            <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 7 }}>{"🧾 Последние расходы"}</div>
            {(D.expenses || []).length === 0 && <p style={{ fontSize: 11, color: "#888" }}>Пока нет записей</p>}
            {(D.expenses || []).slice(0, 12).map((e, i) => (
              <div key={i} style={{ display: "flex", justifyContent: "space-between", padding: "3px 0", fontSize: 11, borderBottom: "1px solid var(--border-color, #eee)" }}>
                <span>{e.text} <span style={{ color: "#aaa" }}>{e.category}</span></span>
                <span style={{ fontWeight: 600 }}>{e.amount.toLocaleString() + " ₽"}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ═══ SHOPPING ═══ */}
      {view === "shopping" && (
        <div>
          <div style={cardStyle()}>
            <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 7 }}>{"🥦 Базовый список"}</div>
            <div style={{ fontSize: 10, color: "#777", marginBottom: 6, lineHeight: 1.3 }}>{FIBER}</div>
            {allProd.map((p, i) => {
              const k = "base-" + i;
              const ch = !!(D.shopChecked || {})[k];
              return (
                <div key={k} onClick={() => toggleShop(k)} style={{
                  display: "flex", alignItems: "center", gap: 7, padding: "4px 0",
                  borderBottom: "1px solid var(--border-color, #f0f0f0)", cursor: "pointer", opacity: ch ? 0.4 : 1,
                }}>
                  <div style={{
                    width: 16, height: 16, borderRadius: 4, flexShrink: 0,
                    border: ch ? "none" : "2px solid #10B981",
                    background: ch ? "#10B981" : "transparent",
                    display: "flex", alignItems: "center", justifyContent: "center",
                  }}>
                    {ch && <span style={{ color: "#fff", fontSize: 9, fontWeight: 700 }}>{"✓"}</span>}
                  </div>
                  <span style={{ flex: 1, fontSize: 11, fontWeight: 500, textDecoration: ch ? "line-through" : "none" }}>{p.name}</span>
                  <span style={{ fontSize: 10, color: "#888" }}>{p.qty + " " + p.unit}</span>
                  <span style={{ fontSize: 10, fontWeight: 600, minWidth: 45, textAlign: "right" }}>{Math.round(p.qty * p.price) + "₽"}</span>
                </div>
              );
            })}
            <div style={{ display: "flex", justifyContent: "space-between", padding: "6px 0 0", fontSize: 12, fontWeight: 700 }}>
              <span>Базовые</span><span>{baseTotal.toLocaleString() + " ₽"}</span>
            </div>
          </div>

          <div style={cardStyle()}>
            <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 7 }}>{"➕ Добавить продукт"}</div>
            <div style={{ display: "flex", gap: 4, flexWrap: "wrap" }}>
              <input value={newProd.name} onChange={e => setNewProd({ ...newProd, name: e.target.value })} placeholder="Название" style={inputStyle({ flex: 1, minWidth: 90 })} />
              <input value={newProd.qty} onChange={e => setNewProd({ ...newProd, qty: e.target.value })} placeholder="Кол" type="number" style={inputStyle({ width: 50 })} />
              <input value={newProd.price} onChange={e => setNewProd({ ...newProd, price: e.target.value })} placeholder="Цена" type="number" style={inputStyle({ width: 55 })} />
              <button onClick={addProd} style={{ padding: "6px 12px", border: "none", borderRadius: 7, background: "#10B981", color: "#fff", fontSize: 11, fontWeight: 600, cursor: "pointer" }}>+</button>
            </div>
          </div>

          <div style={cardStyle()}>
            <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 7 }}>{"🍗 Рецепты"}</div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 4, marginBottom: 8 }}>
              {RECIPES.map(r => {
                const sel = (D.selRecipes || []).includes(r.name);
                return (
                  <button key={r.name} onClick={() => toggleRec(r.name)} style={{
                    padding: "5px 10px", borderRadius: 7, fontSize: 10, cursor: "pointer",
                    fontWeight: sel ? 600 : 400,
                    border: sel ? "2px solid #059669" : "1.5px solid var(--border-color, #ddd)",
                    background: sel ? "#D1FAE5" : "transparent",
                    color: sel ? "#065F46" : "#888",
                  }}>
                    {(sel ? "✓ " : "") + r.name}
                  </button>
                );
              })}
            </div>
            {selR.map(r => (
              <div key={r.name} style={{ marginBottom: 6 }}>
                <div style={{ fontSize: 11, fontWeight: 600, marginBottom: 2 }}>{"📌 " + r.name + " — " + r.cost + "₽"}</div>
                <div style={{ fontSize: 10, color: "#777", paddingLeft: 10 }}>{r.items}</div>
              </div>
            ))}
          </div>

          <div style={cardStyle({ background: "#F0FDF4", border: "1.5px solid #BBF7D0" })}>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: 15, fontWeight: 700 }}>
              <span>{"💰 Итого"}</span>
              <span>{(baseTotal + recTotal).toLocaleString() + " ₽"}</span>
            </div>
          </div>
        </div>
      )}

      {/* ═══ RECIPES ═══ */}
      {view === "recipes" && (
        <div>
          <div style={cardStyle()}>
            <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 4 }}>{"📖 Рецепты с инструкциями"}</div>
            <p style={{ fontSize: 10, color: "#888", margin: 0 }}>Нажмите чтобы раскрыть</p>
          </div>
          {RECIPES.map(r => {
            const sel = (D.selRecipes || []).includes(r.name);
            const isOpen = openRec === r.name;
            return (
              <div key={r.name} style={cardStyle({ borderColor: sel ? "#059669" : "var(--border-color, #e8e8e8)" })}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: isOpen ? 8 : 0 }}>
                  <span onClick={() => setOpenRec(isOpen ? null : r.name)} style={{ fontSize: 13, fontWeight: 600, cursor: "pointer", flex: 1 }}>
                    {(isOpen ? "▾ " : "▸ ") + r.name}
                  </span>
                  <button onClick={() => toggleRec(r.name)} style={{
                    padding: "4px 10px", borderRadius: 6, fontSize: 10, border: "none", cursor: "pointer",
                    background: sel ? "#059669" : "var(--bg-secondary, #f3f3f3)",
                    color: sel ? "#fff" : "#888", fontWeight: 600,
                  }}>
                    {sel ? "✓ В списке" : "+ В список"}
                  </button>
                </div>
                {isOpen && (
                  <div>
                    <div style={{ fontSize: 10, color: "#888", marginBottom: 6 }}>{"Ингредиенты: " + r.items}</div>
                    <div style={{ fontSize: 11, fontWeight: 600, marginBottom: 4 }}>Как готовить:</div>
                    <div style={{
                      fontSize: 11, color: "#555", lineHeight: 1.6, whiteSpace: "pre-line",
                      padding: "8px 10px", background: "var(--bg-secondary, #fafafa)", borderRadius: 8,
                    }}>
                      {r.steps}
                    </div>
                    <div style={{ fontSize: 10, fontWeight: 600, marginTop: 6, color: "#888" }}>{"≈ " + r.cost + " ₽"}</div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* ═══ TIPS ═══ */}
      {view === "tips" && (
        <div>
          {[
            { e: "🏋️", t: "Зал: чередование", d: "Муж: Пн, Ср, Пт (20:00). Жена: Вт, Чт вечер, Сб день. Вс — восстановление." },
            { e: "💤", t: "Выходные: сон до 10", d: "Утренняя прогулка ~8:00 (муж). Удалёнка — жена встаёт в 7:50." },
            { e: "🍳", t: "Мил-преп 2р/нед", d: "Среда: жена готовит 2 блюда. Воскресенье: вместе 14-16. Пятница — заказ." },
            { e: "🛒", t: "Закупка: пятница", d: "Яндекс Лавка / Ozon Fresh / Евроспар. Список формируется автоматически." },
            { e: "💰", t: "43% на накопления", d: "Подушка 10%, квартира 15%, здоровье 5%, отпуск 5%, одежда 5%, косметика 3%. Начните с 20%." },
            { e: "❤️", t: "Время вдвоём 4р/нед", d: "Вт/Чт ужин, Пт вечер, Сб-Вс с собакой." },
            { e: "🇬🇧", t: "Английский", d: "Пн 21:00 + Сб 10:30. Жена готовит Пт 17:00. Пятничное кино на англ.!" },
            { e: "⚡", t: "Постепенно!", d: "Нед 1-2: зал + мил-преп. Нед 3: + английский. Нед 4: + курсы." },
          ].map((tip, i) => (
            <div key={i} style={cardStyle()}>
              <div style={{ fontSize: 12, fontWeight: 600, marginBottom: 3 }}>{tip.e + " " + tip.t}</div>
              <div style={{ fontSize: 11, color: "#666", lineHeight: 1.5 }}>{tip.d}</div>
            </div>
          ))}
        </div>
      )}

      <div style={{ textAlign: "center", marginTop: 16, padding: 8, fontSize: 9, color: "#aaa" }}>
        {"✨ Данные синхронизированы в облаке"}
      </div>
    </div>
  );
}

export default App;