import {
  CelebrationLocation,
  LOCATIONS,
  formatLocalTime,
  formatUtcOffset,
} from "@/lib/locations";
import { REGIONAL_TRACKS } from "@/lib/audioEngine";
import type { AvatarSelection } from "@/components/Avatar3DCanvas";

export type HostLang = "en" | "si" | "ta";

export type CompanionAction =
  | { type: "enter_3d"; label: string }
  | { type: "start_countdown"; label: string }
  | { type: "open_postcard"; label: string }
  | { type: "toggle_music"; label: string }
  | { type: "play_wave"; label: string }
  | { type: "fly_city"; cityId: string; label: string }
  | { type: "hide_avatar"; label: string }
  | { type: "say_goodbye"; label: string };

export interface ChatBubble {
  id: string;
  speaker: "Kavizz" | "Maya" | "You";
  text: string;
  phonetic?: string;
  action?: CompanionAction;
}

export interface CompanionReply {
  speaker: "Kavizz" | "Maya";
  text: string;
  /** Natural Romanized pronunciation fallback when OS lacks native si-LK / ta-IN TTS voice */
  phonetic?: string;
  lang: HostLang;
  action?: CompanionAction;
}

export const QUICK_HELP_QUESTIONS: Record<HostLang, string[]> = {
  en: [
    "Hi, how are you?",
    "How do I use this website?",
    "Take me to Dubai",
    "Tell me about this city",
    "Make a WhatsApp Postcard",
    "Start 10→1 Countdown",
  ],
  si: [
    "ආයුබෝවන්, ඔබට කොහොමද?",
    "මේ වෙබ් අඩවිය භාවිතා කරන්නේ කොහොමද?",
    "කොළඹ හෝ ඩුබායි බලන්න යමු",
    "මේ නගරය ගැන කියන්න",
    "WhatsApp Postcard එකක් හදමු",
    "10→1 Countdown පටන් ගමු",
  ],
  ta: [
    "வணக்கம், நீங்கள் எப்படி இருக்கிறீர்கள்?",
    "இந்த இணையதளத்தை எப்படி பயன்படுத்துவது?",
    "துபாய் அல்லது கொழும்பு செல்வோம்",
    "இந்த நகரத்தைப் பற்றி சொல்லுங்கள்",
    "WhatsApp வாழ்த்து அட்டை உருவாக்கு",
    "10→1 Countdown தொடங்கு",
  ],
};

function resolveSpeaker(
  selection: AvatarSelection,
  prefer: "Kavizz" | "Maya"
): "Kavizz" | "Maya" {
  if (selection === "kavizz") return "Kavizz";
  if (selection === "maya") return "Maya";
  return prefer;
}

/** Auto-detect Sinhala / Tamil script or Singlish / Tanglish phrasing */
export function detectQueryLanguage(query: string, fallback: HostLang): HostLang {
  if (/[\u0D80-\u0DFF]/.test(query)) return "si";
  if (/[\u0B80-\u0BFF]/.test(query)) return "ta";
  const q = query.toLowerCase();
  if (
    /\b(ayubowan|kohomada|subha|sthuthi|bohomath|nawa wasara|lassanai|yanna|balanna|colomba)\b/.test(
      q
    )
  ) {
    return "si";
  }
  if (
    /\b(vanakkam|eppadi|nandri|puthandu|iniya|vaazhthukkal|azhagu|sollunga|poga)\b/.test(
      q
    )
  ) {
    return "ta";
  }
  return fallback;
}

/** Localized welcome spoken greeting (with phonetic fallback for Sinhala & Tamil) */
export function getWelcomeSpeech(
  lang: HostLang,
  selection: AvatarSelection
): { text: string; phonetic: string } {
  const who =
    selection === "both"
      ? { en: "Kavizz and Maya", si: "Kavizz සහ Maya", ta: "Kavizz மற்றும் Maya" }
      : selection === "maya"
      ? { en: "Maya", si: "Maya", ta: "Maya" }
      : { en: "Kavizz", si: "Kavizz", ta: "Kavizz" };

  if (lang === "si") {
    return {
      text: `ආයුබෝවන්! මම ${who.si}. 2027 ලෝක නව වසර 3D සැමරුමට ඔබව සාදරයෙන් පිළිගනිමු. අපි එකට ලෝකය වටේ සංචාරය කරමු!`,
      phonetic: `Aayubowan! Mama ${who.en}. 2027 loka nawa wasara 3D samaruma ta obawa saadarayen piliganimu. Api ekata lokaya wate sancharaya karamu!`,
    };
  }
  if (lang === "ta") {
    return {
      text: `வணக்கம்! நான் ${who.ta}. 2027 உலக புத்தாண்டு 3D கொண்டாட்டத்திற்கு உங்களை அன்புடன் வரவேற்கிறோம். ஒன்றாக உலகைச் சுற்றிப் பார்ப்போம்!`,
      phonetic: `Vanakkam! Naan ${who.en}. 2027 ulaga puthandu 3D kondaattaththukku ungalai anbudan varaverkirom. Ondraaga ulagai sutri paarppom!`,
    };
  }
  return {
    text: `Hi, I am ${who.en}! Welcome to the World New Year 2027 3D Celebration. Let's explore the world together!`,
    phonetic: `Hi, I am ${who.en}! Welcome to the World New Year 2027 3D Celebration. Let's explore the world together!`,
  };
}

/** Natural excited people reactions during New Year 2027 fireworks (with phonetic speech support!) */
export function getFireworksReactions(
  lang: HostLang,
  loc: CelebrationLocation,
  selection: AvatarSelection
): { speaker: "Kavizz" | "Maya"; text: string; phonetic?: string }[] {
  const s1 = resolveSpeaker(selection, "Maya");
  const s2 = resolveSpeaker(selection, "Kavizz");

  if (lang === "si") {
    return [
      {
        speaker: s1,
        text: `වාව්!! ${loc.city} අහස දිහා බලන්න! ගිනිකෙළි මාරම ලස්සනයි!! 🎆✨`,
        phonetic: `Wow! ${loc.city} ahasa diha balanna! Ginikeli maarama lassanai!`,
      },
      {
        speaker: s2,
        text: `සුභ නව වසරක් වේවා 2027! ${loc.landmark} වල ආලෝකය හරිම සුන්දරයි!`,
        phonetic: `Subha nawa wasarak wewa 2027! ${loc.landmark} wala aalokaya harima sundarai!`,
      },
      {
        speaker: s1,
        text: `අපි මෙතන ඉඳන් යාළුවන්ට 2027 WhatsApp Postcard එකක් යවමුද? 💌`,
        phonetic: `Api methana idan yaaluwanta 2027 WhatsApp postcard ekak yawamuda?`,
      },
    ];
  }
  if (lang === "ta") {
    return [
      {
        speaker: s1,
        text: `வாவ்!! ${loc.city} வானத்தைப் பாருங்கள்! வானவேடிக்கை மிகவும் அழகாக உள்ளது!! 🎆✨`,
        phonetic: `Wow! ${loc.city} vaanaththai paarungal! Vaanavedikkai migavum azhagaaga ulladhu!`,
      },
      {
        speaker: s2,
        text: `இனிய புத்தாண்டு நல்வாழ்த்துக்கள் 2027! ${loc.landmark} ஒளிரும் காட்சி அற்புதம்!`,
        phonetic: `Iniya puthandu nalvaazhthukkal 2027! ${loc.landmark} olirum kaatchi arpudham!`,
      },
      {
        speaker: s1,
        text: `இங்கிருந்து நண்பர்களுக்கு ஒரு 2027 WhatsApp வாழ்த்து அட்டை அனுப்பலாமா? 💌`,
        phonetic: `Ingirundhu nanbargalukku oru 2027 WhatsApp vaazhththu attai anuppalaamaa?`,
      },
    ];
  }
  return [
    {
      speaker: s1,
      text: `Woow!! Look at the sky over ${loc.city}! Those golden fireworks are breathtaking!`,
    },
    {
      speaker: s2,
      text: `Happy New Year 2027! Watching ${loc.landmark} light up with you feels amazing!`,
    },
    {
      speaker: s1,
      text: `Want to create a 2027 WhatsApp Postcard from ${loc.city} to send to your friends?`,
    },
  ];
}

const NEW_YEAR_FUN_FACTS: Record<HostLang, { text: string; phonetic?: string }[]> = {
  en: [
    { text: "In Spain, people eat 12 grapes at midnight—one for each clock chime—for 12 lucky months ahead!" },
    { text: "In Japan, temples ring their bells 108 times (Joya no Kane) to welcome a peaceful New Year!" },
    { text: "In Rio de Janeiro, millions wear white on Copacabana Beach and jump seven ocean waves at midnight!" },
    { text: "Kiritimati Island in Kiribati (UTC+14) is the very first inhabited place on Earth to welcome 2027!" },
  ],
  si: [
    {
      text: "ස්පාඤ්ඤයේ මිනිසුන් මධ්‍යම රාත්‍රියේ සෑම ඝණ්ටා නාදයකටම මිදි ගෙඩි 12ක් අනුභව කරන්නේ වසරේ මාස 12ම වාසනාවන්ත වෙන්නයි!",
      phonetic: "Spain wala minissu madyama raathriye midi gedi dolahak anubhawa karanne wasare maasa dolahama waasanawantha wennai!",
    },
    {
      text: "ජපානයේ බෞද්ධ විහාරස්ථානවල මධ්‍යම රාත්‍රියේදී 108 වතාවක් ඝණ්ටාව නාද කරමින් සාමකාමී නව වසරක් පිළිගන්නවා!",
      phonetic: "Japan wala vihaarasthaanawala madyama raathriyedi eka siya ata wathaawak gantaawa naada karamin saamakaami nawa wasarak piligannawa!",
    },
    {
      text: "පැසිෆික් සාගරයේ කිරිබාටි දූපත (UTC+14) ලෝකයේ මුලින්ම 2027 නව වසර පිළිගන්නා ස්ථානයයි!",
      phonetic: "Pacific saagaraye Kiribati doopatha lokaye mulinma 2027 nawa wasara piliganna sthaanayai!",
    },
  ],
  ta: [
    {
      text: "ஸ்பெயினில் நள்ளிரவு மணி அடிக்கும்போது 12 திராட்சைகளை சாப்பிடுவது 12 மாதங்களும் அதிர்ஷ்டம் தரும் என்ற நம்பிக்கை உள்ளது!",
      phonetic: "Spain il nalliravu mani adikkumbodhu pannirandu thiraatchaigalai saappiduvadhu pannirandu maadhangalum adhirshtam tharum!",
    },
    {
      text: "ஜப்பானில் அமைதியான புத்தாண்டை வரவேற்க கோவில் மணிகளை 108 முறை ஒலிப்பார்கள்!",
      phonetic: "Japan il amaidhiyaana puthandai varaverka kovil manigalai nootri ettu murai olippaargal!",
    },
    {
      text: "பசிபிக் பெருங்கடலில் உள்ள கிரிபாட்டி தீவு (UTC+14) உலகிலேயே முதன்முதலாக 2027 புத்தாண்டை வரவேற்கிறது!",
      phonetic: "Pacific perungadalil ulla Kiribati theevu ulagileye mudhanmudhalaaga 2027 puthandai varaverkiradhu!",
    },
  ],
};

/**
 * Natural Fluent Conversational & Full-Website Voice/Chat Responder
 * Full professional Sinhala (සිංහල), Tamil (தமிழ்), and English coverage (Zero API Keys!)
 */
export function answerCompanionQuestion(
  rawQuery: string,
  preferredLang: HostLang,
  loc: CelebrationLocation,
  selection: AvatarSelection,
  nowUtcMs: number
): CompanionReply {
  const lang = detectQueryLanguage(rawQuery, preferredLang);
  const q = rawQuery.toLowerCase().trim();
  const track = REGIONAL_TRACKS[loc.region];

  // 1. "How are you?"
  if (
    q.includes("how are you") ||
    q.includes("how r u") ||
    q.includes("how's it going") ||
    q.includes("kohomada") ||
    q.includes("කොහොමද") ||
    q.includes("eppadi") ||
    q.includes("எப்படி இருக்க")
  ) {
    const speaker = resolveSpeaker(selection, "Kavizz");
    if (lang === "si") {
      return {
        speaker,
        lang,
        text: "මම ඉතාම හොඳින් ඉන්නවා, ඇහුවට බොහොම ස්තූතියි! ඔබටත් සුභ දවසක් වේවා. 2027 නව වසර සැමරුමට ඔබත් සූදානම්ද?",
        phonetic: "Mama ithaama hondin innawa, ahuwata bohoma sthuthi! Obatath subha dawasak wewa. 2027 nawa wasara samarumata obath soodaanamda?",
      };
    }
    if (lang === "ta") {
      return {
        speaker,
        lang,
        text: "நான் மிகவும் நன்றாக இருக்கிறேன், அன்புடன் கேட்டதற்கு மிக்க நன்றி! நீங்கள் எப்படி இருக்கிறீர்கள்? 2027 புத்தாண்டை ஒன்றாகக் கொண்டாடுவோமா?",
        phonetic: "Naan migavum nandraaga irukkiren, anbudan kettadharku mikka nandri! Neengal eppadi irukkireergal? 2027 puthandai ondraaga kondaaduvomaa?",
      };
    }
    return {
      speaker,
      lang,
      text: `I'm doing wonderful, thank you for asking! ${
        selection === "both" ? "Maya and I are" : "I'm"
      } excited to explore the 2027 global celebration with you. How are you doing today?`,
    };
  }

  // 2. Greetings (Hi / Ayubowan / Vanakkam)
  if (
    /^(hi|hello|hey|good morning|good evening|good night|hola|ayubowan|vanakkam|හෙලෝ|ආයුබෝවන්|හායි|ஹலோ|வணக்கம்)/i.test(
      q
    )
  ) {
    const speaker = resolveSpeaker(selection, "Maya");
    if (lang === "si") {
      return {
        speaker,
        lang,
        text: `ආයුබෝවන්! ඔබව හමුවීම හරිම සතුටක්. අපි දැන් ${loc.city} (${loc.landmark}) අසල ඉන්නවා. ඕනෑම නගරයක නමක් කියන්න හෝ ප්‍රශ්නයක් අහන්න!`,
        phonetic: `Aayubowan! Obawa hamuweema harima sathutak. Api dan ${loc.city} asala innawa. Onaama nagarayaka namak kiyanna ho prashnayak ahanna!`,
      };
    }
    if (lang === "ta") {
      return {
        speaker,
        lang,
        text: `வணக்கம்! உங்களைச் சந்தித்ததில் மிக்க மகிழ்ச்சி. நாம் தற்போது ${loc.city} (${loc.landmark}) அருகில் உள்ளோம். எந்த நகரத்திற்கும் செல்லச் சொல்லுங்கள் அல்லது எதையும் கேளுங்கள்!`,
        phonetic: `Vanakkam! Ungalai sandhiththadhil mikka magizhchi. Naam tharpodhu ${loc.city} arugil ullom. Endha nagaraththirkum sella sollungal!`,
      };
    }
    return {
      speaker,
      lang,
      text: `Hey there! Wonderful to chat with you! We're currently near ${loc.city} (${loc.landmark}). Ask me anything, or say a city like "Take me to Dubai" or "Go to Colombo"!`,
    };
  }

  // 3. "I'm good / fine"
  if (
    q.includes("i am good") ||
    q.includes("i'm good") ||
    q.includes("i am fine") ||
    q.includes("i'm fine") ||
    q.includes("doing great") ||
    q.includes("හොඳින්") ||
    q.includes("நன்றாக")
  ) {
    const speaker = resolveSpeaker(selection, "Maya");
    if (lang === "si") {
      return {
        speaker,
        lang,
        text: `ඒක අහන්න හරිම සතුටුයි! අපි දැන් ${loc.city} හි ත්‍රිමාණ (3D) ස්ථානය බලන්න යමුද?`,
        phonetic: `Eka ahanna harima sathutui! Api dan ${loc.city} 3D sthaanaya balanna yamuda?`,
        action: { type: "enter_3d", label: `${loc.city} 3D බලන්න` },
      };
    }
    if (lang === "ta") {
      return {
        speaker,
        lang,
        text: `அதைக் கேட்க மிகவும் மகிழ்ச்சியாக உள்ளது! இப்போது ${loc.city} 3D காட்சியைப் பார்க்கலாமா?`,
        phonetic: `Adhai ketka migavum magizhchiyaaga ulladhu! Ippodhu ${loc.city} 3D kaatchiyai paarppomaa?`,
        action: { type: "enter_3d", label: `${loc.city} 3D பார்க்க` },
      };
    }
    return {
      speaker,
      lang,
      text: `So glad to hear that! Ready to explore ${loc.city} in 3D or fly to another global landmark?`,
      action: { type: "enter_3d", label: `Enter ${loc.city} 3D Stage` },
    };
  }

  // 4. Who created / designed / developed this?
  if (
    q.includes("who made") ||
    q.includes("who built") ||
    q.includes("who created") ||
    q.includes("developer") ||
    q.includes("author") ||
    q.includes("owner") ||
    q.includes("license") ||
    q.includes("කවුද හැදුවේ") ||
    q.includes("නිර්මාණය") ||
    q.includes("யார் உருவாக்க")
  ) {
    const speaker = resolveSpeaker(selection, "Kavizz");
    if (lang === "si") {
      return {
        speaker,
        lang,
        text: "මෙම සම්පූර්ණ 2026/2027 3D ලෝක නව වසර සැමරුම් වෙබ් අඩවිය Kavizz සහ Kavindu Bogahawatte විසින් නිර්මාණය කර සංවර්ධනය කර ඇත. මෙය අධ්‍යාපනික හා පුද්ගලික භාවිතය සඳහා පමණි!",
        phonetic: "Mema sampoorna 2027 3D loka nawa wasara web adawiya Kavizz saha Kavindu Bogahawatte wisin nirmaanaya kara sanwardhanaya kara atha.",
      };
    }
    if (lang === "ta") {
      return {
        speaker,
        lang,
        text: "இந்த 2026/2027 3D உலக புத்தாண்டு இணையதளம் முழுமையாக Kavizz மற்றும் Kavindu Bogahawatte அவர்களால் வடிவமைக்கப்பட்டு உருவாக்கப்பட்டது. இது கல்வி மற்றும் வணிக நோக்கமற்ற பயன்பாட்டிற்கானது!",
        phonetic: "Indha 2027 3D ulaga puthandu inaiyadhalam Kavizz matrum Kavindu Bogahawatte avargalaal uruvaakkappattadhu.",
      };
    }
    return {
      speaker,
      lang,
      text: "This entire 3D World New Year 2026/2027 Celebration platform was designed and developed by Kavizz and Kavindu Bogahawatte! It is shared strictly for personal and educational non-commercial enjoyment.",
    };
  }

  // 5. Name / Identity
  if (
    q.includes("your name") ||
    q.includes("who are you") ||
    q.includes("ඔයාගේ නම") ||
    q.includes("ඔබ කවුද") ||
    q.includes("உங்கள் பெயர்")
  ) {
    const speaker = resolveSpeaker(selection, "Kavizz");
    if (lang === "si") {
      return {
        speaker,
        lang,
        text:
          selection === "both"
            ? "මම Kavizz, මේ මගේ සහායිකාව Maya! අපි දෙන්නා 2027 ලෝක නව වසර සංචාරයේ ඔබේ 3D මඟපෙන්වන්නන්."
            : selection === "maya"
            ? "මම Maya! 2027 ලෝක නව වසර 3D සංචාරයේ ඔබේ මඟපෙන්වන්නිය."
            : "මම Kavizz! 2027 ලෝක නව වසර 3D සංචාරයේ ඔබේ මඟපෙන්වන්නා.",
        phonetic:
          selection === "both"
            ? "Mama Kavizz, me mage sahaayikaawa Maya! Api denna 2027 loka nawa wasara sanchaaraye obe 3D magapenwannan."
            : `Mama ${selection === "maya" ? "Maya" : "Kavizz"}! 2027 loka nawa wasara 3D sanchaaraye obe magapenwanna.`,
      };
    }
    if (lang === "ta") {
      return {
        speaker,
        lang,
        text:
          selection === "both"
            ? "நான் Kavizz, இவர் எனது துணைவர் Maya! 2027 உலக புத்தாண்டு 3D பயணத்தின் உங்கள் வழிகாட்டிகள்."
            : selection === "maya"
            ? "நான் Maya! 2027 உலக புத்தாண்டு 3D பயணத்தின் உங்கள் வழிகாட்டி."
            : "நான் Kavizz! 2027 உலக புத்தாண்டு 3D பயணத்தின் உங்கள் வழிகாட்டி.",
        phonetic:
          selection === "both"
            ? "Naan Kavizz, ivar enadhu thunaivar Maya! 2027 ulaga puthandu 3D payanaththin ungal vazhikaattigal."
            : `Naan ${selection === "maya" ? "Maya" : "Kavizz"}! 2027 ulaga puthandu 3D payanaththin ungal vazhikaatti.`,
      };
    }
    return {
      speaker,
      lang,
      text:
        selection === "both"
          ? "I'm Kavizz and my partner here is Maya! We're your full-body 3D World Tour guides for the 2027 global New Year celebration."
          : selection === "maya"
          ? "I'm Maya, your 3D World Tour host! I'm here to guide you through all 44 cities, 3D landmarks, regional music, and WhatsApp postcards."
          : "I'm Kavizz, your 3D World Tour host! I'll guide you through every 3D landmark, countdown, and celebration around the planet.",
    };
  }

  // 6. Happy New Year
  if (
    q.includes("happy new year") ||
    q.includes("subha nawa") ||
    q.includes("සුභ නව වසර") ||
    q.includes("puthandu") ||
    q.includes("புத்தாண்டு") ||
    q === "2027"
  ) {
    const speaker = resolveSpeaker(selection, "Maya");
    if (lang === "si") {
      return {
        speaker,
        lang,
        text: "ඔබටත් ඔබේ පවුලේ සැමටත් සාමය, සතුට, නිරෝගී සුවය පිරි සුභම සුභ 2027 නව වසරක් වේවා!",
        phonetic: "Obatath obe pawule samatath saamaya, sathuta, nirogi suwaya piri subhama subha 2027 nawa wasarak wewa!",
        action: { type: "open_postcard", label: "2027 Postcard එකක් හදමු" },
      };
    }
    if (lang === "ta") {
      return {
        speaker,
        lang,
        text: "உங்களுக்கும் உங்கள் குடும்பத்தினருக்கும் அமைதி, ஆரோக்கியம் மற்றும் மகிழ்ச்சி நிறைந்த இனிய 2027 புத்தாண்டு நல்வாழ்த்துக்கள்!",
        phonetic: "Ungalukkum ungal kudumbaththinarukkum amaidhi, aarokkiyam matrum magizhchi niraindha iniya 2027 puthandu nalvaazhthukkal!",
        action: { type: "open_postcard", label: "2027 வாழ்த்து அட்டை உருவாக்கு" },
      };
    }
    return {
      speaker,
      lang,
      text: "Happy New Year 2027 to you too! Wishing you peace, health, joy, and bright adventures all year long!",
      action: { type: "open_postcard", label: "Send a 2027 Postcard" },
    };
  }

  // 7. Thank you / Goodbye / Hide Avatar
  if (
    q.includes("thank") ||
    q.includes("thanks") ||
    q.includes("sthuthi") ||
    q.includes("ස්තූතියි") ||
    q.includes("nandri") ||
    q.includes("நன்றி")
  ) {
    const speaker = resolveSpeaker(selection, "Kavizz");
    if (lang === "si") {
      return {
        speaker,
        lang,
        text: "සුළු දෙයක්! ඕනෑම වෙලාවක උදව්වක් අවශ්‍ය නම් කතා කරන්න හෝ ලියන්න.",
        phonetic: "Sulu deyak! Onaama welaawaka udawwak awashya nam katha karanna ho liyanna.",
      };
    }
    if (lang === "ta") {
      return {
        speaker,
        lang,
        text: "மிக்க மகிழ்ச்சி! எப்போது வேண்டுமானாலும் உதவி தேவைப்பட்டால் என்னிடம் பேசுங்கள் அல்லது கேளுங்கள்.",
        phonetic: "Mikka magizhchi! Eppodhu vendumaanaalum udhavi thevaippattaal ennidam pesungal!",
      };
    }
    return {
      speaker,
      lang,
      text: "You're very welcome! Anytime you need help or want to visit a new city, just talk or type to us.",
    };
  }

  if (q.includes("bye") || q.includes("goodbye") || q.includes("නැවත හමුවෙමු") || q.includes("பாய்")) {
    const speaker = resolveSpeaker(selection, "Kavizz");
    return {
      speaker,
      lang,
      text:
        lang === "si"
          ? "නැවත හමුවෙමු! 2027 ඔබට අතිශයින්ම සුභ වසරක් වේවා!"
          : lang === "ta"
          ? "பாய்! மீண்டும் சந்திப்போம். 2027 உங்களுக்கு மிகச்சிறந்த ஆண்டாக அமையட்டும்!"
          : "Bye for now! Wishing you an unforgettable 2027—tap below for our full farewell wave!",
      phonetic:
        lang === "si"
          ? "Nawatha hamuwemu! 2027 obata athishayinma subha wasarak wewa!"
          : lang === "ta"
          ? "Bye! Meendum sandhippom. 2027 ungalukku migachirandha aandaaga amaiyattum!"
          : undefined,
      action: { type: "say_goodbye", label: "Wave Goodbye" },
    };
  }

  if (q.includes("hide avatar") || q.includes("deactivate") || q.includes("turn off avatar")) {
    return {
      speaker: resolveSpeaker(selection, "Kavizz"),
      lang,
      text:
        lang === "si"
          ? "කිසිම ප්‍රශ්නයක් නැහැ! ඔබට ඕනෑම වෙලාවක 3D Avatar එක සඟවා (deactivate කර) තනියම බලන්න පුළුවන්."
          : lang === "ta"
          ? "எந்தப் பிரச்சனையும் இல்லை! எப்போது வேண்டுமானாலும் 3D Avatar-ஐ மறைத்து தனியாகப் பார்க்கலாம்."
          : "No problem! You can deactivate and hide the 3D avatar anytime for a clean solo view—and re-enable us whenever you wish.",
      action: { type: "hide_avatar", label: "Hide 3D Avatar" },
    };
  }

  // 8. Fun fact / Time
  if (q.includes("fact") || q.includes("joke") || q.includes("fun") || q.includes("විශේෂ") || q.includes("தகவல்")) {
    const pool = NEW_YEAR_FUN_FACTS[lang];
    const picked = pool[Math.floor(Math.random() * pool.length)];
    return {
      speaker: resolveSpeaker(selection, "Maya"),
      lang,
      text: picked.text,
      phonetic: picked.phonetic,
    };
  }

  if (q.includes("what time") || q.includes("local time") || q.includes("වේලාව") || q.includes("நேரம்")) {
    const timeStr = formatLocalTime(loc, nowUtcMs);
    return {
      speaker: resolveSpeaker(selection, "Kavizz"),
      lang,
      text:
        lang === "si"
          ? `දැන් ${loc.city} (${formatUtcOffset(loc.utcOffset)}) හි දේශීය වේලාව ${timeStr} යි.`
          : lang === "ta"
          ? `தற்போது ${loc.city} (${formatUtcOffset(loc.utcOffset)}) உள்ளூர் நேரம் ${timeStr}.`
          : `Right now in ${loc.city} (${formatUtcOffset(loc.utcOffset)}), the local time is ${timeStr}.`,
      phonetic:
        lang === "si"
          ? `Dan ${loc.city} desheeya welaawa ${timeStr} yi.`
          : lang === "ta"
          ? `Tharpodhu ${loc.city} ulloor neram ${timeStr}.`
          : undefined,
    };
  }

  // 9. Direct City Fly-To Voice/Text Matching (including Sinhala & Tamil names for Colombo, Dubai, India, Tokyo, Paris, London!)
  const matchedCity = LOCATIONS.find((c) => {
    const cityWords = c.city.toLowerCase().split(/[\s&,()]+/).filter((w) => w.length >= 3);
    const countryLower = c.country.toLowerCase();
    return (
      cityWords.some((w) => q.includes(w)) ||
      (countryLower.length >= 4 && q.includes(countryLower)) ||
      ((q.includes("lotus") || q.includes("කොළඹ") || q.includes("கொழும்பு") || q.includes("ශ්‍රී ලංකා") || q.includes("இலங்கை")) &&
        c.id === "colombo") ||
      ((q.includes("burj") || q.includes("ඩුබායි") || q.includes("துபாய்")) && c.id === "dubai") ||
      ((q.includes("india gate") || q.includes("ඉන්දියා") || q.includes("இந்தியா") || q.includes("டெல்லி")) && c.id === "india") ||
      ((q.includes("eiffel") || q.includes("පැරිස්") || q.includes("பாரிஸ்")) && c.id === "paris") ||
      ((q.includes("big ben") || q.includes("ලන්ඩන්") || q.includes("லண்டன்")) && c.id === "london") ||
      ((q.includes("times square") || q.includes("නිව්යෝක්")) && c.id === "nyc") ||
      ((q.includes("opera house") || q.includes("සිඩ්නි")) && c.id === "sydney") ||
      ((q.includes("ටෝකියෝ") || q.includes("டோக்கியோ")) && c.id === "tokyo")
    );
  });

  if (
    matchedCity &&
    (q.includes("go") ||
      q.includes("take") ||
      q.includes("fly") ||
      q.includes("show") ||
      q.includes("visit") ||
      q.includes("open") ||
      q.includes("යමු") ||
      q.includes("බලන්න") ||
      q.includes("செல்வோம்") ||
      matchedCity.id !== loc.id)
  ) {
    const speaker = resolveSpeaker(selection, "Kavizz");
    if (lang === "si") {
      return {
        speaker,
        lang,
        text: `අපි දැන් ${matchedCity.flag} ${matchedCity.city} (${matchedCity.landmark}) වෙත පියාසර කරමු!`,
        phonetic: `Api dan ${matchedCity.city}, ${matchedCity.landmark} wetha piyaasara karamu!`,
        action: { type: "fly_city", cityId: matchedCity.id, label: `${matchedCity.city} වෙත යමු` },
      };
    }
    if (lang === "ta") {
      return {
        speaker,
        lang,
        text: `இப்போது நாம் ${matchedCity.flag} ${matchedCity.city} (${matchedCity.landmark}) நகரத்திற்குப் பயணிப்போம்!`,
        phonetic: `Ippodhu naam ${matchedCity.city}, ${matchedCity.landmark} nagaraththirkku payanippom!`,
        action: { type: "fly_city", cityId: matchedCity.id, label: `${matchedCity.city} செல்வோம்` },
      };
    }
    return {
      speaker,
      lang,
      text: `Let's fly to ${matchedCity.flag} ${matchedCity.city}, ${matchedCity.country} — home of ${matchedCity.landmark}!`,
      action: { type: "fly_city", cityId: matchedCity.id, label: `Fly to ${matchedCity.city}` },
    };
  }

  // 10. Postcard / WhatsApp
  if (
    q.includes("postcard") ||
    q.includes("whatsapp") ||
    q.includes("card") ||
    q.includes("wish") ||
    q.includes("caption") ||
    q.includes("සිංහල") ||
    q.includes("සුභපැතුම්") ||
    q.includes("வாழ்த்து")
  ) {
    return {
      speaker: resolveSpeaker(selection, "Maya"),
      lang,
      text:
        lang === "si"
          ? "Postcard Studio එකෙන් English, සිංහල හෝ தமிழ் භාෂාවෙන් ලස්සන 2027 Postcard එකක් හදාගෙන කෙලින්ම WhatsApp හරහා යවන්න පුළුවන්!"
          : lang === "ta"
          ? "Postcard Studio மூலம் தமிழ், சிங்களம் அல்லது ஆங்கிலத்தில் அழகான 2027 வாழ்த்து அட்டையை உருவாக்கி நேரடியாக WhatsApp-இல் பகிரலாம்!"
          : "You can open our 2027 Postcard Studio to write or generate wishes in English, Sinhala, or Tamil and send the HD card straight through WhatsApp!",
      phonetic:
        lang === "si"
          ? "Postcard studio eken English, Sinhala ho Tamil bhashawen lassana 2027 postcard ekak hadaagena WhatsApp haraha yawanna puluwan!"
          : lang === "ta"
          ? "Postcard studio moolam Tamil, Sinhala alladhu English il azhagaana 2027 vaazhththu attaiyai uruvaakki WhatsApp il pagiralaam!"
          : undefined,
      action: {
        type: "open_postcard",
        label:
          lang === "si"
            ? "2027 Postcard Studio අරින්න"
            : lang === "ta"
            ? "2027 Postcard Studio திற"
            : "Open 2027 Postcard Studio",
      },
    };
  }

  // 11. Countdown / Fireworks
  if (
    q.includes("countdown") ||
    q.includes("10") ||
    q.includes("firework") ||
    q.includes("midnight") ||
    q.includes("ගිනිකෙළි") ||
    q.includes("வானவேடிக்கை")
  ) {
    return {
      speaker: resolveSpeaker(selection, "Kavizz"),
      lang,
      text:
        lang === "si"
          ? `10→1 Countdown බොත්තම ඔබන්න! අවසන් තත්පර 10 සන්සුන්ව ගණන් කරලා 2027 උදාවෙන මොහොතේම ${loc.city} අහසේ මහා ගිනිකෙළි සංදර්ශනය පටන් ගන්නවා!`
          : lang === "ta"
          ? `10→1 Countdown பொத்தானை அழுத்துங்கள்! கடைசி 10 வினாடிகள் அமைதியாக எண்ணி, 2027 பிறந்தவுடன் ${loc.city} வானில் பிரமாண்ட வானவேடிக்கை தொடங்கும்!`
          : `Tap 10 to 1 Countdown anytime! The final 10 seconds stay calm with a warm resonant chime, and the instant 2027 arrives, the Grand Fireworks Show erupts over ${loc.city}!`,
      phonetic:
        lang === "si"
          ? `10 to 1 countdown boththama obanna! Awasan thathpara dahaya sansunwa ganan karala 2027 udaawena mohothema ${loc.city} ahase ginikeli patan gannawa!`
          : lang === "ta"
          ? `10 to 1 countdown poththaanai azhuththungal! Kadaisi paththu vinaadigal amaidhiyaaga enni, 2027 pirandhavudan ${loc.city} vaanil vaanavedikkai thodangum!`
          : undefined,
      action: {
        type: "start_countdown",
        label:
          lang === "si"
            ? `${loc.city} 10→1 පටන් ගමු`
            : lang === "ta"
            ? `${loc.city} 10→1 தொடங்கு`
            : `Start 10→1 for ${loc.city}`,
      },
    };
  }

  // 12. Regional Music
  if (
    q.includes("music") ||
    q.includes("sound") ||
    q.includes("audio") ||
    q.includes("song") ||
    q.includes("සංගීත") ||
    q.includes("இசை")
  ) {
    return {
      speaker: resolveSpeaker(selection, "Maya"),
      lang,
      text:
        lang === "si"
          ? `දැන් ${loc.region} කලාපය සඳහා "${track.title}" සන්සුන් සංගීතය වාදනය කළ හැකිය. නගරය මාරු වන විට කලාපීය සංගීතය ස්වයංක්‍රීයව වෙනස් වේ!`
          : lang === "ta"
          ? `தற்போது ${loc.region} பகுதிக்கான "${track.title}" அமைதியான இசை உள்ளது. நகரத்தை மாற்றும்போது அந்தப் பகுதி இசை தானாகவே மாறும்!`
          : `Right now ${loc.region} plays "${track.title}" (${track.subtitle}). Every region on the Earth has its own calm, authentic background soundtrack!`,
      phonetic:
        lang === "si"
          ? `Dan ${loc.region} kalaapaya sandaha ${track.title} sansun sangeethaya waadanaya kala hakiya.`
          : lang === "ta"
          ? `Tharpodhu ${loc.region} pagudhikku ${track.title} amaidhiyaana isai ulladhu.`
          : undefined,
      action: { type: "toggle_music", label: "Toggle Regional Music" },
    };
  }

  // 13. Current City / Landmark / 3D
  if (
    q.includes("3d") ||
    q.includes("stage") ||
    q.includes("city") ||
    q.includes("place") ||
    q.includes("tradition") ||
    q.includes("landmark") ||
    q.includes("about") ||
    q.includes("නගර") ||
    q.includes("நகர")
  ) {
    return {
      speaker: resolveSpeaker(selection, "Kavizz"),
      lang,
      text:
        lang === "si"
          ? `අපි දැන් ඉන්නේ ${loc.flag} ${loc.city}, ${loc.country} (${formatUtcOffset(
              loc.utcOffset
            )}) හි ${loc.landmark} අසලයි. මෙහි ත්‍රිමාණ (3D) ස්ථානයට පිවිස සජීවීව නරඹන්න!`
          : lang === "ta"
          ? `நாம் இப்போது ${loc.flag} ${loc.city}, ${loc.country} (${formatUtcOffset(
              loc.utcOffset
            )}) — ${loc.landmark} அருகில் உள்ளோம். இதன் 3D காட்சியை நேரில் பாருங்கள்!`
          : `We're currently at ${loc.flag} ${loc.city}, ${loc.country} (${formatUtcOffset(
              loc.utcOffset
            )}), famous for ${loc.landmark}. ${loc.traditions}`,
      phonetic:
        lang === "si"
          ? `Api dan inne ${loc.city}, ${loc.country} hi ${loc.landmark} asalai. Mehi 3D sthaanayata piwisa narabanna!`
          : lang === "ta"
          ? `Naam ippodhu ${loc.city}, ${loc.country}, ${loc.landmark} arugil ullom. Idhan 3D kaatchiyai paarungal!`
          : undefined,
      action: { type: "enter_3d", label: `Enter ${loc.city} 3D Stage` },
    };
  }

  // 14. Wave Simulator
  if (q.includes("wave") || q.includes("slider") || q.includes("timezone")) {
    return {
      speaker: resolveSpeaker(selection, "Maya"),
      lang,
      text:
        lang === "si"
          ? "පහළ ඇති New Year Wave Simulator එකෙන් ලෝකය පුරා UTC+14 සිට UTC-8 දක්වා 2027 නව වසර උදාවෙන ආකාරය සජීවීව බලන්න පුළුවන්!"
          : lang === "ta"
          ? "கீழே உள்ள New Year Wave Simulator மூலம் UTC+14 முதல் UTC-8 வரை 2027 புத்தாண்டு உலகம் முழுவதும் பிறப்பதைக் காணலாம்!"
          : "The New Year Wave Simulator at the bottom lets you scrub or auto-play midnight traveling across the entire Earth from Kiribati (UTC+14) to Los Angeles (UTC-8)!",
      action: { type: "play_wave", label: "Auto-Play 2027 Wave" },
    };
  }

  // 15. General Full Website Help Guide
  return {
    speaker: resolveSpeaker(selection, "Kavizz"),
    lang,
    text:
      lang === "si"
        ? "මේ වෙබ් අඩවිය භාවිතා කරන්න හරිම පහසුයි: 1) 3D පෘථිවියෙන් ඕනෑම නගරයක් තෝරන්න. 2) 'Enter Realistic 3D Stage' ඔබා 3D ස්ථානය බලන්න. 3) '10→1 Countdown' ඔබා 2027 ගිනිකෙළි නරඹන්න. 4) 'Postcard' ඔබා WhatsApp සුභපැතුම් යවන්න!"
        : lang === "ta"
        ? "இந்த இணையதளத்தைப் பயன்படுத்துவது மிகவும் எளிது: 1) 3D பூமியில் எந்த நகரத்தையும் தேர்ந்தெடுக்கவும். 2) 'Enter Realistic 3D Stage' அழுத்தவும். 3) '10→1 Countdown' மூலம் 2027 வானவேடிக்கையை காண்க. 4) 'Postcard' மூலம் WhatsApp வாழ்த்து அனுப்பவும்!"
        : "Here's how to enjoy the entire site: Drag the 3D Earth & click any city, enter its Realistic 3D Stage, run the calm 10 to 1 Countdown for midnight fireworks, listen to regional music, or create Sinhala, Tamil & English WhatsApp Postcards!",
    phonetic:
      lang === "si"
        ? "Me web adawiya bhaawitha karanna harima pahasui. 3D earth eken nagarayak thoranna, 3D stage balanna, 10 to 1 countdown obanna, ho WhatsApp postcard ekak hadanna!"
        : lang === "ta"
        ? "Indha inaiyadhalaththai payanpaduththuvadhu migavum elidhu. 3D poomiyil nagaraththai therndhedungal, 3D stage paarungal, 10 to 1 countdown thodangungal, alladhu WhatsApp postcard uruvaakkungal!"
        : undefined,
    action: { type: "enter_3d", label: `Explore ${loc.city} in 3D` },
  };
}
