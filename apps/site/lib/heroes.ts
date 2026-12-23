/** Hero blocks. Each one is rebuilt from a public reference, in its own folder, with its own text and photos. */
export interface HeroBlock {
  slug: string;
  name: string;
  /** Who it suits best. */
  fits: string;
  /** The public design it was loosely rebuilt from, credited on the block page. */
  reference: string;
}

export const heroes: HeroBlock[] = [
  {
    slug: "creative-word",
    name: "Creative word",
    fits: "Agency, studio",
    reference: "https://www.pinterest.com/pin/677228862757201159/",
  },
  {
    slug: "studio-strip",
    name: "Studio strip",
    fits: "Architecture, interiors",
    reference: "https://www.pinterest.com/pin/395261304820508005/",
  },
  {
    slug: "giant-word",
    name: "Giant word",
    fits: "Architecture, real estate",
    reference: "https://www.pinterest.com/pin/216595063323768270/",
  },
  {
    slug: "landscape-app",
    name: "Landscape app",
    fits: "Fintech, mobile app",
    reference: "https://www.pinterest.com/pin/1078119598320249969/",
  },
  {
    slug: "spaced-ring",
    name: "Spaced ring",
    fits: "Tech product, VPN, AI",
    reference: "https://www.pinterest.com/pin/551761391865383743/",
  },
  {
    slug: "orbit-portrait",
    name: "Orbit portrait",
    fits: "Portfolio, personal brand",
    reference: "https://www.pinterest.com/pin/1090293391089406645/",
  },
  {
    slug: "word-window",
    name: "Word window",
    fits: "Brand, travel, portfolio",
    reference: "https://www.pinterest.com/pin/656258976996092606/",
  },
  {
    slug: "serif-cards",
    name: "Serif cards",
    fits: "SaaS, productivity app",
    reference: "https://www.pinterest.com/pin/520025088247216830/",
  },
  {
    slug: "keycap",
    name: "Keycap",
    fits: "B2B SaaS, developer tool",
    reference: "https://www.pinterest.com/pin/796574252887519900/",
  },
  {
    slug: "bloom-landscape",
    name: "Bloom landscape",
    fits: "Wellness, retreat, health",
    reference: "https://www.pinterest.com/pin/1107322627157538830/",
  },
  {
    slug: "brush-script",
    name: "Brush script",
    fits: "Agency, creative studio",
    reference: "https://www.pinterest.com/pin/296182113018481830/",
  },
  {
    slug: "sunset-heroes",
    name: "Sunset heroes",
    fits: "Agency, brand studio",
    reference: "https://www.pinterest.com/pin/1026398571328505726/",
  },
  {
    slug: "profile-letters",
    name: "Profile letters",
    fits: "Beauty, fashion, portfolio",
    reference: "https://www.pinterest.com/pin/926052742136039550/",
  },
  {
    slug: "lab-mark",
    name: "Lab mark",
    fits: "Fashion label, studio",
    reference: "https://www.pinterest.com/pin/788904059745946076/",
  },
  {
    slug: "portrait-card",
    name: "Portrait card",
    fits: "Freelancer, designer portfolio",
    reference: "https://www.pinterest.com/pin/464363411602643168/",
  },
  {
    slug: "curved-gallery",
    name: "Curved gallery",
    fits: "Architecture, landscape design",
    reference: "https://www.pinterest.com/pin/621567186117734417/",
  },
  {
    slug: "spaces-serif",
    name: "Spaces serif",
    fits: "Architecture, developer",
    reference: "https://www.pinterest.com/pin/821625525816334595/",
  },
  {
    slug: "ascii-horizon",
    name: "ASCII horizon",
    fits: "AI platform, developer tool",
    reference: "https://www.pinterest.com/pin/1144688430322379122/",
  },
  {
    slug: "glow-star",
    name: "Glow star",
    fits: "Crypto, fintech",
    reference: "https://www.pinterest.com/pin/463378249180878768/",
  },
  {
    slug: "giant-saas",
    name: "Giant SaaS",
    fits: "SaaS, team platform",
    reference: "https://www.pinterest.com/pin/1041176007736204637/",
  },
];
