// https://mahallify.us/p/<kind>/<id> — one post's page.
//
// A post shared out of the app travels as this address (the app's
// `src/lib/postLinks.ts`). Three readers ask for it:
//
//   * a link-preview bot (Telegram, WhatsApp, iMessage) — it reads the Open
//     Graph tags and draws the title, a summary line and the photo;
//   * a phone WITHOUT the app — it gets the post's card, "Get Mahallify" for
//     its own store, and an Open button for when the app is installed;
//   * a phone WITH a build that has the Universal / App Link never gets here:
//     the OS opens the post in the app instead.
//
// WHAT IS SHOWN is the post's own facts (price, type, when, where, who posted
// it), the first photo, and an excerpt of its text — EXCEPT for a charity
// campaign, which shows its title, needs, end date, area and cover and never
// its story or ways to give: the story is where an organizer writes their own
// payment link, and nothing here may carry one (the app's CLAUDE.md, Charity).
// Text is printed as plain text, never linkified. The page is `noindex`: it
// exists so a forwarded link previews, not so search engines list people's
// posts. A poster is named by FIRST name only, an anonymous question not at
// all, and a post made as a page by the page.
//
// PAGES, PEOPLE AND CIRCLES have a page here too, under the same /p/ prefix
// (the one the app's Universal / App Link config claims): `business` and
// `community` (a business or community page, by its id), `pro` (a
// professional, by the PERSON's id — the profile screen's key) and `circle`.
// A professional is named by FIRST name and drawn with their PROFILE PHOTO
// (product's call): a round face at the head of the card and the preview's
// image — they are listed in the Directory to be found, and the face is what
// the app's own row shows. A business or community
// page names its owner the same way, by first name ("Owner: Aziz"), and that
// line — like a post's "Posted by" — is in the link preview's text too. A circle shows what the
// app's Explore shows anyone — name, cover, size, private or public — and
// never who is in it, even for a private one. A MESSAGE link to a PUBLIC
// circle (`?m=`) quotes that one message by its author's first name, as
// Telegram previews a public group's; a private circle's never.
//
// WHAT IS READ goes through the anon key and RLS, and the page adds its own
// `status = approved` and `is_active` test on top, because several listing
// tables let anyone read pending and rejected rows. A row that fails either
// reads as "no longer available", the same as one that is gone. Who posted it
// is a SEPARATE best-effort read, so a failure there costs a byline, never the
// page.

// PRODUCTION, and the only database mahallify.us ever reads. The key is the
// PUBLISHABLE one — the same one every installed app carries. RLS is the gate,
// never this key.
const PROD = {
  url: 'https://clqvjgvvctxiddygsrdc.supabase.co',
  key: 'sb_publishable_obdgsQkXsclyCmilF1ngKQ_heV0__iu',
  site: 'https://mahallify.us',
  scheme: 'mahallify',
  androidPackage: 'com.mahallify.app',
  storeBanner: true,
};

// The DEV project, read only by the `dev` branch's preview deployment
// (dev.mahallify.us, or its alias dev.mahallify-landing.pages.dev) — where the
// app's dev builds point their
// shared links (EXPO_PUBLIC_SITE_URL in its .env.local) — so a post that
// exists only in dev still previews. Chosen by HOST rather than by a Pages
// variable because the dashboard offers no Preview-only variables; the key is
// the dev project's public anon key, as public as the one above.
//
// Its Open button reaches EXPO GO only (`?exp=`, below): the store app reads
// production and would answer a dev post with "not found", so without an
// Expo Go address there is no Open at all. No Smart App Banner either: that
// names the store app.
const DEV = {
  url: 'https://ysbkniochkmgjpaubxgw.supabase.co',
  key: 'sb_publishable_KDLNjzvuppFO7-u-ZFsagw_nIOAPT0p',
  scheme: null,
  androidPackage: null,
  storeBanner: false,
};

// A link shared from EXPO GO carries the sharer's dev server, `?exp=exp://
// 192.168.1.5:8081` (the app's postLinks.ts): Expo Go answers no app scheme,
// so this is the only way Open can reach it. Honoured on the DEV preview only,
// and only for a bare local-network or Expo-tunnel address — nothing else can
// be smuggled into the button.
const EXPO_GO_SERVER =
  /^exps?:\/\/(localhost|127(\.\d{1,3}){3}|10(\.\d{1,3}){3}|192\.168(\.\d{1,3}){2}|172\.(1[6-9]|2\d|3[01])(\.\d{1,3}){2}|[a-z0-9-]+(\.[a-z0-9-]+)*\.exp\.direct)(:\d{1,5})?$/i;

const has = (obj, key) => typeof key === 'string' && Object.hasOwn(obj, key);

function expoGoOf(url, db) {
  if (db === PROD) return null;
  const exp = url.searchParams.get('exp');
  return exp && EXPO_GO_SERVER.test(exp) ? exp : null;
}

// The dev site's addresses: its own subdomain (a CNAME to the `dev` branch's
// alias), and that alias itself. Everything else — mahallify.us, www, the
// production pages.dev — is production.
function isDevHost(host) {
  return host === 'dev.mahallify.us' || (host.startsWith('dev.') && host.endsWith('.pages.dev'));
}

function dbOf(url) {
  return isDevHost(url.hostname) ? { ...DEV, site: url.origin } : PROD;
}

const APP_STORE = 'https://apps.apple.com/app/id6762940667';
const PLAY_STORE = 'https://play.google.com/store/apps/details?id=com.mahallify.app';

// The Play link CARRIES THE POST. Most people tapping a link in a Telegram
// group have no app yet; after the install, the first open was the welcome
// and the post they came for was gone. Play hands `referrer` to the app once
// (the Install Referrer API), and the app routes it like the link itself
// (`useInstallReferrerLink`, `routeForPostLink`). The value is this page's
// own `/p/` path, so the app validates it with the same parser.
function playFor(kind, id, message) {
  const path = `p/${kind}/${id}${message ? `?m=${message}` : ''}`;
  return `${PLAY_STORE}&referrer=${encodeURIComponent(path)}`;
}
const APP_STORE_ID = '6762940667';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// The app's category JEWELS (its src/styles/jewels.ts): [light, dark]. A
// kind's colour is the one its stream rail gives it (kindMeta.ts).
const JEWELS = {
  saffron: ['#A35F00', '#FFB547'],
  pomegranate: ['#B0243F', '#FF7C93'],
  lapis: ['#2445C2', '#8EA8FF'],
  turquoise: ['#00737D', '#3FD6DC'],
  emerald: ['#157A47', '#4FD996'],
  amethyst: ['#7135C2', '#C29CFF'],
  rose: ['#A8326F', '#FF8DC8'],
  coral: ['#B4471F', '#FF9871'],
  pistachio: ['#4F7310', '#B5E35A'],
  cerulean: ['#00639E', '#5CC2FF'],
  gold: ['#876600', '#F2CF4A'],
  plum: ['#8A2E8F', '#E58AE8'],
};

// A page can post more kinds than the columns above name (00268: a community's
// job, sale, trip, deal or story, a business's event; 00276: a business's
// service, a community's lost & found). Those link columns are read APART, in
// `bylineOf`, so a database without them costs the page's name on the byline,
// never the page — fold them into `cols` once both databases are known to
// carry them.
const LATER_LINKS = {
  job: 'organization_id',
  sale: 'organization_id',
  travel: 'organization_id',
  deal: 'organization_id',
  event: 'business_id',
  news: 'organization_id',
  service: 'business_id',
  lost: 'organization_id',
};

// Each kind's table, the columns its card is drawn from, where its photo
// lives, its jewel and the app SCREEN it opens. Mirrors SOURCES in the app's
// src/features/share/sharedPost.ts — the kind words are a public URL format,
// so this set only ever grows. Every column here exists in BOTH databases; one
// that does not is a 400, which reads as "isn't available".
//
// `screen` is the route every installed build already has
// (`mahallify://housing/<id>`), NOT `p/<kind>/<id>`: only builds with the new
// `+native-intent` know `/p/`, and on any other one Open landed on "This
// screen doesn't exist".
const OFFER_COLS =
  'id,title,description,post_type,price,price_type,condition,city,state,travel_direction,travel_destination,travel_destination_city,travel_departure_date,travel_return_date,status,is_active,availability,user_id,business_id,created_at';
const KINDS = {
  housing: {
    table: 'housing',
    cols: 'id,title,description,price,listing_type,bedrooms,bathrooms,city,state,status,is_active,availability,user_id,created_at',
    photos: 'housing',
    screen: 'housing',
    jewel: 'turquoise',
  },
  job: {
    table: 'jobs',
    cols: 'id,title,description,pay_min,pay_max,pay_period,job_type,city,state,status,is_active,availability,user_id,business_id,created_at',
    photos: 'job',
    screen: 'job',
    jewel: 'lapis',
  },
  sale: { table: 'community_offers', cols: OFFER_COLS, photos: 'offer', screen: 'offer', jewel: 'saffron' },
  travel: { table: 'community_offers', cols: OFFER_COLS, photos: 'offer', screen: 'offer', jewel: 'cerulean' },
  deal: { table: 'community_offers', cols: OFFER_COLS, photos: 'offer', screen: 'offer', jewel: 'pistachio' },
  event: {
    table: 'events',
    cols: 'id,title,description,start_date,end_date,timezone,recurrence,recurrence_interval,recurrence_weekdays,recurrence_until,ends_at,venue,event_format,price,price_type,city,state,status,is_active,user_id,organization_id,created_at',
    photos: 'event',
    screen: 'event',
    jewel: 'rose',
  },
  // NO `description`, NO `donate_links`, NO `goal_amount`: see the note at the top.
  charity: {
    table: 'charity_campaigns',
    cols: 'id,title,cover_url,needs,deadline,city,state,status,is_active,availability,expires_at,user_id,organization_id,created_at',
    screen: 'charity',
    jewel: 'pomegranate',
  },
  question: {
    table: 'mahalla_posts',
    cols: 'id,title,body,image_urls,comment_count,is_anonymous,state,status,user_id,created_at',
    screen: 'mahalla',
    jewel: 'amethyst',
  },
  news: {
    table: 'news_posts',
    cols: 'id,title,description,origin,source_url,source_name,published_on,image_urls,city,state,status,is_active,user_id,created_at',
    screen: 'news',
    jewel: 'emerald',
  },
  ride: {
    table: 'ride_offers',
    cols: 'id,title,description,price,price_type,routes,seats,image_urls,city,state,status,is_active,availability,user_id,created_at',
    screen: 'ride',
    jewel: 'coral',
  },
  // 00275. Until that migration is in a database, its page reads "isn't
  // available" (the table is a 400), which is the honest answer.
  service: {
    table: 'service_posts',
    cols: 'id,title,description,mode,service,price,price_type,image_urls,city,state,status,is_active,availability,user_id,created_at',
    screen: 'service',
    jewel: 'plum',
  },
  lost: {
    table: 'lost_found_posts',
    cols: 'id,title,description,mode,item,happened_on,image_urls,city,state,status,is_active,availability,user_id,created_at',
    screen: 'lost',
    jewel: 'gold',
  },
  // ── Not posts: `page` kinds have no byline, no date and their own copy. ──
  business: {
    table: 'businesses',
    cols: 'id,name,tagline,description,category,city,state,logo_url,cover_url,theme_color,review_count,avg_rating,status,is_active,user_id,created_at',
    screen: 'business',
    jewel: 'saffron',
    page: true,
  },
  community: {
    table: 'organizations',
    cols: 'id,name,tagline,description,category,city,state,logo_url,cover_url,theme_color,status,is_active,user_id,created_at',
    screen: 'organization',
    jewel: 'coral',
    page: true,
  },
  // By the person's id. `user/<id>` is the route EVERY build has — 2.0
  // redirects it to the profile, 1.x has no `profile` route at all.
  pro: {
    table: 'professionals',
    by: 'user_id',
    cols: 'id,user_id,specialties,category,years_experience,company,title,bio,state,status,created_at',
    screen: 'user',
    jewel: 'lapis',
    page: true,
  },
  circle: {
    table: 'circles',
    cols: 'id,name,description,cover_url,is_private,member_count,area,area_state,status,created_at',
    screen: 'circle',
    jewel: 'amethyst',
    page: true,
  },
};

// ── BEGIN GENERATED LABELS (tools/page-labels.py) ──
// The app's words for specialties and page categories, from its src/i18n
// bundles, and its state names. Do not edit by hand: re-run the tool.
const LABELS = {
  "en": {
    "biz": {
      "appliance_repair": "Appliance Repair",
      "auto": "Auto",
      "auto_parts": "Auto Parts",
      "bakery": "Bakery",
      "barber": "Barber",
      "beauty": "Beauty",
      "bookstore": "Bookstore",
      "butcher": "Butcher",
      "cafe": "Cafe",
      "car_repair": "Car Repair",
      "car_wash": "Car Wash",
      "catering": "Catering",
      "childcare": "Childcare",
      "cleaning": "Cleaning",
      "clothing": "Clothing",
      "construction": "Construction",
      "consulting": "Consulting",
      "dental": "Dental",
      "desserts": "Desserts & Sweets",
      "driving_school": "Driving School",
      "dry_cleaning": "Dry Cleaning",
      "education": "Education",
      "electrical": "Electrical",
      "electronics_repair": "Electronics Repair",
      "entertainment": "Entertainment",
      "event_venue": "Event Venue",
      "fast_food": "Fast Food",
      "financial": "Financial Services",
      "fitness": "Fitness",
      "florist": "Florist",
      "funeral": "Funeral Services",
      "furniture": "Furniture",
      "gas_station": "Gas Station",
      "gift_shop": "Gift Shop",
      "grocery": "Grocery",
      "home_repair": "Handyman & Repair",
      "hotel": "Hotel & Lodging",
      "hvac": "Heating & Cooling",
      "insurance": "Insurance",
      "it_services": "IT Services",
      "jewelry": "Jewelry",
      "lab": "Medical Lab",
      "landscaping": "Landscaping",
      "legal": "Legal",
      "liquor_store": "Liquor Store",
      "locksmith": "Locksmith",
      "marketing": "Marketing",
      "meal_delivery": "Home Kitchen / Meal Delivery",
      "medical": "Medical",
      "mental_health": "Mental Health",
      "mobile_shop": "Phone & Mobile",
      "money_transfer": "Money Transfer",
      "moving": "Moving & Storage",
      "nails": "Nail Salon",
      "notary": "Notary",
      "optometry": "Optometry",
      "other": "Other",
      "painting": "Painting",
      "party_rental": "Party Rental",
      "pest_control": "Pest Control",
      "pet_store": "Pet Store",
      "pharmacy": "Pharmacy",
      "photography": "Photography",
      "physical_therapy": "Physical Therapy",
      "plumbing": "Plumbing",
      "real_estate": "Real Estate",
      "restaurant": "Restaurant",
      "retail": "Retail",
      "roofing": "Roofing",
      "salon": "Salon",
      "spa": "Spa & Massage",
      "tattoo": "Tattoo & Piercing",
      "tax": "Tax & Accounting",
      "taxi": "Taxi & Rideshare",
      "tea_house": "Tea House",
      "tire_shop": "Tire Shop",
      "translation": "Translation",
      "travel": "Travel",
      "trucker_food": "Trucker Food Delivery",
      "trucking": "Trucking",
      "veterinary": "Veterinary"
    },
    "craft": "{{craft}} Professional",
    "org": {
      "charity": "Charity & Aid",
      "community_center": "Community Center",
      "consulate": "Embassy & Consulate",
      "cultural_center": "Cultural Center",
      "diaspora_association": "Diaspora Association",
      "education": "Language & Weekend School",
      "legal_aid": "Legal Aid & Immigrant Services",
      "media": "Diaspora Media",
      "other": "Other",
      "religious_center": "Religious Center",
      "sports_club": "Sports Club",
      "student_association": "Student Association",
      "womens_org": "Women's Organization",
      "youth_org": "Youth Organization"
    },
    "proCategory": {
      "arts": "Arts",
      "business": "Business",
      "community_leader": "Community leader",
      "construction": "Construction & trades",
      "education": "Education",
      "engineering": "Engineering",
      "finance": "Finance",
      "government": "Government",
      "hospitality": "Hospitality",
      "law_enforcement": "Law enforcement",
      "legal": "Legal",
      "media": "Media",
      "medical": "Medical",
      "nonprofit": "Nonprofit",
      "other": "Other",
      "politics": "Politics",
      "public_sector": "Public sector",
      "real_estate": "Real estate",
      "religious_leader": "Religious leader",
      "science": "Science",
      "social_work": "Social work",
      "sports": "Sports & fitness",
      "tech": "Technology",
      "transportation": "Transportation",
      "youth_community_leader": "Youth community leader"
    },
    "spec": {
      "accountant": "Accountant / CPA",
      "auto_body": "Auto body",
      "auto_mechanic": "Auto mechanic",
      "baker": "Baker",
      "barber": "Barber",
      "beauty_expert": "Beauty expert",
      "bookkeeper": "Bookkeeper",
      "business_lawyer": "Business lawyer",
      "business_owner": "Business owner",
      "car_dealer": "Car dealer",
      "carpenter": "Carpenter",
      "caterer": "Caterer",
      "chef": "Chef",
      "community_leader": "Community leader",
      "data_analyst": "Data analyst",
      "daycare": "Daycare",
      "dentist": "Dentist",
      "designer": "Designer",
      "device_repair": "Phone & computer repair",
      "doctor": "Doctor",
      "driving_instructor": "Driving instructor",
      "electrician": "Electrician",
      "event_planner": "Event planner",
      "family_lawyer": "Family lawyer",
      "financial_advisor": "Financial advisor",
      "general_contractor": "General contractor",
      "hair_stylist": "Hair stylist",
      "handyman": "Handyman",
      "home_health_aide": "Home health aide",
      "home_inspector": "Home inspector",
      "house_cleaner": "House cleaner",
      "hvac_technician": "HVAC technician",
      "imam": "Imam",
      "immigration_lawyer": "Immigration lawyer",
      "insurance_agent": "Insurance agent",
      "it_support": "IT support",
      "language_teacher": "Language teacher",
      "lash_brow_artist": "Lash & brow artist",
      "locksmith": "Locksmith",
      "makeup_artist": "Makeup artist",
      "massage_therapist": "Massage therapist",
      "mortgage_broker": "Mortgage broker",
      "movers": "Movers",
      "nail_technician": "Nail technician",
      "nanny": "Nanny / childcare",
      "notary": "Notary",
      "nurse": "Nurse",
      "optometrist": "Optometrist",
      "painter": "Painter",
      "paralegal": "Paralegal",
      "pediatrician": "Pediatrician",
      "pharmacist": "Pharmacist",
      "photographer": "Photographer",
      "physical_therapist": "Physical therapist",
      "plumber": "Plumber",
      "property_manager": "Property manager",
      "quran_teacher": "Quran teacher",
      "real_estate_lawyer": "Real estate lawyer",
      "realtor": "Realtor",
      "social_worker": "Social worker",
      "software_engineer": "Software engineer",
      "tailor": "Tailor",
      "tax_preparer": "Tax preparer",
      "teacher": "Teacher",
      "therapist": "Therapist",
      "translator": "Translator",
      "truck_driver": "Truck driver (CDL)",
      "tutor": "Tutor",
      "volunteer_coordinator": "Volunteer coordinator",
      "youth_leader": "Youth leader"
    },
    "years": {
      "0": "Under 1 year",
      "1": "1–2 years",
      "10": "10+ years",
      "3": "3–5 years",
      "6": "6–10 years"
    }
  },
  "ru": {
    "biz": {
      "appliance_repair": "Ремонт бытовой техники",
      "auto": "Авто",
      "auto_parts": "Автозапчасти",
      "bakery": "Пекарня",
      "barber": "Барбершоп",
      "beauty": "Красота",
      "bookstore": "Книжный магазин",
      "butcher": "Мясная лавка",
      "cafe": "Кафе",
      "car_repair": "Авторемонт",
      "car_wash": "Автомойка",
      "catering": "Кейтеринг",
      "childcare": "Детский уход",
      "cleaning": "Уборка",
      "clothing": "Одежда",
      "construction": "Строительство",
      "consulting": "Консалтинг",
      "dental": "Стоматология",
      "desserts": "Десерты и сладости",
      "driving_school": "Автошкола",
      "dry_cleaning": "Химчистка",
      "education": "Образование",
      "electrical": "Электрика",
      "electronics_repair": "Ремонт техники",
      "entertainment": "Развлечения",
      "event_venue": "Площадка для мероприятий",
      "fast_food": "Фастфуд",
      "financial": "Финансовые услуги",
      "fitness": "Фитнес",
      "florist": "Цветочный магазин",
      "funeral": "Ритуальные услуги",
      "furniture": "Мебель",
      "gas_station": "Заправка",
      "gift_shop": "Магазин подарков",
      "grocery": "Продукты",
      "home_repair": "Мастер на час",
      "hotel": "Гостиницы и жильё",
      "hvac": "Отопление и кондиционеры",
      "insurance": "Страхование",
      "it_services": "IT-услуги",
      "jewelry": "Ювелирные изделия",
      "lab": "Медицинская лаборатория",
      "landscaping": "Ландшафтные работы",
      "legal": "Юридические",
      "liquor_store": "Алкогольный магазин",
      "locksmith": "Замки и ключи",
      "marketing": "Маркетинг",
      "meal_delivery": "Домашняя кухня / доставка еды",
      "medical": "Медицина",
      "mental_health": "Психологическая помощь",
      "mobile_shop": "Телефоны и связь",
      "money_transfer": "Перевод денег",
      "moving": "Переезд и хранение",
      "nails": "Маникюрный салон",
      "notary": "Нотариус",
      "optometry": "Оптометрия",
      "other": "Другое",
      "painting": "Малярные работы",
      "party_rental": "Аренда для праздников",
      "pest_control": "Борьба с вредителями",
      "pet_store": "Зоомагазин",
      "pharmacy": "Аптека",
      "photography": "Фотография",
      "physical_therapy": "Физиотерапия",
      "plumbing": "Сантехника",
      "real_estate": "Недвижимость",
      "restaurant": "Ресторан",
      "retail": "Торговля",
      "roofing": "Кровельные работы",
      "salon": "Салон",
      "spa": "Спа и массаж",
      "tattoo": "Тату и пирсинг",
      "tax": "Налоги и бухгалтерия",
      "taxi": "Такси и попутчики",
      "tea_house": "Чайхана",
      "tire_shop": "Шиномонтаж",
      "translation": "Переводы",
      "travel": "Туризм",
      "trucker_food": "Доставка еды дальнобойщикам",
      "trucking": "Грузоперевозки",
      "veterinary": "Ветеринария"
    },
    "craft": "Специалист: {{craft}}",
    "org": {
      "charity": "Благотворительность и помощь",
      "community_center": "Общественный центр",
      "consulate": "Посольство и консульство",
      "cultural_center": "Культурный центр",
      "diaspora_association": "Ассоциация диаспоры",
      "education": "Языковая и воскресная школа",
      "legal_aid": "Юридическая помощь и услуги иммигрантам",
      "media": "СМИ диаспоры",
      "other": "Другое",
      "religious_center": "Религиозный центр",
      "sports_club": "Спортивный клуб",
      "student_association": "Студенческая ассоциация",
      "womens_org": "Женская организация",
      "youth_org": "Молодёжная организация"
    },
    "proCategory": {
      "arts": "Искусство",
      "business": "Бизнес",
      "community_leader": "Лидер сообщества",
      "construction": "Строительство и ремёсла",
      "education": "Образование",
      "engineering": "Инженерия",
      "finance": "Финансы",
      "government": "Государственная служба",
      "hospitality": "Гостеприимство",
      "law_enforcement": "Правоохранительные органы",
      "legal": "Юридические",
      "media": "Медиа",
      "medical": "Медицина",
      "nonprofit": "НКО",
      "other": "Другое",
      "politics": "Политика",
      "public_sector": "Государственный сектор",
      "real_estate": "Недвижимость",
      "religious_leader": "Религиозный лидер",
      "science": "Наука",
      "social_work": "Социальная работа",
      "sports": "Спорт и фитнес",
      "tech": "Технологии",
      "transportation": "Транспорт",
      "youth_community_leader": "Молодёжный лидер сообщества"
    },
    "spec": {
      "accountant": "Бухгалтер / CPA",
      "auto_body": "Кузовной ремонт",
      "auto_mechanic": "Автомеханик",
      "baker": "Пекарь",
      "barber": "Барбер",
      "beauty_expert": "Бьюти-мастер",
      "bookkeeper": "Счетовод",
      "business_lawyer": "Бизнес-юрист",
      "business_owner": "Владелец бизнеса",
      "car_dealer": "Автодилер",
      "carpenter": "Плотник",
      "caterer": "Кейтеринг",
      "chef": "Повар",
      "community_leader": "Лидер общины",
      "data_analyst": "Аналитик данных",
      "daycare": "Детский сад",
      "dentist": "Стоматолог",
      "designer": "Дизайнер",
      "device_repair": "Ремонт телефонов и компьютеров",
      "doctor": "Врач",
      "driving_instructor": "Инструктор по вождению",
      "electrician": "Электрик",
      "event_planner": "Организатор мероприятий",
      "family_lawyer": "Семейный адвокат",
      "financial_advisor": "Финансовый консультант",
      "general_contractor": "Генподрядчик",
      "hair_stylist": "Парикмахер-стилист",
      "handyman": "Мастер на все руки",
      "home_health_aide": "Сиделка",
      "home_inspector": "Инспектор жилья",
      "house_cleaner": "Уборка домов",
      "hvac_technician": "Мастер по отоплению и кондиционерам",
      "imam": "Имам",
      "immigration_lawyer": "Иммиграционный адвокат",
      "insurance_agent": "Страховой агент",
      "it_support": "IT-поддержка",
      "language_teacher": "Преподаватель языка",
      "lash_brow_artist": "Мастер по ресницам и бровям",
      "locksmith": "Слесарь по замкам",
      "makeup_artist": "Визажист",
      "massage_therapist": "Массажист",
      "mortgage_broker": "Ипотечный брокер",
      "movers": "Грузчики и переезды",
      "nail_technician": "Мастер маникюра",
      "nanny": "Няня",
      "notary": "Нотариус",
      "nurse": "Медсестра",
      "optometrist": "Оптометрист",
      "painter": "Маляр",
      "paralegal": "Помощник юриста",
      "pediatrician": "Педиатр",
      "pharmacist": "Фармацевт",
      "photographer": "Фотограф",
      "physical_therapist": "Физиотерапевт",
      "plumber": "Сантехник",
      "property_manager": "Управляющий недвижимостью",
      "quran_teacher": "Учитель Корана",
      "real_estate_lawyer": "Адвокат по недвижимости",
      "realtor": "Риелтор",
      "social_worker": "Социальный работник",
      "software_engineer": "Программист",
      "tailor": "Портной",
      "tax_preparer": "Налоговый консультант",
      "teacher": "Учитель",
      "therapist": "Психотерапевт",
      "translator": "Переводчик",
      "truck_driver": "Водитель грузовика (CDL)",
      "tutor": "Репетитор",
      "volunteer_coordinator": "Координатор волонтёров",
      "youth_leader": "Молодёжный лидер"
    },
    "years": {
      "0": "Меньше года",
      "1": "1–2 года",
      "10": "10+ лет",
      "3": "3–5 лет",
      "6": "6–10 лет"
    }
  },
  "uz": {
    "biz": {
      "appliance_repair": "Maishiy texnika taʼmiri",
      "auto": "Avto",
      "auto_parts": "Avtoehtiyot qismlar",
      "bakery": "Nonvoyxona",
      "barber": "Sartaroshxona",
      "beauty": "Goʻzallik",
      "bookstore": "Kitob doʻkoni",
      "butcher": "Qassobxona",
      "cafe": "Kafe",
      "car_repair": "Avtotaʼmirlash",
      "car_wash": "Avtomoyka",
      "catering": "Keytering",
      "childcare": "Bolalar parvarishi",
      "cleaning": "Tozalash",
      "clothing": "Kiyim-kechak",
      "construction": "Qurilish",
      "consulting": "Konsalting",
      "dental": "Stomatologiya",
      "desserts": "Desertlar va shirinliklar",
      "driving_school": "Haydovchilik maktabi",
      "dry_cleaning": "Quruq tozalash",
      "education": "Taʼlim",
      "electrical": "Elektr ishlari",
      "electronics_repair": "Texnika taʼmiri",
      "entertainment": "Koʻngilochar",
      "event_venue": "Tadbirlar zali",
      "fast_food": "Fastfud",
      "financial": "Moliyaviy xizmatlar",
      "fitness": "Fitnes",
      "florist": "Gul doʻkoni",
      "funeral": "Marosim xizmatlari",
      "furniture": "Mebel",
      "gas_station": "Yoqilgʻi shoxobchasi",
      "gift_shop": "Sovgʻalar doʻkoni",
      "grocery": "Oziq-ovqat",
      "home_repair": "Uy ustasi",
      "hotel": "Mehmonxona va turar joy",
      "hvac": "Isitish va sovutish",
      "insurance": "Sugʻurta",
      "it_services": "IT xizmatlari",
      "jewelry": "Zargarlik buyumlari",
      "lab": "Tibbiy laboratoriya",
      "landscaping": "Obodonlashtirish",
      "legal": "Yuridik",
      "liquor_store": "Spirtli ichimliklar doʻkoni",
      "locksmith": "Qulf ustasi",
      "marketing": "Marketing",
      "meal_delivery": "Uy oshxonasi / ovqat yetkazish",
      "medical": "Tibbiy",
      "mental_health": "Ruhiy salomatlik",
      "mobile_shop": "Telefonlar va aloqa",
      "money_transfer": "Pul oʻtkazish",
      "moving": "Koʻchish xizmati",
      "nails": "Manikyur saloni",
      "notary": "Notarius",
      "optometry": "Optometriya",
      "other": "Boshqa",
      "painting": "Boʻyoq ishlari",
      "party_rental": "Bayram jihozlari ijarasi",
      "pest_control": "Zararkunandalarga qarshi kurash",
      "pet_store": "Uy hayvonlari doʻkoni",
      "pharmacy": "Dorixona",
      "photography": "Fotosurat",
      "physical_therapy": "Fizioterapiya",
      "plumbing": "Santexnika",
      "real_estate": "Koʻchmas mulk",
      "restaurant": "Restoran",
      "retail": "Doʻkon",
      "roofing": "Tom yopish ishlari",
      "salon": "Salon",
      "spa": "Spa va massaj",
      "tattoo": "Tatu va pirsing",
      "tax": "Soliq va buxgalteriya",
      "taxi": "Taksi va hamrohlik",
      "tea_house": "Choyxona",
      "tire_shop": "Shinalar ustaxonasi",
      "translation": "Tarjima",
      "travel": "Sayohat",
      "trucker_food": "Haydovchilarga ovqat yetkazish",
      "trucking": "Yuk tashish",
      "veterinary": "Veterinariya"
    },
    "craft": "{{craft}} boʻyicha mutaxassis",
    "org": {
      "charity": "Xayriya va yordam",
      "community_center": "Jamiyat markazi",
      "consulate": "Elchixona va konsullik",
      "cultural_center": "Madaniyat markazi",
      "diaspora_association": "Diaspora uyushmasi",
      "education": "Til va yakshanba maktabi",
      "legal_aid": "Yuridik yordam va muhojirlar xizmatlari",
      "media": "Diaspora OAV",
      "other": "Boshqa",
      "religious_center": "Diniy markaz",
      "sports_club": "Sport klubi",
      "student_association": "Talabalar uyushmasi",
      "womens_org": "Ayollar tashkiloti",
      "youth_org": "Yoshlar tashkiloti"
    },
    "proCategory": {
      "arts": "Sanʼat",
      "business": "Biznes",
      "community_leader": "Hamjamiyat yetakchisi",
      "construction": "Qurilish va hunarmandchilik",
      "education": "Taʼlim",
      "engineering": "Muhandislik",
      "finance": "Moliya",
      "government": "Davlat boshqaruvi",
      "hospitality": "Mehmondoʻstlik",
      "law_enforcement": "Huquqni muhofaza qilish",
      "legal": "Yuridik",
      "media": "Media",
      "medical": "Tibbiyot",
      "nonprofit": "Notijorat",
      "other": "Boshqa",
      "politics": "Siyosat",
      "public_sector": "Davlat sektori",
      "real_estate": "Koʻchmas mulk",
      "religious_leader": "Diniy yetakchi",
      "science": "Fan",
      "social_work": "Ijtimoiy ish",
      "sports": "Sport va fitnes",
      "tech": "Texnologiya",
      "transportation": "Transport",
      "youth_community_leader": "Yoshlar yetakchisi"
    },
    "spec": {
      "accountant": "Buxgalter / CPA",
      "auto_body": "Kuzov taʼmiri",
      "auto_mechanic": "Avtomexanik",
      "baker": "Novvoy",
      "barber": "Sartarosh",
      "beauty_expert": "Goʻzallik ustasi",
      "bookkeeper": "Hisobchi",
      "business_lawyer": "Biznes yuristi",
      "business_owner": "Biznes egasi",
      "car_dealer": "Avtodiler",
      "carpenter": "Duradgor",
      "caterer": "Ketering",
      "chef": "Oshpaz",
      "community_leader": "Jamoa yetakchisi",
      "data_analyst": "Maʼlumotlar tahlilchisi",
      "daycare": "Bolalar bogʻchasi",
      "dentist": "Stomatolog",
      "designer": "Dizayner",
      "device_repair": "Telefon va kompyuter taʼmiri",
      "doctor": "Shifokor",
      "driving_instructor": "Haydovchilik instruktori",
      "electrician": "Elektrik",
      "event_planner": "Tadbir tashkilotchisi",
      "family_lawyer": "Oilaviy advokat",
      "financial_advisor": "Moliyaviy maslahatchi",
      "general_contractor": "Bosh pudratchi",
      "hair_stylist": "Sartarosh-stilist",
      "handyman": "Usta",
      "home_health_aide": "Uyda parvarish qiluvchi",
      "home_inspector": "Uy inspektori",
      "house_cleaner": "Uy tozalovchi",
      "hvac_technician": "Isitish va konditsioner ustasi",
      "imam": "Imom",
      "immigration_lawyer": "Immigratsiya advokati",
      "insurance_agent": "Sugʻurta agenti",
      "it_support": "IT yordam",
      "language_teacher": "Til oʻqituvchisi",
      "lash_brow_artist": "Kiprik va qosh ustasi",
      "locksmith": "Qulfsoz",
      "makeup_artist": "Vizajist",
      "massage_therapist": "Massajchi",
      "mortgage_broker": "Ipoteka brokeri",
      "movers": "Koʻchirish xizmati",
      "nail_technician": "Manikyur ustasi",
      "nanny": "Enaga",
      "notary": "Notarius",
      "nurse": "Hamshira",
      "optometrist": "Optometrist",
      "painter": "Boʻyoqchi",
      "paralegal": "Yurist yordamchisi",
      "pediatrician": "Pediatr",
      "pharmacist": "Farmatsevt",
      "photographer": "Fotograf",
      "physical_therapist": "Fizioterapevt",
      "plumber": "Santexnik",
      "property_manager": "Mulk boshqaruvchisi",
      "quran_teacher": "Qurʼon ustozi",
      "real_estate_lawyer": "Koʻchmas mulk advokati",
      "realtor": "Rieltor",
      "social_worker": "Ijtimoiy xodim",
      "software_engineer": "Dasturchi",
      "tailor": "Tikuvchi",
      "tax_preparer": "Soliq hisobotchisi",
      "teacher": "Oʻqituvchi",
      "therapist": "Psixoterapevt",
      "translator": "Tarjimon",
      "truck_driver": "Yuk mashinasi haydovchisi (CDL)",
      "tutor": "Repetitor",
      "volunteer_coordinator": "Koʻngillilar koordinatori",
      "youth_leader": "Yoshlar yetakchisi"
    },
    "years": {
      "0": "1 yildan kam",
      "1": "1–2 yil",
      "10": "10+ yil",
      "3": "3–5 yil",
      "6": "6–10 yil"
    }
  }
};
const REGIONS = {"AB": "Alberta", "AK": "Alaska", "AL": "Alabama", "AR": "Arkansas", "AZ": "Arizona", "BC": "British Columbia", "CA": "California", "CO": "Colorado", "CT": "Connecticut", "DC": "Washington D.C.", "DE": "Delaware", "FL": "Florida", "GA": "Georgia", "HI": "Hawaii", "IA": "Iowa", "ID": "Idaho", "IL": "Illinois", "IN": "Indiana", "KS": "Kansas", "KY": "Kentucky", "LA": "Louisiana", "MA": "Massachusetts", "MB": "Manitoba", "MD": "Maryland", "ME": "Maine", "MI": "Michigan", "MN": "Minnesota", "MO": "Missouri", "MS": "Mississippi", "MT": "Montana", "NB": "New Brunswick", "NC": "North Carolina", "ND": "North Dakota", "NE": "Nebraska", "NH": "New Hampshire", "NJ": "New Jersey", "NL": "Newfoundland & Labrador", "NM": "New Mexico", "NS": "Nova Scotia", "NT": "Northwest Territories", "NU": "Nunavut", "NV": "Nevada", "NY": "New York", "OH": "Ohio", "OK": "Oklahoma", "ON": "Ontario", "OR": "Oregon", "PA": "Pennsylvania", "PE": "Prince Edward Island", "QC": "Quebec", "RI": "Rhode Island", "SC": "South Carolina", "SD": "South Dakota", "SK": "Saskatchewan", "TN": "Tennessee", "TX": "Texas", "UT": "Utah", "VA": "Virginia", "VT": "Vermont", "WA": "Washington", "WI": "Wisconsin", "WV": "West Virginia", "WY": "Wyoming", "YT": "Yukon"};
// ── END GENERATED LABELS ──

// ── Copy, in the app's three languages ────────────────────────────────────────
//
// The enum words (`jobType` … `format`) are the app's own, copied from its
// src/i18n bundles, so the page says what the app says.

const COPY = {
  en: {
    kinds: {
      housing: 'Housing', job: 'Job', sale: 'For sale', travel: 'Travel', deal: 'Deal',
      event: 'Event', charity: 'Charity', question: 'Ask Mahalla', news: 'News', ride: 'Taxi & rides', service: "Services", lost: "Lost & found",
      business: 'Business', community: 'Community', pro: 'Professional', circle: 'Circle',
    },
    open: 'Open in Mahallify',
    get: 'Get Mahallify',
    getShort: 'Get the app',
    appStore: 'App Store',
    playStore: 'Google Play',
    lead: 'Mahallify is the community app for the Central Asian diaspora in the US and Canada.',
    more: 'Photos, full details and replies are in the app.',
    phoneHint: 'Open this link on your phone to see it in the app.',
    phoneTitle: 'Open it on your phone',
    openChat: 'Open the conversation',
    noApp: 'No app yet?',
    getFree: 'Get it free',
    gone: 'No longer available',
    ended: 'Ended',
    missingTitle: 'This post isn’t available',
    missingBody: 'It may have been removed, or it’s still waiting for review.',
    free: 'Free',
    negotiable: 'Negotiable',
    answers: n => (n === 1 ? '1 answer' : `${n} answers`),
    repeats: 'Repeats',
    trip: { to: p => `Traveling to ${p}`, from: p => `Traveling from ${p}`, lookingTo: p => `Looking for traveler to ${p}`, lookingFrom: p => `Looking for traveler from ${p}` },
    openExpo: 'Open in Expo Go',
    studio: 'Studio',
    beds: n => (n === 1 ? '1 bedroom' : `${n} bedrooms`),
    baths: n => (n === 1 ? '1 bathroom' : `${n} bathrooms`),
    postedBy: name => `Posted by ${name}`,
    privacy: 'Privacy',
    terms: 'Terms',
    labels: {
      type: 'Type', rooms: 'Rooms', where: 'Where', when: 'When', condition: 'Condition',
      departs: 'Departs', returns: 'Returns', format: 'Format', venue: 'Venue', admission: 'Admission',
      needs: 'Needs', ends: 'Ends', source: 'Source', published: 'Published', routes: 'Routes',
      seats: 'Seats', price: 'Price',
      work: "Type of work", covers: "Area covered", what: "What it is",
    },
    per: { hourly: '/hr', daily: '/day', weekly: '/wk', monthly: '/mo', yearly: '/yr' },
    jobType: { full_time: 'Full Time', part_time: 'Part Time', contract: 'Contract', temporary: 'Temporary', gig: 'Gig', seasonal: 'Seasonal', internship: 'Internship', freelance: 'Freelance', live_in: 'Live-in' },
    housingType: { rent: 'Rent', sublet: 'Sublet', roommate: 'Roommate', sale: 'For Sale' },
    condition: { new: 'New', like_new: 'Like New', good: 'Good', fair: 'Fair', poor: 'Poor' },
    // 00275's words, from the app's bundles.
    serviceMode: { offering: "Offering", looking: "Looking for" },
    serviceKind: { babysitting: "Babysitting", cleaning: "Cleaning", tutoring: "Tutoring", beauty: "Beauty at home", handyman: "Handyman", catering: "Cooking & catering", moving: "Moving help", elder_care: "Elder care", sewing: "Sewing & alterations", other: "Other" },
    lostMode: { lost: "Lost", found: "Found" },
    lostItem: { keys: "Keys", phone: "Phone", wallet_id: "Wallet or ID", passport: "Passport or documents", pet: "Pet", bag: "Bag", jewelry: "Jewelry", other: "Other" },
    need: { money: 'Funds', volunteers: 'Volunteers', goods: 'Goods', food: 'Food', shelter: 'Place to stay', transport: 'Rides', blood: 'Blood donors', services: 'Professional help' },
    format: { in_person: 'In person', online: 'Online', hybrid: 'In person + online' },
    pages: {
      category: 'Category', rating: 'Rating', experience: 'Experience', company: 'Company', joining: 'Joining',
      reviews: (avg, n) => `${avg} ★ · ${n === 1 ? '1 review' : `${n} reviews`}`,
      members: n => (n === 1 ? '1 member' : `${n} members`),
      private: 'Private · members are approved',
      public: 'Public · anyone can join',
      missingTitle: 'This page isn’t available',
      by: { business: name => `Owner: ${name}`, community: name => `Run by ${name}` },
      more: { business: 'Photos, posts and contacts are in the app.', community: 'Photos, posts and contacts are in the app.', pro: 'Message them in the app.', circle: 'The conversation is in the app.' },
    },
  },
  ru: {
    kinds: {
      housing: 'Жильё', job: 'Работа', sale: 'Продажа', travel: 'Поездки', deal: 'Скидка',
      event: 'Событие', charity: 'Благотворительность', question: 'Спроси махаллю', news: 'Новости', ride: 'Такси и поездки', service: "Услуги", lost: "Находки",
      business: 'Бизнес', community: 'Сообщество', pro: 'Специалист', circle: 'Круг',
    },
    open: 'Открыть в Mahallify',
    get: 'Скачать Mahallify',
    getShort: 'Скачать',
    appStore: 'App Store',
    playStore: 'Google Play',
    lead: 'Mahallify — приложение для центральноазиатской диаспоры в США и Канаде.',
    more: 'Фото, подробности и ответы — в приложении.',
    phoneHint: 'Откройте эту ссылку на телефоне, чтобы посмотреть в приложении.',
    phoneTitle: 'Откройте на телефоне',
    openChat: 'Открыть переписку',
    noApp: 'Ещё нет приложения?',
    getFree: 'Скачайте бесплатно',
    gone: 'Больше не актуально',
    ended: 'Завершено',
    missingTitle: 'Этот пост недоступен',
    missingBody: 'Возможно, его удалили или он ещё на проверке.',
    free: 'Бесплатно',
    negotiable: 'Договорная',
    answers: n => `Ответов: ${n}`,
    repeats: 'Повторяется',
    trip: { to: p => `Едет в ${p}`, from: p => `Едет из ${p}`, lookingTo: p => `Ищу путешественника в ${p}`, lookingFrom: p => `Ищу путешественника из ${p}` },
    openExpo: 'Открыть в Expo Go',
    studio: 'Студия',
    beds: n => `Спален: ${n}`,
    baths: n => `Ванных: ${n}`,
    postedBy: name => `Автор: ${name}`,
    privacy: 'Конфиденциальность',
    terms: 'Условия',
    labels: {
      type: 'Тип', rooms: 'Комнаты', where: 'Где', when: 'Когда', condition: 'Состояние',
      departs: 'Отъезд', returns: 'Возвращение', format: 'Формат', venue: 'Место', admission: 'Вход',
      needs: 'Нужно', ends: 'До', source: 'Источник', published: 'Опубликовано', routes: 'Маршруты',
      seats: 'Места', price: 'Цена',
      work: "Вид работы", covers: "Где работает", what: "Что это",
    },
    per: { hourly: '/час', daily: '/день', weekly: '/нед', monthly: '/мес', yearly: '/год' },
    jobType: { full_time: 'Полная занятость', part_time: 'Частичная занятость', contract: 'Контракт', temporary: 'Временная', gig: 'Подработка', seasonal: 'Сезонная', internship: 'Стажировка', freelance: 'Фриланс', live_in: 'С проживанием' },
    housingType: { rent: 'Аренда', sublet: 'Субаренда', roommate: 'Сосед', sale: 'Продажа' },
    condition: { new: 'Новый', like_new: 'Как новый', good: 'Хорошее', fair: 'Удовлетворительное', poor: 'Плохое' },
    // 00275's words, from the app's bundles.
    serviceMode: { offering: "Предлагаю", looking: "Ищу" },
    serviceKind: { babysitting: "Няня", cleaning: "Уборка", tutoring: "Репетиторство", beauty: "Красота на дому", handyman: "Мастер на час", catering: "Готовка и кейтеринг", moving: "Помощь с переездом", elder_care: "Уход за пожилыми", sewing: "Шитьё и ремонт одежды", other: "Другое" },
    lostMode: { lost: "Потеряно", found: "Найдено" },
    lostItem: { keys: "Ключи", phone: "Телефон", wallet_id: "Кошелёк или удостоверение", passport: "Паспорт или документы", pet: "Питомец", bag: "Сумка", jewelry: "Украшение", other: "Другое" },
    need: { money: 'Деньги', volunteers: 'Волонтёры', goods: 'Вещи', food: 'Еда', shelter: 'Жильё', transport: 'Транспорт', blood: 'Доноры крови', services: 'Помощь специалиста' },
    format: { in_person: 'Очно', online: 'Онлайн', hybrid: 'Очно + онлайн' },
    pages: {
      category: 'Категория', rating: 'Рейтинг', experience: 'Опыт', company: 'Компания', joining: 'Вступление',
      reviews: (avg, n) => `${avg} ★ · отзывов: ${n}`,
      members: n => `Участников: ${n}`,
      private: 'Закрытый · участников одобряют',
      public: 'Открытый · вступить может любой',
      missingTitle: 'Эта страница недоступна',
      by: { business: name => `Владелец: ${name}`, community: name => `Руководитель: ${name}` },
      more: { business: 'Фото, посты и контакты — в приложении.', community: 'Фото, посты и контакты — в приложении.', pro: 'Написать можно в приложении.', circle: 'Общение — в приложении.' },
    },
  },
  uz: {
    kinds: {
      housing: 'Uy-joy', job: 'Ish', sale: 'Sotuv', travel: 'Safar', deal: 'Chegirma',
      event: 'Tadbir', charity: 'Xayriya', question: 'Mahalladan so‘rang', news: 'Yangiliklar', ride: 'Taksi va qatnov', service: "Xizmatlar", lost: "Topilmalar",
      business: 'Biznes', community: 'Hamjamiyat', pro: 'Mutaxassis', circle: 'Doira',
    },
    open: 'Mahallify’da ochish',
    get: 'Mahallify’ni yuklab oling',
    getShort: 'Yuklab olish',
    appStore: 'App Store',
    playStore: 'Google Play',
    lead: 'Mahallify — AQSh va Kanadadagi Markaziy Osiyo diasporasi uchun ilova.',
    more: 'Rasmlar, tafsilotlar va javoblar — ilovada.',
    phoneHint: 'Ilovada ko‘rish uchun havolani telefoningizda oching.',
    phoneTitle: 'Telefoningizda oching',
    openChat: 'Suhbatni ochish',
    noApp: 'Ilova hali yo‘qmi?',
    getFree: 'Bepul yuklab oling',
    gone: 'Endi dolzarb emas',
    ended: 'Tugagan',
    missingTitle: 'Bu post mavjud emas',
    missingBody: 'U o‘chirilgan yoki hali tekshiruvda bo‘lishi mumkin.',
    free: 'Bepul',
    negotiable: 'Kelishiladi',
    answers: n => `${n} ta javob`,
    repeats: 'Takrorlanadi',
    trip: { to: p => `${p} ga ketmoqda`, from: p => `${p} dan kelmoqda`, lookingTo: p => `${p} ga sayohatchi qidirilmoqda`, lookingFrom: p => `${p} dan sayohatchi qidirilmoqda` },
    openExpo: 'Expo Go’da ochish',
    studio: 'Studiya',
    beds: n => `${n} ta yotoqxona`,
    baths: n => `${n} ta hammom`,
    postedBy: name => `Muallif: ${name}`,
    privacy: 'Maxfiylik',
    terms: 'Shartlar',
    labels: {
      type: 'Turi', rooms: 'Xonalar', where: 'Qayerda', when: 'Qachon', condition: 'Holati',
      departs: 'Jo‘nash', returns: 'Qaytish', format: 'Format', venue: 'Joy', admission: 'Kirish',
      needs: 'Kerak', ends: 'Tugaydi', source: 'Manba', published: 'E’lon qilingan', routes: 'Yo‘nalishlar',
      seats: 'O‘rinlar', price: 'Narx',
      work: "Ish turi", covers: "Ishlaydigan hudud", what: "Bu nima",
    },
    per: { hourly: '/soat', daily: '/kun', weekly: '/hafta', monthly: '/oy', yearly: '/yil' },
    jobType: { full_time: "To'liq ish kuni", part_time: 'Yarim stavka', contract: 'Shartnoma', temporary: 'Vaqtinchalik', gig: 'Haltura', seasonal: 'Mavsumiy', internship: 'Amaliyot', freelance: 'Frilans', live_in: 'Yashash joyi bilan' },
    housingType: { rent: 'Ijara', sublet: 'Subijara', roommate: 'Sherik', sale: 'Sotish' },
    condition: { new: 'Yangi', like_new: 'Yangidek', good: 'Yaxshi', fair: 'Qoniqarli', poor: 'Yomon' },
    // 00275's words, from the app's bundles.
    serviceMode: { offering: "Taklif qilaman", looking: "Qidiryapman" },
    serviceKind: { babysitting: "Enaga", cleaning: "Tozalash", tutoring: "Repetitorlik", beauty: "Uyda goʻzallik", handyman: "Usta", catering: "Ovqat va keytering", moving: "Koʻchishda yordam", elder_care: "Keksalarga qarash", sewing: "Tikish va taʼmirlash", other: "Boshqa" },
    lostMode: { lost: "Yoʻqoldi", found: "Topildi" },
    lostItem: { keys: "Kalit", phone: "Telefon", wallet_id: "Hamyon yoki ID", passport: "Pasport yoki hujjatlar", pet: "Uy hayvoni", bag: "Sumka", jewelry: "Taqinchoq", other: "Boshqa" },
    need: { money: "Mablag'", volunteers: "Ko'ngillilar", goods: 'Buyumlar', food: 'Oziq-ovqat', shelter: 'Turar joy', transport: 'Transport', blood: 'Qon donorlari', services: 'Mutaxassis yordami' },
    format: { in_person: 'Jonli', online: 'Onlayn', hybrid: 'Jonli + onlayn' },
    pages: {
      category: 'Toifa', rating: 'Reyting', experience: 'Tajriba', company: 'Kompaniya', joining: 'A’zolik',
      reviews: (avg, n) => `${avg} ★ · ${n} ta sharh`,
      members: n => `${n} a’zo`,
      private: 'Yopiq · a’zolar tasdiqlanadi',
      public: 'Ochiq · istalgan kishi qo‘shila oladi',
      missingTitle: 'Bu sahifa mavjud emas',
      by: { business: name => `Egasi: ${name}`, community: name => `Rahbari: ${name}` },
      more: { business: 'Rasmlar, postlar va kontaktlar — ilovada.', community: 'Rasmlar, postlar va kontaktlar — ilovada.', pro: 'Ilovada xabar yozishingiz mumkin.', circle: 'Suhbat — ilovada.' },
    },
  },
};
const LOCALES = { en: 'en-US', ru: 'ru-RU', uz: 'uz-Latn-UZ' };
const OG_LOCALES = { en: 'en_US', ru: 'ru_RU', uz: 'uz_UZ' };

function pickLang(request, url) {
  const q = url.searchParams.get('lang');
  if (has(COPY, q)) return q;
  const header = (request.headers.get('accept-language') || '').toLowerCase();
  for (const part of header.split(',')) {
    const code = part.trim().slice(0, 2);
    if (has(COPY, code)) return code;
  }
  return 'en';
}

// ── Reading the post ─────────────────────────────────────────────────────────

async function rest(db, path) {
  const res = await fetch(`${db.url}/rest/v1/${path}`, {
    headers: { apikey: db.key, authorization: `Bearer ${db.key}` },
    cf: { cacheTtl: 60, cacheEverything: true },
  });
  if (!res.ok) throw new Error(`rest ${res.status}`);
  return res.json();
}

/** The byline: the page a post was made as, else the poster's first name.
 *  Best-effort — any failure is no byline, never a broken page. */
async function bylineOf(db, kind, row) {
  if (kind === 'question' && row.is_anonymous) return null;
  const later = LATER_LINKS[kind];
  if (later && !row.business_id && !row.organization_id) {
    const links = await rest(db, `${KINDS[kind].table}?select=${later}&id=eq.${row.id}&limit=1`).catch(() => []);
    row = { ...row, ...links[0] };
  }
  const pageTable = row.business_id ? 'businesses' : row.organization_id ? 'organizations' : null;
  if (pageTable) {
    const pageId = row.business_id || row.organization_id;
    const pages = await rest(db, `${pageTable}?select=name&id=eq.${pageId}&status=eq.approved&limit=1`).catch(() => []);
    const name = String(pages[0]?.name || '').trim();
    if (name) return name;
  }
  if (!row.user_id || !UUID.test(row.user_id)) return null;
  const people = await rest(db, `profiles?select=name&id=eq.${row.user_id}&limit=1`).catch(() => []);
  return String(people[0]?.name || '').trim().split(/\s+/)[0] || null;
}

/** Whether the row may be shown. Posts and pages: approved and active.
 *  A professional: what the app's Directory lists (approved, listed, or a 2.0
 *  listing whose badge is in review — a 1.x application in review has no
 *  specialties and stays private, as 00245 keeps it). A circle: approved. */
function isLive(kind, row) {
  if (kind === 'pro') {
    if (row.status === 'approved' || row.status === 'listed') return true;
    return row.status === 'pending' && Array.isArray(row.specialties) && row.specialties.length > 0;
  }
  return row.status === 'approved' && row.is_active !== false;
}

/** A professional's own name and state live on the profile. First name only. */
async function personOf(db, row) {
  if (!row.user_id || !UUID.test(row.user_id)) return null;
  const people = await rest(db, `profiles?select=name,state,avatar_url&id=eq.${row.user_id}&limit=1`).catch(() => []);
  const p = people[0];
  if (!p) return null;
  return {
    first: String(p.name || '').trim().split(/\s+/)[0] || null,
    state: p.state || null,
    avatar: p.avatar_url || null,
  };
}

async function readPost(db, kind, id) {
  const src = KINDS[kind];
  const rows = await rest(db, `${src.table}?select=${src.cols}&${src.by || 'id'}=eq.${id}&limit=1`);
  const row = rows[0];
  if (!row || !isLive(kind, row)) return null;
  if (src.page) {
    // A business or community page names its owner, by first name, the way a
    // post names its poster. A circle names nobody (see the top of the file).
    const owned = kind === 'business' || kind === 'community';
    const [person, owner] = await Promise.all([
      kind === 'pro' ? personOf(db, row) : null,
      owned ? personOf(db, row).catch(() => null) : null,
    ]);
    // A professional is drawn with their profile photo (see the top of the file).
    // A page's cover is the page's hero and its logo a tile on it; the
    // preview's image is the cover, else the logo.
    const own = u => (typeof u === 'string' && u.startsWith(`${db.url}/storage/v1/object/public/`) ? u : null);
    const cover = own(row.cover_url);
    const logo = own(row.logo_url);
    const photo = kind === 'pro' ? own(person?.avatar) : cover || logo;
    return { row, photo, cover, logo, byline: owner?.first || null, person };
  }
  const [photo, byline] = await Promise.all([
    (async () => {
      if (src.photos) {
        const photos = await rest(
          db,
          `listing_photos?select=photo_url&listing_id=eq.${id}&listing_type=eq.${src.photos}&order=sort_order.asc&limit=1`,
        ).catch(() => []);
        return photos[0]?.photo_url ?? null;
      }
      if (kind === 'charity') return row.cover_url;
      return Array.isArray(row.image_urls) ? row.image_urls[0] : null;
    })(),
    bylineOf(db, kind, row),
  ]);
  // Only an object in our own public bucket: a client wrote these columns, and
  // the page must not hotlink whatever address someone typed into one.
  const ours = typeof photo === 'string' && photo.startsWith(`${db.url}/storage/v1/object/public/`);
  return { row, photo: ours ? photo : null, byline };
}

/** One message of a PUBLIC circle, for a message link (`?m=`, the app's
 *  `circleMessageUrl`) — Telegram's preview of a public group's message. A
 *  private circle's words are its members': the caller never asks for them,
 *  and RLS answers anon nothing there anyway. A person's message only (never
 *  a "joined" line), in that circle's own room, by first name, its mentions
 *  as the app shows them. Best-effort — any failure is the circle alone. */
async function readMessage(db, circleId, messageId) {
  const rows = await rest(
    db,
    `messages?select=content,image_url,user_id,chat_rooms!inner(circle_id)&id=eq.${messageId}&kind=eq.user&chat_rooms.circle_id=eq.${circleId}&limit=1`,
  ).catch(() => []);
  const m = rows[0];
  if (!m) return null;
  const text = String(m.content || '').replace(/@\[([^\]]+)\]\([^)]+\)/g, '@$1').trim();
  const people = UUID.test(m.user_id || '')
    ? await rest(db, `profiles?select=name&id=eq.${m.user_id}&limit=1`).catch(() => [])
    : [];
  const first = String(people[0]?.name || '').trim().split(/\s+/)[0] || null;
  const ours = typeof m.image_url === 'string' && m.image_url.startsWith(`${db.url}/storage/v1/object/public/`);
  return { text, first, photo: ours ? m.image_url : null };
}

// ── What the card says ───────────────────────────────────────────────────────

const CANADA = new Set(['AB', 'BC', 'MB', 'NB', 'NL', 'NS', 'NT', 'NU', 'ON', 'PE', 'QC', 'SK', 'YT']);

function money(n, lang, state) {
  const sym = CANADA.has(String(state || '').toUpperCase()) ? 'CA$' : '$';
  const v = Number(n);
  // $18.50/hr is not $19/hr: whole amounts print whole, the rest to the cent.
  const digits = Number.isInteger(v) ? 0 : 2;
  return sym + v.toLocaleString(LOCALES[lang], { minimumFractionDigits: digits, maximumFractionDigits: digits });
}

function placeOf(row) {
  return [row.city, row.state].filter(Boolean).join(', ') || null;
}

function hostOf(url) {
  try {
    return new URL(url).hostname.replace(/^www\./, '');
  } catch {
    return null;
  }
}

/** A SQL `date` ("2026-12-25"), printed as that calendar day everywhere —
 *  read as UTC and printed in UTC, so it never slips to the day before. */
function dateOnly(s, lang) {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(s || ''));
  if (!m) return null;
  const d = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3]));
  return new Intl.DateTimeFormat(LOCALES[lang], { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' }).format(d);
}

function postedOn(s, lang) {
  const t = Date.parse(s);
  if (!t) return null;
  return new Intl.DateTimeFormat(LOCALES[lang], { month: 'short', day: 'numeric', timeZone: 'America/New_York' }).format(new Date(t));
}

// ── Event times, on the event's own WALL CLOCK ──
//
// An instant is turned into the event zone's wall-clock time, held as a Date
// whose UTC fields ARE that wall clock. Weekday and day arithmetic on it is
// then the event's own (a Worker runs in UTC, and stepping real instants by
// 7 × 24h drifts an hour across a DST change), and it prints with timeZone
// 'UTC'. The series rules mirror the app's src/lib/eventRecurrence.ts.

const DAY = 86400000;
const DEFAULT_SPAN = 4 * 3600000;
const MAX_OCCURRENCES = 400;

function wallClock(instant, tz) {
  const p = {};
  for (const x of new Intl.DateTimeFormat('en-US', {
    timeZone: tz, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit', second: '2-digit',
  }).formatToParts(instant)) p[x.type] = x.value;
  return new Date(Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour % 24, +p.minute, +p.second));
}

function isRecurring(row) {
  return (row.recurrence === 'weekly' || row.recurrence === 'monthly') && !!row.recurrence_until;
}

/** The nth weekday of a month at `time`'s clock; nth 5 is the LAST one. */
function nthWeekdayIn(y, m, weekday, nth, time) {
  const at = d => new Date(Date.UTC(y, m, d, time.getUTCHours(), time.getUTCMinutes(), time.getUTCSeconds()));
  if (nth >= 5) {
    const last = new Date(Date.UTC(y, m + 1, 0)).getUTCDate();
    const lastDow = new Date(Date.UTC(y, m, last)).getUTCDay();
    return at(last - ((lastDow - weekday + 7) % 7));
  }
  const firstDow = new Date(Date.UTC(y, m, 1)).getUTCDay();
  return at(1 + ((weekday - firstDow + 7) % 7) + (nth - 1) * 7);
}

/** The occurrence on screen: a one-off as it is, a series' current or next
 *  occurrence (its first once the series is over). Wall-clock dates. */
function displayOccurrence(row, tz) {
  const first = wallClock(new Date(row.start_date), tz);
  const span = row.end_date ? Math.max(0, Date.parse(row.end_date) - Date.parse(row.start_date)) : DEFAULT_SPAN;
  const one = start => ({ start, end: row.end_date ? new Date(start.getTime() + span) : null });
  if (!isRecurring(row)) return one(first);
  const now = wallClock(new Date(), tz).getTime();
  const u = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(row.recurrence_until));
  const stop = u ? Date.UTC(+u[1], +u[2] - 1, +u[3] + 1) : first.getTime();
  const live = start => start.getTime() + span > now;
  let produced = 0;
  if (row.recurrence === 'weekly') {
    const interval = Math.max(1, row.recurrence_interval || 1);
    const startDow = first.getUTCDay();
    const offsets = [...new Set((row.recurrence_weekdays || []).map(wd => (wd - startDow + 7) % 7))].sort((a, b) => a - b);
    const firstWeek = offsets.includes(0) ? offsets : [0, ...offsets];
    for (let week = 0; produced < MAX_OCCURRENCES; week += interval) {
      const weekStart = first.getTime() + week * 7 * DAY;
      if (weekStart >= stop) break;
      for (const off of week === 0 ? firstWeek : offsets) {
        const start = new Date(weekStart + off * DAY);
        if (start.getTime() >= stop) break;
        produced++;
        if (live(start)) return one(start);
      }
    }
    return one(first);
  }
  const nth = Math.ceil(first.getUTCDate() / 7);
  const weekday = first.getUTCDay();
  for (let k = 0; produced < MAX_OCCURRENCES; k++) {
    const start = k === 0 ? first : nthWeekdayIn(first.getUTCFullYear(), first.getUTCMonth() + k, weekday, nth, first);
    if (start.getTime() >= stop) break;
    produced++;
    if (live(start)) return one(start);
  }
  return one(first);
}

/** An event's time in ITS OWN zone, as a range when it has an end. A series
 *  shows its current or next occurrence, never a first date long past. */
function eventWhen(row, lang) {
  if (!row.start_date) return null;
  try {
    const { start, end } = displayOccurrence(row, row.timezone || 'America/New_York');
    const fmt = new Intl.DateTimeFormat(LOCALES[lang], {
      weekday: 'short', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit', timeZone: 'UTC',
    });
    const text = end && end > start && fmt.formatRange ? fmt.formatRange(start, end) : fmt.format(start);
    return isRecurring(row) ? `${COPY[lang].repeats} · ${text}` : text;
  } catch {
    return null;
  }
}

function priceOf(row, lang) {
  const c = COPY[lang];
  if (row.price_type === 'free') return c.free;
  if (row.price) return money(row.price, lang, row.state);
  return row.price_type === 'negotiable' ? c.negotiable : null;
}

/** The headline figure under the title, and the facts list under that. */
function factsOf(kind, row, lang, person) {
  const c = COPY[lang];
  const L = c.labels;
  const where = placeOf(row);
  let lead = null;
  const facts = [];
  const add = (label, value) => {
    if (value) facts.push([label, value]);
  };
  switch (kind) {
    case 'housing': {
      // 0 is housing's "negotiable"; NULL says nothing.
      const monthly = row.listing_type && row.listing_type !== 'sale';
      lead = row.price == null ? null : row.price ? money(row.price, lang, row.state) + (monthly ? c.per.monthly : '') : c.negotiable;
      add(L.type, c.housingType[row.listing_type]);
      const rooms = [
        row.bedrooms === 0 ? c.studio : row.bedrooms ? c.beds(row.bedrooms) : null,
        row.bathrooms ? c.baths(row.bathrooms) : null,
      ].filter(Boolean);
      add(L.rooms, rooms.join(' · '));
      add(L.where, where);
      break;
    }
    case 'job': {
      const lo = row.pay_min, hi = row.pay_max;
      const range = lo && hi && lo !== hi ? `${money(lo, lang, row.state)}–${money(hi, lang, row.state)}` : lo || hi ? money(lo || hi, lang, row.state) : null;
      lead = range ? range + (c.per[row.pay_period] || '') : null;
      add(L.type, c.jobType[row.job_type]);
      add(L.where, where);
      break;
    }
    case 'sale':
    case 'deal':
      lead = priceOf(row, lang);
      if (kind === 'sale') add(L.condition, c.condition[row.condition]);
      add(L.where, where);
      break;
    case 'travel': {
      // An INBOUND trip comes from abroad to the poster's city: the far end
      // is where it starts.
      const far = row.travel_destination_city || row.travel_destination;
      const ends = row.travel_direction === 'inbound' ? [far, row.city] : [row.city, far];
      lead = far ? ends.filter(Boolean).join(' → ') : null;
      add(L.departs, dateOnly(row.travel_departure_date, lang));
      add(L.returns, dateOnly(row.travel_return_date, lang));
      add(L.where, where);
      break;
    }
    case 'event': {
      add(L.when, eventWhen(row, lang));
      if (row.event_format && row.event_format !== 'in_person') add(L.format, c.format[row.event_format]);
      if (row.event_format !== 'online') add(L.venue, row.venue);
      add(L.where, where);
      add(L.admission, priceOf(row, lang));
      break;
    }
    case 'charity': {
      const needs = Array.isArray(row.needs) ? row.needs.map(n => c.need[n]).filter(Boolean) : [];
      add(L.needs, needs.join(', '));
      add(L.ends, dateOnly(row.deadline, lang));
      add(L.where, where);
      break;
    }
    case 'question':
      lead = c.answers(Number(row.comment_count || 0));
      add(L.where, row.state);
      break;
    case 'news':
      add(L.source, row.source_name || (row.source_url ? hostOf(row.source_url) : null));
      add(L.published, dateOnly(row.published_on, lang));
      add(L.where, where);
      break;
    case 'ride':
      lead = priceOf(row, lang);
      add(L.routes, row.routes);
      add(L.seats, row.seats);
      add(L.where, where);
      break;
    case 'service':
      lead = priceOf(row, lang);
      add(L.type, c.serviceMode[row.mode]);
      add(L.work, c.serviceKind[row.service]);
      add(L.covers, where);
      break;
    case 'lost':
      lead = c.lostMode[row.mode] || null;
      add(L.what, c.lostItem[row.item]);
      add(L.when, dateOnly(row.happened_on, lang));
      add(L.where, where);
      break;
    case 'business':
    case 'community': {
      const P = c.pages;
      lead = String(row.tagline || '').trim() || null;
      add(P.category, LABELS[lang][kind === 'business' ? 'biz' : 'org'][row.category]);
      const n = Number(row.review_count || 0);
      if (kind === 'business' && n > 0) add(P.rating, P.reviews(Number(row.avg_rating || 0).toFixed(1), n));
      add(L.where, where);
      break;
    }
    case 'pro': {
      const P = c.pages;
      lead = proSpecialty(row, lang);
      add(P.experience, row.years_experience == null ? null : yearsLabel(row.years_experience, lang));
      add(P.company, String(row.company || '').trim() || null);
      // Where the app's Directory places them: the profile's state first.
      add(L.where, regionName(person?.state || row.state));
      break;
    }
    case 'circle': {
      const P = c.pages;
      lead = P.members(Number(row.member_count || 0));
      add(P.joining, row.is_private ? P.private : P.public);
      add(L.where, String(row.area || '').trim() || regionName(row.area_state));
      break;
    }
  }
  return { lead, facts };
}

/** What a professional does, in the app's words: the first specialty (a key,
 *  or the member's own words), else "Medical Professional" off the category. */
function proSpecialty(row, lang) {
  const L = LABELS[lang];
  const first = Array.isArray(row.specialties) ? row.specialties[0] : null;
  if (first) return L.spec[first] || String(first);
  const craft = L.proCategory[row.category];
  return craft ? L.craft.replace('{{craft}}', craft) : null;
}

/** `years_experience` is a bracket's lower bound (0, 1, 3, 6, 10). */
function yearsLabel(n, lang) {
  const years = LABELS[lang].years;
  const bracket = [10, 6, 3, 1, 0].find(b => Number(n) >= b);
  return bracket == null ? null : years[String(bracket)] || null;
}

/** A state or province code, as the place it is. */
function regionName(code) {
  const k = String(code || '').trim().toUpperCase();
  return REGIONS[k] || k || null;
}

/** The post's own words, cut to a readable excerpt. Never a charity story. */
function excerptOf(kind, row, max = 420) {
  if (kind === 'charity') return null;
  const text = kind === 'question' ? row.body : kind === 'pro' ? row.bio : row.description;
  const raw = String(text || '')
    .replace(/\r\n?/g, '\n')
    .replace(/[ \t]+\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
  if (!raw) return null;
  if (raw.length <= max) return raw;
  const cut = raw.slice(0, max);
  const space = cut.lastIndexOf(' ');
  return (space > max * 0.6 ? cut.slice(0, space) : cut).replace(/[\s.,;:–—-]+$/, '') + '…';
}

/** A trip with no title of its own is named from its fields, as the app's
 *  `travelTitle` names it (src/utils/travel.ts), in the reader's language. */
function travelTitle(row, lang) {
  const country = String(row.travel_destination || '').trim();
  const city = String(row.travel_destination_city || '').trim();
  const place = city && country ? `${city}, ${country}` : city || country;
  if (!place) return null;
  const looking = row.post_type === 'delivery_wanted';
  const inbound = row.travel_direction === 'inbound';
  const t = COPY[lang].trip;
  return (looking ? (inbound ? t.lookingFrom : t.lookingTo) : inbound ? t.from : t.to)(place);
}

/** Today's calendar date ("2026-10-29") where the continent's day ends LAST,
 *  so a date-only deadline is not called over while it is still that day
 *  for any reader in the US or Canada. */
function todayWest() {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Los_Angeles' }).format(new Date());
}

function statusOf(kind, row, lang) {
  const c = COPY[lang];
  if (kind === 'event' && row.ends_at && Date.parse(row.ends_at) <= Date.now()) return c.ended;
  if (kind === 'charity') {
    // `deadline` is the organizer's stated end, the only one a reader sees;
    // `expires_at` is the board's housekeeping window — past it the campaign
    // is off the board, which is "no longer available", not "ended".
    const deadline = /^\d{4}-\d{2}-\d{2}/.exec(String(row.deadline || ''))?.[0];
    if (deadline && deadline < todayWest()) return c.ended;
    if (row.expires_at && Date.parse(row.expires_at) <= Date.now()) return c.gone;
  }
  return row.availability === 'gone' ? c.gone : null;
}

// ── The page ─────────────────────────────────────────────────────────────────

const esc = s =>
  String(s ?? '').replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch]);

function platformOf(request) {
  const ua = request.headers.get('user-agent') || '';
  if (/iPhone|iPad|iPod/i.test(ua)) return 'ios';
  if (/Android/i.test(ua)) return 'android';
  return 'other';
}

const APPLE_GLYPH =
  '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M16.37 12.6c-.02-2.1 1.72-3.12 1.8-3.17-.98-1.43-2.5-1.63-3.05-1.65-1.3-.13-2.53.76-3.19.76-.66 0-1.67-.74-2.75-.72-1.41.02-2.72.82-3.45 2.09-1.47 2.55-.38 6.33 1.06 8.4.7 1.01 1.53 2.15 2.62 2.11 1.05-.04 1.45-.68 2.72-.68 1.27 0 1.63.68 2.74.66 1.13-.02 1.85-1.03 2.54-2.05.8-1.17 1.13-2.31 1.15-2.37-.03-.01-2.2-.84-2.22-3.35zM14.3 6.43c.58-.7.97-1.68.86-2.65-.83.03-1.84.55-2.44 1.25-.54.62-1.01 1.61-.88 2.56.93.07 1.88-.47 2.46-1.16z"/></svg>';
const PLAY_GLYPH =
  '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M4.6 2.9c-.27.28-.43.72-.43 1.29v15.62c0 .57.16 1.01.43 1.29l.07.07 8.75-8.75v-.2L4.67 2.83l-.07.07zm11.73 11.44-2.91-2.92v-.2l2.91-2.92.07.04 3.45 1.96c.99.56.99 1.48 0 2.04l-3.45 1.96-.07.04zm-.07.04-2.98-2.98-8.68 8.68c.32.34.85.38 1.45.04l10.21-5.74m0-5.97L6.05 2.71c-.6-.34-1.13-.3-1.45.04l8.68 8.68 2.98-2.98z"/></svg>';

/** The day an event's date tile shows ("Mar" over "21"), its current or next
 *  occurrence on its own wall clock, as `eventWhen` prints it. */
function eventDay(row, lang) {
  if (!row.start_date) return null;
  try {
    const { start } = displayOccurrence(row, row.timezone || 'America/New_York');
    const mon = new Intl.DateTimeFormat(LOCALES[lang], { month: 'short', timeZone: 'UTC' }).format(start).replace(/\.$/, '');
    return { mon: mon.charAt(0).toLocaleUpperCase(LOCALES[lang]) + mon.slice(1), day: start.getUTCDate() };
  } catch {
    return null;
  }
}

const DOC_GONE =
  '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9.5 13.5l5 5M14.5 13.5l-5 5"/></svg>';

/** A found post's headline: its title, a page's name, a professional's first
 *  name; a trip with none is named from its fields, else the kind's word. */
function titleOf(lang, kind, post) {
  const named = kind === 'pro' ? post.person?.first : KINDS[kind].page ? post.row.name : post.row.title;
  return String(named || '').trim() || (kind === 'travel' ? travelTitle(post.row, lang) : null) || COPY[lang].kinds[kind];
}

/** What the preview IMAGE says — the og-card edge function (the app's
 *  supabase/functions/og-card) reads this as `?format=card` and only draws
 *  it. The same words as the page: kind, place, title, the headline figure,
 *  two more facts, the photo. Never a charity's story, never a private
 *  circle's message (`post.message` is only read for a public one). */
function cardOf(lang, kind, post) {
  const c = COPY[lang];
  const isPage = !!KINDS[kind].page;
  const { lead, facts } = factsOf(kind, post.row, lang, post.person);
  const place = facts.find(f => f[0] === c.labels.where) || null;
  const said = post.message || null;
  const words = said?.text ? excerptOf('circle', { description: said.text }, 300) : null;
  return {
    kind: c.kinds[kind],
    // The card is drawn dark: the jewel's luminous value.
    jewel: JEWELS[KINDS[kind].jewel][1],
    place: place ? place[1] : null,
    status: isPage ? null : statusOf(kind, post.row, lang),
    title: titleOf(lang, kind, post),
    lead,
    sub: facts.filter(f => f !== place).slice(0, 2).map(f => f[1]).join(' · ') || null,
    photo: said?.photo || (isPage && kind !== 'pro' ? post.cover || post.logo : post.photo) || null,
    round: kind === 'pro',
    day: kind === 'event' ? eventDay(post.row, lang) : null,
    quote: words ? { who: said.first, text: words } : null,
  };
}

/** A short hash of the card, put in the image's address: a post whose card
 *  changes gets a new address, so a chat app that kept the old picture
 *  fetches the new one, and the image can be cached for a day. */
async function cardVersion(card) {
  const bytes = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(JSON.stringify(card)));
  return [...new Uint8Array(bytes).slice(0, 6)].map(b => b.toString(16).padStart(2, '0')).join('');
}

function page({ lang, kind, id, post, url, db, expoGo, platform, message, ogImage }) {
  const c = COPY[lang];
  const found = !!post;
  const src = kind ? KINDS[kind] : null;
  const isPage = !!src?.page;
  // The kind's jewel, as the app colours it: deep on the light page, luminous
  // on the dark one. Only the kind's own word carries it.
  const [jewelLight, jewelDark] = JEWELS[src?.jewel] || JEWELS.turquoise;
  const title = found ? titleOf(lang, kind, post) : isPage ? c.pages.missingTitle : c.missingTitle;
  const { lead, facts } = found ? factsOf(kind, post.row, lang, post.person) : { lead: null, facts: [] };
  const status = found && !isPage ? statusOf(kind, post.row, lang) : null;
  // A message link to a public circle quotes the message (`readMessage`).
  const said = found ? post.message || null : null;
  const saidText = (n) => {
    const words = said?.text ? excerptOf('circle', { description: said.text }, n) : null;
    return words && said.first ? `${said.first}: ${words}` : words;
  };
  const quote = said?.text ? excerptOf('circle', { description: said.text }) : null;
  const excerpt = found ? excerptOf(kind, post.row) : null;
  // The page's big picture: a post's first photo, a page's or circle's cover.
  // A professional's face is drawn round instead, and a page's logo sits on
  // its cover as a tile — never cropped into the 4:3 hero.
  const hero = found && kind !== 'pro' ? (isPage ? post.cover : post.photo) : null;
  const face = found && kind === 'pro' ? post.photo : null;
  const logo = found && isPage ? post.logo : null;
  const day = found && kind === 'event' ? eventDay(post.row, lang) : null;
  // A page is not dated: it does not end, and the day it was made says nothing.
  const posted = found && !isPage ? postedOn(post.row.created_at, lang) : null;
  const byline = found && post.byline ? post.byline : null;
  // "Posted by Aziz" on a post, "Owner: Aziz" on a business page.
  const byWords = (isPage && c.pages.by[kind]) || c.postedBy;
  const kindLabel = (kind && c.kinds[kind]) || 'Mahallify';
  // The kind line names the place after the kind ("Housing · Brooklyn, NY"),
  // so the facts list does not say it a second time.
  const place = facts.find(f => f[0] === c.labels.where) || null;
  const shownFacts = facts.filter(f => f !== place);

  // What a preview bot prints under the title: the figures first, then the
  // start of the post's own words.
  // Who posted it (or owns the page) closes the figures, so a forwarded link
  // says whose it is before anyone opens it.
  const summary = [status, lead, ...facts.slice(0, 2).map(f => f[1]), byline ? byWords(byline) : null]
    .filter(Boolean)
    .join(' · ');
  const short = said
    ? (saidText(150) || '').replace(/\s+/g, ' ') || null
    : excerpt
      ? excerptOf(kind, post.row, 150).replace(/\s+/g, ' ')
      : null;
  // The message leads a message link's preview; the circle's figures follow.
  const ogDescription = found
    ? (said ? [short, summary] : [summary, short]).filter(Boolean).join(' — ') || c.lead
    : c.missingBody;
  const photo = found ? said?.photo || post.photo : null;
  // The drawn card (`/og/…`, below) for a live post; the icon otherwise.
  const image = ogImage || photo || `${db.site}/icon-512.png`;

  const appPath = !src ? '' : message ? `circle-chat/${id}?msg=${message}` : `${src.screen}/${id}`;
  const appUrl = `${db.scheme}://${appPath}`;
  const play = src ? playFor(kind, id, message) : PLAY_STORE;
  const openHref = expoGo
    ? `${expoGo}/--/${appPath}`
    : platform === 'android'
      ? `intent://${appPath}#Intent;scheme=${db.scheme};package=${db.androidPackage};S.browser_fallback_url=${encodeURIComponent(play)};end`
      : appUrl;
  const stores =
    platform === 'ios'
      ? [[APP_STORE, c.appStore, APPLE_GLYPH]]
      : platform === 'android'
        ? [[play, c.playStore, PLAY_GLYPH]]
        : [[APP_STORE, c.appStore, APPLE_GLYPH], [play, c.playStore, PLAY_GLYPH]];
  const canOpen = found && platform !== 'other' && !!(expoGo || db.scheme);
  const openWords = expoGo ? c.openExpo : said ? c.openChat : c.open;
  const legal = lang === 'en' ? '' : `${lang}/`;

  const byLine =
    byline || posted
      ? `<div class="by">${byline ? `<span class="av">${esc(byline.slice(0, 1).toUpperCase())}</span>` : ''}<span>${
          byline ? esc(byWords('\u0000')).replace('\u0000', `<b>${esc(byline)}</b>`) : ''
        }${byline && posted ? ' · ' : ''}${posted ? esc(posted) : ''}</span></div>`
      : '';
  const kindLine = `<div class="meta"><p class="kind">${esc(kindLabel)}${
    place ? ` <span>· ${esc(place[1])}</span>` : ''
  }</p>${status ? `<span class="status">${esc(status)}</span>` : ''}</div>`;

  const article = found
    ? `${hero ? `<div class="hero"><img src="${esc(hero)}" alt="" onerror="this.parentNode.remove()" /></div>` : ''}
    <div class="body">
      ${face ? `<img class="face" src="${esc(face)}" alt="" width="88" height="88" onerror="this.remove()" />` : ''}
      ${logo ? `<span class="logo"><img src="${esc(logo)}" alt="" width="76" height="76" onerror="this.parentNode.remove()" /></span>` : ''}
      ${day ? `<div class="dated"><span class="day"><small>${esc(day.mon)}</small><b>${day.day}</b></span>${kindLine}</div>` : kindLine}
      <h1>${esc(title)}</h1>
      ${lead ? `<p class="lead">${esc(lead)}</p>` : ''}
      ${quote || said?.photo ? `<figure class="quote">${said.first ? `<figcaption><span class="av">${esc(said.first.slice(0, 1).toUpperCase())}</span>${esc(said.first)}</figcaption>` : ''}${quote ? `<blockquote>${esc(quote)}</blockquote>` : ''}${said.photo ? `<img src="${esc(said.photo)}" alt="" onerror="this.remove()" />` : ''}</figure>` : ''}
      ${shownFacts.length ? `<dl class="facts">${shownFacts.map(([k, v]) => `<div class="fact"><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>` : ''}
      ${excerpt ? `<p class="excerpt">${esc(excerpt)}</p>` : ''}
      ${byLine}
      <p class="more">${esc(isPage ? c.pages.more[kind] : c.more)}</p>
    </div>`
    : `<div class="missing">
      <span class="gone">${DOC_GONE}</span>
      <h1>${esc(title)}</h1>
      <p>${esc(c.missingBody)}</p>
    </div>`;

  // On a phone that can open the app: a bar pinned to the bottom. Anywhere
  // else (a computer, or nothing to open): the stores, in a side panel.
  const storeButtons = stores
    .map(([href, label, glyph]) => `<a class="btn store" href="${esc(href)}">${glyph}${esc(label)}</a>`)
    .join('\n      ');
  const ownStore = platform === 'android' ? play : platform === 'ios' ? APP_STORE : '/get';
  const bar = canOpen
    ? `<div class="bar"><div class="bar-in">
    <a class="btn primary" href="${esc(openHref)}">${esc(openWords)}</a>
    <p class="alt">${esc(c.noApp)} <a href="${esc(ownStore)}">${esc(c.getFree)}</a></p>
  </div></div>`
    : '';
  const side = canOpen
    ? ''
    : `<aside class="side"><div class="panel">
      ${found && platform === 'other' ? `<h2>${esc(c.phoneTitle)}</h2><p>${esc(c.phoneHint)}</p>` : `<h2>${esc(c.get)}</h2>`}
      <div class="stores">
      ${storeButtons}
      </div>
    </div></aside>`;

  return `<!doctype html>
<html lang="${lang}">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
<title>${esc(title)} · Mahallify</title>
<meta name="robots" content="noindex, nofollow" />
<meta name="description" content="${esc(ogDescription)}" />
<meta name="theme-color" media="(prefers-color-scheme: light)" content="#FFFFFF" />
<meta name="theme-color" media="(prefers-color-scheme: dark)" content="#0B0F17" />
<meta name="color-scheme" content="light dark" />
${found && db.storeBanner ? `<meta name="apple-itunes-app" content="app-id=${APP_STORE_ID}, app-argument=${esc(appUrl)}" />` : ''}
<meta property="og:site_name" content="Mahallify" />
<meta property="og:type" content="${isPage ? (kind === 'pro' ? 'profile' : 'website') : 'article'}" />
<meta property="og:locale" content="${OG_LOCALES[lang]}" />
<meta property="og:title" content="${esc(title)}" />
<meta property="og:description" content="${esc(ogDescription)}" />
<meta property="og:image" content="${esc(image)}" />
<meta property="og:image:alt" content="${esc(title)}" />
${ogImage ? `<meta property="og:image:type" content="image/jpeg" />
<meta property="og:image:width" content="1200" />
<meta property="og:image:height" content="630" />` : ''}
<meta property="og:url" content="${esc(url)}" />
<meta name="twitter:card" content="${ogImage || (photo && kind !== 'pro') ? 'summary_large_image' : 'summary'}" />
<meta name="twitter:title" content="${esc(title)}" />
<meta name="twitter:description" content="${esc(ogDescription)}" />
<meta name="twitter:image" content="${esc(image)}" />
<link rel="icon" type="image/png" sizes="32x32" href="/icon-32.png" />
<link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png" />
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link href="https://fonts.googleapis.com/css2?family=Onest:wght@400;500;600;700&display=swap" rel="stylesheet" />
<style>
  /* Light first, dark when the phone is dark — the app's own two palettes.
     The one strong colour is the Open button; the kind's jewel colours only
     the kind's word. */
  :root {
    --bg:#FFFFFF; --page:#F4F5F8; --ink:#0B1220; --ink2:#454E60; --ink3:#636C7E;
    --line:#E7E9EE; --chip:#F2F4F7; --pri:#0E7490; --onPri:#FFFFFF; --kind:${jewelLight};
  }
  @media (prefers-color-scheme: dark) {
    :root {
      --bg:#0B0F17; --page:#070A10; --ink:#F2F5FA; --ink2:#B7C0CF; --ink3:#8D97A8;
      --line:#1F2633; --chip:#151B26; --pri:#3BC4D6; --onPri:#03222A; --kind:${jewelDark};
    }
  }
  * { box-sizing:border-box; margin:0; padding:0; }
  html,body { background:var(--bg); color:var(--ink); font-family:Onest,system-ui,-apple-system,sans-serif; -webkit-font-smoothing:antialiased; }
  body { min-height:100vh; }
  a { color:inherit; }
  .wrap { max-width:1040px; margin:0 auto; padding-top:env(safe-area-inset-top); }
  .has-bar .wrap { padding-bottom:calc(130px + env(safe-area-inset-bottom)); }
  .top { display:flex; align-items:center; justify-content:space-between; gap:12px; height:56px; padding:0 16px; }
  /* The app's lockup (see assets/base.css): ratios off a 34pt wordmark. */
  .brand { --word:19px; display:flex; align-items:center; gap:calc(var(--word) * 10 / 34); text-decoration:none; }
  .brand img { flex:none; width:calc(var(--word) * 88 / 34); height:calc(var(--word) * 88 / 34); margin:calc(var(--word) * -22 / 34); }
  .brand span { font-weight:700; font-size:var(--word); line-height:1; letter-spacing:-.025em; padding-top:calc(var(--word) * 4 / 34); color:var(--ink); }
  .top .get { display:inline-flex; align-items:center; height:36px; padding:0 14px; border-radius:999px; border:1px solid var(--line); font-size:14px; font-weight:600; text-decoration:none; }
  .layout { max-width:560px; margin:0 auto; }
  .hero { position:relative; aspect-ratio:4/3; background:var(--chip); overflow:hidden; }
  .hero img { display:block; width:100%; height:100%; object-fit:cover; }
  .body { padding:20px 20px 0; }
  .face { display:block; width:88px; height:88px; border-radius:50%; object-fit:cover; margin-bottom:16px; background:var(--chip); }
  .logo { display:block; width:76px; height:76px; margin-bottom:14px; border-radius:20px; overflow:hidden; background:var(--chip); border:3px solid var(--bg); }
  /* Lifted onto the hero only while there is one: a photo that fails to load
     removes its .hero, and the tile drops back into the body. */
  .hero + .body .logo { margin-top:-58px; position:relative; }
  .logo img { display:block; width:100%; height:100%; object-fit:cover; }
  .dated { display:flex; align-items:flex-end; gap:14px; }
  .day { flex:none; display:flex; flex-direction:column; align-items:center; justify-content:center; width:64px; height:70px; border-radius:16px;
    background:var(--bg); border:1px solid var(--line); box-shadow:0 8px 24px -14px rgba(11,18,32,.35); }
  .hero + .body .day { margin-top:-50px; position:relative; }
  .day small { font-size:13px; font-weight:600; color:var(--kind); }
  .day b { font-size:26px; line-height:1.05; font-weight:700; letter-spacing:-.02em; }
  .dated .meta { padding-bottom:4px; }
  .meta { display:flex; flex-wrap:wrap; align-items:center; gap:8px; }
  .kind { font-size:14px; font-weight:600; color:var(--kind); }
  .kind span { font-weight:500; color:var(--ink3); }
  .status { font-size:12px; font-weight:600; padding:3px 9px; border-radius:999px; background:var(--chip); color:var(--ink); }
  h1 { margin-top:8px; font-size:28px; line-height:1.15; letter-spacing:-.025em; font-weight:700; overflow-wrap:anywhere; }
  .lead { margin-top:10px; font-size:22px; font-weight:700; letter-spacing:-.01em; overflow-wrap:anywhere; }
  .facts { margin-top:20px; border-top:1px solid var(--line); }
  .fact { display:grid; grid-template-columns:minmax(96px, 32%) 1fr; gap:12px; padding:12px 0; border-bottom:1px solid var(--line); }
  .fact dt { font-size:14px; color:var(--ink3); padding-top:1px; }
  .fact dd { font-size:15px; font-weight:500; line-height:1.4; overflow-wrap:anywhere; }
  .excerpt { margin-top:18px; font-size:15px; line-height:1.6; color:var(--ink2); white-space:pre-line; overflow-wrap:anywhere; }
  .quote { margin-top:20px; padding:18px 18px 16px; border-radius:20px; background:var(--chip); }
  .quote figcaption { display:flex; align-items:center; gap:10px; font-size:14px; font-weight:600; }
  .quote blockquote { margin-top:12px; font-size:19px; line-height:1.45; letter-spacing:-.01em; font-weight:500; white-space:pre-line; overflow-wrap:anywhere; }
  .quote img { display:block; width:100%; margin-top:14px; border-radius:14px; }
  .av { flex:none; display:grid; place-items:center; width:32px; height:32px; border-radius:50%; font-weight:700; font-size:14px;
    color:var(--kind); background:color-mix(in srgb, var(--kind) 12%, var(--bg)); }
  .by { display:flex; align-items:center; gap:10px; margin-top:18px; font-size:14px; color:var(--ink3); }
  .by b { color:var(--ink); font-weight:600; }
  .more { margin-top:16px; font-size:13px; color:var(--ink3); }
  .missing { padding:64px 32px 24px; text-align:center; }
  .gone { display:inline-grid; place-items:center; width:64px; height:64px; border-radius:20px; background:var(--chip); color:var(--ink3); }
  .gone svg { width:28px; height:28px; }
  .missing h1 { margin-top:20px; font-size:24px; }
  .missing p { margin-top:10px; color:var(--ink2); font-size:15px; line-height:1.55; }
  .btn { display:flex; align-items:center; justify-content:center; gap:9px; min-height:52px; border-radius:14px; font-size:16px; font-weight:600; text-decoration:none; }
  .btn svg { width:18px; height:18px; }
  .btn.primary { background:var(--pri); color:var(--onPri); }
  .btn.store { min-height:48px; font-size:15px; border:1px solid var(--line); background:var(--bg); color:var(--ink); }
  .bar { position:fixed; left:0; right:0; bottom:0; z-index:10; background:var(--bg); border-top:1px solid var(--line);
    padding:12px 16px calc(14px + env(safe-area-inset-bottom)); }
  .bar-in { max-width:528px; margin:0 auto; display:grid; gap:10px; }
  .alt { text-align:center; font-size:13px; color:var(--ink3); }
  .alt a { font-weight:600; color:var(--ink); }
  .side { padding:28px 20px 0; }
  .panel h2 { font-size:20px; line-height:1.25; font-weight:700; letter-spacing:-.015em; }
  .panel p { margin-top:8px; font-size:14px; line-height:1.55; color:var(--ink2); }
  .stores { display:grid; gap:10px; margin-top:18px; }
  .foot { max-width:560px; margin:32px auto 0; padding:18px 20px calc(28px + env(safe-area-inset-bottom)); border-top:1px solid var(--line); font-size:13px; line-height:1.55; color:var(--ink3); }
  .foot nav { display:flex; gap:16px; margin-top:10px; }
  .foot nav a { text-decoration:none; color:var(--ink2); }
  /* A computer: the post as a card on a quiet ground, the stores beside it. */
  @media (min-width: 900px) {
    html,body { background:var(--page); }
    .top { height:72px; padding:0 32px; background:var(--bg); border-bottom:1px solid var(--line); }
    .wrap { max-width:none; }
    .layout { max-width:1040px; display:grid; grid-template-columns:minmax(0, 600px) 340px; justify-content:center; align-items:start; gap:40px; padding:40px 32px 0; }
    /* A tablet that can open the app has the bar, not the panel: one column. */
    .layout.solo { grid-template-columns:minmax(0, 600px); }
    .post { background:var(--bg); border:1px solid var(--line); border-radius:24px; overflow:hidden; }
    .hero { aspect-ratio:2/1; }
    .body { padding:26px 30px 28px; }
    .missing { padding:72px 40px 64px; }
    .side { position:sticky; top:32px; padding:0; }
    .panel { background:var(--bg); border:1px solid var(--line); border-radius:24px; padding:28px; }
    .foot { max-width:980px; margin-top:48px; padding:18px 32px 36px; }
  }
</style>
</head>
<body${bar ? ' class="has-bar"' : ''}>
<div class="wrap">
  <header class="top">
    <a class="brand" href="/"><img src="/assets/brand-mark.png" alt="" width="49" height="49" /><span>mahallify</span></a>
    <a class="get" href="/get">${esc(c.getShort)}</a>
  </header>
  <div class="layout${side ? '' : ' solo'}">
    <main class="post">
    ${article}
    </main>
    ${side}
  </div>
  <footer class="foot">
    ${esc(c.lead)}
    <nav><a href="/${legal}privacy.html">${esc(c.privacy)}</a><a href="/${legal}terms.html">${esc(c.terms)}</a></nav>
  </footer>
</div>
${bar}
</body>
</html>`;
}

export async function onRequestGet({ request, params }) {
  const url = new URL(request.url);
  const lang = pickLang(request, url);
  const platform = platformOf(request);
  const kind = String(params.kind || '');
  const id = String(params.id || '').toLowerCase();
  const db = dbOf(url);
  // A link the app shares names the sharer's language (`?lang=`, postLinks.ts),
  // because a preview crawler sends none and would get English. `og:url` keeps
  // it: WhatsApp and Facebook re-read the page at `og:url`.
  // A circle MESSAGE link (`?m=<message id>`, the app's `circleMessageUrl`):
  // Open goes to the room at that message, and — on a PUBLIC circle — the
  // page quotes it. `og:url` keeps `m`, or WhatsApp and Facebook re-read the
  // circle's page and lose the message.
  const m = url.searchParams.get('m') || '';
  const message = kind === 'circle' && UUID.test(m) ? m.toLowerCase() : null;
  const query = [
    message ? `m=${message}` : null,
    url.searchParams.get('lang') === lang ? `lang=${lang}` : null,
  ].filter(Boolean);
  const canonical = `${db.site}/p/${kind}/${id}` + (query.length ? `?${query.join('&')}` : '');

  const { post, failed } = await loadPost(db, kind, id, message);

  // The preview image's words, for the og-card edge function (see `cardOf`).
  if (url.searchParams.get('format') === 'card') {
    return new Response(post ? JSON.stringify(cardOf(lang, kind, post)) : '{}', {
      status: post ? 200 : failed ? 503 : 404,
      headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', 'x-robots-tag': 'noindex' },
    });
  }

  // The drawn card, in the page's own language, at an address that changes
  // with what it says (`cardVersion`).
  const ogImage = post
    ? `${db.site}/og/${kind}/${id}.jpg?` +
      [`lang=${lang}`, message ? `m=${message}` : null, `v=${await cardVersion(cardOf(lang, kind, post))}`].filter(Boolean).join('&')
    : null;
  const html = page({ lang, kind: has(KINDS, kind) ? kind : null, id, post, url: canonical, db, expoGo: expoGoOf(url, db), platform, message, ogImage });
  return new Response(html, {
    status: post ? 200 : failed ? 503 : 404,
    headers: {
      'content-type': 'text/html; charset=utf-8',
      // Short: a "Sold" or a removal should reach a fresh preview soon. The
      // page varies by language and platform, so shared caches key on both.
      'cache-control': post ? 'public, max-age=300' : 'public, max-age=60',
      vary: 'accept-language, user-agent',
      'x-robots-tag': 'noindex, nofollow',
    },
  });
}

/** The post a page (or its preview image) is about, with a message link's
 *  message when the circle is PUBLIC — a private circle's is never read.
 *  `failed` is a read that errored, as opposed to a post that is not live. */
async function loadPost(db, kind, id, message) {
  if (!has(KINDS, kind) || !UUID.test(id)) return { post: null, failed: false };
  let post;
  try {
    post = await readPost(db, kind, id);
  } catch {
    return { post: null, failed: true };
  }
  if (post && message && post.row.is_private === false) {
    post.message = await readMessage(db, id, message);
  }
  return { post, failed: false };
}

// For the preview image route (functions/og/[kind]/[id].js).
export { dbOf, has, KINDS, UUID, loadPost, cardOf, cardVersion };
