import type { Lang } from "../components/LanguageProvider";

export type Localized = { en: string; ru: string; uk?: string };
export type Shot = { ru: string; en: string; uk: string };

export type Feature = {
  id: string;
  title: Localized;
  body: Localized;
  image?: Shot | string;
  caption?: Localized;
};

export type Project = {
  id: string;
  index: string;
  title: Localized;
  accent: Localized;
  nav: Localized;
  hook: Localized;
  role: Localized;
  year: string;
  tech: string[];
  glow: string;
  image: Shot | string;
  imageCaption: Localized;
  link: string;
  overview: { en: string[]; ru: string[]; uk?: string[] };
  features: Feature[];
  architecture: Localized;
  code: string;
  /** Hire narrative triad */
  problem: Localized;
  build: Localized;
  result: Localized;
};

export function shot(
  folder:
    | "orbital"
    | "eye-master"
    | "asema"
    | "foamcore"
    | "lead-desk"
    | "hire-desk"
    | "drift",
  name: string
): Shot {
  return {
    ru: `/showcase-images/${folder}/ru/${name}`,
    en: `/showcase-images/${folder}/en/${name}`,
    uk: `/showcase-images/${folder}/uk/${name}`,
  };
}

/** Public level cases — EN captures used for every language. */
export function shotEn(
  folder: "crowdplay" | "price-radar" | "middocs" | "pulse" | "freshrail" | "lotwire",
  name: string
): Shot {
  const src = `/showcase-images/${folder}/en/${name}`;
  return { ru: src, en: src, uk: src };
}

/**
 * Phone-weight variant of a capture: public/showcase-images/<f>/en/m/<name>.webp
 * (960px wide WebP, ~15× lighter than the 1440–1920px PNG). Phones decode
 * these instead of the full PNGs — dozens of full captures on /projects was
 * enough decoded bitmap memory to make iOS Safari kill the tab.
 */
export function mobileShot(src: string): string | null {
  const m = src.match(/^(\/showcase-images\/[^/]+\/en)\/([^/]+)\.(png|jpe?g)$/i);
  return m ? `${m[1]}/m/${m[2]}.webp` : null;
}

/** srcSet for a capture: 960w WebP for phones, original for desktop. */
export function shotSrcSet(src: string): string | undefined {
  const m = mobileShot(src);
  return m ? `${m} 960w, ${src} 1920w` : undefined;
}

/** English-first portfolio copy + EN screenshots (justrj.vercel.app). */
export function resolveShot(image: Shot | string, lang?: Lang): string {
  if (typeof image === "string") return image;
  if (lang && image[lang]) return image[lang];
  return image.en || image.uk || image.ru;
}

export function L(loc: Localized | undefined, lang?: Lang): string {
  if (!loc) return "";
  if (lang && loc[lang]) return loc[lang]!;
  return loc.en || loc.ru || loc.uk || "";
}

export function LList(
  block: { en: string[]; ru: string[]; uk?: string[] } | undefined,
  lang?: Lang
): string[] {
  if (!block) return [];
  if (lang && block[lang]?.length) return block[lang]!;
  return block.en || block.ru || block.uk || [];
}

export const projectsData: Project[] = [
  {
    id: "crowdplay",
    index: "00",
    title: { en: "Crowdplay", ru: "Crowdplay", uk: "Crowdplay" },
    accent: { en: "Live game shows", ru: "Живые игровые шоу", uk: "Живі ігрові шоу" },
    nav: { en: "Crowdplay", ru: "Crowdplay", uk: "Crowdplay" },
    hook: {
      en: "One host, thousands of thumbs. Every viewer plays the same second, and the leaderboard moves live. Load-tested to 10,000 concurrent viewers.",
      ru: "Один ведущий, тысячи игроков. Все жмут в одну секунду, лидерборд двигается вживую. Нагрузочный тест: 10 000 зрителей одновременно.",
      uk: "Один ведучий, тисячі гравців. Усі тиснуть в одну секунду, лідерборд рухається наживо. Навантажувальний тест: 10 000 глядачів одночасно.",
    },
    role: {
      en: "Product · Realtime live game",
      ru: "Продукт · realtime-игра в прямом эфире",
      uk: "Продукт · realtime-гра в прямому ефірі",
    },
    year: "2026",
    tech: ["Next.js", "Node", "WebSockets", "SQLite", "three.js", "Stripe (test)", "k6"],
    glow: "radial-gradient(ellipse 90% 75% at 48% 30%, rgba(212, 255, 58, 0.08) 0%, rgba(30, 20, 40, 0.04) 42%, transparent 72%)",
    image: shotEn("crowdplay", "hero-viewport.png"),
    imageCaption: {
      en: "Landing — one host, a million thumbs",
      ru: "Лендинг — один ведущий, миллион пальцев",
      uk: "Лендинг — один ведучий, мільйон пальців",
    },
    link: "https://crowdplay-zeta.vercel.app",
    problem: {
      en: "A live show where everyone plays at once means a traffic spike every few seconds, and a leaderboard that has to stay honest under it.",
      ru: "Живое шоу, где играют все сразу, — это пик трафика каждые несколько секунд и лидерборд, который должен оставаться честным под нагрузкой.",
      uk: "Живе шоу, де грають усі одразу, — це пік трафіку кожні кілька секунд і лідерборд, який має лишатися чесним під навантаженням.",
    },
    build: {
      en: "Node + ws with server-authoritative timing, a Fenwick tree for exact rank in every answer ack, a top-10 broadcast capped at 10×/s, SQLite in WAL mode with batched writes.",
      ru: "Node + ws, время считает сервер, дерево Фенвика даёт точное место в каждом ответе, топ-10 рассылается не чаще 10 раз в секунду, SQLite в WAL с пакетной записью.",
      uk: "Node + ws, час рахує сервер, дерево Фенвіка дає точне місце в кожній відповіді, топ-10 розсилається не частіше 10 разів на секунду, SQLite у WAL з пакетним записом.",
    },
    result: {
      en: "k6: 10,000 viewers, 50,000 of 50,000 answers acked, 0 socket errors, leaderboard p95 453 ms. Largest run: 18,000 viewers on one process.",
      ru: "k6: 10 000 зрителей, 50 000 из 50 000 ответов подтверждены, 0 ошибок сокетов, лидерборд p95 453 мс. Самый большой прогон: 18 000 зрителей на одном процессе.",
      uk: "k6: 10 000 глядачів, 50 000 із 50 000 відповідей підтверджено, 0 помилок сокетів, лідерборд p95 453 мс. Найбільший прогін: 18 000 глядачів на одному процесі.",
    },
    overview: {
      en: [
        "Three show formats: Last One Standing (reflex elimination, the fastest half go on), Crowd vs Host (the crowd votes to steer one runner past the host's walls) and The Million Button (let go and you are out).",
        "Around the shows: guest accounts with XP, streaks and achievements, a host console with QR join, and a rewards shop on Stripe Checkout in test mode only.",
      ],
      ru: [
        "Три формата шоу: «Последний выживший» (выбывание на реакцию, дальше идёт быстрейшая половина), «Толпа против ведущего» (толпа голосует и ведёт бегуна мимо стен ведущего) и «Кнопка за миллион» (отпустил — выбыл).",
        "Вокруг шоу: гостевые аккаунты с XP, сериями и достижениями, пульт ведущего с QR-входом и магазин наград на Stripe Checkout только в тестовом режиме.",
      ],
    },
    features: [
      {
        id: "hero",
        title: { en: "The live room", ru: "Живая комната", uk: "Жива кімната" },
        body: {
          en: "A public room runs on autopilot with simulated players marked (sim), so a visitor always lands in a game.",
          ru: "Публичная комната работает на автопилоте с симулированными игроками (sim), так что посетитель всегда попадает в игру.",
          uk: "Публічна кімната працює на автопілоті з симульованими гравцями (sim), тож відвідувач завжди потрапляє в гру.",
        },
        image: shotEn("crowdplay", "hero-viewport.png"),
        caption: { en: "Landing", ru: "Лендинг", uk: "Лендинг" },
      },
      {
        id: "survive",
        title: { en: "Last One Standing", ru: "Последний выживший", uk: "Останній, хто вистояв" },
        body: {
          en: "A thousand in, half go dark every stage. Early, wrong or late is out; the server stamps every tap.",
          ru: "Тысяча на старте, половина гаснет каждый этап. Рано, неверно или поздно — выбыл; каждое нажатие отмечает сервер.",
          uk: "Тисяча на старті, половина гасне щоетапу. Зарано, неправильно чи запізно — вибув; кожне натискання позначає сервер.",
        },
        image: shotEn("crowdplay", "survive-viewport.png"),
        caption: { en: "Elimination arena", ru: "Арена выбывания", uk: "Арена вибування" },
      },
      {
        id: "crowd",
        title: { en: "Crowd vs Host", ru: "Толпа против ведущего", uk: "Натовп проти ведучого" },
        body: {
          en: "Every viewer votes left, stay or right on each beat; the plurality move steers one runner past the host's walls.",
          ru: "Каждый зритель голосует влево, прямо или вправо на каждый такт; ход большинства ведёт бегуна мимо стен ведущего.",
          uk: "Кожен глядач голосує ліворуч, прямо чи праворуч на кожен такт; хід більшості веде бігуна повз стіни ведучого.",
        },
        image: shotEn("crowdplay", "crowd-viewport.png"),
        caption: { en: "Everyone steers one runner", ru: "Все ведут одного бегуна", uk: "Усі ведуть одного бігуна" },
      },
      {
        id: "hold",
        title: { en: "The Million Button", ru: "Кнопка за миллион", uk: "Кнопка за мільйон" },
        body: {
          en: "Press and hold. Bait buttons, fake countdowns and an earthquake try to make you let go. Last finger wins.",
          ru: "Зажми и держи. Кнопки-приманки, фальшивые отсчёты и землетрясение пытаются заставить отпустить. Побеждает последний палец.",
          uk: "Затисни й тримай. Кнопки-приманки, фальшиві відліки та землетрус намагаються змусити відпустити. Перемагає останній палець.",
        },
        image: shotEn("crowdplay", "hold-viewport.png"),
        caption: { en: "Last finger wins", ru: "Побеждает последний палец", uk: "Перемагає останній палець" },
      },
      {
        id: "play",
        title: { en: "Play screen", ru: "Экран игры", uk: "Екран гри" },
        body: {
          en: "Pick a game, play with the room, and watch the live top-10 update as answers land.",
          ru: "Выбери игру, играй с комнатой и смотри, как живой топ-10 обновляется по мере ответов.",
          uk: "Обери гру, грай із кімнатою й дивись, як живий топ-10 оновлюється з кожною відповіддю.",
        },
        image: shotEn("crowdplay", "play-viewport.png"),
        caption: { en: "Game picker + live leaderboard", ru: "Выбор игры + живой лидерборд", uk: "Вибір гри + живий лідерборд" },
      },
      {
        id: "build",
        title: { en: "Measured, not promised", ru: "Измерено, а не обещано", uk: "Виміряно, а не обіцяно" },
        body: {
          en: "Every number on the site comes from committed k6 and Playwright runs, with the method next to it.",
          ru: "Каждая цифра на сайте взята из закоммиченных прогонов k6 и Playwright, рядом описан метод.",
          uk: "Кожна цифра на сайті взята із закомічених прогонів k6 і Playwright, поруч описано метод.",
        },
        image: shotEn("crowdplay", "build-viewport.png"),
        caption: { en: "Build notes", ru: "Как это сделано", uk: "Як це зроблено" },
      },
    ],
    architecture: {
      en: "Next.js 16 on Vercel + one long-lived Node 22 process on Render (ws, node:sqlite, Stripe SDK). Leaderboard frames are fanned out on a fixed tick with a 50k frames/s budget.",
      ru: "Next.js 16 на Vercel + один долгоживущий процесс Node 22 на Render (ws, node:sqlite, Stripe SDK). Кадры лидерборда рассылаются по фиксированному тику с бюджетом 50 тыс. кадров/с.",
    },
    code: `// one tick, every viewer
answer → fenwick.rank() → ack(rank)
tick(100ms) → broadcast(top10)`,
  },
  {
    id: "price_radar",
    index: "01",
    title: { en: "Price Radar", ru: "Ценовой радар", uk: "Ціновий радар" },
    accent: { en: "Marketplace tracker", ru: "Трекер цен", uk: "Трекер цін" },
    nav: { en: "Price Radar", ru: "Ценовой радар", uk: "Ціновий радар" },
    hook: {
      en: "Paste a product URL. The radar scrapes the live price, stores history, and pings you when it drops below your floor.",
      ru: "Вставь ссылку на товар. Радар снимает цену со страницы, пишет историю и сигналит, когда она падает ниже порога.",
      uk: "Встав посилання на товар. Радар знімає ціну зі сторінки, пише історію і сигналить, коли вона падає нижче порога.",
    },
    role: {
      en: "Product · Price watch",
      ru: "Продукт · слежение за ценой",
      uk: "Продукт · стеження за ціною",
    },
    year: "2026",
    tech: ["Node", "Playwright", "Prisma", "PostgreSQL", "React", "Vite"],
    glow: "radial-gradient(ellipse 90% 75% at 48% 30%, rgba(34, 197, 94, 0.07) 0%, rgba(24, 24, 18, 0.04) 42%, transparent 72%)",
    image: shotEn("price-radar", "dashboard-viewport.png"),
    imageCaption: {
      en: "Home — paste a URL, set a floor, watch the board",
      ru: "Главная — ссылка, порог, доска товаров",
      uk: "Головна — посилання, поріг, дошка товарів",
    },
    link: "https://price-tracker-psi-red.vercel.app",
    problem: {
      en: "Prices move while you are away. Refreshing marketplace tabs is not a system.",
      ru: "Цены двигаются, пока ты не смотришь. Обновлять вкладки магазина — это не система.",
      uk: "Ціни рухаються, поки ти не дивишся. Оновлювати вкладки магазину — це не система.",
    },
    build: {
      en: "Universal extractor (JSON-LD / Open Graph / heuristics) with a Playwright fallback, hourly cron, Postgres history, email + Web Push.",
      ru: "Универсальный парсер (JSON-LD / Open Graph / эвристика) + Playwright, часовой cron, история в Postgres, email и Web Push.",
      uk: "Універсальний парсер (JSON-LD / Open Graph / евристика) + Playwright, годинний cron, історія в Postgres, email і Web Push.",
    },
    result: {
      en: "A live watchboard: three tracked books, a floor per card, and a history chart on the product page.",
      ru: "Живая доска: три книги на радаре, порог на карточке и график истории на странице товара.",
      uk: "Жива дошка: три книги на радарі, поріг на картці і графік історії на сторінці товару.",
    },
    overview: {
      en: [
        "Not a shop clone — a watch. Paste a link, the extractor reads the page, cron re-checks every hour.",
        "When the price crosses your floor, email and browser push fire. History stays in Postgres.",
      ],
      ru: [
        "Не клон магазина — радар. Вставил ссылку, парсер прочитал страницу, cron перепроверяет каждый час.",
        "Если цена пробила порог — уходит email и браузерный push. История лежит в Postgres.",
      ],
    },
    features: [
      {
        id: "hero",
        title: { en: "Radar home", ru: "Главный экран", uk: "Головний екран" },
        body: {
          en: "Headline, URL field, price floor, notify email — one strip to start watching.",
          ru: "Заголовок, ссылка, порог цены, email — одна полоса, чтобы начать следить.",
          uk: "Заголовок, посилання, поріг ціни, email — одна смуга, щоб почати стежити.",
        },
        image: shotEn("price-radar", "dashboard-viewport.png"),
        caption: { en: "Home — watch setup", ru: "Главная — постановка на радар", uk: "Головна — постановка на радар" },
      },
      {
        id: "form",
        title: { en: "Add a product", ru: "Добавить товар", uk: "Додати товар" },
        body: {
          en: "Paste the marketplace URL, set a floor, leave an email. Watch starts the first scrape immediately.",
          ru: "Вставь ссылку, поставь порог, оставь email. Watch сразу бьёт в парсер.",
          uk: "Встав посилання, постав поріг, залиш email. Watch одразу б'є в парсер.",
        },
        image: shotEn("price-radar", "form-viewport.png"),
        caption: { en: "URL, floor, notify", ru: "Ссылка, порог, уведомление", uk: "Посилання, поріг, сповіщення" },
      },
      {
        id: "board",
        title: { en: "Tracked board", ru: "Доска товаров", uk: "Дошка товарів" },
        body: {
          en: "Live cards with cover, current price, floor and last check. The ticker at the top moves with the same data.",
          ru: "Живые карточки: обложка, текущая цена, порог и последняя проверка. Тикер сверху берёт те же данные.",
          uk: "Живі картки: обкладинка, поточна ціна, поріг і остання перевірка. Тікер зверху бере ті самі дані.",
        },
        image: shotEn("price-radar", "board-viewport.png"),
        caption: { en: "Watchboard", ru: "Доска слежения", uk: "Дошка стеження" },
      },
      {
        id: "history",
        title: { en: "Price history", ru: "История цены", uk: "Історія ціни" },
        body: {
          en: "Product page with status, all-time low, last scrape and a chart. Check-now hits the extractor without waiting for cron.",
          ru: "Страница товара: статус, минимум, последняя проверка и график. «Проверить сейчас» бьёт в парсер, не дожидаясь cron.",
          uk: "Сторінка товару: статус, мінімум, остання перевірка і графік. «Перевірити зараз» б'є в парсер, не чекаючи cron.",
        },
        image: shotEn("price-radar", "detail-viewport.png"),
        caption: { en: "History chart", ru: "График истории", uk: "Графік історії" },
      },
      {
        id: "chart",
        title: { en: "Tick chart", ru: "График тиков", uk: "Графік тіків" },
        body: {
          en: "Every scrape is a tick. The dashed line is your floor. Check now if you do not want to wait for the hour.",
          ru: "Каждая проверка — тик. Пунктир — твой порог. Check now, если не хочешь ждать час.",
          uk: "Кожна перевірка — тік. Пунктир — твій поріг. Check now, якщо не хочеш чекати годину.",
        },
        image: shotEn("price-radar", "chart-viewport.png"),
        caption: { en: "Floor vs live price", ru: "Порог против живой цены", uk: "Поріг проти живої ціни" },
      },
    ],
    architecture: {
      en: "Vite dashboard + Express API. Prisma/Postgres for products and ticks. Playwright only when HTML has no price. GitHub Action hits /api/scrape/run-now hourly in prod.",
      ru: "Vite-дашборд + Express API. Prisma/Postgres — товары и тики. Playwright — только если в HTML нет цены. В проде GitHub Action раз в час бьёт в /api/scrape/run-now.",
    },
    code: `// url → extract → tick → alert if below floor
watch.add(url) → scrape.price() → alert.ifDropped()`,
  },
  {
    id: "lotwire",
    index: "04",
    title: { en: "Lotwire", ru: "Lotwire", uk: "Lotwire" },
    accent: { en: "Live promo wire", ru: "Живая лента промокодов", uk: "Жива стрічка промокодів" },
    nav: { en: "Lotwire", ru: "Lotwire", uk: "Lotwire" },
    hook: {
      en: "A live wire of heavy promo codes. Photos, the code, the price before and after, and a full-screen pull when you want a random drop.",
      ru: "Живая лента тяжёлых промокодов. Фото, код, цена до и после, и полноэкранный розыгрыш, если хочешь случайный дроп.",
      uk: "Жива стрічка важких промокодів. Фото, код, ціна до і після, і повноекранний розіграш, якщо хочеш випадковий дроп.",
    },
    role: { en: "Product · Deals radar", ru: "Продукт · радар сделок", uk: "Продукт · радар угод" },
    year: "2026",
    tech: ["Next.js", "Three.js", "Framer Motion"],
    glow: "radial-gradient(ellipse 90% 75% at 48% 30%, rgba(198, 255, 0, 0.08) 0%, rgba(20, 8, 40, 0.05) 42%, transparent 72%)",
    image: shotEn("lotwire", "home.jpg"),
    imageCaption: {
      en: "Home — promo codes, heavy drops, live",
      ru: "Главная — промокоды, крупные дропы, вживую",
      uk: "Головна — промокоди, великі дропи, наживо",
    },
    link: "https://lotwire-v2.vercel.app",
    problem: {
      en: "Coupon blogs are a pile of expired dollars-off. The useful drop is a real code, on a real product, with a photo and a deadline.",
      ru: "Купонные блоги — куча протухших скидок на доллар. Нужный дроп — живой код, живой товар, фото и срок.",
      uk: "Купонні блоги — купа прострочених знижок на долар. Потрібний дроп — живий код, живий товар, фото і строк.",
    },
    build: {
      en: "Next.js harvests public deal feeds on a schedule, keeps codes on the card, and sends Try your luck to its own page: a full-screen pull that lands on a real product.",
      ru: "Next.js собирает публичные ленты по расписанию, держит код на карточке и уводит Try your luck на отдельную страницу: полноэкранный розыгрыш, который падает на живой товар.",
      uk: "Next.js збирає публічні стрічки за розкладом, тримає код на картці і веде Try your luck на окрему сторінку: повноекранний розіграш, який падає на живий товар.",
    },
    result: {
      en: "The wire opens on promo codes. Luck is /luck, not a spinning thumbnail on the homepage.",
      ru: "Лента открывается на промокодах. Удача — это /luck, не крутящаяся миниатюра на главной.",
      uk: "Стрічка відкривається на промокодах. Удача — це /luck, не мініатюра, що крутиться на головній.",
    },
    overview: {
      en: [
        "Cards carry a photo, a glowing code, price before and after, and the dollars off.",
        "Pull the lever on /luck and the page flies through the live products until one code stops in front of you.",
      ],
      ru: [
        "На карточке фото, светящийся код, цена до и после и сколько минус.",
        "На /luck дёргаешь рычаг — страница летит сквозь живые товары, пока один код не останавливается перед тобой.",
      ],
    },
    features: [
      {
        id: "home",
        title: { en: "The wire", ru: "Лента", uk: "Стрічка" },
        body: {
          en: "Promo codes first. The ring around the hero is made of products that are actually on the wire.",
          ru: "Сначала промокоды. Кольцо вокруг первого экрана собрано из товаров, которые сейчас на ленте.",
          uk: "Спочатку промокоди. Кільце навколо першого екрана зібране з товарів, які зараз на стрічці.",
        },
        image: shotEn("lotwire", "home.jpg"),
        caption: { en: "Promo codes. Heavy drops. Live.", ru: "Промокоды. Крупные дропы. Вживую.", uk: "Промокоди. Великі дропи. Наживо." },
      },
      {
        id: "luck",
        title: { en: "Try your luck", ru: "Испытай удачу", uk: "Випробуй удачу" },
        body: {
          en: "Its own page. Pull the lever and the whole screen is the draw, then the winning product and its code.",
          ru: "Отдельная страница. Дёргаешь рычаг — весь экран это розыгрыш, потом выигрышный товар и его код.",
          uk: "Окрема сторінка. Смикаєш важіль — весь екран це розіграш, потім виграшний товар і його код.",
        },
        image: shotEn("lotwire", "luck.jpg"),
        caption: { en: "/luck", ru: "/luck", uk: "/luck" },
      },
    ],
    architecture: {
      en: "Next.js on Vercel. Deal harvest on a cron, cards rendered from the live list, /luck as its own route.",
      ru: "Next.js на Vercel. Сбор сделок по cron, карточки из живого списка, /luck отдельным маршрутом.",
    },
    code: `// feed → card with a code → /luck pulls one
harvest() → deals.filter(code) → luck.pull()`,
  },
  {
    id: "middocs",
    index: "03",
    title: { en: "Middocs", ru: "Middocs", uk: "Middocs" },
    accent: { en: "Realtime documents", ru: "Документы в реальном времени", uk: "Документи в реальному часі" },
    nav: { en: "Middocs", ru: "Middocs", uk: "Middocs" },
    hook: {
      en: "A mini Google Docs: two people type in the same file, cursors stay live, the CRDT does not fight itself.",
      ru: "Мини-Google Docs: двое пишут в одном файле, курсоры живые, CRDT не конфликтует сам с собой.",
      uk: "Міні-Google Docs: двоє пишуть в одному файлі, курсори живі, CRDT не конфліктує сам із собою.",
    },
    role: {
      en: "Product · Collaborative editor",
      ru: "Продукт · совместный редактор",
      uk: "Продукт · спільний редактор",
    },
    year: "2026",
    tech: ["React", "Yjs", "Quill", "Socket.io", "Redis", "PostgreSQL", "Docker"],
    glow: "radial-gradient(ellipse 90% 75% at 48% 30%, rgba(124, 58, 237, 0.08) 0%, rgba(30, 27, 75, 0.04) 42%, transparent 72%)",
    image: shotEn("middocs", "collab-maya-viewport.png"),
    imageCaption: {
      en: "Two accounts, one doc — Maya and Alex live",
      ru: "Два аккаунта, один документ — Maya и Alex вживую",
      uk: "Два акаунти, один документ — Maya і Alex наживо",
    },
    link: "https://middocs.vercel.app",
    problem: {
      en: "Realtime docs usually mean “one server, pray it holds”. Two instances and the document splits.",
      ru: "Realtime-дока обычно = один сервер и молитва. Два инстанса — документ расходится.",
      uk: "Realtime-дока зазвичай = один сервер і молитва. Два інстанси — документ розходиться.",
    },
    build: {
      en: "Yjs CRDT + Quill + Socket.io. Redis adapter for rooms, a separate Yjs bus between Node processes, Postgres for the document bytes.",
      ru: "Yjs CRDT + Quill + Socket.io. Redis-адаптер для комнат, отдельная Yjs-шина между процессами Node, Postgres для байтов документа.",
      uk: "Yjs CRDT + Quill + Socket.io. Redis-адаптер для кімнат, окрема Yjs-шина між процесами Node, Postgres для байтів документа.",
    },
    result: {
      en: "Created two accounts. Opened the same /doc/:id. Both typed. Avatars, highlights and the paragraph stayed one Y.Doc.",
      ru: "Создал два аккаунта. Открыл один /doc/:id. Оба печатали. Аватары, подсветка и абзац — один Y.Doc.",
      uk: "Створив два акаунти. Відкрив один /doc/:id. Обидва друкували. Аватари, підсвітка і абзац — один Y.Doc.",
    },
    overview: {
      en: [
        "Auth is JWT. The editor is Quill bound to Yjs. Presence cursors ride the same room.",
        "Docker Compose runs Postgres, Redis, nginx and two Node backends so collab is not a single-process trick.",
      ],
      ru: [
        "Авторизация — JWT. Редактор — Quill на Yjs. Чужие курсоры едут в той же комнате.",
        "Docker Compose поднимает Postgres, Redis, nginx и два Node-бэкенда — коллаб не трюк одного процесса.",
      ],
    },
    features: [
      {
        id: "login",
        title: { en: "Sign in", ru: "Вход", uk: "Вхід" },
        body: {
          en: "Email and password to pick the document back up. Same gate for every editor in the room.",
          ru: "Почта и пароль, чтобы вернуться в документ. Один шлюз для всех, кто пишет в комнате.",
          uk: "Пошта і пароль, щоб повернутись у документ. Один шлюз для всіх, хто пише в кімнаті.",
        },
        image: shotEn("middocs", "login-viewport.png"),
        caption: { en: "Login card", ru: "Карточка входа", uk: "Картка входу" },
      },
      {
        id: "register",
        title: { en: "Create account", ru: "Регистрация", uk: "Реєстрація" },
        body: {
          en: "Name as it should appear in the doc, email, password. Then the same collab session as everyone else.",
          ru: "Имя как в документе, почта, пароль. Дальше — та же сессия, что у остальных.",
          uk: "Ім'я як у документі, пошта, пароль. Далі — та сама сесія, що в інших.",
        },
        image: shotEn("middocs", "register-viewport.png"),
        caption: { en: "Register card", ru: "Карточка регистрации", uk: "Картка реєстрації" },
      },
      {
        id: "dashboard",
        title: { en: "Document board", ru: "Доска документов", uk: "Дошка документів" },
        body: {
          en: "New doc, encrypted doc, or open Launch brief. Maya’s dashboard after the shared file exists.",
          ru: "Новый документ, зашифрованный, или открыть Launch brief. Дашборд Maya после общего файла.",
          uk: "Новий документ, зашифрований, або відкрити Launch brief. Дашборд Maya після спільного файлу.",
        },
        image: shotEn("middocs", "dashboard-viewport.png"),
        caption: { en: "My documents", ru: "Мои документы", uk: "Мої документи" },
      },
      {
        id: "editor",
        title: { en: "Live editor", ru: "Живой редактор", uk: "Живий редактор" },
        body: {
          en: "Quill bound to Yjs. Title is shared. Online pill is green when the socket holds.",
          ru: "Quill на Yjs. Заголовок общий. Online зелёный, пока сокет живой.",
          uk: "Quill на Yjs. Заголовок спільний. Online зелений, поки сокет живий.",
        },
        image: shotEn("middocs", "editor-viewport.png"),
        caption: { en: "Launch brief", ru: "Launch brief", uk: "Launch brief" },
      },
      {
        id: "collab-maya",
        title: { en: "Maya’s session", ru: "Сессия Maya", uk: "Сесія Maya" },
        body: {
          en: "Account A. MC in the bar. Alex’s paragraph is already in the file — same room, not a copy.",
          ru: "Аккаунт A. MC в баре. Абзац Alex уже в файле — та же комната, не копия.",
          uk: "Акаунт A. MC у барі. Абзац Alex уже у файлі — та сама кімната, не копія.",
        },
        image: shotEn("middocs", "collab-maya-viewport.png"),
        caption: { en: "Maya Chen · live", ru: "Maya Chen · вживую", uk: "Maya Chen · наживо" },
      },
      {
        id: "collab-alex",
        title: { en: "Alex’s session", ru: "Сессия Alex", uk: "Сесія Alex" },
        body: {
          en: "Account B. AR in the bar. Maya’s highlight and Alex’s highlight on the same Y.Doc.",
          ru: "Аккаунт B. AR в баре. Подсветка Maya и подсветка Alex на одном Y.Doc.",
          uk: "Акаунт B. AR у барі. Підсвітка Maya і підсвітка Alex на одному Y.Doc.",
        },
        image: shotEn("middocs", "collab-alex-viewport.png"),
        caption: { en: "Alex Rivera · live", ru: "Alex Rivera · вживую", uk: "Alex Rivera · наживо" },
      },
      {
        id: "comments",
        title: { en: "Comments", ru: "Комментарии", uk: "Коментарі" },
        body: {
          en: "Select a range, leave a note. The thread rides Yjs relative positions so it does not drift off the sentence.",
          ru: "Выдели фрагмент, оставь заметку. Тред сидит на Yjs relative positions — не съезжает с предложения.",
          uk: "Виділи фрагмент, залиш нотатку. Тред сидить на Yjs relative positions — не з'їжджає з речення.",
        },
        image: shotEn("middocs", "comments-viewport.png"),
        caption: { en: "Comments rail", ru: "Панель комментариев", uk: "Панель коментарів" },
      },
    ],
    architecture: {
      en: "React/Vite SPA + two Node backends. Socket.io redis-adapter for emits, custom yjs-bus for CRDT updates, Postgres for users and document_state.",
      ru: "React/Vite SPA + два Node-бэкенда. Socket.io redis-adapter для emit, своя yjs-bus для CRDT, Postgres для users и document_state.",
    },
    code: `// two backends, one Y.Doc
join(room) → yjs.sync() → persist.toPostgres()`,
  },
  {
    id: "pulse",
    index: "02",
    title: { en: "Pulse", ru: "Pulse", uk: "Pulse" },
    accent: { en: "Windows instrument", ru: "Windows-инструмент", uk: "Windows-інструмент" },
    nav: { en: "Pulse", ru: "Pulse", uk: "Pulse" },
    hook: {
      en: "A live map of what this machine is saying to the network. Packets as impulses. Destinations as somata. Free Windows installer.",
      ru: "Живая карта того, что машина говорит сети. Пакеты как импульсы. Адреса как сомы. Бесплатный установщик под Windows.",
      uk: "Жива карта того, що машина каже мережі. Пакети як імпульси. Адреси як соми. Безкоштовний інсталятор під Windows.",
    },
    role: {
      en: "Product · Live network",
      ru: "Продукт · живая сеть",
      uk: "Продукт · жива мережа",
    },
    year: "2026",
    tech: ["Electron", "Npcap", "Next.js", "GSAP", "TypeScript"],
    glow: "radial-gradient(ellipse 90% 75% at 48% 30%, rgba(186, 255, 41, 0.08) 0%, rgba(6, 7, 10, 0.05) 42%, transparent 72%)",
    image: shotEn("pulse", "hero-viewport.png"),
    imageCaption: {
      en: "Download plate — Windows installer",
      ru: "Плита скачивания — установщик Windows",
      uk: "Плита завантаження — інсталятор Windows",
    },
    link: "https://pulse-beryl-one.vercel.app",
    problem: {
      en: "netstat is a table. The machine is already a nervous system. Nobody draws the wires as they fire.",
      ru: "netstat — это таблица. Машина уже нервная система. Никто не рисует провода в момент выстрела.",
      uk: "netstat — це таблиця. Машина вже нервова система. Ніхто не малює дроти в момент пострілу.",
    },
    build: {
      en: "Electron + Npcap TCP off the wire, OS connection table, reverse DNS. Click a soma to cut it at the OS — firewall, RST, blackhole route.",
      ru: "Electron + Npcap TCP с провода, таблица соединений ОС, reverse DNS. Клик по соме режет на уровне ОС — файрвол, RST, blackhole.",
      uk: "Electron + Npcap TCP з дроту, таблиця з’єднань ОС, reverse DNS. Клік по сомі ріже на рівні ОС — фаєрвол, RST, blackhole.",
    },
    result: {
      en: "A free Windows instrument: live neurons, optional admin for process paths, installer on the site.",
      ru: "Бесплатный Windows-инструмент: живые нейроны, админ по желанию для путей процессов, установщик на сайте.",
      uk: "Безкоштовний Windows-інструмент: живі нейрони, адмін за бажанням для шляхів процесів, інсталятор на сайті.",
    },
    overview: {
      en: [
        "The public page is the download plate. The app is the map: real TCP, named destinations, a switch that actually drops the socket.",
        "SmartScreen will warn — unsigned. Npcap for impulses. Administrator is optional.",
      ],
      ru: [
        "Публичная страница — плита скачивания. Приложение — карта: живой TCP, имена адресов, тумблер, который реально роняет сокет.",
        "SmartScreen предупредит — файл без подписи. Npcap для импульсов. Админ — по желанию.",
      ],
    },
    features: [
      {
        id: "signal",
        title: { en: "Plate", ru: "Плита", uk: "Плита" },
        body: {
          en: "Get the installer. Windows 10/11, free, no account. SHA-256 on the page.",
          ru: "Скачай установщик. Windows 10/11, бесплатно, без аккаунта. SHA-256 на странице.",
          uk: "Завантаж інсталятор. Windows 10/11, безкоштовно, без акаунта. SHA-256 на сторінці.",
        },
        image: shotEn("pulse", "hero-viewport.png"),
        caption: { en: "Pulse — Windows", ru: "Pulse — Windows", uk: "Pulse — Windows" },
      },
      {
        id: "trace",
        title: { en: "Wire", ru: "Провод", uk: "Дріт" },
        body: {
          en: "Packets off Npcap. Connection table from Windows. Names from reverse DNS. The browser cannot see this.",
          ru: "Пакеты с Npcap. Таблица соединений из Windows. Имена из reverse DNS. Браузер этого не видит.",
          uk: "Пакети з Npcap. Таблиця з’єднань з Windows. Імена з reverse DNS. Браузер цього не бачить.",
        },
        image: shotEn("pulse", "trace-viewport.png"),
        caption: { en: "Wire / Cut / Stay", ru: "Провод / Обрыв / Держит", uk: "Дріт / Обрив / Тримає" },
      },
      {
        id: "compare",
        title: { en: "Installer", ru: "Установщик", uk: "Інсталятор" },
        body: {
          en: "Pulse-Setup-0.1.0.exe. One plate. GitHub Releases behind the button.",
          ru: "Pulse-Setup-0.1.0.exe. Одна плита. За кнопкой — GitHub Releases.",
          uk: "Pulse-Setup-0.1.0.exe. Одна плита. За кнопкою — GitHub Releases.",
        },
        image: shotEn("pulse", "compare-viewport.png"),
        caption: { en: "Get the installer", ru: "Скачать установщик", uk: "Завантажити інсталятор" },
      },
      {
        id: "diagnosis",
        title: { en: "Windows", ru: "Windows", uk: "Windows" },
        body: {
          en: "SmartScreen, Npcap, UAC, antivirus — written on the page so nobody thinks the file is silent malware.",
          ru: "SmartScreen, Npcap, UAC, антивирус — на странице, чтобы никто не принял файл за тихий вирус.",
          uk: "SmartScreen, Npcap, UAC, антивірус — на сторінці, щоб ніхто не сприйняв файл за тихий вірус.",
        },
        image: shotEn("pulse", "diagnosis-viewport.png"),
        caption: { en: "Windows will ask", ru: "Windows спросит", uk: "Windows запитає" },
      },
      {
        id: "readout",
        title: { en: "Source", ru: "Исходники", uk: "Вихідники" },
        body: {
          en: "GitHub is public. The site is the plate. The map lives in the app.",
          ru: "GitHub открыт. Сайт — плита. Карта живёт в приложении.",
          uk: "GitHub відкритий. Сайт — плита. Карта живе в застосунку.",
        },
        image: shotEn("pulse", "readout-viewport.png"),
        caption: { en: "Source on GitHub", ru: "Исходники на GitHub", uk: "Вихідники на GitHub" },
      },
      {
        id: "monitor",
        title: { en: "Board", ru: "Плата", uk: "Плата" },
        body: {
          en: "Etched traces from this machine to the network. Packets travel the copper.",
          ru: "Травление: от этой машины в сеть. Пакеты идут по меди.",
          uk: "Травлення: від цієї машини в мережу. Пакети йдуть міддю.",
        },
        image: shotEn("pulse", "monitor-viewport.png"),
        caption: { en: "Device side → network side", ru: "Машина → сеть", uk: "Машина → мережа" },
      },
    ],
    architecture: {
      en: "Next.js site as the download plate. Electron shell with Npcap capture, systeminformation, and OS-level isolate (firewall + SetTcpEntry + blackhole).",
      ru: "Сайт на Next.js — плита скачивания. Electron с Npcap, systeminformation и обрывом на уровне ОС (файрвол + SetTcpEntry + blackhole).",
    },
    code: `// the site is the plate; the app is the map
/download → GitHub Release → Pulse-Setup.exe`,
  },
  {
    id: "freshrail",
    index: "04",
    title: { en: "Freshrail", ru: "Freshrail", uk: "Freshrail" },
    accent: { en: "Morning shelf", ru: "Утренняя полка", uk: "Ранкова полиця" },
    nav: { en: "Freshrail", ru: "Freshrail", uk: "Freshrail" },
    hook: {
      en: "A live shelf of remote roles. The hunt reads the boards, scores each posting, and keeps the morning to what is still worth opening.",
      ru: "Живая полка remote-вакансий. Охота читает доски, ставит оценку и оставляет на утро только то, что ещё стоит открыть.",
      uk: "Жива полиця remote-вакансій. Полювання читає дошки, ставить оцінку і лишає на ранок лише те, що ще варто відкрити.",
    },
    role: {
      en: "Product · Job shelf",
      ru: "Продукт · полка вакансий",
      uk: "Продукт · полиця вакансій",
    },
    year: "2026",
    tech: ["Next.js", "TypeScript", "GSAP"],
    glow: "radial-gradient(ellipse 90% 75% at 48% 30%, rgba(143, 29, 50, 0.12) 0%, rgba(20, 8, 12, 0.05) 42%, transparent 72%)",
    image: shotEn("freshrail", "hero-viewport.png"),
    imageCaption: {
      en: "Morning shelf — IT, remote US, hunt running",
      ru: "Утренняя полка — IT, remote US, охота идёт",
      uk: "Ранкова полиця — IT, remote US, полювання йде",
    },
    link: "https://freshrail-pi.vercel.app",
    problem: {
      en: "Ten job boards are not a morning. Most rows are the wrong country, the wrong title, or already stale.",
      ru: "Десять досок — это не утро. Большая часть строк — не та страна, не та роль или уже протухла.",
      uk: "Десять дошок — це не ранок. Більшість рядків — не та країна, не та роль або вже протухла.",
    },
    build: {
      en: "Next.js harvest across aggregators and ATS boards, a fit score, three profiles. The shelf is written back into the repo, so a closed laptop does not wipe it.",
      ru: "Next.js снимает агрегаторы и ATS-доски, считает fit и держит три профиля. Полка пишется обратно в репозиторий — закрытый ноутбук её не стирает.",
      uk: "Next.js знімає агрегатори й ATS-дошки, рахує fit і тримає три профілі. Полиця пишеться назад у репозиторій — закритий ноутбук її не стирає.",
    },
    result: {
      en: "One URL, three shelves. IT keeps a hot rail at 82+ and a sendable band under it. Online and Medical run the same cards with their own gates.",
      ru: "Один URL, три полки. В IT горячая рейка от 82, ниже — sendable. Online и Medical — те же карточки, свои ворота.",
      uk: "Один URL, три полиці. В IT гаряча рейка від 82, нижче — sendable. Online і Medical — ті самі картки, свої ворота.",
    },
    overview: {
      en: [
        "The page is the shelf. Parse starts the hunt. For you is only 82+. Solid 70–81 and sendable 52–69 sit one tab over.",
        "Online is remote work that does not ask for a degree. Medical is desk and admin healthcare ops. Each profile has its own file.",
      ],
      ru: [
        "Страница и есть полка. Parse запускает охоту. For you — только 82+. Solid 70–81 и sendable 52–69 лежат на соседней вкладке.",
        "Online — remote без требования диплома. Medical — стол и админка в healthcare. У каждого профиля свой файл.",
      ],
      uk: [
        "Сторінка і є полиця. Parse запускає полювання. For you — лише 82+. Solid 70–81 і sendable 52–69 лежать на сусідній вкладці.",
        "Online — remote без вимоги диплома. Medical — стіл і адмінка в healthcare. У кожного профілю свій файл.",
      ],
    },
    features: [
      {
        id: "hero",
        title: { en: "Morning shelf", ru: "Утренняя полка", uk: "Ранкова полиця" },
        body: {
          en: "IT profile, remote US. The hunt can already be running when the page opens.",
          ru: "Профиль IT, remote US. Охота может уже идти, когда страница открылась.",
          uk: "Профіль IT, remote US. Полювання може вже йти, коли сторінка відкрилась.",
        },
        image: shotEn("freshrail", "hero-viewport.png"),
        caption: { en: "Morning shelf", ru: "Утренняя полка", uk: "Ранкова полиця" },
      },
      {
        id: "stats",
        title: { en: "Live counts", ru: "Живые счётчики", uk: "Живі лічильники" },
        body: {
          en: "For you, on shelf, archived, and whether the hunt is moving. The whole board sits under the same strip.",
          ru: "For you, на полке, в архиве и идёт ли охота. Вся доска — под той же полосой.",
          uk: "For you, на полиці, в архіві і чи йде полювання. Уся дошка — під тією ж смугою.",
        },
        image: shotEn("freshrail", "stats-viewport.png"),
        caption: { en: "Counts and the shelf", ru: "Счётчики и полка", uk: "Лічильники і полиця" },
      },
      {
        id: "shelf",
        title: { en: "The board", ru: "Доска", uk: "Дошка" },
        body: {
          en: "Company, title, fit, pay, age, and why the row was kept. One tap opens Apply and files the card.",
          ru: "Компания, роль, fit, оплата, возраст и почему строку оставили. Один тап открывает Apply и убирает карточку в архив.",
          uk: "Компанія, роль, fit, оплата, вік і чому рядок лишили. Один тап відкриває Apply і прибирає картку в архів.",
        },
        image: shotEn("freshrail", "shelf-viewport.png"),
        caption: { en: "Whole shelf", ru: "Вся полка", uk: "Уся полиця" },
      },
      {
        id: "online",
        title: { en: "Online profile", ru: "Профиль Online", uk: "Профіль Online" },
        body: {
          en: "A second shelf for remote work that does not require commercial experience or a degree.",
          ru: "Вторая полка: remote-работа, которой не нужен коммерческий опыт и диплом.",
          uk: "Друга полиця: remote-робота, якій не потрібні комерційний досвід і диплом.",
        },
        image: shotEn("freshrail", "online-viewport.png"),
        caption: { en: "Online · no-exp", ru: "Online · без опыта", uk: "Online · без досвіду" },
      },
      {
        id: "online-shelf",
        title: { en: "Online cards", ru: "Карточки Online", uk: "Картки Online" },
        body: {
          en: "Same card, different gate. Ranked by pay and how close the work sits to the profile.",
          ru: "Та же карточка, другие ворота. Сортировка по оплате и по тому, насколько работа близка к профилю.",
          uk: "Та сама картка, інші ворота. Сортування за оплатою і за тим, наскільки робота близька до профілю.",
        },
        image: shotEn("freshrail", "online-shelf-viewport.png"),
        caption: { en: "Online shelf", ru: "Полка Online", uk: "Полиця Online" },
      },
      {
        id: "medical",
        title: { en: "Medical desk", ru: "Medical desk", uk: "Medical desk" },
        body: {
          en: "Coding, billing, prior auth, coordination. Not clinical. Its own snapshot, not the IT file.",
          ru: "Кодинг, биллинг, prior auth, координация. Не клиника. Свой снимок, не файл IT.",
          uk: "Кодинг, білінг, prior auth, координація. Не клініка. Свій знімок, не файл IT.",
        },
        image: shotEn("freshrail", "medical-viewport.png"),
        caption: { en: "Medical · desk", ru: "Medical · стол", uk: "Medical · стіл" },
      },
    ],
    architecture: {
      en: "Next.js. Aggregators and ATS boards feed a fit score. The shelf is committed back to the repo, and a scheduled wake restarts the hunt if the loop died.",
      ru: "Next.js. Агрегаторы и ATS-доски кормят fit-скор. Полка коммитится обратно в репозиторий, плановый wake поднимает охоту, если цикл умер.",
      uk: "Next.js. Агрегатори й ATS-дошки годують fit-скор. Полиця комітиться назад у репозиторій, плановий wake піднімає полювання, якщо цикл помер.",
    },
    code: `// boards → score → shelf
harvest.tick() → score.fit() → shelf.commit()`,
  },
  {
    id: "orbital",
    index: "01",
    title: { en: "Orbital C2", ru: "Orbital C2", uk: "Orbital C2" },
    accent: { en: "Space control", ru: "Контроль орбиты", uk: "Контроль орбіти" },
    nav: { en: "Orbital C2", ru: "Orbital C2", uk: "Orbital C2" },
    hook: {
      en: "A control screen for satellites: Earth in 3D, live orbits, ground stations, solar activity and debris risk — six pages, one system.",
      ru: "Экран управления спутниками: Земля в 3D, живые орбиты, связь с Землёй, Солнце и космический мусор — шесть экранов в одной системе.",
    },
    role: {
      en: "Product · Realtime interface",
      ru: "Продукт · Живой интерфейс",
    },
    year: "2026",
    tech: ["React", "3D", "WebSockets", "Vite"],
    glow: "radial-gradient(ellipse 90% 75% at 48% 30%, rgba(15, 23, 42, 0.05) 0%, rgba(30, 58, 138, 0.03) 40%, transparent 72%)",
    image: shot("orbital", "page-01-hud-viewport.png"),
    imageCaption: {
      en: "Main screen — Earth, stations, pass timer",
      ru: "Главный экран — Земля, станции, таймер пролёта",
    },
    link: "https://demo-cosmo.vercel.app/",
    problem: {
      en: "Operators needed a flight deck, not a static dashboard of satellite charts.",
      ru: "Операторам нужен flight deck, а не статичный дашборд с орбитальными графиками.",
      uk: "Операторам потрібен flight deck, а не статичний дашборд з орбітальними графіками.",
    },
    build: {
      en: "R3F Earth scene + Socket.IO telemetry + TLE propagation in a six-screen HUD.",
      ru: "R3F-сцена Земли + Socket.IO телеметрия + TLE-пропагация в шестиэкранном HUD.",
      uk: "R3F-сцена Землі + Socket.IO телеметрія + TLE-пропагація в шестиекранному HUD.",
    },
    result: {
      en: "Live orbital control UI with real DSN / GOES feeds and continuous 60fps motion.",
      ru: "Живой орбитальный UI с DSN / GOES фидами и непрерывным motion на 60fps.",
      uk: "Живий орбітальний UI з DSN / GOES фідами і безперервним motion на 60fps.",
    },
    overview: {
      en: [
        "Looks like a film command deck — but the numbers are real: satellite paths, NASA ground dishes, solar flares.",
        "Six screens you switch between without leaving the product. Built so the picture keeps moving even when data updates every second.",
      ],
      ru: [
        "Выглядит как командный мостик из фильма — но цифры настоящие: траектории спутников, антенны NASA, вспышки на Солнце.",
        "Шесть экранов, между которыми переключаешься, не выходя из продукта. Картинка не зависает, даже когда данные обновляются каждую секунду.",
      ],
      uk: [
        "Выглядит как командный мостик из фильма — но цифры настоящие: траектории спутников, антенны NASA, вспышки на Солнце.",
        "Шесть экранов, между которыми переключаешься, не выходя из продукта. Картинка не зависает, даже когда данные обновляются каждую секунду.",
      ]
    },
    features: [
      {
        id: "page-01",
        title: { ru: "Главный экран", en: "Main screen" },
        body: {
          ru: "Вращающаяся Земля, спутники с подписями, панель связи с наземной станцией и таймер ближайшего пролёта. Сюда смотришь в первую очередь.",
          en: "A spinning Earth, labeled satellites, a ground-station link panel and a countdown to the next pass. This is the home view.",
        },
        image: shot("orbital", "page-01-hud-viewport.png"),
        caption: { ru: "Страница 1 — основной пульт", en: "Page 1 — main console" },
      },
      {
        id: "page-02",
        title: { ru: "Орбиты — матрица 2×2", en: "Orbits — 2×2 matrix" },
        body: {
          ru: "Четыре карточки по спутникам сразу: высота, скорость, широта и долгота в реальном времени. Удобно сравнивать объекты рядом.",
          en: "Four satellite cards at once: altitude, speed, latitude and longitude updating live. Easy to compare objects side by side.",
        },
        image: shot("orbital", "page-02-orbits-viewport.png"),
        caption: { ru: "Страница 2 — ОРБИТЫ", en: "Page 2 — ORBITS" },
      },
      {
        id: "page-03",
        title: { ru: "Сенсоры", en: "Sensors" },
        body: {
          ru: "Глубокие показатели канала связи: плазма, спектр, температура, ключи шифрования. Экран для тех, кому мало «просто картинки».",
          en: "Deeper link metrics: plasma, spectrum, temperature, crypto keys. For when a pretty globe is not enough.",
        },
        image: shot("orbital", "page-03-sensors-viewport.png"),
        caption: { ru: "Страница 3 — СЕНСОРЫ", en: "Page 3 — SENSORS" },
      },
      {
        id: "page-04",
        title: { ru: "Солнце", en: "Solar" },
        body: {
          ru: "Что происходит на Солнце прямо сейчас: класс вспышки, солнечный ветер, геомагнитная активность. Отдельно — живая анимация частиц.",
          en: "What the Sun is doing right now: flare class, solar wind, geomagnetic activity — plus a live particle animation.",
        },
        image: shot("orbital", "page-04-solar-viewport.png"),
        caption: { ru: "Страница 4 — СОЛНЦЕ", en: "Page 4 — SOLAR" },
      },
      {
        id: "page-05",
        title: { ru: "Чёрная дыра", en: "Black hole" },
        body: {
          ru: "Экран-супервизор сингулярности: визуализация аккреционного диска, масса, горизонт событий, индекс приливных сил. Научная витрина внутри того же продукта.",
          en: "A singularity supervisor: accretion-disk visual, mass, event horizon, tidal-force index. A science showcase inside the same product.",
        },
        image: shot("orbital", "page-05-blackhole-viewport.png"),
        caption: { ru: "Страница 5 — ДЫРА", en: "Page 5 — BLACK HOLE" },
      },
      {
        id: "page-06",
        title: { ru: "Космический мусор", en: "Space debris" },
        body: {
          ru: "Радар угроз: как близко обломок, сколько времени до сближения, насколько «забит» низкий орбитальный слой. Риск видно сразу, без таблиц на десять экранов.",
          en: "A threat radar: how close the fragment is, time to closest approach, how crowded low Earth orbit is. Risk at a glance — no ten-screen spreadsheets.",
        },
        image: shot("orbital", "page-06-debris-viewport.png"),
        caption: { ru: "Страница 6 — МУСОР", en: "Page 6 — DEBRIS" },
      },
    ],
    architecture: {
      en: "The browser draws the 3D Earth; a small server feeds live satellite and station data. Pages switch without reloading the whole app.",
      ru: "Браузер рисует 3D-Землю, маленький сервер подкидывает живые данные по спутникам и станциям. Экраны меняются без полной перезагрузки.",
    },
    code: `// данные приходят сами — экран только показывает
socket.on("update", (data) => screen.draw(data));`,
  },
  {
    id: "eye_master",
    index: "02",
    title: { en: "The Art of Look", ru: "Искусство Взгляда", uk: "Мистецтво Погляду" },
    accent: { en: "Beauty salon", ru: "Салон красоты", uk: "Салон краси" },
    nav: { en: "The Art of Look", ru: "Искусство Взгляда", uk: "Мистецтво Погляду" },
    hook: {
      en: "A booking site for a lash artist: the client picks a time and sends photos, the master manages everything from a private cabinet.",
      ru: "Сайт записи к мастеру ресниц: клиент выбирает время и шлёт фото, мастер ведёт всё из закрытого кабинета.",
    },
    role: {
      en: "Brand site · Salon ops",
      ru: "Сайт бренда · Работа салона",
    },
    year: "2026",
    tech: ["Next.js", "Supabase", "Framer Motion"],
    glow: "radial-gradient(ellipse 90% 75% at 48% 30%, rgba(41, 24, 28, 0.05) 0%, rgba(69, 26, 39, 0.03) 42%, transparent 72%)",
    image: shot("eye-master", "public-hero-viewport.png"),
    imageCaption: {
      en: "Public page — brand, portfolio, booking",
      ru: "Публичная страница — бренд, портфолио, заявка",
    },
    link: "https://demo-beautymaster.vercel.app/",
    problem: {
      en: "Salon brands need booking that looks premium — not a generic calendar widget.",
      ru: "Салону нужен премиальный booking, а не шаблонный виджет календаря.",
      uk: "Салону потрібен преміальний booking, а не шаблонний віджет календаря.",
    },
    build: {
      en: "Next.js brand site + PIN master cabinet + realtime bookings/photos on Supabase.",
      ru: "Next.js витрина + PIN-кабинет мастера + realtime заявки/фото на Supabase.",
      uk: "Next.js вітрина + PIN-кабінет майстра + realtime заявки/фото на Supabase.",
    },
    result: {
      en: "Client booking funnel + private ops cabinet in one product surface.",
      ru: "Клиентский funnel записи + приватный ops-кабинет в одном продукте.",
      uk: "Клієнтський funnel запису + приватний ops-кабінет в одному продукті.",
    },
    overview: {
      en: [
        "Not a generic calendar. The page looks like the brand, and booking is a short guided flow.",
        "The master unlocks a private cabinet with a PIN: schedule, incoming requests with photos, and portfolio uploads.",
      ],
      ru: [
        "Не очередной шаблонный календарь. Страница выглядит как бренд, а запись — короткий понятный сценарий.",
        "Мастер открывает кабинет пин-кодом: расписание, входящие заявки с фото и загрузка работ в портфолио.",
      ],
      uk: [
        "Не очередной шаблонный календарь. Страница выглядит как бренд, а запись — короткий понятный сценарий.",
        "Мастер открывает кабинет пин-кодом: расписание, входящие заявки с фото и загрузка работ в портфолио.",
      ]
    },
    features: [
      {
        id: "public-hero",
        title: { ru: "Витрина для клиентов", en: "Client-facing showcase" },
        body: {
          ru: "Крупный заголовок, телефон, адрес и портфолио работ. С первого экрана понятно, куда писать и как выглядит результат.",
          en: "Big headline, phone, address and a portfolio of work. From the first screen you know who to call and what the result looks like.",
        },
        image: shot("eye-master", "public-hero-viewport.png"),
        caption: { ru: "Главная для гостя", en: "Guest homepage" },
      },
      {
        id: "booking-funnel",
        title: { ru: "Запись в несколько шагов", en: "Step-by-step booking" },
        body: {
          ru: "Клиент выбирает свободное время, прикладывает фото «как сейчас» и референс «как хочу», пишет пожелания и отправляет заявку.",
          en: "The client picks a free slot, attaches a ‘before’ photo and a desired look, adds notes and sends the request.",
        },
        image: shot("eye-master", "home-viewport.png"),
        caption: { ru: "Форма «Оставить заявку»", en: "Booking form" },
      },
      {
        id: "admin-gate",
        title: { ru: "Вход в кабинет мастера", en: "Master cabinet login" },
        body: {
          ru: "Отдельный экран с пин-кодом. Посторонний не увидит расписание и заявки клиентов — только тот, кто знает код.",
          en: "A separate PIN screen. Outsiders never see the schedule or client requests — only someone with the code.",
        },
        image: shot("eye-master", "admin-gate-viewport.png"),
        caption: { ru: "Пин-код перед кабинетом", en: "PIN before the cabinet" },
      },
      {
        id: "admin-schedule",
        title: { ru: "Расписание и заявки", en: "Schedule & requests" },
        body: {
          ru: "Слева мастер добавляет свободные окна. Справа — входящие записи: имя, время, комментарий и фото глаз. Всё обновляется само, без обновления страницы вручную.",
          en: "On the left the master adds free slots. On the right — incoming bookings: name, time, notes and eye photos. It refreshes on its own.",
        },
        image: shot("eye-master", "admin-cabinet-viewport.png"),
        caption: { ru: "Кабинет — расписание и входящие", en: "Cabinet — schedule & inbox" },
      },
      {
        id: "admin-portfolio",
        title: { ru: "Портфолио из кабинета", en: "Portfolio from the cabinet" },
        body: {
          ru: "Загрузил фото работы, дал название — и оно сразу появляется на публичной витрине. Можно переименовать или удалить.",
          en: "Upload a finished look, give it a title — it shows on the public page. Rename or delete anytime.",
        },
        image: shot("eye-master", "admin-portfolio-viewport.png"),
        caption: { ru: "Управление портфолио", en: "Portfolio management" },
      },
    ],
    architecture: {
      en: "A public page for clients and a private cabinet for the master. Photos and bookings live in one cloud database.",
      ru: "Публичная страница для клиентов и закрытый кабинет для мастера. Фото и записи лежат в одном облаке.",
    },
    code: `// заявка = слот + фото + комментарий
booking.create({ slot, photos, note });`,
  },
  {
    id: "asema",
    index: "03",
    title: { en: "Trading Platform", ru: "Trading Platform", uk: "Trading Platform" },
    accent: { en: "Education portal", ru: "Образовательный портал", uk: "Освітній портал" },
    nav: { en: "Trading Platform", ru: "Trading Platform", uk: "Trading Platform" },
    hook: {
      en: "A trading school in one portal: lessons and practice for the student, review and risk control for the curator.",
      ru: "Школа трейдинга в одном портале: уроки и практика для ученика, проверка и контроль риска для куратора.",
    },
    role: {
      en: "Education platform",
      ru: "Образовательная платформа",
    },
    year: "2026",
    tech: ["React", "Node", "Database", "Realtime chat"],
    glow: "radial-gradient(ellipse 90% 75% at 48% 30%, rgba(6, 78, 59, 0.05) 0%, rgba(6, 78, 59, 0.03) 42%, transparent 72%)",
    image: shot("asema", "coord-radar-viewport.png"),
    imageCaption: {
      en: "Curator desk — trade review board",
      ru: "Стол куратора — проверка сделок",
    },
    link: "https://demo-trading-one.vercel.app/auth",
    problem: {
      en: "Trading schools drown in chats — student practice and curator review live in different tools.",
      ru: "Школы трейдинга тонут в чатах: практика ученика и проверка куратора в разных инструментах.",
      uk: "Школи трейдингу тонуть у чатах: практика учня і перевірка куратора в різних інструментах.",
    },
    build: {
      en: "Dual-role portal: student journal/practice + curator review board with realtime chat and risk signals.",
      ru: "Двухролевой портал: дневник/практика ученика + доска проверки куратора с realtime-чатом и риск-сигналами.",
      uk: "Дворольовий портал: щоденник/практика учня + дошка перевірки куратора з realtime-чатом і ризик-сигналами.",
    },
    result: {
      en: "One workspace for learning ops — pending trades, homework, dossiers, risk alerts.",
      ru: "Одно рабочее место для learning ops — сделки, домашки, досье, риск-алерты.",
      uk: "Одне робоче місце для learning ops — угоди, домашки, досьє, ризик-алерти.",
    },
    overview: {
      en: [
        "Student side: course, trade journal, chat with the mentor, and a demo chart to practice entries.",
        "Curator side: pending trades, homework, student dossiers, chats and risk alerts — the whole group in one workspace.",
      ],
      ru: [
        "Сторона ученика: обучение, дневник сделок, чат с куратором и демо-график для практики входов.",
        "Сторона куратора: сделки на проверку, домашки, досье, чаты и риск-сигналы — вся группа в одном рабочем месте.",
      ],
      uk: [
        "Сторона ученика: обучение, дневник сделок, чат с куратором и демо-график для практики входов.",
        "Сторона куратора: сделки на проверку, домашки, досье, чаты и риск-сигналы — вся группа в одном рабочем месте.",
      ]
    },
    features: [
      {
        id: "auth",
        title: { ru: "Вход в портал", en: "Portal sign-in" },
        body: {
          ru: "Один экран входа по почте и паролю. Ученик открывает свой кабинет, куратор — операционную панель. Роли не пересекаются.",
          en: "One email/password gate. Students open their cabinet, curators open the ops panel. Roles stay separate.",
        },
        image: shot("asema", "auth-viewport.png"),
        caption: { ru: "Экран входа", en: "Login screen" },
      },
      {
        id: "student-course",
        title: { ru: "Ученик — Обучение", en: "Student — Course" },
        body: {
          ru: "Модули и уроки с прогрессом: что уже пройдено, что ещё впереди. Квизы и домашние задания привязаны к программе — ученик не теряется в материале.",
          en: "Modules and lessons with clear progress. Quizzes and homework sit inside the curriculum so the student always knows what is next.",
        },
        image: shot("asema", "student-course-viewport.png"),
        caption: { ru: "Раздел обучения", en: "Learning section" },
      },
      {
        id: "student-journal",
        title: { ru: "Ученик — Дневник сделок", en: "Student — Trade journal" },
        body: {
          ru: "Сюда ученик заносит сделки с рынка или симулятора. Куратор потом принимает или отклоняет запись — и только после проверки меняется демо-баланс.",
          en: "Where students log trades from the market or simulator. The curator accepts or rejects each entry — and only then does the demo balance move.",
        },
        image: shot("asema", "student-journal-viewport.png"),
        caption: { ru: "Дневник сделок", en: "Trade journal" },
      },
      {
        id: "student-chat",
        title: { ru: "Ученик — Чат с куратором", en: "Student — Mentor chat" },
        body: {
          ru: "Переписка прямо в портале: вопрос по уроку или по конкретной сделке — без ухода в Telegram и без потери контекста.",
          en: "Chat inside the portal: ask about a lesson or a specific trade without jumping to Telegram and losing context.",
        },
        image: shot("asema", "student-chat-viewport.png"),
        caption: { ru: "Чат с куратором", en: "Chat with curator" },
      },
      {
        id: "student-sim",
        title: { ru: "Ученик — Симулятор", en: "Student — Simulator" },
        body: {
          ru: "Демо-счёт и график для отработки входов. Можно сбросить баланс и начать заново — история сделок при этом остаётся для разбора с куратором.",
          en: "A demo balance and chart for practicing entries. Reset the balance anytime — the trade history stays for review with the curator.",
        },
        image: shot("asema", "student-sim-viewport.png"),
        caption: { ru: "Практика на графике", en: "Chart practice" },
      },
      {
        id: "coord-radar",
        title: { ru: "Куратор — Проверка сделок", en: "Curator — Trade review" },
        body: {
          ru: "Очередь группы: на проверку, принятые, отклонённые. Фильтры Long/Short. Из карточки сделки можно сразу открыть ученика или написать в чат.",
          en: "Group queue: pending, accepted, rejected. Long/Short filters. From a trade card you can open the student file or jump into chat.",
        },
        image: shot("asema", "coord-radar-viewport.png"),
        caption: { ru: "Очередь сделок", en: "Trade queue" },
      },
      {
        id: "coord-homework",
        title: { ru: "Куратор — Проверка ДЗ", en: "Curator — Homework review" },
        body: {
          ru: "Все домашние работы группы в одном списке. Не нужно собирать скрины из переписок — проверка идёт по факту сдачи в портале.",
          en: "The whole group's homework in one list. No collecting screenshots from chats — review follows what was submitted in the portal.",
        },
        image: shot("asema", "coord-homework-viewport.png"),
        caption: { ru: "Домашние задания", en: "Homework board" },
      },
      {
        id: "coord-crm",
        title: { ru: "Куратор — Досье учеников", en: "Curator — Student dossiers" },
        body: {
          ru: "Список группы и карточка каждого: прогресс по курсу, сделки, заметки куратора. Можно временно запретить отправку сделок, если человек «перегрелся».",
          en: "Group list and a file for each student: course progress, trades, curator notes. Freeze new trade submits if someone is tilting.",
        },
        image: shot("asema", "coord-crm-viewport.png"),
        caption: { ru: "Досье группы", en: "Group dossiers" },
      },
      {
        id: "coord-comms",
        title: { ru: "Куратор — Чаты с учениками", en: "Curator — Student inbox" },
        body: {
          ru: "Все диалоги группы в одном инбоксе. Можно разобрать конкретную сделку или урок, не теряя нить переписки.",
          en: "All group threads in one inbox. Walk through a trade or a lesson without losing the conversation thread.",
        },
        image: shot("asema", "coord-comms-viewport.png"),
        caption: { ru: "Чаты с учениками", en: "Student chats" },
      },
      {
        id: "coord-alerts",
        title: { ru: "Куратор — Риск-менеджер", en: "Curator — Risk manager" },
        body: {
          ru: "Система подсвечивает опасные ситуации: серия убытков, сильная просадка, зависшие на проверке сделки. Куратор видит, к кому подойти первым.",
          en: "The system flags danger: loss streaks, deep drawdown, reviews stuck in the queue. The curator sees who needs attention first.",
        },
        image: shot("asema", "coord-alerts-viewport.png"),
        caption: { ru: "Сигналы риска", en: "Risk signals" },
      },
    ],
    architecture: {
      en: "One login, two workspaces: student and curator. Balance and trade status change only after a real review — not from a decorative UI button.",
      ru: "Один вход, два рабочих места: ученик и куратор. Баланс и статус сделки меняются только после настоящей проверки — не от «кнопки ради кнопки».",
    },
    code: `// сначала проверка куратора — потом баланс
review.approve(trade) → balance.update()`,
  },
  {
    id: "foamcore",
    index: "04",
    title: { en: "FOAMCORE Portal", ru: "FOAMCORE Portal", uk: "FOAMCORE Portal" },
    accent: { en: "B2B production", ru: "B2B производство", uk: "B2B виробництво" },
    nav: { en: "FOAMCORE Portal", ru: "FOAMCORE Portal", uk: "FOAMCORE Portal" },
    hook: {
      en: "A B2B portal for foam production: public catalog and RFQ, live order tracking, and four workspaces — client, shop floor, sales manager, admin.",
      ru: "B2B-портал завода пенопласта: каталог и заявка с сайта, живой трекинг заказа и четыре кабинета — клиент, цех, менеджер, админ.",
    },
    role: {
      en: "Industrial portal · RFQ & ops",
      ru: "Портал завода · заявки и производство",
    },
    year: "2026",
    tech: ["Next.js", "Realtime", "Kanban", "Auth"],
    glow: "radial-gradient(ellipse 90% 75% at 48% 30%, rgba(234, 88, 12, 0.06) 0%, rgba(67, 20, 7, 0.04) 42%, transparent 72%)",
    image: shot("foamcore", "public-hero-viewport.png"),
    imageCaption: {
      en: "Public site — grades, lab proof, RFQ",
      ru: "Публичный сайт — марки, лаборатория, заявка",
    },
    link: "https://demo-foamcore.vercel.app/",
    problem: {
      en: "Foam plant sales ran on phone/email — buyers couldn't track RFQ → production without calling.",
      ru: "Продажи завода шли через телефон/почту — покупатель не видел путь RFQ → производство без звонков.",
      uk: "Продажі заводу йшли через телефон/пошту — покупець не бачив шлях RFQ → виробництво без дзвінків.",
    },
    build: {
      en: "Public catalog + RFQ, track codes, and four role cabinets (client, floor, manager, admin).",
      ru: "Публичный каталог + RFQ, трек-коды и четыре ролевых кабинета (клиент, цех, менеджер, админ).",
      uk: "Публічний каталог + RFQ, трек-коди і чотири рольові кабінети (клієнт, цех, менеджер, адмін).",
    },
    result: {
      en: "End-to-end B2B ops portal — RFQ to shop-floor kanban with audit trail.",
      ru: "Сквозной B2B ops-портал — от RFQ до цехового kanban с audit trail.",
      uk: "Наскрізний B2B ops-портал — від RFQ до цехового kanban з audit trail.",
    },
    overview: {
      en: [
        "A buyer sees real grades and lab claims, sends an RFQ, and gets a track code — no phone tag for status updates.",
        "Inside: the client watches their orders, the executor marks production steps, the manager runs a kanban and the team, the admin sees money, people and the audit trail.",
      ],
      ru: [
        "Покупатель видит марки и лабораторные цифры, оставляет заявку и получает трек-код — статус не нужно выпрашивать по телефону.",
        "Внутри: клиент смотрит свои заказы, исполнитель двигает производство, менеджер ведёт kanban и команду, админ — выручку, людей и журнал действий.",
      ],
      uk: [
        "Покупатель видит марки и лабораторные цифры, оставляет заявку и получает трек-код — статус не нужно выпрашивать по телефону.",
        "Внутри: клиент смотрит свои заказы, исполнитель двигает производство, менеджер ведёт kanban и команду, админ — выручку, людей и журнал действий.",
      ]
    },
    features: [
      {
        id: "public-hero",
        title: { ru: "Витрина завода", en: "Plant showcase" },
        body: {
          ru: "Главный экран для инженера и снабженца: ГОСТ, горючесть Г1, три марки ПСБ-С и понятный призыв оставить заявку на поставку.",
          en: "The first screen for engineers and buyers: GOST, G1 flammability, three PSB-S grades and a clear path to request a quote.",
        },
        image: shot("foamcore", "public-hero-viewport.png"),
        caption: { ru: "Лендинг — первый экран", en: "Landing — first screen" },
      },
      {
        id: "public-catalog",
        title: { ru: "Каталог марок", en: "Grade catalog" },
        body: {
          ru: "ПСБ-С-15 / 25 / 35 с плотностью, прочностью, теплопроводностью и сферами применения. Можно сразу запросить нужную марку.",
          en: "PSB-S-15 / 25 / 35 with density, strength, conductivity and use cases. Request the grade you need in one click.",
        },
        image: shot("foamcore", "public-catalog-viewport.png"),
        caption: { ru: "Характеристики марок", en: "Grade specs" },
      },
      {
        id: "public-lab",
        title: { ru: "Лаборатория", en: "Laboratory" },
        body: {
          ru: "Аргумент доверия до сделки: сжатие, теплопроводность, водопоглощение, класс Г1 и сравнение «12 см пенопласта ≈ 2 м кирпича».",
          en: "Trust before the deal: compression, conductivity, water uptake, G1 class and the “12 cm foam ≈ 2 m brick” comparison.",
        },
        image: shot("foamcore", "public-lab-viewport.png"),
        caption: { ru: "Контроль качества", en: "Quality control" },
      },
      {
        id: "public-rfq",
        title: { ru: "Заявка RFQ", en: "RFQ form" },
        body: {
          ru: "Имя, контакт, марка, объём и толщина. После отправки клиент получает трек-код — заявка сразу попадает в работу менеджера.",
          en: "Name, contact, grade, volume and thickness. After submit the buyer gets a track code — and sales sees the request live.",
        },
        image: shot("foamcore", "public-rfq-viewport.png"),
        caption: { ru: "Форма поставки", en: "Supply request form" },
      },
      {
        id: "public-tracking",
        title: { ru: "Публичный трекинг", en: "Public tracking" },
        body: {
          ru: "Без входа в кабинет: ввёл трек-код — увидел марку, объём, историю статусов и сумму. Удобно для клиента и диспетчера.",
          en: "No login needed: enter a track code and see grade, volume, status history and total. Handy for buyers and dispatch.",
        },
        image: shot("foamcore", "public-tracking-viewport.png"),
        caption: { ru: "Трекинг по коду", en: "Track by code" },
      },
      {
        id: "auth-login",
        title: { ru: "Вход в портал", en: "Portal sign-in" },
        body: {
          ru: "Один экран для всех ролей. Почта решает, куда попадёшь: клиент, исполнитель цеха, менеджер или админ.",
          en: "One gate for every role. Email decides where you land: client, shop-floor executor, manager or admin.",
        },
        image: shot("foamcore", "auth-login-viewport.png"),
        caption: { ru: "Экран входа", en: "Login screen" },
      },
      {
        id: "client-dashboard",
        title: { ru: "Клиент — мои заказы", en: "Client — my orders" },
        body: {
          ru: "Список заказов с фильтром по статусу и кнопкой новой заявки. Как только менеджер сдвигает этап — карточка обновляется сама.",
          en: "Order list with status filters and a new-RFQ button. When sales moves a stage, the card refreshes on its own.",
        },
        image: shot("foamcore", "client-dashboard-viewport.png"),
        caption: { ru: "Кабинет клиента", en: "Client cabinet" },
      },
      {
        id: "client-order",
        title: { ru: "Клиент — карточка и чат", en: "Client — order & chat" },
        body: {
          ru: "Трек-код, марка, толщина, объём, сумма и переписка с заводом в одном экране. Можно повторить заказ одним действием.",
          en: "Track code, grade, thickness, volume, total and a chat with the plant on one screen. Reorder in one tap.",
        },
        image: shot("foamcore", "client-order-viewport.png"),
        caption: { ru: "Детали заказа клиента", en: "Client order detail" },
      },
      {
        id: "executor-dashboard",
        title: { ru: "Исполнитель — задачи цеха", en: "Executor — shop tasks" },
        body: {
          ru: "Только назначенные заказы: сколько в работе, что просрочено. Исполнитель отмечает этапы производства — менеджер видит это сразу.",
          en: "Only assigned jobs: how many active, what’s overdue. The executor marks production steps — the manager sees it live.",
        },
        image: shot("foamcore", "executor-dashboard-viewport.png"),
        caption: { ru: "Кабинет исполнителя", en: "Executor cabinet" },
      },
      {
        id: "manager-dashboard",
        title: { ru: "Менеджер — сводка дня", en: "Manager — day overview" },
        body: {
          ru: "Всего заказов, новых за сегодня, в работе и просроченных дольше двух дней. График за неделю и выручка — чтобы быстро понять нагрузку.",
          en: "Total orders, new today, in progress and overdue over two days. A 7-day chart and revenue so load is obvious at a glance.",
        },
        image: shot("foamcore", "manager-dashboard-viewport.png"),
        caption: { ru: "Дашборд менеджера", en: "Manager dashboard" },
      },
      {
        id: "manager-kanban",
        title: { ru: "Менеджер — kanban", en: "Manager — kanban" },
        body: {
          ru: "Доска: новый → в обработке → на производстве → готов → отгружен. Карточку можно двигать по этапам — статус уходит клиенту и исполнителю.",
          en: "Board: new → processing → production → ready → shipped. Drag stages and the status reaches both the client and the shop floor.",
        },
        image: shot("foamcore", "manager-kanban-viewport.png"),
        caption: { ru: "Доска заказов", en: "Order board" },
      },
      {
        id: "manager-order",
        title: { ru: "Менеджер — карточка заказа", en: "Manager — order card" },
        body: {
          ru: "Смена статуса, назначение исполнителя, дедлайн, счёт и чат. Вся операционка по одному заказу без переписок в мессенджерах.",
          en: "Change status, assign an executor, set a deadline, attach an invoice and chat. One order, no messenger ping-pong.",
        },
        image: shot("foamcore", "manager-order-viewport.png"),
        caption: { ru: "Операции по заказу", en: "Order operations" },
      },
      {
        id: "manager-team",
        title: { ru: "Менеджер — команда", en: "Manager — team" },
        body: {
          ru: "Кто из исполнителей чем занят, сколько активных и просроченных задач. Назначение людей делается в карточке заказа.",
          en: "Who on the shop floor owns what, how many active and overdue jobs. People are assigned from the order card.",
        },
        image: shot("foamcore", "manager-team-viewport.png"),
        caption: { ru: "Нагрузка команды", en: "Team workload" },
      },
      {
        id: "manager-clients",
        title: { ru: "Менеджер — клиенты", en: "Manager — clients" },
        body: {
          ru: "База клиентов с поиском по имени, телефону и компании — чтобы быстро найти повторного заказчика.",
          en: "Client directory with search by name, phone and company — find a returning buyer in seconds.",
        },
        image: shot("foamcore", "manager-clients-viewport.png"),
        caption: { ru: "Справочник клиентов", en: "Client directory" },
      },
      {
        id: "admin-dashboard",
        title: { ru: "Админ — аналитика", en: "Admin — analytics" },
        body: {
          ru: "Сводка по заказам, выручке и маркам. Можно выгрузить CSV для бухгалтерии — без ручного сбора таблиц.",
          en: "Orders, revenue and grades at a glance. Export CSV for accounting — no hand-built spreadsheets.",
        },
        image: shot("foamcore", "admin-dashboard-viewport.png"),
        caption: { ru: "Аналитика завода", en: "Plant analytics" },
      },
      {
        id: "admin-monitor",
        title: { ru: "Админ — контроль", en: "Admin — oversight" },
        body: {
          ru: "Иерархия: менеджеры, исполнители, просрочки и журнал — кто назначил, кто сменил статус, кто поставил дедлайн.",
          en: "Hierarchy view: managers, executors, overdues and an audit log — who assigned, who moved status, who set a deadline.",
        },
        image: shot("foamcore", "admin-monitor-viewport.png"),
        caption: { ru: "Журнал контроля", en: "Control journal" },
      },
      {
        id: "admin-users",
        title: { ru: "Админ — пользователи", en: "Admin — users" },
        body: {
          ru: "Список людей портала и смена роли: клиент, исполнитель, менеджер, админ. Доступы не размазаны по чатам.",
          en: "Portal people list and role changes: client, executor, manager, admin. Access stays in one place.",
        },
        image: shot("foamcore", "admin-users-viewport.png"),
        caption: { ru: "Роли и доступы", en: "Roles & access" },
      },
      {
        id: "admin-catalog",
        title: { ru: "Админ — каталог цен", en: "Admin — price catalog" },
        body: {
          ru: "Цены за м³ и наличие по маркам. Обновил прайс — форма заявки на сайте считает от новых цифр.",
          en: "Price per m³ and stock by grade. Update the list — the public RFQ form follows the new numbers.",
        },
        image: shot("foamcore", "admin-catalog-viewport.png"),
        caption: { ru: "Прайс и наличие", en: "Price & stock" },
      },
    ],
    architecture: {
      en: "Public site brings the RFQ in. Four role cabinets move the same order through production with live status and chat — trackable even without login.",
      ru: "Сайт приводит заявку. Четыре кабинета ведут один и тот же заказ по производству с живым статусом и чатом — трек работает даже без входа.",
    },
    code: `// заявка → трек-код → kanban → отгрузка
rfq.create() → track.watch() → status.ship()`,
  },
  {
    id: "lead_desk",
    index: "05",
    title: { en: "Lead Desk", ru: "Lead Desk", uk: "Lead Desk" },
    accent: { en: "Outreach console", ru: "Консоль аутрича", uk: "Консоль аутрічу" },
    nav: { en: "Lead Desk", ru: "Lead Desk", uk: "Lead Desk" },
    hook: {
      en: "Ops console for UA + US leads: daily queue, industry filters, social handles, and a live parser that fills the pipeline.",
      ru: "Ops-консоль для лидов UA + US: очередь дня, фильтры по отраслям, соцсети и живой парсер, который наполняет воронку.",
      uk: "Ops-консоль для лідів UA + US: черга дня, фільтри за галузями, соцмережі й живий парсер, який наповнює воронку.",
    },
    role: {
      en: "Ops tool · Lead harvest",
      ru: "Ops-инструмент · сбор лидов",
      uk: "Ops-інструмент · збір лідів",
    },
    year: "2026",
    tech: ["Next.js", "Firebase", "Parser", "Framer Motion"],
    glow: "radial-gradient(ellipse 90% 75% at 48% 30%, rgba(34, 211, 238, 0.06) 0%, rgba(8, 47, 73, 0.04) 42%, transparent 72%)",
    image: shot("lead-desk", "queue-viewport.jpg"),
    imageCaption: {
      en: "Daily queue — priority targets",
      ru: "Очередь дня — приоритетные цели",
      uk: "Черга дня — пріоритетні цілі",
    },
    link: "https://ldesk.vercel.app",
    problem: {
      en: "Outreach lived in spreadsheets — no scored daily queue, no live harvest into the same HUD.",
      ru: "Аутрич жил в таблицах — не было скоринговой очереди дня и живого сбора в одном HUD.",
      uk: "Аутріч жив у таблицях — не було скорингової черги дня й живого збору в одному HUD.",
    },
    build: {
      en: "Next.js ops HUD + Firebase + parser workers with industry lanes and promote-to-queue.",
      ru: "Next.js ops HUD + Firebase + парсер с отраслевыми полосами и promote в очередь.",
      uk: "Next.js ops HUD + Firebase + парсер з галузевими смугами і promote в чергу.",
    },
    result: {
      en: "One command deck: score, geo, social, MAX LIVE harvest, CSV export.",
      ru: "Один командный мостик: скор, гео, соцсети, MAX LIVE сбор, CSV-экспорт.",
      uk: "Один командний місток: скор, гео, соцмережі, MAX LIVE збір, CSV-експорт.",
    },
    overview: {
      en: [
        "Not a CRM graveyard — a command deck: score, geo, email, social, status. One queue for what to touch today.",
        "MAX LIVE harvest pulls OSM + secondary sources into the buffer. Promote, purge, export — without leaving the HUD.",
      ],
      ru: [
        "Не склад CRM — командный мостик: скор, гео, email, соцсети, статус. Одна очередь на то, кого трогать сегодня.",
        "MAX LIVE тянет OSM и вторичные источники в буфер. Promote, purge, export — не выходя из HUD.",
      ],
      uk: [
        "Не склад CRM — командний місток: скор, гео, email, соцмережі, статус. Одна черга на те, кого чіпати сьогодні.",
        "MAX LIVE тягне OSM і вторинні джерела в буфер. Promote, purge, export — не виходячи з HUD.",
      ],
    },
    features: [
      {
        id: "gate",
        title: { en: "Access gate", ru: "Шлюз доступа", uk: "Шлюз доступу" },
        body: {
          en: "Team code unlocks the console. Outsiders stay out — ops stay private.",
          ru: "Код команды открывает консоль. Посторонним вход закрыт.",
          uk: "Код команди відкриває консоль. Стороннім вхід закритий.",
        },
        image: shot("lead-desk", "gate-viewport.jpg"),
        caption: { en: "Access lock screen", ru: "Экран входа", uk: "Екран входу" },
      },
      {
        id: "queue",
        title: { en: "Daily queue", ru: "Очередь дня", uk: "Черга дня" },
        body: {
          en: "Priority targets with score, offer angle, email and social columns — filter by geo and status.",
          ru: "Приоритетные цели со скором, оффером, email и соцсетями — фильтры по гео и статусу.",
          uk: "Пріоритетні цілі зі скором, офером, email і соцмережами — фільтри за гео і статусом.",
        },
        image: shot("lead-desk", "queue-viewport.jpg"),
        caption: { en: "Queue board", ru: "Доска очереди", uk: "Дошка черги" },
      },
      {
        id: "beauty",
        title: { en: "Industry lanes", ru: "Отраслевые полосы", uk: "Галузеві смуги" },
        body: {
          en: "Beauty, shops, medicine, hotels — segment the day by vertical without leaving the HUD.",
          ru: "Бьюти, магазины, медицина, отели — сегментируй день по вертикали, не выходя из HUD.",
          uk: "Б'юті, магазини, медицина, готелі — сегментуй день за вертикаллю, не виходячи з HUD.",
        },
        image: shot("lead-desk", "beauty-viewport.jpg"),
        caption: { en: "Beauty segment", ru: "Сегмент бьюти", uk: "Сегмент б'юті" },
      },
      {
        id: "parser",
        title: { en: "MAX LIVE harvest", ru: "MAX LIVE сбор", uk: "MAX LIVE збір" },
        body: {
          en: "Parser jobs fill the buffer from OSM and secondary sources — stop, live log, promote to queue.",
          ru: "Парсер наполняет буфер из OSM и вторичных источников — стоп, живой лог, promote в очередь.",
          uk: "Парсер наповнює буфер з OSM і вторинних джерел — стоп, живий лог, promote у чергу.",
        },
        image: shot("lead-desk", "parser-viewport.jpg"),
        caption: { en: "Parser control", ru: "Пульт парсера", uk: "Пульт парсера" },
      },
      {
        id: "admin",
        title: { en: "Admin console", ru: "Админка", uk: "Адмінка" },
        body: {
          en: "Team access, segment rules and system health — keep the ops layer under control.",
          ru: "Доступы команды, правила сегментов и здоровье системы — ops-слой под контролем.",
          uk: "Доступи команди, правила сегментів і здоров'я системи — ops-шар під контролем.",
        },
        image: shot("lead-desk", "admin-viewport.jpg"),
        caption: { en: "Admin surface", ru: "Админ-поверхность", uk: "Адмін-поверхня" },
      },
      {
        id: "exports",
        title: { en: "CSV export", ru: "Экспорт CSV", uk: "Експорт CSV" },
        body: {
          en: "Pull scored targets out of the HUD for outreach tools — filters carry into the export.",
          ru: "Выгружай цели со скором из HUD в outreach-инструменты — фильтры уходят в экспорт.",
          uk: "Вивантажуй цілі зі скором з HUD в outreach-інструменти — фільтри йдуть в експорт.",
        },
        image: shot("lead-desk", "exports-viewport.jpg"),
        caption: { en: "Export desk", ru: "Стол экспорта", uk: "Стіл експорту" },
      },
    ],
    architecture: {
      en: "Next.js HUD + Firebase storage + cron/parser workers. Access code gate.",
      ru: "Next.js HUD + Firebase + cron/парсер. Вход по коду.",
      uk: "Next.js HUD + Firebase + cron/парсер. Вхід за кодом.",
    },
    code: `// harvest → buffer → promote → queue
parser.run() → buffer.flush() → leads.queue()`,
  },
  {
    id: "hire_desk",
    index: "06",
    title: { en: "Hire Desk", ru: "Hire Desk", uk: "Hire Desk" },
    accent: { en: "Career command", ru: "Карьерный штаб", uk: "Кар'єрний штаб" },
    nav: { en: "Hire Desk", ru: "Hire Desk", uk: "Hire Desk" },
    hook: {
      en: "Career command center for EU / America roles: Fit · Reach · Priority scoring, people outreach and MAX LIVE harvest.",
      ru: "Карьерный штаб для ролей EU / America: скоринг Fit · Reach · Priority, люди и MAX LIVE сбор вакансий.",
      uk: "Кар'єрний штаб для ролей EU / America: скоринг Fit · Reach · Priority, люди й MAX LIVE збір вакансій.",
    },
    role: {
      en: "Ops tool · Job hunt",
      ru: "Ops-инструмент · поиск работы",
      uk: "Ops-інструмент · пошук роботи",
    },
    year: "2026",
    tech: ["Next.js", "Firebase", "Harvest", "Scoring"],
    glow: "radial-gradient(ellipse 90% 75% at 48% 30%, rgba(168, 85, 247, 0.07) 0%, rgba(30, 27, 75, 0.04) 42%, transparent 72%)",
    image: shot("hire-desk", "queue-viewport.jpg"),
    imageCaption: {
      en: "Queue — Fit · Reach · Priority",
      ru: "Очередь — Fit · Reach · Priority",
      uk: "Черга — Fit · Reach · Priority",
    },
    link: "https://apexhd.vercel.app",
    problem: {
      en: "Job hunt was scatter — no Fit/Reach/Priority scoring, no region caps, no single ops HUD.",
      ru: "Поиск работы был разбросан — без Fit/Reach/Priority, без региональных квот и единого ops HUD.",
      uk: "Пошук роботи був розкиданий — без Fit/Reach/Priority, без регіональних квот і єдиного ops HUD.",
    },
    build: {
      en: "Ops HUD for permanent roles: scored queue, EU/US rails, individuals and harvest.",
      ru: "Ops HUD для permanent-ролей: очередь со скором, рельсы EU/US, люди и harvest.",
      uk: "Ops HUD для permanent-ролей: черга зі скором, рейки EU/US, люди й harvest.",
    },
    result: {
      en: "Daily apply system with honest caps and scored cards — clear next actions.",
      ru: "Дневная система откликов с честными лимитами и карточками со скором.",
      uk: "Денна система відгуків з чесними лімітами і картками зі скором.",
    },
    overview: {
      en: [
        "Same ops HUD language as Lead Desk — but for permanent roles, not client outreach.",
        "Queue by region, score every role, track Applied follow-ups, harvest from ATS boards and job feeds.",
      ],
      ru: [
        "Тот же язык ops HUD, что у Lead Desk — но для permanent-ролей, не для аутрича клиентам.",
        "Очередь по регионам, скоринг каждой роли, follow-up по Applied, harvest с ATS и джоб-фидов.",
      ],
      uk: [
        "Та сама мова ops HUD, що в Lead Desk — але для permanent-ролей, не для аутрічу клієнтам.",
        "Черга за регіонами, скоринг кожної ролі, follow-up по Applied, harvest з ATS і джоб-фідів.",
      ],
    },
    features: [
      {
        id: "gate",
        title: { en: "Access gate", ru: "Шлюз доступа", uk: "Шлюз доступу" },
        body: {
          en: "Code-locked console. EN / UK / RU UI for the same ops surface.",
          ru: "Консоль под кодом. UI EN / UK / RU на одной поверхности.",
          uk: "Консоль під кодом. UI EN / UK / RU на одній поверхні.",
        },
        image: shot("hire-desk", "gate-viewport.jpg"),
        caption: { en: "Hire lock screen", ru: "Экран входа Hire", uk: "Екран входу Hire" },
      },
      {
        id: "queue",
        title: { en: "Priority queue", ru: "Приоритетная очередь", uk: "Пріоритетна черга" },
        body: {
          en: "Cards show Fit, Reach and Priority so you know what to apply to next — not what looks shiny.",
          ru: "На карточках Fit, Reach и Priority — понятно, куда откликаться следующим, а не что «красиво выглядит».",
          uk: "На картках Fit, Reach і Priority — зрозуміло, куди відгукуватись наступним, а не що «гарно виглядає».",
        },
        image: shot("hire-desk", "queue-viewport.jpg"),
        caption: { en: "Scored job cards", ru: "Карточки со скором", uk: "Картки зі скором" },
      },
      {
        id: "regions",
        title: { en: "Europe & America", ru: "Европа и Америка", uk: "Європа й Америка" },
        body: {
          en: "Region rails keep EU and US quotas separate — daily apply caps stay honest.",
          ru: "Региональные рельсы держат квоты EU и US раздельно — дневные лимиты откликов честные.",
          uk: "Регіональні рейки тримають квоти EU і US окремо — денні ліміти відгуків чесні.",
        },
        image: shot("hire-desk", "europe-viewport.jpg"),
        caption: { en: "Europe lane", ru: "Полоса Europe", uk: "Смуга Europe" },
      },
      {
        id: "individuals",
        title: { en: "Individuals", ru: "Люди", uk: "Люди" },
        body: {
          en: "HR / HM / senior / founder cards with Access · Leverage · Fit — direct email, not spray.",
          ru: "Карточки HR / HM / senior / founder с Access · Leverage · Fit — прямой email, не спрей.",
          uk: "Картки HR / HM / senior / founder з Access · Leverage · Fit — прямий email, не спрей.",
        },
        image: shot("hire-desk", "individuals-viewport.jpg"),
        caption: { en: "People board", ru: "Доска людей", uk: "Дошка людей" },
      },
      {
        id: "harvest",
        title: { en: "MAX LIVE harvest", ru: "MAX LIVE сбор", uk: "MAX LIVE збір" },
        body: {
          en: "Remotive / ATS boards / HTML+proxy — stop, live log, segment quotas.",
          ru: "Remotive / ATS / HTML+proxy — стоп, живой лог, квоты по сегментам.",
          uk: "Remotive / ATS / HTML+proxy — стоп, живий лог, квоти за сегментами.",
        },
        image: shot("hire-desk", "harvest-viewport.jpg"),
        caption: { en: "Harvest control", ru: "Пульт сбора", uk: "Пульт збору" },
      },
    ],
    architecture: {
      en: "Next.js HUD + Firebase/local jobs store + harvest workers. Scoring in lib.",
      ru: "Next.js HUD + Firebase/локальный store + harvest. Скоринг в lib.",
      uk: "Next.js HUD + Firebase/локальний store + harvest. Скоринг у lib.",
    },
    code: `// fit × reach → priority → queue
score(job) → queue.sort() → apply.next()`,
  },
  {
    id: "drift",
    index: "07",
    title: { en: "DRIFT Dealership", ru: "DRIFT автосалон", uk: "DRIFT автосалон" },
    accent: { en: "Auto retail", ru: "Автосалон", uk: "Автосалон" },
    nav: { en: "DRIFT", ru: "DRIFT", uk: "DRIFT" },
    hook: {
      en: "A bilingual dealership: live inventory, car order, buyout, and an owner desk — UA / EN, no CRM graveyard.",
      ru: "Двуязычный автосалон: живой каталог, заказ авто, выкуп и кабинет хозяина — UA / EN, без склада CRM.",
      uk: "Двомовний автосалон: живий каталог, замовлення авто, викуп і кабінет господаря — UA / EN, без складу CRM.",
    },
    role: {
      en: "Product · Dealership site",
      ru: "Продукт · сайт автосалона",
      uk: "Продукт · сайт автосалону",
    },
    year: "2026",
    tech: ["Next.js", "Three.js", "Framer Motion", "Upstash"],
    glow: "radial-gradient(ellipse 90% 75% at 48% 30%, rgba(255, 140, 40, 0.08) 0%, rgba(67, 20, 7, 0.05) 42%, transparent 72%)",
    image: shot("drift", "hero-viewport.jpg"),
    imageCaption: {
      en: "Hero — dealership, source, inspect, paperwork",
      ru: "Главный экран — автосалон, подбор, проверка, оформление",
      uk: "Головний екран — автосалон, підбір, перевірка, оформлення",
    },
    link: "https://drift-pro.vercel.app",
    problem: {
      en: "A lot that only spoke one language, with inventory stuck in chats — no public catalog, no owner desk.",
      ru: "Салон на одном языке, каталог в переписках — без публичной витрины и кабинета хозяина.",
      uk: "Салон однією мовою, каталог у листуванні — без публічної вітрини і кабінету господаря.",
    },
    build: {
      en: "Next.js dealership with UA/EN UI, live stock, order + buyout forms, PIN owner desk.",
      ru: "Автосалон на Next.js: UI UA/EN, живое наличие, формы заказа и выкупа, кабинет хозяина за PIN.",
      uk: "Next.js автосалон: UI UA/EN, жива наявність, форми замовлення і викупу, кабінет господаря за PIN.",
    },
    result: {
      en: "A working lot in two languages — English clients and UA speakers see matching screens.",
      ru: "Рабочий салон на двух языках — EN-клиенты и UA видят свои экраны.",
      uk: "Робочий салон двома мовами — EN-клієнти і UA бачать свої екрани.",
    },
    overview: {
      en: [
        "Not a brochure — a working lot: stock and sold cars, Telegram, order matching, and same-day buyout.",
        "Owner desk is a PIN-locked control surface: inventory, orders and buyout requests update in real time.",
      ],
      ru: [
        "Не брошюра — рабочий салон: наличие и проданные, Telegram, подбор под заказ и выкуп в тот же день.",
        "Кабинет хозяина под PIN: каталог, заявки на подбор и выкуп обновляются в реальном времени.",
      ],
      uk: [
        "Не брошура — робочий салон: наявність і продані, Telegram, підбір під замовлення і викуп того ж дня.",
        "Кабінет господаря під PIN: каталог, заявки на підбір і викуп оновлюються в реальному часі.",
      ],
    },
    features: [
      {
        id: "hero",
        title: { en: "Hero", ru: "Главный экран", uk: "Головний екран" },
        body: {
          en: "Dark dealership HUD with 3D mark, UA / EN toggle, and a ticker of sourcing · buyout · inspection.",
          ru: "Тёмный HUD салона с 3D-маркой, тумблером UA / EN и тикером: подбор · выкуп · проверка.",
          uk: "Темний HUD салону з 3D-маркою, тумблером UA / EN і тікером: підбір · викуп · перевірка.",
        },
        image: shot("drift", "hero-viewport.jpg"),
        caption: { en: "Home — EN", ru: "Главная — RU", uk: "Головна — UA" },
      },
      {
        id: "catalog",
        title: { en: "Inventory", ru: "Каталог", uk: "Каталог" },
        body: {
          en: "Available / sold rails with live counts. Cards carry price, year, engine and gearbox.",
          ru: "Полосы «в наличии» и «продано» с живым счётчиком. На карточках цена, год, мотор и коробка.",
          uk: "Смуги «в наявності» і «продано» з живим лічильником. На картках ціна, рік, мотор і коробка.",
        },
        image: shot("drift", "catalog-viewport.jpg"),
        caption: { en: "Stock grid", ru: "Сетка наличия", uk: "Сітка наявності" },
      },
      {
        id: "detail",
        title: { en: "Car page", ru: "Карточка авто", uk: "Картка авто" },
        body: {
          en: "Gallery, specs, save / compare, and a direct message to the owner about this car.",
          ru: "Галерея, паспорт машины, избранное / сравнение и сообщение хозяину по этой машине.",
          uk: "Галерея, паспорт машини, добірка / порівняння і повідомлення господарю по цій машині.",
        },
        image: shot("drift", "detail-viewport.jpg"),
        caption: { en: "Golf · 2018", ru: "Golf · 2018", uk: "Golf · 2018" },
      },
      {
        id: "order",
        title: { en: "Order a car", ru: "Заказ авто", uk: "Замовлення авто" },
        body: {
          en: "Budget, make, year, mileage — match against stock, or send a request to the owner.",
          ru: "Бюджет, марка, год, пробег — сверка с наличием или заявка хозяину.",
          uk: "Бюджет, марка, рік, пробіг — звірка з наявністю або заявка господарю.",
        },
        image: shot("drift", "order-viewport.jpg"),
        caption: { en: "Sourcing form", ru: "Форма подбора", uk: "Форма підбору" },
      },
      {
        id: "sell",
        title: { en: "Buyout", ru: "Выкуп", uk: "Викуп" },
        body: {
          en: "Sell-side passport plus photos. Owner sees the request in the desk the same day.",
          ru: "Паспорт машины на продажу плюс фото. Хозяин видит заявку в кабинете в тот же день.",
          uk: "Паспорт машини на продаж плюс фото. Господар бачить заявку в кабінеті того ж дня.",
        },
        image: shot("drift", "sell-viewport.jpg"),
        caption: { en: "Buyout form", ru: "Форма выкупа", uk: "Форма викупу" },
      },
      {
        id: "how",
        title: { en: "How it works", ru: "Как купить", uk: "Як купити" },
        body: {
          en: "Three steps: budget, inspection, paperwork. No fairy tales, no unique offers.",
          ru: "Три шага: бюджет, проверка, оформление. Без сказок и «уникальных предложений».",
          uk: "Три кроки: бюджет, перевірка, оформлення. Без казок і «унікальних пропозицій».",
        },
        image: shot("drift", "how-viewport.jpg"),
        caption: { en: "Three steps", ru: "Три шага", uk: "Три кроки" },
      },
      {
        id: "owner",
        title: { en: "Owner desk", ru: "Кабинет хозяина", uk: "Кабінет господаря" },
        body: {
          en: "PIN-locked ops: inventory, add car, customer orders, buyout queue — live.",
          ru: "Операционка под PIN: каталог, добавление авто, заказы клиентов, очередь выкупа.",
          uk: "Операційка під PIN: каталог, додавання авто, замовлення клієнтів, черга викупу.",
        },
        image: shot("drift", "owner-viewport.jpg"),
        caption: { en: "Owner control", ru: "Пульт хозяина", uk: "Пульт господаря" },
      },
    ],
    architecture: {
      en: "Next.js App Router + UA/EN dictionaries. Catalog and leads persist to Upstash on Vercel, local JSON in dev. Owner desk behind a PIN.",
      ru: "Next.js App Router + словари UA / EN. Каталог и заявки — Upstash на Vercel, локальный JSON в dev. Кабинет хозяина за PIN.",
      uk: "Next.js App Router + словники UA / EN. Каталог і заявки — Upstash на Vercel, локальний JSON у dev. Кабінет господаря за PIN.",
    },
    code: `// inventory → order → owner desk
catalog.filter() → order.submit() → owner.sync()`,
  },
];
