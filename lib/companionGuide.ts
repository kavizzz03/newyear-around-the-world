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
    "හෙලෝ, කොහොමද?",
    "මේ වෙබ් අඩවිය භාවිතා කරන්නේ කොහොමද?",
    "මේ නගරය ගැන කියන්න",
    "WhatsApp Postcard එකක් හදමු",
  ],
  ta: [
    "ஹலோ, எப்படி இருக்கீங்க?",
    "இதை எப்படி பயன்படுத்துவது?",
    "இந்த நகரத்தைப் பற்றி சொல்லுங்கள்",
    "WhatsApp வாழ்த்து அட்டை உருவாக்கு",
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

/** Natural excited people reactions during New Year 2027 fireworks */
export function getFireworksReactions(
  lang: HostLang,
  loc: CelebrationLocation,
  selection: AvatarSelection
): { speaker: "Kavizz" | "Maya"; text: string }[] {
  const s1 = resolveSpeaker(selection, "Maya");
  const s2 = resolveSpeaker(selection, "Kavizz");

  if (lang === "si") {
    return [
      {
        speaker: s1,
        text: `වාව්!! ${loc.city} අහස දිහා බලන්න! මාර ලස්සනයි!! 🎆✨`,
      },
      {
        speaker: s2,
        text: `සුභ නව වසරක් වේවා 2027! ${loc.landmark} වල ආලෝකය හරිම සුන්දරයි!`,
      },
      {
        speaker: s1,
        text: `අපි මෙතන ඉඳන් යාළුවන්ට 2027 WhatsApp Postcard එකක් යවමුද? 💌`,
      },
    ];
  }
  if (lang === "ta") {
    return [
      {
        speaker: s1,
        text: `வாவ்!! ${loc.city} வானத்தைப் பாருங்கள்! எவ்வளவு அழகு!! 🎆✨`,
      },
      {
        speaker: s2,
        text: `இனிய புத்தாண்டு 2027! ${loc.landmark} ஒளியும் வானவேடிக்கையும் சூப்பர்!`,
      },
      {
        speaker: s1,
        text: `இங்கிருந்து நண்பர்களுக்கு ஒரு 2027 WhatsApp வாழ்த்து அட்டை அனுப்பலாமா? 💌`,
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

const NEW_YEAR_FUN_FACTS = [
  "In Spain, people eat 12 grapes at midnight—one for each chime of the clock—for 12 lucky months ahead!",
  "In Japan, Buddhist temples ring their bells 108 times (Joya no Kane) to clear worldly worries before the New Year!",
  "In Rio de Janeiro, millions wear white on Copacabana Beach and jump seven ocean waves at midnight for seven wishes!",
  "Kiritimati Island in Kiribati (UTC+14) is the very first inhabited place on Earth to welcome 2027!",
  "In Colombo, Sri Lanka, the Lotus Tower glows over the Indian Ocean alongside Galle Face Green and Port City Marina!",
];

/**
 * Natural Everyday Conversational & Full-Website Voice/Chat Responder (100% Free, Zero API Keys!)
 */
export function answerCompanionQuestion(
  rawQuery: string,
  lang: HostLang,
  loc: CelebrationLocation,
  selection: AvatarSelection,
  nowUtcMs: number
): { speaker: "Kavizz" | "Maya"; text: string; action?: CompanionAction } {
  const q = rawQuery.toLowerCase().trim();
  const track = REGIONAL_TRACKS[loc.region];

  // 1. Natural Basic Greetings & "How are you?"
  if (
    q.includes("how are you") ||
    q.includes("how r u") ||
    q.includes("how's it going") ||
    q.includes("කොහොමද") ||
    q.includes("எப்படி இருக்க")
  ) {
    const speaker = resolveSpeaker(selection, "Kavizz");
    return {
      speaker,
      text:
        lang === "si"
          ? "මම හොඳින් ඉන්නවා, ඇහුවට බොහොම ස්තූතියි! ඔබත් සතුටින් 2027 පිළිගන්න සූදානම්ද?"
          : lang === "ta"
          ? "நான் ரொம்ப நன்றாக இருக்கிறேன், கேட்டதற்கு நன்றி! 2027 புத்தாண்டை கொண்டாட நீங்களும் தயாரா?"
          : `I'm doing awesome, thank you for asking! ${
              selection === "both" ? "Maya and I are" : "I'm"
            } so excited to celebrate New Year 2027 around the world with you. How are you doing today?`,
    };
  }

  if (
    /^(hi|hello|hey|good morning|good evening|good night|hola|ayubowan|vanakkam|හෙලෝ|ආයුබෝවන්|ஹலோ|வணக்கம்)/i.test(
      q
    )
  ) {
    const speaker = resolveSpeaker(selection, "Maya");
    return {
      speaker,
      text:
        lang === "si"
          ? "ආයුබෝවන්! හරිම සතුටුයි ඔබව හමුවීම. අද අපි ලෝකයේ කොයි නගරයටද යන්නේ?"
          : lang === "ta"
          ? "வணக்கம்! உங்களைச் சந்தித்ததில் மிக்க மகிழ்ச்சி. இன்று எந்த நகரத்தைப் பார்க்கலாம்?"
          : `Hey there! Great to chat with you! We're currently near ${loc.city} (${loc.landmark}). Ask me anything, or say a city name like "Take me to Dubai" or "Go to Colombo"!`,
    };
  }

  if (
    q.includes("i am good") ||
    q.includes("i'm good") ||
    q.includes("i am fine") ||
    q.includes("i'm fine") ||
    q.includes("doing great") ||
    q.includes("feeling good")
  ) {
    return {
      speaker: resolveSpeaker(selection, "Maya"),
      text: `So glad to hear that! Ready to explore ${loc.city} in 3D or jump to another city around the globe?`,
      action: { type: "enter_3d", label: `Enter ${loc.city} 3D Stage` },
    };
  }

  // 2. Who built / created / designed this site?
  if (
    q.includes("who made") ||
    q.includes("who built") ||
    q.includes("who created") ||
    q.includes("developer") ||
    q.includes("author") ||
    q.includes("owner") ||
    q.includes("license")
  ) {
    return {
      speaker: resolveSpeaker(selection, "Kavizz"),
      text: "This entire 3D World New Year 2026/2027 Celebration platform was designed and developed by Kavizz and Kavindu Bogahawatte! It is shared purely for educational and non-commercial enjoyment.",
    };
  }

  // 3. Name / Identity
  if (q.includes("your name") || q.includes("who are you")) {
    const speaker = resolveSpeaker(selection, "Kavizz");
    return {
      speaker,
      text:
        selection === "both"
          ? "I'm Kavizz and my partner here is Maya! We're your 3D World Tour guides for the 2027 global New Year celebration."
          : selection === "maya"
          ? "I'm Maya, your 3D World Tour host! I'm here to guide you through all 44 cities, 3D landmarks, regional music, and WhatsApp postcards."
          : "I'm Kavizz, your 3D World Tour host! I'll help you explore every 3D landmark, countdown, and celebration around the planet.",
    };
  }

  // 4. Happy New Year / Thank you / Goodbye
  if (q.includes("happy new year") || q.includes("2027")) {
    return {
      speaker: resolveSpeaker(selection, "Maya"),
      text: "Happy New Year 2027 to you too! Wishing you peace, health, joy, and bright adventures all year long! සුභ නව වසරක් වේවා! இனிய புத்தாண்டு நல்வாழ்த்துக்கள்!",
      action: { type: "open_postcard", label: "Send a 2027 Postcard" },
    };
  }

  if (q.includes("thank") || q.includes("thanks") || q.includes("ස්තූතියි") || q.includes("நன்றி")) {
    return {
      speaker: resolveSpeaker(selection, "Kavizz"),
      text: "You're so welcome! Anytime you need help or want to visit a new landmark, just talk or type to us.",
    };
  }

  if (q.includes("bye") || q.includes("goodbye") || q.includes("see you")) {
    return {
      speaker: resolveSpeaker(selection, "Kavizz"),
      text: "Bye for now! Have an unforgettable 2027—tap below if you'd like our full farewell wave!",
      action: { type: "say_goodbye", label: "Wave Goodbye" },
    };
  }

  if (q.includes("hide avatar") || q.includes("deactivate") || q.includes("turn off avatar")) {
    return {
      speaker: resolveSpeaker(selection, "Kavizz"),
      text: "No problem! You can deactivate and hide the 3D avatar anytime for a clean solo view—and bring us back whenever you want.",
      action: { type: "hide_avatar", label: "Hide 3D Avatar Now" },
    };
  }

  // 5. Fun fact / Joke / Time
  if (q.includes("fact") || q.includes("joke") || q.includes("fun")) {
    const fact =
      NEW_YEAR_FUN_FACTS[Math.floor(Math.random() * NEW_YEAR_FUN_FACTS.length)];
    return {
      speaker: resolveSpeaker(selection, "Maya"),
      text: `Here's a cool New Year world fact: ${fact}`,
    };
  }

  if (q.includes("what time") || q.includes("current time") || q.includes("local time")) {
    return {
      speaker: resolveSpeaker(selection, "Kavizz"),
      text: `Right now in ${loc.city} (${formatUtcOffset(loc.utcOffset)}), it is ${formatLocalTime(
        loc,
        nowUtcMs
      )}.`,
    };
  }

  // 6. Direct City Fly-To Voice/Text Matching across ALL 44 Global Destinations!
  const matchedCity = LOCATIONS.find((c) => {
    const cityWords = c.city.toLowerCase().split(/[\s&,()]+/).filter((w) => w.length >= 3);
    const countryLower = c.country.toLowerCase();
    const landmarkLower = c.landmark.toLowerCase();
    return (
      cityWords.some((w) => q.includes(w)) ||
      (countryLower.length >= 4 && q.includes(countryLower)) ||
      (q.includes("lotus") && c.id === "colombo") ||
      (q.includes("burj") && c.id === "dubai") ||
      (q.includes("india gate") && c.id === "india") ||
      (q.includes("eiffel") && c.id === "paris") ||
      (q.includes("big ben") && c.id === "london") ||
      (q.includes("times square") && c.id === "nyc") ||
      (q.includes("opera house") && c.id === "sydney") ||
      (q.includes("pyramid") && c.id === "cairo") ||
      (q.includes("petronas") && c.id === "kualalumpur") ||
      (landmarkLower.length >= 6 && q.includes(landmarkLower))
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
      matchedCity.id !== loc.id)
  ) {
    return {
      speaker: resolveSpeaker(selection, "Kavizz"),
      text: `Let's fly to ${matchedCity.flag} ${matchedCity.city}, ${matchedCity.country} — home of ${matchedCity.landmark}!`,
      action: {
        type: "fly_city",
        cityId: matchedCity.id,
        label: `Fly to ${matchedCity.city}`,
      },
    };
  }

  // 7. Postcard / WhatsApp
  if (
    q.includes("postcard") ||
    q.includes("whatsapp") ||
    q.includes("card") ||
    q.includes("wish") ||
    q.includes("caption") ||
    q.includes("සිංහල") ||
    q.includes("வாழ்த்து")
  ) {
    return {
      speaker: resolveSpeaker(selection, "Maya"),
      text:
        lang === "si"
          ? "Postcard Studio එකෙන් English, සිංහල හෝ தமிழ் භාෂාවෙන් 2027 Postcard එකක් හදාගෙන කෙලින්ම WhatsApp හරහා යවන්න පුළුවන්!"
          : lang === "ta"
          ? "Postcard Studio மூலம் தமிழ், சிங்களம் அல்லது ஆங்கிலத்தில் 2027 வாழ்த்து அட்டையை உருவாக்கி WhatsApp-இல் பகிரலாம்!"
          : "You can open our 2027 Postcard Studio to write or generate wishes in English, Sinhala, or Tamil and send the HD card straight through WhatsApp!",
      action: { type: "open_postcard", label: "Open 2027 Postcard Studio" },
    };
  }

  // 8. Countdown / Fireworks
  if (
    q.includes("countdown") ||
    q.includes("10") ||
    q.includes("firework") ||
    q.includes("midnight")
  ) {
    return {
      speaker: resolveSpeaker(selection, "Kavizz"),
      text:
        lang === "si"
          ? `10→1 Countdown බොත්තම ඔබන්න! අවසන් තත්පර 10 නිශ්ශබ්දව ගණන් කරලා 2027 උදාවෙන මොහොතේම ${loc.city} අහසේ ගිනිකෙළි පටන් ගන්නවා!`
          : lang === "ta"
          ? `10→1 Countdown பொத்தானை அழுத்துங்கள்! கடைசி 10 வினாடிகள் அமைதியாக எண்ணி, 2027 பிறந்தவுடன் ${loc.city} வானில் வானவேடிக்கை தொடங்கும்!`
          : `Tap 10 to 1 Countdown anytime! The final 10 seconds stay calm with a warm resonant chime, and the instant 2027 arrives, the Grand Fireworks Show erupts over ${loc.city}!`,
      action: { type: "start_countdown", label: `Start 10→1 for ${loc.city}` },
    };
  }

  // 9. Regional Music / Audio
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
      text: `Right now ${loc.region} plays "${track.title}" (${track.subtitle}). Every region on the Earth has its own calm, authentic background soundtrack!`,
      action: { type: "toggle_music", label: "Toggle Regional Music" },
    };
  }

  // 10. Current City / Landmark / Enter 3D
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
      text: `We're currently at ${loc.flag} ${loc.city}, ${loc.country} (${formatUtcOffset(
        loc.utcOffset
      )}), famous for ${loc.landmark}. ${loc.traditions}`,
      action: { type: "enter_3d", label: `Enter ${loc.city} 3D Stage` },
    };
  }

  // 11. Wave Simulator
  if (q.includes("wave") || q.includes("slider") || q.includes("timezone")) {
    return {
      speaker: resolveSpeaker(selection, "Maya"),
      text: "The New Year Wave Simulator at the bottom lets you scrub or auto-play midnight traveling across the entire Earth from Kiribati (UTC+14) to Los Angeles (UTC-8)!",
      action: { type: "play_wave", label: "Auto-Play 2027 Wave" },
    };
  }

  // 12. Full Website Help Guide Fallback
  return {
    speaker: resolveSpeaker(selection, "Kavizz"),
    text:
      lang === "si"
        ? "මේ වෙබ් අඩවිය භාවිතා කරන්න හරිම පහසුයි: 1) 3D පෘථිවියෙන් ඕනෑම නගරයක් තෝරන්න. 2) 'Enter Realistic 3D Stage' ඔබන්න. 3) '10→1 Countdown' ඔබා 2027 ගිනිකෙළි නරඹන්න. 4) 'Postcard' ඔබා WhatsApp සුභපැතුම් යවන්න!"
        : lang === "ta"
        ? "இதைப் பயன்படுத்துவது மிகவும் எளிது: 1) 3D பூமியில் எந்த நகரத்தையும் தேர்ந்தெடுக்கவும். 2) 'Enter Realistic 3D Stage' அழுத்தவும். 3) '10→1 Countdown' மூலம் 2027 வானவேடிக்கையை காண்க. 4) 'Postcard' மூலம் WhatsApp வாழ்த்து அனுப்பவும்!"
        : "Here's how to enjoy the entire site: Drag the 3D Earth & click any city, enter its Realistic 3D Stage, run the calm 10 to 1 Countdown for midnight fireworks, listen to regional music, or create Sinhala, Tamil & English WhatsApp Postcards! You can also say a city name like 'Take me to Dubai'.",
    action: { type: "enter_3d", label: `Explore ${loc.city} in 3D` },
  };
}
