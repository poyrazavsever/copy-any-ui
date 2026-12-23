/** Whole landing pages, one per line of business, each rebuilt from a public reference in its own folder. */
export interface LandingPage {
  slug: string;
  name: string;
  /** The line of business. */
  kind: string;
  /** The wider field, shown next to it. */
  fits: string;
  /** The public design it was loosely rebuilt from, credited on the page. */
  reference: string;
}

export const landingPages: LandingPage[] = [
  {
    slug: "barber",
    name: "Barber",
    kind: "Barbershop",
    fits: "Local business",
    reference: "https://www.pinterest.com/pin/974818281866221812/",
  },
  {
    slug: "bakery",
    name: "Bakery",
    kind: "Bakery",
    fits: "Local business",
    reference: "https://www.pinterest.com/pin/659144095507646844/",
  },
  {
    slug: "florist",
    name: "Florist",
    kind: "Flower shop",
    fits: "Local business",
    reference: "https://www.pinterest.com/pin/279082508156374491/",
  },
  {
    slug: "coffee",
    name: "Coffee bar",
    kind: "Coffee shop",
    fits: "Local business",
    reference: "https://www.pinterest.com/pin/1099722802797889250/",
  },
  {
    slug: "restaurant",
    name: "Burger joint",
    kind: "Restaurant",
    fits: "Local business",
    reference: "https://www.pinterest.com/pin/1070941986413686598/",
  },
  {
    slug: "grocer",
    name: "Greengrocer",
    kind: "Grocery delivery",
    fits: "Local business",
    reference: "https://www.pinterest.com/pin/1100989440159226179/",
  },
  {
    slug: "tailor",
    name: "Tailor",
    kind: "Bespoke tailoring",
    fits: "Local business",
    reference: "https://www.pinterest.com/pin/1058345981208521379/",
  },
  {
    slug: "garage",
    name: "Garage",
    kind: "Car repair",
    fits: "Services",
    reference: "https://www.pinterest.com/pin/1123296332098171594/",
  },
  {
    slug: "plumber",
    name: "Plumber",
    kind: "Plumbing and heating",
    fits: "Services",
    reference: "https://www.pinterest.com/pin/1132514637580406377/",
  },
  {
    slug: "cleaning",
    name: "Cleaners",
    kind: "Home cleaning",
    fits: "Services",
    reference: "https://www.pinterest.com/pin/974818281866221894/",
  },
  {
    slug: "dentist",
    name: "Dentist",
    kind: "Dental clinic",
    fits: "Health",
    reference: "https://www.pinterest.com/pin/1035124295785020594/",
  },
  {
    slug: "vet",
    name: "Vet",
    kind: "Animal clinic",
    fits: "Health",
    reference: "https://www.pinterest.com/pin/692147036526525296/",
  },
  {
    slug: "gym",
    name: "Gym",
    kind: "Strength training",
    fits: "Health",
    reference: "https://www.pinterest.com/pin/229542912255547998/",
  },
  {
    slug: "spa",
    name: "Yoga studio",
    kind: "Yoga and spa",
    fits: "Health",
    reference: "https://www.pinterest.com/pin/1114359501574668936/",
  },
  {
    slug: "hotel",
    name: "Hotel",
    kind: "Boutique hotel",
    fits: "Places",
    reference: "https://www.pinterest.com/pin/15270086235175090/",
  },
  {
    slug: "realestate",
    name: "Estate agent",
    kind: "Real estate",
    fits: "Places",
    reference: "https://www.pinterest.com/pin/1035124295781702715/",
  },
  {
    slug: "architect",
    name: "Architect",
    kind: "Architecture studio",
    fits: "Places",
    reference: "https://www.pinterest.com/pin/266134659227465427/",
  },
  {
    slug: "travel",
    name: "Travel",
    kind: "Small-group travel",
    fits: "Places",
    reference: "https://www.pinterest.com/pin/232709505743605625/",
  },
  {
    slug: "fintech",
    name: "Bank card",
    kind: "Fintech",
    fits: "Tech",
    reference: "https://www.pinterest.com/pin/102738435243564477/",
  },
  {
    slug: "saas",
    name: "Membership tool",
    kind: "SaaS",
    fits: "Tech",
    reference: "https://www.pinterest.com/pin/965881451326094432/",
  },
  {
    slug: "devtool",
    name: "Dev tool",
    kind: "Developer platform",
    fits: "Tech",
    reference: "https://www.pinterest.com/pin/817333032421390137/",
  },
  {
    slug: "ai",
    name: "AI assistant",
    kind: "AI product",
    fits: "Tech",
    reference: "https://www.pinterest.com/pin/951878071268219194/",
  },
  {
    slug: "logistics",
    name: "Freight",
    kind: "Shipping and logistics",
    fits: "Tech",
    reference: "https://www.pinterest.com/pin/904731012659304512/",
  },
  {
    slug: "fashion",
    name: "Cold-weather label",
    kind: "Fashion",
    fits: "Shops",
    reference: "https://www.pinterest.com/pin/380483868541472747/",
  },
  {
    slug: "furniture",
    name: "Furniture",
    kind: "Furniture store",
    fits: "Shops",
    reference: "https://www.pinterest.com/pin/1134625699910276466/",
  },
  {
    slug: "skincare",
    name: "Skincare",
    kind: "Cosmetics",
    fits: "Shops",
    reference: "https://www.pinterest.com/pin/1082271354223641864/",
  },
  {
    slug: "festival",
    name: "Festival",
    kind: "Music festival",
    fits: "Culture",
    reference: "https://www.pinterest.com/pin/1020628334322976330/",
  },
  {
    slug: "course",
    name: "Online school",
    kind: "Education",
    fits: "Culture",
    reference: "https://www.pinterest.com/pin/4599653065623296320/",
  },
  {
    slug: "charity",
    name: "Charity",
    kind: "Nonprofit",
    fits: "Culture",
    reference: "https://www.pinterest.com/pin/633107660162618606/",
  },
  {
    slug: "law",
    name: "Law office",
    kind: "Legal",
    fits: "Services",
    reference: "https://www.pinterest.com/pin/985232856006223893/",
  },
];
