export type PostcardLang = "en" | "si" | "ta" | "all";
export type CaptionCategory = "family" | "professional" | "inspirational" | "status";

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
  motif: "lotus" | "burj" | "globe" | "arch" | "stars";
}

export const POSTCARD_THEMES: PostcardTheme[] = [
  {
    id: "colombo-lotus",
    name: "Colombo Lotus Gold",
    bgTop: "#081024",
    bgMid: "#121b3a",
    bgBottom: "#060b18",
    accent: "#f5c451",
    accentSoft: "#e879f9",
    textPrimary: "#f8fafc",
    textSecondary: "#cbd5e1",
    border: "#f5c451",
    motif: "lotus",
  },
  {
    id: "dubai-royal",
    name: "Royal Obsidian & Gold",
    bgTop: "#0d090a",
    bgMid: "#1c130e",
    bgBottom: "#080607",
    accent: "#fbbf24",
    accentSoft: "#fb923c",
    textPrimary: "#fffbeb",
    textSecondary: "#e2e8f0",
    border: "#fbbf24",
    motif: "burj",
  },
  {
    id: "midnight-earth",
    name: "Starlight World Tour",
    bgTop: "#040d21",
    bgMid: "#0a1f44",
    bgBottom: "#030916",
    accent: "#38bdf8",
    accentSoft: "#f5c451",
    textPrimary: "#f8fafc",
    textSecondary: "#bae6fd",
    border: "#38bdf8",
    motif: "globe",
  },
  {
    id: "ivory-gala",
    name: "Champagne Gala Ivory",
    bgTop: "#fcf9f2",
    bgMid: "#f5efe0",
    bgBottom: "#ece2cb",
    accent: "#b45309",
    accentSoft: "#d97706",
    textPrimary: "#1e293b",
    textSecondary: "#475569",
    border: "#c28e36",
    motif: "stars",
  },
  {
    id: "emerald-velvet",
    name: "Emerald Night Celebration",
    bgTop: "#051916",
    bgMid: "#0a2a24",
    bgBottom: "#03100e",
    accent: "#f5c451",
    accentSoft: "#34d399",
    textPrimary: "#f8fafc",
    textSecondary: "#a7f3d0",
    border: "#34d399",
    motif: "arch",
  },
];

export const HEADLINES_BY_LANG: Record<PostcardLang, { title: string; subtitle: string }> = {
  en: {
    title: "HAPPY NEW YEAR 2027",
    subtitle: "Wishing you peace, joy & new horizons",
  },
  si: {
    title: "සුභ නව වසරක් වේවා 2027!",
    subtitle: "සාමය, සතුට හා සෞභාග්‍යය පිරි නව වසරක් වේවා",
  },
  ta: {
    title: "இனிய புத்தாண்டு நல்வாழ்த்துக்கள் 2027!",
    subtitle: "அமைதி, மகிழ்ச்சி மற்றும் வளம் நிறைந்த புத்தாண்டு",
  },
  all: {
    title: "HAPPY NEW YEAR 2027",
    subtitle: "සුභ නව වසරක් වේවා  •  இனிய புத்தாண்டு நல்வாழ்த்துக்கள்",
  },
};

const CAPTION_BANK: Record<PostcardLang, Record<CaptionCategory, string[]>> = {
  en: {
    family: [
      "May 2027 fill your home with warmth, good health, laughter, and unforgettable moments with the people you love most.",
      "Sending warm midnight wishes from {city}! May this New Year bring peace, happiness, and bright blessings to you and your family.",
      "Cheers to a fresh chapter in 2027! Thank you for making every memory special—wishing you endless joy all year long.",
    ],
    professional: [
      "Wishing you and your team a prosperous, inspiring, and successful 2027. Thank you for your partnership and trust throughout the year.",
      "Warmest New Year greetings from {city}. May 2027 open new doors of growth, innovation, and shared achievement.",
      "May the year 2027 bring clarity, excellence, and meaningful milestones to all your endeavors. Happy New Year!",
    ],
    inspirational: [
      "As midnight illuminates {city}, may 2027 be the year your boldest dreams take flight with calm confidence and grace.",
      "A brand-new sunrise awaits in 2027. Leave every worry behind and step into a year filled with hope, courage, and wonder.",
      "Under the starry sky of 2027, may every step you take lead toward peace, purpose, and quiet joy.",
    ],
    status: [
      "✨ Welcoming 2027 live from {city}! Wishing everyone peace, love & success. Happy New Year! 🌍🎆",
      "🥂 Goodbye 2026, Hello 2027! May your year shine brighter than midnight fireworks. ✨",
      "🌍 Celebrating New Year 2027 around the world! Wishing you joy & prosperity. 🎉",
    ],
  },
  si: {
    family: [
      "උදාවන 2027 නව වසර ඔබටත් ඔබේ පවුලේ සැමටත් නිරෝගී සුවය, සතුට, සාමය සහ සෞභාග්‍යය පිරි සුභම සුභ නව වසරක් වේවා!",
      "{city} සිට සුභ නව වසර 2027 වෙනුවෙන් හදපිරි සුභපැතුම්! ඔබේ සියලු යහපත් පැතුම් ඉටුවන සුන්දර වසරක් වේවා.",
      "ආදරය, සෙනෙහස සහ සිනහව පිරි නව ආරම්භයක් සමඟ 2027 නව වසර ඔබට ආශිර්වාදයක් වේවා!",
    ],
    professional: [
      "2027 නව වසර ඔබේ වෘත්තීය සහ ව්‍යාපාරික ගමනට නව ජයග්‍රහණ, දියුණුව සහ සාර්ථකත්වය ගෙන එන සුභ වසරක් වේවා!",
      "අප හා එක්ව ගමන් කළ ඔබ සැමට ස්තූතියි. 2027 නව වසර නව අවස්ථා හා ජයග්‍රහණ පිරි වසරක් වේවා!",
    ],
    inspirational: [
      "නව බලාපොරොත්තු, නව සිහින සහ නිවුණු සිතකින් 2027 නව වසර පිළිගනිමු. ඔබේ සෑම පියවරක්ම සාර්ථක වේවා!",
      "{city} අහස යටින් උදාවන 2027 නව වසර ඔබේ ජීවිතයට ආලෝකය සහ සැනසීම ගෙන එන වසරක් වේවා!",
    ],
    status: [
      "✨ සුභ නව වසරක් වේවා 2027! සැමට සාමය, සතුට හා සෞභාග්‍යය පිරේවා! 🇱🇰🌍🎆",
      "🎉 2027 නව වසර සැමට ජය, සතුට සහ නිරෝගී සුවය ගෙන එන සුභ වසරක් වේවා! ✨",
    ],
  },
  ta: {
    family: [
      "பிறக்கும் 2027 புத்தாண்டு உங்களுக்கும் உங்கள் குடும்பத்தினருக்கும் ஆரோக்கியம், அமைதி, மகிழ்ச்சி மற்றும் வளத்தை கொண்டு வரட்டும்!",
      "{city} நகரிலிருந்து இனிய 2027 புத்தாண்டு நல்வாழ்த்துக்கள்! உங்கள் வாழ்வில் அன்பும் ஆனந்தமும் எப்போதும் நிறைந்திருக்கட்டும்.",
      "புதிய நம்பிக்கைகளும் இனிய தருணங்களும் நிறைந்த அழகான 2027 புத்தாண்டாக அமைய மனமார்ந்த வாழ்த்துக்கள்!",
    ],
    professional: [
      "2027 புத்தாண்டு உங்கள் தொழில் மற்றும் முயற்சிகளில் புதிய வெற்றிகளையும் முன்னேற்றத்தையும் வழங்கிட இனிய நல்வாழ்த்துக்கள்!",
      "உங்கள் ஒத்துழைப்புக்கு நன்றி. 2027 ஆம் ஆண்டு வளமும் வெற்றியும் நிறைந்த ஆண்டாக அமைய வாழ்த்துகிறோம்!",
    ],
    inspirational: [
      "புதிய விடியலுடன் பிறக்கும் 2027 புத்தாண்டில் உங்கள் உயர்ந்த கனவுகள் அனைத்தும் நனவாகட்டும். இனிய புத்தாண்டு!",
      "{city} வானத்தின் கீழ் பிறக்கும் 2027, அமைதியும் நம்பிக்கையும் நிறைந்த ஒளிமயமான ஆண்டாக அமையட்டும்!",
    ],
    status: [
      "✨ இனிய புத்தாண்டு நல்வாழ்த்துக்கள் 2027! அனைவருக்கும் அமைதி, அன்பு மற்றும் வெற்றி கிடைக்கட்டும்! 🌍🎆",
      "🎉 நல்வரவு 2027! மகிழ்ச்சியும் வளமும் நிறைந்த இனிய புத்தாண்டு வாழ்த்துக்கள்! ✨",
    ],
  },
  all: {
    family: [
      "Happy New Year 2027! Wishing you peace, health & joy.\nසුභ නව වසරක් වේවා! සතුට හා සෞභාග්‍යය පිරේවා.\nஇனிய புத்தாண்டு நல்வாழ்த்துக்கள்! அமைதியும் மகிழ்ச்சியும் நிறைந்திருக்கட்டும்.",
      "Warm 2027 greetings from {city}!\n{city} සිට 2027 නව වසරට හදපිරි සුභපැතුම්!\n{city} நகரிலிருந்து இனிய 2027 புத்தாண்டு வாழ்த்துக்கள்!",
    ],
    professional: [
      "Wishing you a successful & prosperous 2027!\n2027 නව වසර ඔබට ජය හා දියුණුව ගෙන එන සුභ වසරක් වේවා!\n2027 புத்தாண்டு உங்கள் முயற்சிகளில் மாபெரும் வெற்றியைத் தரட்டும்!",
    ],
    inspirational: [
      "Step into 2027 with hope, peace & light.\nනව බලාපොරොත්තු සහ ආලෝකය සමඟ 2027 පිළිගනිමු.\nபுதிய நம்பிக்கையும் ஒளியும் நிறைந்த 2027 புத்தாண்டை வரவேற்போம்!",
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
