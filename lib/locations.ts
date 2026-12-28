export type RegionFilter =
  | "All"
  | "Sri Lanka & India"
  | "Asia-Pacific"
  | "Middle East"
  | "Europe"
  | "Africa"
  | "Americas";

export interface SubLandmark {
  name: string;
  desc: string;
}

export interface CelebrationLocation {
  id: string;
  flag: string;
  country: string;
  city: string;
  region: Exclude<RegionFilter, "All">;
  featured?: boolean;
  utcOffset: number; // hours, e.g., 5.5 for UTC+5:30
  lat: number;
  lng: number;
  landmark: string;
  hasCustom3D?: boolean;
  hasWaterfront?: boolean;
  hasBellChime?: boolean;
  climate?: "tropical" | "temperate" | "desert" | "winter";
  palette: string[];
  subLandmarks?: SubLandmark[];
  style: string[];
  traditions: string;
  others?: string;
}

export const REGION_FILTERS: RegionFilter[] = [
  "All",
  "Sri Lanka & India",
  "Asia-Pacific",
  "Middle East",
  "Europe",
  "Africa",
  "Americas",
];

// January 1, 2027 00:00:00 UTC baseline
export const TARGET_2027_UTC = Date.UTC(2027, 0, 1, 0, 0, 0);

// Wave Simulator span: from UTC+14.5 (just before Kiribati) to UTC-8.5 (just after Los Angeles)
export const WAVE_START_UTC = TARGET_2027_UTC - 14.5 * 3600000;
export const WAVE_END_UTC = TARGET_2027_UTC + 8.5 * 3600000;

export const LOCATIONS: CelebrationLocation[] = [
  {
    id: "kiribati",
    flag: "🇰🇮",
    country: "Kiribati",
    city: "Kiritimati (Christmas Island)",
    region: "Asia-Pacific",
    utcOffset: 14,
    lat: 1.8721,
    lng: -157.4278,
    landmark: "Kiritimati Island",
    hasWaterfront: true,
    palette: ["#38bdf8", "#fbbf24", "#34d399", "#ffffff"],
    style: [
      "First inhabited place in the world to welcome 2027.",
      "Joyful beach gatherings and island community feasts.",
      "Welcomes the New Year before New Zealand.",
    ],
    traditions:
      "Local communities gather along the Pacific shoreline with traditional music, dancing, and family celebrations as midnight arrives.",
    others: "Line Islands",
  },
  {
    id: "auckland",
    flag: "🇳🇿",
    country: "New Zealand",
    city: "Auckland",
    region: "Asia-Pacific",
    utcOffset: 13,
    lat: -36.8485,
    lng: 174.7633,
    landmark: "Sky Tower",
    hasCustom3D: true,
    hasWaterfront: true,
    palette: ["#38bdf8", "#fbbf24", "#f472b6", "#a78bfa"],
    style: [
      "Spectacular fireworks launched directly from Auckland’s Sky Tower.",
      "Tower illuminated with vibrant color-changing light shows.",
      "Thousands gather around the harbour and waterfront for live countdowns.",
    ],
    traditions:
      "One of the first major international cities to welcome the New Year with summer waterfront festivities.",
    others:
      "Wellington (Waterfront), Christchurch (Hagley Park), Queenstown (Lake Wakatipu)",
  },
  {
    id: "sydney",
    flag: "🇦🇺",
    country: "Australia",
    city: "Sydney",
    region: "Asia-Pacific",
    utcOffset: 11,
    lat: -33.8568,
    lng: 151.2153,
    landmark: "Harbour Bridge & Opera House",
    hasCustom3D: true,
    hasWaterfront: true,
    palette: ["#fbbf24", "#38bdf8", "#f43f5e", "#34d399", "#e879f9"],
    style: [
      "World-famous fireworks launched off the Sydney Harbour Bridge.",
      "Special lighting projections across the Sydney Opera House sails.",
      "9 PM family fireworks followed by the massive midnight display.",
      "Illuminated Harbour of Light boat parade.",
    ],
    traditions:
      "Arguably the most internationally recognized New Year’s Eve fireworks destination, attracting over a million spectators to Circular Quay and Darling Harbour.",
    others:
      "Melbourne (Federation Square & Yarra River), Brisbane (South Bank), Perth (Elizabeth Quay), Gold Coast (Surfers Paradise)",
  },
  {
    id: "tokyo",
    flag: "🇯🇵",
    country: "Japan",
    city: "Tokyo",
    region: "Asia-Pacific",
    utcOffset: 9,
    lat: 35.6762,
    lng: 139.6503,
    landmark: "Shibuya Crossing & Zojoji Temple",
    hasCustom3D: true,
    hasBellChime: true,
    palette: ["#f43f5e", "#ffffff", "#fbbf24", "#fda4af"],
    style: [
      "Vibrant modern countdowns and projection mapping at Shibuya Crossing and Tokyo Metropolitan Government Building.",
      "Serene midnight ceremonies at Zojoji Temple and Sensoji Temple (Asakusa).",
    ],
    traditions:
      "Buddhist temples ring bells 108 times (Joya no Kane) to cleanse worldly desires. Families eat Toshikoshi Soba noodles for longevity and visit shrines for Hatsumode (first shrine visit of the year).",
    others: "Kyoto (Yasaka Shrine), Osaka (Dotonbori)",
  },
  {
    id: "seoul",
    flag: "🇰🇷",
    country: "South Korea",
    city: "Seoul",
    region: "Asia-Pacific",
    utcOffset: 9,
    lat: 37.5665,
    lng: 126.978,
    landmark: "Bosingak Pavilion & Lotte World Tower",
    hasCustom3D: true,
    hasBellChime: true,
    palette: ["#38bdf8", "#fbbf24", "#c084fc", "#ffffff"],
    style: [
      "Thousands gather at historic Bosingak Pavilion for the midnight bell-ringing ceremony.",
      "Dazzling LED and fireworks displays illuminating Lotte World Tower.",
      "Public countdowns and cultural shows at Gwanghwamun Square & COEX.",
    ],
    traditions:
      "The historic Bosingak bell is struck 33 times at midnight—rooted in Buddhist cosmology—symbolizing wishes for peace and prosperity in the coming year.",
    others: "Busan (Gwangalli Beach & Gwangandaegyo Bridge light display)",
  },
  {
    id: "china",
    flag: "🇨🇳",
    country: "China",
    city: "Beijing & Shanghai",
    region: "Asia-Pacific",
    utcOffset: 8,
    lat: 31.2304,
    lng: 121.4737,
    landmark: "The Bund, Oriental Pearl & Great Wall",
    hasWaterfront: true,
    palette: ["#ef4444", "#fbbf24", "#fde047", "#f97316"],
    style: [
      "Large-scale light shows along Shanghai’s Bund, Lujiazui skyline, and Huangpu River.",
      "Historic countdown events at the Great Wall (Juyongguan) and Beijing Olympic Park (Bird’s Nest).",
    ],
    traditions:
      "January 1 marks the international Gregorian New Year. China’s traditional Lunar New Year (Spring Festival) is a separate, grander cultural celebration featuring family reunions, red lanterns, and lion dances.",
    others:
      "Beijing (Great Wall Juyongguan, Central Beijing), Shanghai (Oriental Pearl Tower)",
  },
  {
    id: "hongkong",
    flag: "🇭🇰",
    country: "Hong Kong",
    city: "Hong Kong",
    region: "Asia-Pacific",
    utcOffset: 8,
    lat: 22.2932,
    lng: 114.1705,
    landmark: "Victoria Harbour",
    hasWaterfront: true,
    palette: ["#f43f5e", "#fbbf24", "#38bdf8", "#a855f7"],
    style: [
      "Spectacular pyromusical fireworks over Victoria Harbour when scheduled.",
      "Synchronized skyscraper LED countdown displays along Tsim Sha Tsui and Central Waterfront.",
    ],
    traditions:
      "Huge crowds line the Hong Kong Cultural Centre waterfront to watch the skyline transform at midnight.",
    others: "Tsim Sha Tsui Promenade, Central Waterfront",
  },
  {
    id: "taipei",
    flag: "🇹🇼",
    country: "Taiwan",
    city: "Taipei",
    region: "Asia-Pacific",
    utcOffset: 8,
    lat: 25.0339,
    lng: 121.5645,
    landmark: "Taipei 101",
    hasCustom3D: true,
    palette: ["#fbbf24", "#38bdf8", "#10b981", "#f43f5e"],
    style: [
      "Iconic vertical fireworks erupting from every tier of the Taipei 101 skyscraper.",
      "Massive citywide countdown concert and light show.",
    ],
    traditions:
      "Taipei 101 is one of the world’s most instantly recognizable skyscrapers associated with New Year’s Eve pyrotechnics.",
    others: "Kaohsiung, Taichung",
  },
  {
    id: "manila",
    flag: "🇵🇭",
    country: "Philippines",
    city: "Manila",
    region: "Asia-Pacific",
    utcOffset: 8,
    lat: 14.5995,
    lng: 120.9842,
    landmark: "Manila Bay & BGC",
    hasWaterfront: true,
    palette: ["#fbbf24", "#f43f5e", "#38bdf8", "#22c55e"],
    style: [
      "Vibrant fireworks displays across Manila Bay, Makati, and Bonifacio Global City (BGC).",
      "Massive outdoor mall countdown concerts and street festivities.",
    ],
    traditions:
      "Families prepare 12 round fruits for Media Noche, wear polka-dot clothing to attract prosperity, and make joyful loud noises to welcome good fortune.",
    others: "Quezon City, Cebu",
  },
  {
    id: "singapore",
    flag: "🇸🇬",
    country: "Singapore",
    city: "Singapore",
    region: "Asia-Pacific",
    utcOffset: 8,
    lat: 1.2834,
    lng: 103.8607,
    landmark: "Marina Bay & Marina Bay Sands",
    hasCustom3D: true,
    hasWaterfront: true,
    palette: ["#fbbf24", "#38bdf8", "#e879f9", "#ffffff"],
    style: [
      "World-class choreographed fireworks soaring over Marina Bay.",
      "Marina Bay Sands and Merlion Park illuminated with dazzling projections.",
      "Live concerts and waterfront countdown at Esplanade and Gardens by the Bay.",
    ],
    traditions:
      "One of Asia’s premier New Year skyline celebrations blending futuristic architecture with waterfront artistry.",
    others: "Sentosa (Siloso Beach)",
  },
  {
    id: "kualalumpur",
    flag: "🇲🇾",
    country: "Malaysia",
    city: "Kuala Lumpur",
    region: "Asia-Pacific",
    utcOffset: 8,
    lat: 3.1579,
    lng: 101.7116,
    landmark: "Petronas Twin Towers",
    hasCustom3D: true,
    palette: ["#38bdf8", "#fbbf24", "#34d399", "#f472b6"],
    style: [
      "Illuminated skyline centered on the iconic Petronas Twin Towers and KLCC Park.",
      "Musical performances and public countdowns at Merdeka Square and Bukit Bintang.",
    ],
    traditions:
      "Multicultural gatherings celebrating across the heart of Kuala Lumpur with vibrant lights and street food.",
    others: "Putrajaya, Penang",
  },
  {
    id: "bali",
    flag: "🇮🇩",
    country: "Indonesia",
    city: "Bali & Jakarta",
    region: "Asia-Pacific",
    utcOffset: 8,
    lat: -8.7185,
    lng: 115.1686,
    landmark: "Kuta Beach & Bundaran HI",
    hasWaterfront: true,
    palette: ["#fbbf24", "#f97316", "#38bdf8", "#f43f5e"],
    style: [
      "Vibrant beach parties and music festivals in Bali (Kuta, Seminyak, Canggu, Nusa Dua).",
      "Massive street countdowns and light displays in Jakarta at Bundaran HI and Monas.",
    ],
    traditions:
      "Blends tropical island celebrations and traditional dance performances with bustling capital-city fireworks.",
    others: "Jakarta (Sudirman Street, Monas)",
  },
  {
    id: "bangkok",
    flag: "🇹🇭",
    country: "Thailand",
    city: "Bangkok",
    region: "Asia-Pacific",
    utcOffset: 7,
    lat: 13.7267,
    lng: 100.5105,
    landmark: "ICONSIAM & Chao Phraya River",
    hasWaterfront: true,
    palette: ["#fbbf24", "#f472b6", "#38bdf8", "#f59e0b"],
    style: [
      "Massive riverside fireworks along the Chao Phraya River centered at ICONSIAM.",
      "Luxury river cruises, CentralWorld mega-countdown, and Asiatique entertainment.",
    ],
    traditions:
      "Combines vibrant modern riverfront pyrotechnics with serene temple visits on New Year’s Day.",
    others: "Phuket (Patong Beach), Chiang Mai",
  },
  {
    id: "vietnam",
    flag: "🇻🇳",
    country: "Vietnam",
    city: "Ho Chi Minh City & Hanoi",
    region: "Asia-Pacific",
    utcOffset: 7,
    lat: 10.7769,
    lng: 106.7009,
    landmark: "Nguyen Hue Street & Hoan Kiem Lake",
    hasWaterfront: true,
    palette: ["#ef4444", "#fbbf24", "#38bdf8", "#ffffff"],
    style: [
      "Outdoor concerts, light shows, and fireworks along the Saigon River and Landmark 81.",
      "Festive crowds encircling Hoan Kiem Lake in Hanoi.",
    ],
    traditions:
      "December 31 is celebrated enthusiastically with modern street countdowns ahead of the traditional Tết Lunar New Year.",
    others: "Da Nang, Nha Trang",
  },
  {
    id: "colombo",
    flag: "🇱🇰",
    country: "Sri Lanka",
    city: "Colombo",
    region: "Sri Lanka & India",
    featured: true,
    utcOffset: 5.5,
    lat: 6.9271,
    lng: 79.8612,
    landmark: "Lotus Tower, Port City & Galle Face Green",
    hasCustom3D: true,
    hasWaterfront: true,
    climate: "tropical",
    palette: ["#e879f9", "#fbbf24", "#34d399", "#38bdf8", "#f43f5e"],
    subLandmarks: [
      {
        name: "🌸 Colombo Lotus Tower",
        desc: "South Asia’s tallest self-supported structure illuminated in vibrant magenta, gold & emerald displays visible across the city.",
      },
      {
        name: "🌊 Port City Colombo Marina",
        desc: "Dedicated waterfront marina fireworks, illuminated promenade, and modern New Year entertainment overlooking the Indian Ocean.",
      },
      {
        name: "🌴 Galle Face Green",
        desc: "Iconic oceanfront gathering with families, street food stalls, music, and sweeping panoramic views of One Galle Face, Shangri-La, Cinnamon Life & ITC Ratnadipa.",
      },
    ],
    style: [
      "Combined modern skyline celebration stretching across Galle Face Green, Port City Colombo, and the illuminated Lotus Tower.",
      "Midnight fireworks reflecting over the Indian Ocean and Marina.",
      "Thousands of families and friends enjoying street food, music, and coastal breezes.",
    ],
    traditions:
      "December 31 is celebrated as Sri Lanka’s premier international-style skyline event alongside the island’s traditional Sinhala & Tamil New Year (Avurudu) in April.",
    others: "Kandy, Galle Fort, Negombo Beach",
  },
  {
    id: "india",
    flag: "🇮🇳",
    country: "India",
    city: "New Delhi & Mumbai",
    region: "Sri Lanka & India",
    featured: true,
    utcOffset: 5.5,
    lat: 28.6129,
    lng: 77.2295,
    landmark: "India Gate, Connaught Place & Marine Drive",
    hasCustom3D: true,
    palette: ["#f97316", "#ffffff", "#22c55e", "#fbbf24"],
    subLandmarks: [
      {
        name: "🏛️ New Delhi — India Gate & Kartavya Path",
        desc: "Illuminated national monument and vibrant evening gatherings around Connaught Place and DLF CyberHub (Gurugram).",
      },
      {
        name: "🌅 Mumbai — Marine Drive & Gateway of India",
        desc: "Queen’s Necklace coastline glowing with lights, Juhu Beach gatherings, and Bandra Bandstand festivities.",
      },
    ],
    style: [
      "Lively street celebrations, hotel galas, and DJ concerts across metro cities.",
      "Illuminated heritage monuments and organized fireworks at premier venues.",
      "Iconic coastal countdowns from Mumbai’s Marine Drive to Goa’s beaches.",
    ],
    traditions:
      "Blends joyous modern midnight countdowns with diverse regional New Year festivals observed throughout the year.",
    others:
      "Goa (Baga, Calangute & Anjuna), Bengaluru (MG Road & Brigade Road), Chennai (Marina Beach), Hyderabad (Necklace Road), Kolkata (Park Street)",
  },
  {
    id: "dubai",
    flag: "🇦🇪",
    country: "United Arab Emirates",
    city: "Dubai",
    region: "Middle East",
    utcOffset: 4,
    lat: 25.1972,
    lng: 55.2744,
    landmark: "Burj Khalifa & Downtown Dubai",
    hasCustom3D: true,
    hasWaterfront: true,
    climate: "desert",
    palette: ["#ff4500", "#ff8c00", "#fbbf24", "#fef08a", "#ffffff"],
    style: [
      "World-record LED cascade, laser, and fireworks extravaganza down the Burj Khalifa.",
      "Synchronized Dubai Fountain water and music performances.",
      "Additional mega-displays at Palm Jumeirah, Atlantis The Palm, and Burj Al Arab.",
    ],
    traditions:
      "A premier luxury global New Year destination renowned for cutting-edge pyrotechnic choreography.",
    others: "Abu Dhabi (Corniche), Ras Al Khaimah",
  },
  {
    id: "doha",
    flag: "🇶🇦",
    country: "Qatar",
    city: "Doha",
    region: "Middle East",
    utcOffset: 3,
    lat: 25.2854,
    lng: 51.531,
    landmark: "Lusail Boulevard & Doha Corniche",
    hasWaterfront: true,
    palette: ["#fbbf24", "#9f1239", "#ffffff", "#38bdf8"],
    style: [
      "High-energy light displays and fireworks along Lusail Boulevard.",
      "Family-friendly waterfront countdowns at Katara Cultural Village and The Pearl-Qatar.",
    ],
    traditions:
      "Modern Arabian hospitality combining architectural light shows with outdoor waterfront concerts.",
    others: "The Pearl-Qatar, Katara",
  },
  {
    id: "bahrain",
    flag: "🇧🇭",
    country: "Bahrain",
    city: "Manama",
    region: "Middle East",
    utcOffset: 3,
    lat: 26.2285,
    lng: 50.586,
    landmark: "Bahrain Bay",
    hasWaterfront: true,
    palette: ["#ef4444", "#fbbf24", "#ffffff"],
    style: [
      "Waterfront fireworks over Bahrain Bay and Bahrain Financial Harbour.",
      "Festive hotel galas and live entertainment at Marassi Al Bahrain.",
    ],
    traditions:
      "A popular Gulf gathering spot known for open-air coastal celebrations.",
    others: "Marassi Al Bahrain",
  },
  {
    id: "riyadh",
    flag: "🇸🇦",
    country: "Saudi Arabia",
    city: "Riyadh & Jeddah",
    region: "Middle East",
    utcOffset: 3,
    lat: 24.7136,
    lng: 46.6753,
    landmark: "Boulevard City & Jeddah Waterfront",
    palette: ["#10b981", "#fbbf24", "#38bdf8", "#ffffff"],
    style: [
      "Vibrant seasonal entertainment programs and concerts at Boulevard City (Riyadh Season).",
      "Illuminated coastal promenades along the Jeddah Corniche.",
    ],
    traditions:
      "Rapidly growing destination for international concerts, light projections, and winter festival experiences.",
    others: "Jeddah Corniche",
  },
  {
    id: "moscow",
    flag: "🇷🇺",
    country: "Russia",
    city: "Moscow",
    region: "Europe",
    utcOffset: 3,
    lat: 55.7539,
    lng: 37.6208,
    landmark: "Red Square & Kremlin",
    hasBellChime: true,
    palette: ["#fbbf24", "#ef4444", "#38bdf8", "#ffffff"],
    style: [
      "Festive winter lights illuminating Saint Basil’s Cathedral and the Kremlin.",
      "Public countdowns, ice skating at Gorky Park, and midnight fireworks.",
    ],
    traditions:
      "Traditional family dinners culminating in listening to the Kremlin clock tower chime midnight.",
    others: "Saint Petersburg",
  },
  {
    id: "istanbul",
    flag: "🇹🇷",
    country: "Turkey",
    city: "Istanbul",
    region: "Europe",
    utcOffset: 3,
    lat: 41.0082,
    lng: 28.9784,
    landmark: "Bosphorus Bridge & Ortakoy",
    hasCustom3D: true,
    hasWaterfront: true,
    climate: "temperate",
    palette: ["#fbbf24", "#f43f5e", "#38bdf8", "#a855f7"],
    style: [
      "Fireworks exploding between Europe and Asia across the illuminated Bosphorus Bridge.",
      "Lively waterfront parties in Ortakoy and street entertainment at Taksim Square.",
    ],
    traditions:
      "A unique transcontinental celebration linking two continents with light and music.",
    others: "Galata Bridge, Kadikoy",
  },
  {
    id: "athens",
    flag: "🇬🇷",
    country: "Greece",
    city: "Athens",
    region: "Europe",
    utcOffset: 2,
    lat: 37.9838,
    lng: 23.7275,
    landmark: "Acropolis & Syntagma Square",
    palette: ["#38bdf8", "#ffffff", "#fbbf24"],
    style: [
      "Fireworks and light projections framed against the ancient Acropolis.",
      "Outdoor concerts at Syntagma Square and Stavros Niarchos Foundation Cultural Centre.",
    ],
    traditions:
      "Families slice Vasilopita, a traditional New Year’s cake containing a hidden coin that brings good luck to whoever finds it.",
    others: "Thessaloniki",
  },
  {
    id: "capetown",
    flag: "🇿🇦",
    country: "South Africa",
    city: "Cape Town",
    region: "Africa",
    utcOffset: 2,
    lat: -33.9036,
    lng: 18.4209,
    landmark: "V&A Waterfront & Table Mountain",
    hasWaterfront: true,
    palette: ["#fbbf24", "#34d399", "#38bdf8", "#f43f5e"],
    style: [
      "Summer harbour concerts and live music across the V&A Waterfront.",
      "Scenic countdowns beneath the majestic backdrop of Table Mountain.",
    ],
    traditions:
      "Followed shortly by the lively Cape Town Minstrel Carnival (Tweede Nuwe Jaar) on January 2.",
    others: "Johannesburg, Durban",
  },
  {
    id: "cairo",
    flag: "🇪🇬",
    country: "Egypt",
    city: "Cairo",
    region: "Africa",
    utcOffset: 2,
    lat: 30.0444,
    lng: 31.2357,
    landmark: "Nile Corniche & Giza Pyramids",
    hasCustom3D: true,
    climate: "desert",
    palette: ["#fbbf24", "#f59e0b", "#38bdf8", "#ffffff"],
    style: [
      "Scenic Nile-side hotel celebrations, river cruises, and live music.",
      "Organized light shows and fireworks near the Giza Pyramids and New Administrative Capital.",
    ],
    traditions:
      "Timeless celebration combining ancient wonders with contemporary Egyptian hospitality.",
    others: "Alexandria, Sharm El Sheikh",
  },
  {
    id: "paris",
    flag: "🇫🇷",
    country: "France",
    city: "Paris",
    region: "Europe",
    utcOffset: 1,
    lat: 48.8738,
    lng: 2.295,
    landmark: "Eiffel Tower & Arc de Triomphe",
    hasCustom3D: true,
    palette: ["#fbbf24", "#38bdf8", "#f43f5e", "#ffffff"],
    style: [
      "Massive crowds gathering along the Champs-Élysées for the Arc de Triomphe projection & fireworks show.",
      "Sparkling illuminated Eiffel Tower visible from Trocadéro.",
    ],
    traditions:
      "One of Europe’s most romantic and photographed New Year’s Eve destinations.",
    others: "Nice, Lyon",
  },
  {
    id: "rome",
    flag: "🇮🇹",
    country: "Italy",
    city: "Rome",
    region: "Europe",
    utcOffset: 1,
    lat: 41.8902,
    lng: 12.4922,
    landmark: "Colosseum & Circus Maximus",
    palette: ["#fbbf24", "#22c55e", "#ef4444", "#ffffff"],
    style: [
      "Historic illumination and outdoor concerts at Circus Maximus, Piazza del Popolo, and Piazza Venezia.",
      "Fireworks soaring near the ancient Colosseum.",
    ],
    traditions:
      "Traditional midnight meals featuring lentils (for prosperity) and toasted prosecco.",
    others: "Milan, Venice, Florence",
  },
  {
    id: "berlin",
    flag: "🇩🇪",
    country: "Germany",
    city: "Berlin",
    region: "Europe",
    utcOffset: 1,
    lat: 52.5163,
    lng: 13.3777,
    landmark: "Brandenburg Gate",
    hasCustom3D: true,
    climate: "winter",
    palette: ["#fbbf24", "#38bdf8", "#f43f5e", "#a855f7"],
    style: [
      "One of Europe’s largest open-air countdown parties stretching along Straße des 17. Juni.",
      "Live music, DJs, laser shows, and fireworks behind the Brandenburg Gate.",
    ],
    traditions:
      "Known as Silvester in Germany, celebrated with sparkling wine and public camaraderie.",
    others: "Munich, Hamburg",
  },
  {
    id: "madrid",
    flag: "🇪🇸",
    country: "Spain",
    city: "Madrid",
    region: "Europe",
    utcOffset: 1,
    lat: 40.4169,
    lng: -3.7035,
    landmark: "Puerta del Sol",
    hasBellChime: true,
    palette: ["#fbbf24", "#f43f5e", "#a855f7", "#ffffff"],
    style: [
      "Thousands gather beneath the famous Real Casa de Correos clock at Puerta del Sol.",
      "Joyful street parties across historic plazas.",
    ],
    traditions:
      "The iconic 12-grape custom: eating one grape for each of the 12 midnight clock chimes to bring good luck for every month of the coming year.",
    others: "Barcelona (Plaça d’Espanya), Valencia, Seville",
  },
  {
    id: "amsterdam",
    flag: "🇳🇱",
    country: "Netherlands",
    city: "Amsterdam",
    region: "Europe",
    utcOffset: 1,
    lat: 52.3579,
    lng: 4.8813,
    landmark: "Museumplein & Dam Square",
    hasWaterfront: true,
    palette: ["#f97316", "#fbbf24", "#38bdf8", "#ffffff"],
    style: [
      "Festive outdoor gatherings across Museumplein and Dam Square.",
      "National fireworks showcase at Rotterdam’s Erasmus Bridge.",
    ],
    traditions:
      "Enjoying warm Dutch oliebollen (powdered sugar fried dough balls) while counting down.",
    others: "Rotterdam (Erasmus Bridge)",
  },
  {
    id: "zurich",
    flag: "🇨🇭",
    country: "Switzerland",
    city: "Zurich",
    region: "Europe",
    utcOffset: 1,
    lat: 47.3667,
    lng: 8.5417,
    landmark: "Lake Zurich & Bürkliplatz",
    hasWaterfront: true,
    palette: ["#ef4444", "#ffffff", "#fbbf24", "#38bdf8"],
    style: [
      "Silvesterzauber fireworks reflecting across the calm waters of Lake Zurich.",
      "Waterfront music stages around Bürkliplatz and Quaibrücke.",
    ],
    traditions:
      "Scenic alpine-framed New Year’s Eve celebration drawing crowds to the lakeside promenade.",
    others: "Geneva, Basel",
  },
  {
    id: "vienna",
    flag: "🇦🇹",
    country: "Austria",
    city: "Vienna",
    region: "Europe",
    utcOffset: 1,
    lat: 48.2108,
    lng: 16.3575,
    landmark: "Rathausplatz & Stephansplatz",
    hasBellChime: true,
    palette: ["#fbbf24", "#f43f5e", "#ffffff"],
    style: [
      "The world-famous Vienna New Year’s Eve Trail (Silvesterpfad) winding through the historic city center.",
      "Classical music outside the Vienna State Opera.",
    ],
    traditions:
      "At midnight, couples across the city dance the traditional Blue Danube waltz as the Pummerin bell tolls.",
    others: "Salzburg, Innsbruck",
  },
  {
    id: "lagos",
    flag: "🇳🇬",
    country: "Nigeria",
    city: "Lagos",
    region: "Africa",
    utcOffset: 1,
    lat: 6.4281,
    lng: 3.4219,
    landmark: "Eko Atlantic & Victoria Island",
    hasWaterfront: true,
    palette: ["#10b981", "#fbbf24", "#38bdf8", "#f43f5e"],
    style: [
      "High-energy Afrobeats concerts and fireworks across Eko Atlantic, Victoria Island, and Lekki.",
      "Vibrant street parties and gatherings at Tafawa Balewa Square.",
    ],
    traditions:
      "Combines electrifying music festivals with deeply cherished church crossover services welcoming the New Year.",
    others: "Abuja",
  },
  {
    id: "london",
    flag: "🇬🇧",
    country: "United Kingdom",
    city: "London",
    region: "Europe",
    utcOffset: 0,
    lat: 51.5033,
    lng: -0.1195,
    landmark: "London Eye & Big Ben",
    hasCustom3D: true,
    hasWaterfront: true,
    hasBellChime: true,
    palette: ["#38bdf8", "#fbbf24", "#f43f5e", "#ffffff"],
    style: [
      "Famous pyrotechnic choreography centered on the London Eye along the River Thames.",
      "Historic midnight chimes of Big Ben echoing across Westminster Bridge.",
    ],
    traditions:
      'In Scotland, Edinburgh’s Hogmanay features torchlit street parties and "first-footing"—where the first guest entering a home after midnight brings good fortune.',
    others: "Edinburgh (Edinburgh Castle & Hogmanay), Manchester, Glasgow",
  },
  {
    id: "madeira",
    flag: "🇵🇹",
    country: "Portugal",
    city: "Madeira & Lisbon",
    region: "Europe",
    utcOffset: 0,
    lat: 32.6489,
    lng: -16.9082,
    landmark: "Funchal Harbour & Praça do Comércio",
    hasWaterfront: true,
    palette: ["#fbbf24", "#34d399", "#ef4444", "#38bdf8"],
    style: [
      "Madeira’s legendary amphitheater fireworks ringing Funchal Harbour with cruise ships anchored below.",
      "Waterfront concerts and fireworks along Lisbon’s Tagus River.",
    ],
    traditions:
      "Madeira holds a historic reputation for one of the largest coordinated New Year fireworks displays in the world.",
    others: "Lisbon (Praça do Comércio), Porto",
  },
  {
    id: "reykjavik",
    flag: "🇮🇸",
    country: "Iceland",
    city: "Reykjavik",
    region: "Europe",
    utcOffset: 0,
    lat: 64.1417,
    lng: -21.9266,
    landmark: "Hallgrímskirkja & Harpa",
    hasWaterfront: true,
    palette: ["#38bdf8", "#34d399", "#fbbf24", "#c084fc"],
    style: [
      "Hundreds of community-launched fireworks lighting up the crisp Arctic sky.",
      "Warm winter gatherings around downtown Reykjavik and Harpa Concert Hall.",
    ],
    traditions:
      "Communities gather around large neighborhood bonfires (Brennur) to sing, reconnect, and symbolically burn away the old year.",
    others: "Akureyri",
  },
  {
    id: "rio",
    flag: "🇧🇷",
    country: "Brazil",
    city: "Rio de Janeiro",
    region: "Americas",
    utcOffset: -3,
    lat: -22.9711,
    lng: -43.1822,
    landmark: "Copacabana Beach & Christ the Redeemer",
    hasCustom3D: true,
    hasWaterfront: true,
    climate: "tropical",
    palette: ["#ffffff", "#fbbf24", "#38bdf8", "#34d399"],
    style: [
      "One of the world’s largest beach New Year celebrations with millions lining Copacabana.",
      "Massive fireworks launched from offshore barges along the glowing coastline.",
      "Live samba and international music stages.",
    ],
    traditions:
      "Revelers traditionally wear white clothing for peace and jump seven ocean waves at midnight while making seven wishes for the New Year.",
    others: "São Paulo (Avenida Paulista)",
  },
  {
    id: "buenosaires",
    flag: "🇦🇷",
    country: "Argentina",
    city: "Buenos Aires",
    region: "Americas",
    utcOffset: -3,
    lat: -34.6037,
    lng: -58.3816,
    landmark: "Puerto Madero & Obelisco",
    hasWaterfront: true,
    palette: ["#38bdf8", "#fbbf24", "#ffffff"],
    style: [
      "Late-night family dinners followed by waterfront fireworks at Puerto Madero.",
      "Vibrant outdoor gatherings around the Obelisco and Avenida 9 de Julio.",
    ],
    traditions:
      "Festive summer celebrations continuing well into New Year’s morning.",
    others: "Córdoba, Mendoza",
  },
  {
    id: "valparaiso",
    flag: "🇨🇱",
    country: "Chile",
    city: "Valparaíso",
    region: "Americas",
    utcOffset: -3,
    lat: -33.0472,
    lng: -71.6127,
    landmark: "Valparaíso Bay",
    hasWaterfront: true,
    palette: ["#fbbf24", "#f43f5e", "#38bdf8", "#a855f7"],
    style: [
      "Spectacular coastal fireworks stretching across Valparaíso Bay.",
      "Viewing parties perched across the city’s colorful hillsides.",
    ],
    traditions:
      "One of South America’s most celebrated harbourfront pyrotechnic traditions.",
    others: "Santiago, Viña del Mar",
  },
  {
    id: "nyc",
    flag: "🇺🇸",
    country: "United States",
    city: "New York City",
    region: "Americas",
    utcOffset: -5,
    lat: 40.758,
    lng: -73.9855,
    landmark: "Times Square Ball Drop",
    hasCustom3D: true,
    palette: ["#fbbf24", "#38bdf8", "#f43f5e", "#ffffff", "#e879f9"],
    style: [
      "The world-famous Waterford Crystal Ball descending at One Times Square.",
      "Tons of glowing confetti raining across a million spectators.",
      "Live star-studded music performances broadcast globally.",
    ],
    traditions:
      "Over a century of continuous New Year’s Eve countdown history in the heart of Manhattan.",
    others: "Chicago (Navy Pier), Orlando (Walt Disney World)",
  },
  {
    id: "toronto",
    flag: "🇨🇦",
    country: "Canada",
    city: "Toronto & Niagara Falls",
    region: "Americas",
    utcOffset: -5,
    lat: 43.6532,
    lng: -79.3832,
    landmark: "Nathan Phillips Square & Niagara Falls",
    hasWaterfront: true,
    palette: ["#ef4444", "#ffffff", "#38bdf8", "#fbbf24"],
    style: [
      "Outdoor ice skating, concerts, and countdowns at Nathan Phillips Square and Harbourfront.",
      "Illuminated winter fireworks cascading over Niagara Falls.",
    ],
    traditions:
      "Crisp Canadian winter celebrations blending scenic natural wonders with urban festivity.",
    others: "Vancouver (Canada Place, UTC-8), Montreal",
  },
  {
    id: "colombia",
    flag: "🇨🇴",
    country: "Colombia",
    city: "Cartagena & Bogotá",
    region: "Americas",
    utcOffset: -5,
    lat: 10.391,
    lng: -75.4794,
    landmark: "Cartagena Historic Centre & Zona T",
    hasWaterfront: true,
    palette: ["#fbbf24", "#38bdf8", "#f43f5e", "#34d399"],
    style: [
      "Lively coastal celebrations across Cartagena’s walled Historic Centre and Bocagrande.",
      "Midnight fireworks and music in Bogotá’s Zona T.",
    ],
    traditions:
      "Fun lucky customs: wearing yellow underwear for prosperity, running around the block with an empty suitcase to invite future travel, and burning Año Viejo effigies.",
    others: "Medellín",
  },
  {
    id: "mexicocity",
    flag: "🇲🇽",
    country: "Mexico",
    city: "Mexico City",
    region: "Americas",
    utcOffset: -6,
    lat: 19.427,
    lng: -99.1677,
    landmark: "Angel of Independence & Zócalo",
    palette: ["#22c55e", "#ffffff", "#ef4444", "#fbbf24"],
    style: [
      "Massive open-air concerts along Paseo de la Reforma framed by the Angel of Independence.",
      "Joyful street parties and fireworks across the Zócalo.",
    ],
    traditions:
      "Eating 12 grapes at midnight while making a wish for each month of the coming year.",
    others: "Cancún, Guadalajara",
  },
  {
    id: "la",
    flag: "🇺🇸",
    country: "United States",
    city: "Las Vegas & Los Angeles",
    region: "Americas",
    utcOffset: -8,
    lat: 36.1147,
    lng: -115.1728,
    landmark: "Las Vegas Strip & Grand Park",
    hasCustom3D: true,
    climate: "desert",
    palette: ["#fbbf24", "#e879f9", "#38bdf8", "#f43f5e"],
    style: [
      "America’s Party: synchronized fireworks launched from hotel rooftops across the Las Vegas Strip.",
      "Massive free countdown festival with digital projections at Grand Park, Los Angeles.",
    ],
    traditions:
      "One of the final major continental hubs to welcome 2027 in dazzling Pacific Coast style.",
    others: "San Francisco (Embarcadero), Fremont Street",
  },
];

export function getCityDiffMs(
  loc: CelebrationLocation,
  nowUtcMs: number
): number {
  const cityMidnightUtc = TARGET_2027_UTC - loc.utcOffset * 3600000;
  return cityMidnightUtc - nowUtcMs;
}

export function formatUtcOffset(offset: number): string {
  const sign = offset >= 0 ? "+" : "-";
  const abs = Math.abs(offset);
  const hrs = Math.floor(abs);
  const mins = Math.round((abs - hrs) * 60);
  return mins > 0
    ? `UTC${sign}${hrs}:${mins.toString().padStart(2, "0")}`
    : `UTC${sign}${hrs}`;
}

export function formatCountdown(ms: number): string {
  if (ms <= 0) return "HAPPY NEW YEAR 2027!";
  const totalSec = Math.floor(ms / 1000);
  const d = Math.floor(totalSec / 86400);
  const h = Math.floor((totalSec % 86400) / 3600);
  const m = Math.floor((totalSec % 3600) / 60);
  const s = totalSec % 60;
  return `${String(d).padStart(2, "0")}:${String(h).padStart(2, "0")}:${String(
    m
  ).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

export function formatLocalTime(
  loc: CelebrationLocation,
  nowUtcMs: number
): string {
  const localDate = new Date(nowUtcMs + loc.utcOffset * 3600000);
  const hrs = String(localDate.getUTCHours()).padStart(2, "0");
  const mins = String(localDate.getUTCMinutes()).padStart(2, "0");
  const secs = String(localDate.getUTCSeconds()).padStart(2, "0");
  const months = [
    "Jan",
    "Feb",
    "Mar",
    "Apr",
    "May",
    "Jun",
    "Jul",
    "Aug",
    "Sep",
    "Oct",
    "Nov",
    "Dec",
  ];
  return `${months[localDate.getUTCMonth()]} ${localDate.getUTCDate()} • ${hrs}:${mins}:${secs}`;
}

/**
 * Computes the current longitude (in degrees, -180..180) where it is midnight Jan 1, 2027
 * for a given UTC timestamp.
 */
export function getMidnightWaveLongitude(nowUtcMs: number): number | null {
  if (nowUtcMs < WAVE_START_UTC - 3600000 || nowUtcMs > WAVE_END_UTC + 3600000) {
    return null;
  }
  const offsetHours = (TARGET_2027_UTC - nowUtcMs) / 3600000;
  let lng = offsetHours * 15;
  while (lng > 180) lng -= 360;
  while (lng < -180) lng += 360;
  return lng;
}
