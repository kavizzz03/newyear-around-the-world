export type PostcardLang = "en" | "si" | "ta" | "all";
export type CaptionCategory =
  | "family"
  | "romantic"
  | "professional"
  | "inspirational"
  | "festive"
  | "status";

export interface PostcardTheme {
  id: string;
  name: string;
  bgTop: string;
  bgMid: string;
  bgBottom: string;
  accent: string;
  accentSoft: string;
  textPrimary: string;
  textSecondary: string;
  border: string;
  cardPanelBg: string;
  isLight?: boolean;
  motif:
    | "lotus"
    | "burj"
    | "globe"
    | "arch"
    | "stars"
    | "pagoda"
    | "eiffel"
    | "aurora"
    | "palms"
    | "lanterns";
}

export const POSTCARD_THEMES: PostcardTheme[] = [
  {
    id: "colombo-lotus",
    name: "Colombo Lotus Gold",
    bgTop: "#070f24",
    bgMid: "#131c42",
    bgBottom: "#050917",
    accent: "#f5c451",
    accentSoft: "#e879f9",
    textPrimary: "#f8fafc",
    textSecondary: "#cbd5e1",
    border: "#f5c451",
    cardPanelBg: "rgba(6, 12, 30, 0.56)",
    motif: "lotus",
  },
  {
    id: "dubai-royal",
    name: "Royal Obsidian & Gold",
    bgTop: "#0e0807",
    bgMid: "#22140b",
    bgBottom: "#070506",
    accent: "#fbbf24",
    accentSoft: "#fb923c",
    textPrimary: "#fffbeb",
    textSecondary: "#fde68a",
    border: "#fbbf24",
    cardPanelBg: "rgba(18, 10, 6, 0.6)",
    motif: "burj",
  },
  {
    id: "midnight-earth",
    name: "Starlight World Tour",
    bgTop: "#040c21",
    bgMid: "#0a2048",
    bgBottom: "#030816",
    accent: "#38bdf8",
    accentSoft: "#f5c451",
    textPrimary: "#f8fafc",
    textSecondary: "#bae6fd",
    border: "#38bdf8",
    cardPanelBg: "rgba(4, 14, 36, 0.56)",
    motif: "globe",
  },
  {
    id: "ivory-gala",
    name: "Champagne Gala Ivory",
    bgTop: "#fdfaf3",
    bgMid: "#f6eee0",
    bgBottom: "#ebe0c8",
    accent: "#b45309",
    accentSoft: "#d97706",
    textPrimary: "#1e293b",
    textSecondary: "#475569",
    border: "#c28e36",
    cardPanelBg: "rgba(255, 252, 245, 0.72)",
    isLight: true,
    motif: "stars",
  },
  {
    id: "emerald-velvet",
    name: "Emerald Velvet Arch",
    bgTop: "#041a16",
    bgMid: "#0a2f28",
    bgBottom: "#03100e",
    accent: "#f5c451",
    accentSoft: "#34d399",
    textPrimary: "#f8fafc",
    textSecondary: "#a7f3d0",
    border: "#34d399",
    cardPanelBg: "rgba(4, 24, 20, 0.58)",
    motif: "arch",
  },
  {
    id: "tokyo-sakura",
    name: "Tokyo Sakura Midnight",
    bgTop: "#130921",
    bgMid: "#28123c",
    bgBottom: "#0b0614",
    accent: "#f9a8d4",
    accentSoft: "#fbbf24",
    textPrimary: "#fdf2f8",
    textSecondary: "#fbcfe8",
    border: "#f472b6",
    cardPanelBg: "rgba(18, 8, 32, 0.58)",
    motif: "pagoda",
  },
  {
    id: "paris-sparkle",
    name: "Paris Golden Sparkle",
    bgTop: "#160a14",
    bgMid: "#2c1324",
    bgBottom: "#0b050b",
    accent: "#fde047",
    accentSoft: "#fb7185",
    textPrimary: "#fffbeb",
    textSecondary: "#fecdd3",
    border: "#f5c451",
    cardPanelBg: "rgba(22, 10, 18, 0.58)",
    motif: "eiffel",
  },
  {
    id: "aurora-arctic",
    name: "Northern Lights Aurora",
    bgTop: "#04131f",
    bgMid: "#0b2d3b",
    bgBottom: "#060e20",
    accent: "#5eead4",
    accentSoft: "#a78bfa",
    textPrimary: "#f0fdfa",
    textSecondary: "#99f6e4",
    border: "#2dd4bf",
    cardPanelBg: "rgba(4, 20, 32, 0.58)",
    motif: "aurora",
  },
  {
    id: "sunset-vice",
    name: "Tropical Sunset 2027",
    bgTop: "#1f0a29",
    bgMid: "#5b153f",
    bgBottom: "#14091e",
    accent: "#fbbf24",
    accentSoft: "#f472b6",
    textPrimary: "#fff7ed",
    textSecondary: "#fed7aa",
    border: "#fb923c",
    cardPanelBg: "rgba(28, 9, 36, 0.56)",
    motif: "palms",
  },
  {
    id: "crimson-lantern",
    name: "Imperial Crimson Lantern",
    bgTop: "#24060b",
    bgMid: "#490d16",
    bgBottom: "#140407",
    accent: "#fcd34d",
    accentSoft: "#fb7185",
    textPrimary: "#fffbeb",
    textSecondary: "#fde68a",
    border: "#f59e0b",
    cardPanelBg: "rgba(34, 6, 11, 0.6)",
    motif: "lanterns",
  },
];

export const HEADLINES_BY_LANG: Record<
  PostcardLang,
  { title: string; subtitle: string }
> = {
  en: {
    title: "HAPPY NEW YEAR 2027",
    subtitle: "May every sunrise bring peace, wonder & bright horizons",
  },
  si: {
    title: "සුභ නව වසරක් වේවා 2027!",
    subtitle: "සාමය, සතුට, නිරෝගී සුවය හා සෞභාග්‍යය පිරි නව වසරක් වේවා",
  },
  ta: {
    title: "இனிய புத்தாண்டு நல்வாழ்த்துக்கள் 2027!",
    subtitle: "அமைதி, ஆரோக்கியம், மகிழ்ச்சி மற்றும் வளம் நிறைந்த புத்தாண்டு",
  },
  all: {
    title: "HAPPY NEW YEAR 2027",
    subtitle: "සුභ නව වසරක් වේවා  •  இனிய புத்தாண்டு நல்வாழ்த்துக்கள்",
  },
};

const CAPTION_BANK: Record<PostcardLang, Record<CaptionCategory, string[]>> = {
  en: {
    family: [
      "As the clock strikes midnight over {city}, may 2027 wrap your home in warmth, laughter, good health, and memories you will treasure forever. Happy New Year!",
      "Sending heartfelt New Year wishes from {city}! May 2027 bless you and your loved ones with peaceful mornings, joyful evenings, and endless reasons to smile.",
      "Thank you for filling the past year with kindness and light. Here's to 365 brand-new days of love, strength, and happiness together in 2027!",
      "May the magic of this midnight stay with your family all through 2027—bringing abundance, harmony, and every quiet blessing your heart hopes for.",
    ],
    romantic: [
      "Out of all the places on Earth lighting up tonight, my favorite place to welcome 2027 is right beside you. Wishing us another year of magic and love.",
      "Under the starry midnight sky of {city}, I'm wishing you a 2027 as radiant, warm, and unforgettable as your smile. Happy New Year, my favorite person!",
      "Every firework in the sky tonight reminds me how lucky I am to step into 2027 with you. Here's to new adventures and timeless memories together.",
    ],
    professional: [
      "Wishing you and your team a remarkable, prosperous, and inspiring 2027. Thank you for your valued trust, collaboration, and partnership throughout the year.",
      "Warm New Year greetings from {city}. May 2027 unlock bold innovation, meaningful milestones, and enduring success in every endeavor ahead.",
      "May the year 2027 bring clarity, creative breakthroughs, and shared growth to you and your organization. Wishing you a truly distinguished New Year!",
    ],
    inspirational: [
      "A fresh chapter begins tonight—365 blank pages waiting for your courage, kindness, and boldest dreams. Step into 2027 with calm confidence and shine bright!",
      "As midnight illuminates {city}, leave yesterday's weight behind and embrace 2027 with an open heart, steady purpose, and quiet joy.",
      "May 2027 be the year your patience blooms into breakthroughs, your efforts turn into triumph, and every road leads you somewhere extraordinary.",
    ],
    festive: [
      "Raise a glass and light up the night! From {city} to the world—let's make 2027 our brightest, happiest, and most unforgettable year yet! Cheers!",
      "Midnight sparks, joyful hearts, and brand-new starts! Wishing you epic adventures, big laughs, and dazzling celebrations all throughout 2027!",
      "Goodbye 2026, Hello 2027! May your year sparkle brighter than midnight fireworks over {city}—let the celebration begin!",
    ],
    status: [
      "✨ Welcoming 2027 live from {city}! Wishing everyone peace, love, health & bright success. Happy New Year! 🌍🎆",
      "🥂 Chapter 2027 begins tonight! Grateful for every lesson, ready for every blessing. Happy New Year! ✨",
      "🌍 Celebrating New Year 2027 around the world! May your year shine with joy & prosperity. 🎉",
    ],
  },
  si: {
    family: [
      "උදාවන 2027 නව වසර ඔබටත් ඔබේ ආදරණීය පවුලේ සැමටත් නිරෝගී සුවය, සතුට, සාමය සහ සෞභාග්‍යය පිරි සුභම සුභ නව වසරක් වේවා!",
      "{city} සිට සුභ 2027 නව වසර වෙනුවෙන් හදපිරි ආශිර්වාදය සහ සුභපැතුම්! ඔබේ සියලු යහපත් පැතුම් ඉටුවන සුන්දර වසරක් වේවා.",
      "ආදරය, සෙනෙහස සහ සිනහව පිරි නව ආරම්භයක් සමඟ 2027 නව වසර ඔබේ නිවසට ආලෝකය සහ සැනසීම ගෙන එන සුභ වසරක් වේවා!",
    ],
    romantic: [
      "මුළු ලෝකයම 2027 නව වසර පිළිගන්නා මේ සුන්දර රාත්‍රියේ, ඔබ සමඟ තවත් සුන්දර වසරක් ආරම්භ කිරීම මගේ ලොකුම සතුටයි. සුභ නව වසරක් වේවා!",
      "{city} අහස යට තරු මැදින් උදාවන 2027 නව වසර අපේ ආදරය තවත් සුන්දර කරන ආශිර්වාදාත්මක වසරක් වේවා!",
    ],
    professional: [
      "2027 නව වසර ඔබේ වෘත්තීය සහ ව්‍යාපාරික ගමනට නව ජයග්‍රහණ, දියුණුව සහ අසීමිත සාර්ථකත්වය ගෙන එන සුභ වසරක් වේවා!",
      "ගෙවී ගිය වසර පුරා අප හා එක්ව ගමන් කළ ඔබ සැමට හෘදයාංගම ස්තූතිය. 2027 නව අවස්ථා හා ජයග්‍රහණ පිරි වසරක් වේවා!",
    ],
    inspirational: [
      "නව බලාපොරොත්තු, නව සිහින සහ නිවුණු සිතකින් 2027 නව වසර පිළිගනිමු. ඔබ තබන සෑම පියවරක්ම ආලෝකමත් හා සාර්ථක වේවා!",
      "{city} අහස යටින් උදාවන 2027 නව වසර ඔබේ සිහින සැබෑ වන, සිතට සැනසීම ගෙන එන නව පිටුවක් වේවා!",
    ],
    festive: [
      "සිනහවෙන්, සතුටින් සහ ජයග්‍රහණයෙන් පිරුණු අපූරු 2027 නව වසරක් වේවා! අලුත් මතකයන් සමඟ සතුටින් ඉදිරියට යමු!",
      "පැරණි දුක් කම්කටොලු අතහැර සතුටින් හා ජවයෙන් 2027 පිළිගනිමු! සුභම සුභ නව වසරක් වේවා!",
    ],
    status: [
      "✨ සුභ නව වසරක් වේවා 2027! සැමට සාමය, සතුට, නිරෝගී සුවය හා සෞභාග්‍යය පිරේවා! 🇱🇰🌍🎆",
      "🎉 2027 නව වසර සැමට ජය, සතුට සහ ආශිර්වාදය ගෙන එන සුභ වසරක් වේවා! ✨",
    ],
  },
  ta: {
    family: [
      "பிறக்கும் 2027 புத்தாண்டு உங்களுக்கும் உங்கள் அன்புக் குடும்பத்தினருக்கும் நல்ல ஆரோக்கியம், அமைதி, மகிழ்ச்சி மற்றும் செல்வ வளத்தை கொண்டு வரட்டும்!",
      "{city} நகரிலிருந்து இனிய 2027 புத்தாண்டு நல்வாழ்த்துக்கள்! உங்கள் இல்லத்தில் அன்பும் ஆனந்தமும் எப்போதும் நிறைந்திருக்கட்டும்.",
      "புதிய நம்பிக்கைகளும் இனிய தருணங்களும் நிறைந்த அழகான 2027 புத்தாண்டாக அமைய மனமார்ந்த நல்வாழ்த்துக்கள்!",
    ],
    romantic: [
      "உலகமே 2027 புத்தாண்டை கொண்டாடும் இந்த அழகிய இரவில், உன்னுடன் புதிய ஆண்டைத் தொடங்குவதே என் மிகப்பெரிய மகிழ்ச்சி. இனிய புத்தாண்டு!",
      "{city} நட்சத்திர வானத்தின் கீழ் பிறக்கும் 2027, நம் அன்பையும் இனிய நினைவுகளையும் இன்னும் அழகாக்கட்டும்!",
    ],
    professional: [
      "2027 புத்தாண்டு உங்கள் தொழில் மற்றும் அனைத்து முயற்சிகளிலும் புதிய வெற்றிகளையும் உயர்ந்த முன்னேற்றத்தையும் வழங்கிட இனிய நல்வாழ்த்துக்கள்!",
      "உங்கள் தொடர்ந்த ஒத்துழைப்பிற்கு மனமார்ந்த நன்றி. 2027 ஆம் ஆண்டு வளமும் சாதனைகளும் நிறைந்த ஆண்டாக அமைய வாழ்த்துகிறோம்!",
    ],
    inspirational: [
      "புதிய விடியலுடன் பிறக்கும் 2027 புத்தாண்டில் உங்கள் உயர்ந்த கனவுகள் அனைத்தும் நனவாகட்டும். நம்பிக்கையுடன் முன்னேறுவோம்!",
      "{city} வானத்தின் கீழ் பிறக்கும் 2027, அமைதியும் ஒளியும் புதிய வாய்ப்புகளும் நிறைந்த ஆண்டாக அமையட்டும்!",
    ],
    festive: [
      "மகிழ்ச்சி, கொண்டாட்டம் மற்றும் இனிய நினைவுகளுடன் 2027 புத்தாண்டை உற்சாகமாக வரவேற்போம்! இனிய புத்தாண்டு நல்வாழ்த்துக்கள்!",
      "பழைய கவலைகள் மறையட்டும், புதிய சந்தோஷங்கள் மலரட்டும்! 2027 உங்களுக்கு மிகச்சிறந்த ஆண்டாக அமையட்டும்!",
    ],
    status: [
      "✨ இனிய புத்தாண்டு நல்வாழ்த்துக்கள் 2027! அனைவருக்கும் அமைதி, அன்பு, ஆரோக்கியம் மற்றும் வெற்றி கிடைக்கட்டும்! 🌍🎆",
      "🎉 நல்வரவு 2027! மகிழ்ச்சியும் வளமும் நிறைந்த இனிய புத்தாண்டு வாழ்த்துக்கள்! ✨",
    ],
  },
  all: {
    family: [
      "Happy New Year 2027! May peace, health & joy fill your home.\nසුභ නව වසරක් වේවා! සතුට, සාමය හා සෞභාග්‍යය පිරේවා.\nஇனிய புத்தாண்டு நல்வாழ்த்துக்கள்! அமைதியும் மகிழ்ச்சியும் நிறைந்திருக்கட்டும்.",
      "Warm 2027 greetings from {city}!\n{city} සිට 2027 නව වසරට හදපිරි සුභපැතුම්!\n{city} நகரிலிருந்து இனிய 2027 புத்தாண்டு வாழ்த்துக்கள்!",
    ],
    romantic: [
      "Stepping into 2027 with love and endless light.\nආදරය හා සෙනෙහස පිරි සුන්දර 2027 නව වසරක් වේවා!\nஅன்பும் இனிமையும் நிறைந்த 2027 புத்தாண்டு நல்வாழ்த்துக்கள்!",
    ],
    professional: [
      "Wishing you a successful & prosperous 2027!\n2027 නව වසර ඔබට ජය හා දියුණුව ගෙන එන සුභ වසරක් වේවා!\n2027 புத்தாண்டு உங்கள் முயற்சிகளில் மாபெரும் வெற்றியைத் தரட்டும்!",
    ],
    inspirational: [
      "Step into 2027 with hope, peace & bright purpose.\nනව බලාපොරොත්තු සහ ආලෝකය සමඟ 2027 පිළිගනිමු.\nபுதிய நம்பிக்கையும் ஒளியும் நிறைந்த 2027 புத்தாண்டை வரவேற்போம்!",
    ],
    festive: [
      "Cheers to a dazzling & joyful 2027!\nසතුටින් පිරුණු අපූරු 2027 නව වසරක් වේවා!\nகொண்டாட்டமும் மகிழ்ச்சியும் நிறைந்த இனிய 2027 புத்தாண்டு!",
    ],
    status: [
      "✨ Happy New Year 2027! | සුභ නව වසරක් වේවා 2027! | இனிய புத்தாண்டு நல்வாழ்த்துக்கள் 2027! 🌍🎆",
    ],
  },
};

export function generateNewYearCaption(
  lang: PostcardLang,
  category: CaptionCategory,
  cityName: string,
  indexOffset = 0
): string {
  const list = CAPTION_BANK[lang][category];
  const raw = list[indexOffset % list.length] || list[0];
  return raw.replaceAll("{city}", cityName);
}

/** Localized Kavizz Host Welcome & Goodbye Scripts (English, Sinhala, Tamil) */
export const KAVIZZ_SCRIPTS: Record<
  "en" | "si" | "ta",
  {
    greeting: string;
    intro: string;
    inviteQuestion: string;
    joinBtn: string;
    exploreBtn: string;
    byeTitle: string;
    byeMessage: string;
    postcardBtn: string;
    resumeBtn: string;
  }
> = {
  en: {
    greeting: "Hi, I am Kavizz!",
    intro:
      "Welcome to the World New Year 2026/2027 3D Celebration. We're traveling across 44 global cities, iconic 3D landmarks, and regional music.",
    inviteQuestion:
      "Would you like to join me on the World Tour New Year Celebration?",
    joinBtn: "Yes, Join World Tour!",
    exploreBtn: "Explore on My Own",
    byeTitle: "Bye for now! — Kavizz",
    byeMessage:
      "Thank you for celebrating New Year 2027 with me around the world! Before you go, feel free to create a 2027 Postcard for WhatsApp.",
    postcardBtn: "Make a 2027 Postcard",
    resumeBtn: "Back to World Tour",
  },
  si: {
    greeting: "හායි, මම Kavizz!",
    intro:
      "2026/2027 ලෝක නව වසර 3D සැමරුමට ඔබව සාදරයෙන් පිළිගනිමු. ලොව පුරා නගර 44ක්, ත්‍රිමාණ ස්ථාන සහ ප්‍රාදේශීය සංගීතය සමඟ එක්වෙමු.",
    inviteQuestion:
      "ඔබ මා සමඟ ලෝක නව වසර චාරිකාවට (World Tour) එක්වීමට කැමතිද?",
    joinBtn: "ඔව්, World Tour එකට එක්වෙමු!",
    exploreBtn: "මට තනියම බලන්නම්",
    byeTitle: "නැවත හමුවෙමු! Bye — Kavizz",
    byeMessage:
      "මා සමඟ 2027 නව වසර සැමරූ ඔබට බොහොම ස්තූතියි! යන්න කලින් WhatsApp සඳහා ලස්සන 2027 Postcard එකක් හදාගන්න.",
    postcardBtn: "2027 Postcard එකක් හදමු",
    resumeBtn: "නැවත Tour එකට",
  },
  ta: {
    greeting: "ஹாய், நான் Kavizz!",
    intro:
      "2026/2027 உலக புத்தாண்டு 3D கொண்டாட்டத்திற்கு வரவேற்கிறோம். 44 உலக நகரங்கள், 3D அடையாளங்கள் மற்றும் பிராந்திய இசையுடன் பயணிப்போம்.",
    inviteQuestion:
      "என்னுடன் உலக புத்தாண்டு கொண்டாட்டப் பயணத்தில் (World Tour) இணைய விரும்புகிறீர்களா?",
    joinBtn: "ஆம், World Tour-இல் இணைவோம்!",
    exploreBtn: "நானே சுற்றிப் பார்க்கிறேன்",
    byeTitle: "பாய்! மீண்டும் சந்திப்போம் — Kavizz",
    byeMessage:
      "என்னுடன் 2027 புத்தாண்டை உலகம் முழுவதும் கொண்டாடியதற்கு நன்றி! செல்வதற்கு முன் WhatsApp-க்கான 2027 வாழ்த்து அட்டையை உருவாக்குங்கள்.",
    postcardBtn: "2027 வாழ்த்து அட்டை உருவாக்கு",
    resumeBtn: "பயணத்திற்குத் திரும்பு",
  },
};
