# World New Year 2026/2027 — 3D Celebration Globe & Landmark Visualizer

> **Designed & Developed by Kavizz & Kavindu Bogahawatte**
> *An interactive, browser-based 3D global New Year 2027 experience featuring a geographically accurate Natural Earth 3D Globe, 18 realistic entire-location 3D landmark celebration stages, full-body 3D voice hosts (Kavizz & Maya), calm regional soundtracks, broadcast 10→1 midnight countdowns, and a trilingual Sinhala / Tamil / English WhatsApp Postcard Studio.*

---

## Key Features

### 1. Realistic 3D Earth Globe (Natural Earth 1:50m + Road Networks)
- **Geographically Accurate Landmasses:** Built using bundled `world-atlas` (Natural Earth 1:50m) + `topojson-client` rendered at **4096×2048** resolution—accurately showing Sri Lanka, India, Japan, UK, New Zealand, Europe, Africa, the Middle East, and the Americas with subtle country borders and luminous coastlines.
- **Illuminated Continental Highway & Road Networks:** Clean golden satellite-style road corridors connecting major hubs (Sri Lanka Expressways, India Golden Quadrilateral, Gulf & Nile highways, European motorways, East Asia coastal corridors, and Americas interstates).
- **Atmospheric Shaders & HDR Bloom:** Three.js `EffectComposer` + `UnrealBloomPass`, Rayleigh atmospheric rim scattering halo, drifting translucent cloud sphere, 3D luminous Great-Circle Flight Arcs between cities, and a live **Golden 2027 Midnight Wave Meridian**.
- **Color-Coded Live 3D Pins:**
  - **Champagne Gold:** Cities that have already welcomed 2027.
  - **Electric Cyan:** The very next city in line to strike midnight.
  - **Soft Starlight Blue:** Cities counting down to midnight.

### 2. 18 Realistic Entire-Location 3D Landmark Celebration Stages
Every 3D stage constructs the **entire real-world environment first** (atmospheric night sky dome, moon, 360° distant skyline silhouettes, animated Gerstner reflective water, stone seawalls, streetlamps, palm or avenue trees, live moving car traffic, gently bobbing harbour yachts, and festive crowd lighting) before placing the custom-modeled architectural landmark inside it:

| Destination | Realistic 3D Landmark & Environment Highlights |
| :--- | :--- |
| **🇱🇰 Colombo, Sri Lanka** *(Featured)* | Sculpted 24-petal color-cycling **Lotus Tower**, Galle Face Green coastal lawn, Marine Drive live traffic, Port City Marina & yachts, One Galle Face, Shangri-La, Cinnamon Life & ITC Ratnadipa sky-bridge over animated Indian Ocean water |
| **🇮🇳 New Delhi & Mumbai, India** *(Featured)* | **India Gate** sandstone arch with tricolor floodlights, flickering Amar Jawan Jyoti eternal flame, Chhatri canopy, Kartavya Path lawns & twin reflecting canals |
| **🇦🇪 Dubai, UAE** | 9-tier Y-plan **Burj Khalifa** with animated fire-LED cascades, 14 sky lasers, erupting multi-arc **Dubai Fountain** jets & Downtown Dubai skyline |
| **🇦🇺 Sydney, Australia** | Steel-truss **Harbour Bridge** with granite pylons, live traffic & golden cascading waterfall curtain, ribbed **Opera House** sails & Harbour of Light boats |
| **🇺🇸 New York City, USA** | **Times Square** skyscraper canyon with 6 glowing `2027` LED billboards, descending faceted **Waterford Crystal Ball** & swirling 3D confetti |
| **🇬🇧 London, UK** | Rotating 32-capsule **London Eye**, Westminster Bridge with live traffic, Thames boats & **Big Ben** with bell chime shockwaves |
| **🇫🇷 Paris, France** | 4-legged lattice **Eiffel Tower** with rotating twin lighthouse searchlights, 200 strobing sparkles, Champ de Mars & **Arc de Triomphe** |
| **🇯🇵 Tokyo, Japan** | Vermilion Torii entrance gate, 5-tier **Zojoji Pagoda** with temple bell shockwaves & red-and-white lattice **Tokyo Tower** |
| **🇰🇷 Seoul, South Korea** | Traditional **Bosingak Bell Pavilion** with golden chime rings beside tapered glass **Lotte World Tower** |
| **🇹🇼 Taipei, Taiwan** | Authentic 8-segment **Taipei 101** with tier-by-tier 360° outward pyrotechnic jets |
| **🇸🇬 Singapore** | **Marina Bay Sands** 3 towers + boat SkyPark + infinity pool glow, **ArtScience Museum** lotus & Gardens by the Bay Supertrees |
| **🇲🇾 Kuala Lumpur, Malaysia** | Twin 8-pointed **Petronas Twin Towers**, illuminated Skybridge & KLCC Lake Symphony fountains |
| **🇧🇷 Rio de Janeiro, Brazil** | Illuminated **Christ the Redeemer** atop Corcovado overlooking **Copacabana Beach**, palms & Atlantic yachts |
| **🇳🇿 Auckland, New Zealand** | Fluted **Sky Tower** with glowing observation pod & Waitematā marina |
| **🇪🇬 Cairo, Egypt** | Illuminated **Great Pyramids of Giza** bathed in sweeping golden laser beams |
| **🇹🇷 Istanbul, Turkey** | Transcontinental **Bosphorus Suspension Bridge** with live traffic & Ortaköy Mosque |
| **🇩🇪 Berlin, Germany** | Classical **Brandenburg Gate** with Quadriga silhouette & festival laser fan |
| **🇺🇸 Las Vegas, USA** | **Luxor** vertical sky-beam pyramid, glowing resorts & Bellagio-style dancing fountains |
| **+ 26 More Global Hubs** | Smart climate-aware waterfront & metropolitan 3D stages across all 44 destinations |

### 3. Full-Body 3D Voice Hosts — Kavizz & Maya (Zero API Keys Required)
- **Full-Body 3D Characters (Head to Toe):** Stylized modern 3D male (**Kavizz**) and female (**Maya**) hosts standing on an illuminated stage pedestal with articulated legs, arms, natural breathing, blinking eyelids, expressive talking mouths, and waving gestures.
- **Flexible Companion Choice:** On launch, choose to travel with **Kavizz**, **Maya**, **Both (Kavizz & Maya)**, or **Travel Alone (Deactivate Avatars)**—and hide or re-activate them anytime with 1 click.
- **100% Free Built-In Voice AI (No API Keys):** Uses native browser Web Speech Synthesis (distinct Male voice for Kavizz & Female voice for Maya) + Web Speech Recognition (Microphone input) so you can talk naturally (*"Hi, how are you?"*, *"Take me to Dubai"*, *"Open 3D stage"*, *"Start countdown"*, *"Make a postcard"*, *"Who made this?"*) in **English, සිංහල, or தமிழ்**.
- **Live Fireworks Crowd Reactions:** When 2027 fireworks erupt, Kavizz & Maya react naturally (*"Woow!! Look at the sky!"*) with animated excitement.

### 4. Calm Pre-Midnight Rules, 10→1 Countdown & Regional Background Music
- **Calm Before Midnight:** Serene skies before New Year begins and **strictly zero fireworks** during the final **10 → 1** countdown so suspense builds cleanly with warm orchestral chimes.
- **Midnight 2027 Climax:** At `00:00:00` (or via the instant **`10→1 Countdown`** button), **"HAPPY 2027!"** erupts alongside the 7-shell multi-act **Grand Fireworks Show** (Peony, Chrysanthemum, Golden Brocade Willow, Double-Ring Saturn, Crossette mid-air splits, Crown Bouquet & Strobe Crackle), synchronized 3D lighting flashes, midnight bell chimes, and celebratory fanfare.
- **6 Authentic Regional Soundtracks:** Procedural Web Audio synthesis automatically crossfades calm regional music for **Sri Lanka & India**, **Middle East**, **Asia-Pacific**, **Europe**, **Africa**, and **Americas**.

### 5. Trilingual WhatsApp Postcard & Caption Studio (English • සිංහල • தமிழ்)
- Design high-resolution **`1200×1500` PNG New Year 2027 Postcards** with 5 luxury themes, custom Recipient/Sender names, and native **English, Sinhala (`සිංහල`), Tamil (`தமிழ்`), or All-3-Languages** typography.
- Includes a **Smart 2027 Caption & Wish Generator** (*Family & Friends*, *Professional*, *Inspirational*, *WhatsApp Status*) plus custom text editing.
- **1-Click WhatsApp Export:** Native Web Share (attaches HD PNG directly on supported devices), WhatsApp Web (`wa.me`) formatted greeting link, **Download HD PNG**, and **Copy Image to Clipboard**.

---

## Tech Stack

| Layer | Technology |
| :--- | :--- |
| **Framework** | Next.js 16 (App Router, Turbopack, Cache Components) & React 19 |
| **Language** | TypeScript 5 (Strict Mode) |
| **3D Graphics** | Three.js (WebGL, PBR Materials, Custom GLSL Shaders, `EffectComposer`, `UnrealBloomPass`, `OrbitControls`) |
| **World Geography** | `world-atlas` (Natural Earth 1:50m TopoJSON) + `topojson-client` |
| **Styling & Icons** | Tailwind CSS v4 (`@tailwindcss/turbopack`), `lucide-react`, Mobile `100dvh` Responsive HUD |
| **Audio & Voice** | Pure Web Audio API (Regional Music + SFX + Chimes) & Web Speech API (Zero-API-Key Voice AI) |

---

## Project Structure

```text
newyear-around-the-world/
├── app/
│   ├── layout.tsx                   # Root layout, metadata, mobile viewport & trilingual Google Fonts
│   ├── globals.css                  # Glassmorphic theme, custom scrollbars, wave slider & animations
│   └── page.tsx                     # App Router entry point
├── components/
│   ├── CelebrationPlatform.tsx      # Main responsive spatial HUD, live clock & Wave Simulator
│   ├── WorldGlobe3D.tsx             # Natural Earth 1:50m 3D Globe, road networks & flight arcs
│   ├── LandmarkStage3D.tsx          # HDR Bloom 3D Landmark stage renderer & animation loop
│   ├── FireworksOverlay.tsx         # 7-shell physics HTML5 Canvas pyrotechnics overlay
│   ├── MidnightCountdownOverlay.tsx # Broadcast 10 -> 1 countdown & HAPPY 2027! climax banner
│   ├── Avatar3DCanvas.tsx           # Full-body 3D Kavizz & Maya WebGL character engine
│   ├── KavizzHost.tsx               # Welcome selector, Voice AI Q&A, fireworks banter & Goodbye flow
│   └── PostcardStudioModal.tsx      # Trilingual HD Canvas Postcard Designer & WhatsApp sharing
├── lib/
│   ├── locations.ts                 # 44 global destinations, UTC offsets, traditions & palettes
│   ├── worldGeo.ts                  # Continental road corridors & urban night light belts
│   ├── environmentHelpers.ts        # Sky dome, reflective water, traffic, yachts, palms & trees
│   ├── landmarkBuilders.ts          # 18 realistic entire-location 3D architectural stages
│   ├── audioEngine.ts               # Calm regional soundtrack synthesizer, chimes & SFX
│   ├── voiceAssistant.ts            # Free Web Speech Synthesis & Recognition (Zero API keys)
│   ├── companionGuide.ts            # Natural conversation, city fly-to commands & website help
│   └── postcardTemplates.ts         # English, Sinhala & Tamil wishes, themes & host scripts
├── LICENSE                          # Non-Commercial Open-Source License (Kavizz & Kavindu Bogahawatte)
└── README.md
```

---

## Getting Started (Local Development)

```bash
# 1. Install dependencies
npm install

# 2. Run the development server
npm run dev

# 3. Open in your browser
# http://localhost:3000
```

### Build & Quality Verification
```bash
npm run lint       # ESLint check
npx tsc --noEmit   # TypeScript strict typecheck
npm run build      # Production build (Vercel-ready)
npm start          # Run production server locally
```

---

## Deploying to Vercel

This project is fully configured for zero-config deployment on **Vercel**:
1. Push the repository to GitHub, GitLab, or Bitbucket.
2. Import the repository at [vercel.com/new](https://vercel.com/new).
3. Keep the default **Next.js** build settings (`npm run build`)—no environment variables or external API keys are required.
4. Click **Deploy**.

---

## Credits & License

**All Design, 3D Architecture, Creative Direction, and Development by:**
**Kavizz & Kavindu Bogahawatte**

This project is licensed strictly for **personal, educational, and non-commercial use only**. Commercial use, resale, paid redistribution, or monetization is strictly prohibited without prior written permission from the authors. See the full [LICENSE](./LICENSE) file for complete legal terms.
