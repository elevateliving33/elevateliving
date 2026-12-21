/**
 * Elevate's own homes. Facts, amenities and photos come from each home's page
 * on elevatelivingestates.com (Wix) and its Guesty listing; bookings run
 * through Guesty (see BOOKING in site-content).
 */
import type { StaticImageData } from "next/image";
import arbour from "@/assets/properties/arbour.jpg";
import arbour2 from "@/assets/properties/arbour-court/2.jpg";
import arbour3 from "@/assets/properties/arbour-court/3.jpg";
import arbour4 from "@/assets/properties/arbour-court/4.jpg";
import arbour5 from "@/assets/properties/arbour-court/5.jpg";
import arka from "@/assets/properties/arka.jpg";
import arka2 from "@/assets/properties/arka-house/2.jpg";
import arka3 from "@/assets/properties/arka-house/3.jpg";
import arka4 from "@/assets/properties/arka-house/4.jpg";
import crescent from "@/assets/properties/crescent.jpg";
import crescent2 from "@/assets/properties/crescent-house/2.jpg";
import crescent3 from "@/assets/properties/crescent-house/3.jpg";
import crescent4 from "@/assets/properties/crescent-house/4.jpg";
import leyside from "@/assets/properties/leyside.jpg";
import leyside2 from "@/assets/properties/leyside-haven/2.jpg";
import leyside3 from "@/assets/properties/leyside-haven/3.jpg";
import leyside4 from "@/assets/properties/leyside-haven/4.jpg";
import oak from "@/assets/properties/oak.jpg";
import oak2 from "@/assets/properties/oak-house/2.jpg";
import oak3 from "@/assets/properties/oak-house/3.jpg";
import oak4 from "@/assets/properties/oak-house/4.jpg";
import oak5 from "@/assets/properties/oak-house/5.jpg";
import silverstone from "@/assets/properties/silverstone.jpg";
import silverstone2 from "@/assets/properties/silverstone-house/2.jpg";
import silverstone3 from "@/assets/properties/silverstone-house/3.jpg";

export type Region = "London" | "Northampton";

export interface Photo {
  src: StaticImageData;
  alt: string;
}

export interface AmenityGroup {
  title: "Bathroom" | "Safety" | "Bedroom & laundry" | "Kitchen & dining" | "Comfort & essentials" | "Entertainment & outdoors";
  items: string[];
}

export interface Property {
  slug: string;
  name: string;
  /** e.g. "Wembley, London". */
  area: string;
  region: Region;
  /** e.g. "5-bedroom house". */
  kind: string;
  /** Cover photo. */
  image: StaticImageData;
  guests: number;
  bedrooms: number;
  bathrooms: number;
  beds: number;
  guestyId: string;
  /** 360° virtual tour. */
  tourUrl: string;
  summary: string;
  /** Room-by-room sleeping arrangement. */
  sleeping: string[];
  highlights: string[];
  /** Anything a guest should know before booking (access, bed set-up). */
  notes?: string[];
  amenities: AmenityGroup[];
  nearby?: string[];
  gallery: Photo[];
  /** Old Wix slugs that should redirect here. */
  aliases?: string[];
}

const IDEAL_FOR = ["Business stays & contractors", "Relocations", "Emergency accommodation", "Students settling in"];
export const PROPERTY_IDEAL_FOR = IDEAL_FOR;

const WIFI = "Super-fast Wi-Fi (over 516 Mbps) with signal boosters";
const TV = "Smart TVs with Virgin Media (100+ channels) and Netflix";
const CLEANED = "Professionally cleaned before every stay";
const KITCHEN = "Fully equipped kitchen";
const LONG_STAY = "Discounts on stays of 28 nights or more";

const SAFETY_STANDARD = [
  "Exterior security cameras",
  "Smoke alarms in every room",
  "Carbon monoxide alarm",
  "Fire extinguisher",
  "First aid kit",
];
const LAUNDRY_STANDARD = [
  "Washing machine",
  "Towels, bed sheets, soap and toilet paper",
  "Hangers",
  "Bed linen",
  "Extra pillows and blankets",
  "Iron",
  "Clothes drying rack",
  "Safe",
  "Clothes storage",
];
const BATHROOM_STANDARD = ["Bath", "Hair dryer", "Cleaning products", "Body soap", "Hot water"];
const COMFORT_STANDARD = [
  "Wi-Fi",
  "Dedicated workspace",
  "Heating",
  "Portable fans",
  "Cot and high chair",
  "Free parking on premises",
  "Luggage drop-off",
  "Stays of 28+ days allowed",
  "Cleaning available during stay",
];

export const PROPERTIES: Property[] = [
  {
    slug: "arka-house",
    name: "Arka House",
    area: "Wembley, London",
    region: "London",
    kind: "2-bedroom apartment",
    image: arka,
    guests: 8,
    bedrooms: 2,
    bathrooms: 2,
    beds: 8,
    guestyId: "696e79f1dc59110015a3aefc",
    tourUrl: "https://ambershorepix.co.uk/360tours/Elevate_Living_Estates/HA99PN/",
    summary:
      "A two-bedroom, two-bathroom apartment in Wembley with eight separate beds, a balcony and free parking. Ideal for teams of contractors and groups who want their own beds.",
    sleeping: [
      "Bedroom 1: queen bed (zip & link) and 2 single beds",
      "Bedroom 2: queen bed (zip & link) and 2 single beds",
      "Living room: double sofa bed",
    ],
    highlights: ["24/7 self check-in via lockbox", "8 separate beds, perfect for contractors", WIFI, TV, KITCHEN, CLEANED, "Free parking", LONG_STAY],
    notes: ["Zip & link beds are set up as singles by default and can be zipped together into a super king on request."],
    amenities: [
      { title: "Bathroom", items: BATHROOM_STANDARD },
      { title: "Safety", items: ["Noise monitors", "Security cameras outside the flat door", "Smoke alarm", "Carbon monoxide alarm"] },
      { title: "Bedroom & laundry", items: LAUNDRY_STANDARD },
      {
        title: "Kitchen & dining",
        items: ["Fridge and freezer", "Microwave", "Cooking basics", "Dishes and cutlery", "Kettle", "Coffee maker", "Toaster", "Wine glasses", "Dining table"],
      },
      { title: "Comfort & essentials", items: [...COMFORT_STANDARD, "Free on-street parking"] },
      { title: "Entertainment & outdoors", items: ["TV", "Balcony"] },
    ],
    gallery: [
      { src: arka2, alt: "Open-plan dining area and grey kitchen at Arka House" },
      { src: arka3, alt: "Living room with a navy corner sofa at Arka House" },
      { src: arka4, alt: "Kitchen worktop with coffee machine and toaster at Arka House" },
    ],
  },
  {
    slug: "oak-house",
    name: "Oak House",
    area: "Brent Cross, London",
    region: "London",
    kind: "2-bedroom apartment",
    image: oak,
    guests: 6,
    bedrooms: 2,
    bathrooms: 1,
    beds: 5,
    guestyId: "69472d791bcf9e00144791c9",
    tourUrl: "https://ambershorepix.co.uk/360tours/Elevate_Living_Estates/NW26GX/",
    summary:
      "A bright two-bedroom apartment between Cricklewood and Brent Cross, with a private balcony, a lift and free parking. Sleeps six.",
    sleeping: ["Bedroom 1: queen bed (zip & link)", "Bedroom 2: queen bed (zip & link)", "Living room: double sofa bed"],
    highlights: ["24/7 self check-in via KeyNest", "Lift in the building", WIFI, TV, KITCHEN, CLEANED, "Free parking", LONG_STAY],
    amenities: [
      { title: "Bathroom", items: BATHROOM_STANDARD },
      { title: "Safety", items: SAFETY_STANDARD },
      { title: "Bedroom & laundry", items: LAUNDRY_STANDARD },
      { title: "Kitchen & dining", items: ["Fully equipped kitchen"] },
      { title: "Comfort & essentials", items: COMFORT_STANDARD },
      { title: "Entertainment & outdoors", items: ["TV", "Balcony"] },
    ],
    gallery: [
      { src: oak3, alt: "Living room with a black sofa and yellow cushions at Oak House" },
      { src: oak2, alt: "Private balcony with wicker seating at Oak House" },
      { src: oak4, alt: "Open-plan living room and kitchen at Oak House" },
      { src: oak5, alt: "Sofa and dining corner by the balcony doors at Oak House" },
    ],
  },
  {
    slug: "crescent-house",
    name: "Crescent House",
    area: "Bromley, London",
    region: "London",
    kind: "4-bedroom house",
    image: crescent,
    guests: 10,
    bedrooms: 4,
    bathrooms: 2,
    beds: 7,
    guestyId: "69472d978c8ba500150c3f4c",
    tourUrl: "https://ambershorepix.co.uk/360tours/Elevate_Living_Estates/BR15HE/",
    summary:
      "Our largest home: a four-bedroom house in Bromley that sleeps ten, with a garden, a study and free secured parking for two cars or vans.",
    sleeping: [
      "Bedroom 1: king bed (zip & link)",
      "Bedroom 2: king bed (zip & link)",
      "Bedroom 3: single or king bed",
      "Bedroom 4: king bed (zip & link)",
      "Living room: king sofa bed",
    ],
    highlights: ["24/7 self check-in via lockbox", "Free secured parking for 2 cars or vans", WIFI, TV, KITCHEN, CLEANED, LONG_STAY],
    amenities: [
      { title: "Bathroom", items: BATHROOM_STANDARD },
      { title: "Safety", items: SAFETY_STANDARD },
      { title: "Bedroom & laundry", items: LAUNDRY_STANDARD },
      { title: "Kitchen & dining", items: ["Fully equipped kitchen"] },
      { title: "Comfort & essentials", items: ["Study room", "Central heating", ...COMFORT_STANDARD.filter((i) => i !== "Heating"), "Free on-street parking"] },
      { title: "Entertainment & outdoors", items: ["TV", "Garden", "Outdoor furniture"] },
    ],
    gallery: [
      { src: crescent2, alt: "Walk-in shower and illuminated mirror in a bathroom at Crescent House" },
      { src: crescent3, alt: "Bedroom with a double bed and dressing table at Crescent House" },
      { src: crescent4, alt: "Bedroom with fitted wardrobes at Crescent House" },
    ],
    aliases: ["crescent-house,-bromley"],
  },
  {
    slug: "leyside-haven",
    name: "Leyside Haven",
    area: "Northampton",
    region: "Northampton",
    kind: "5-bedroom house",
    image: leyside,
    guests: 8,
    bedrooms: 5,
    bathrooms: 2.5,
    beds: 8,
    guestyId: "69d593716109a000139d626f",
    tourUrl: "https://ambershorepix.co.uk/360tours/Elevate_Living_Estates/6NN38XX",
    summary:
      "A five-bedroom house in Northampton with eight beds, two and a half bathrooms, a garden and free parking. Room for a whole team.",
    sleeping: [
      "Bedroom 1: 2 single beds",
      "Bedroom 2: 2 single beds",
      "Bedroom 3: 2 single beds",
      "Bedroom 4: 1 bed",
      "Bedroom 5: 1 bed",
      "Living room: 2 sofas",
    ],
    highlights: ["24/7 self check-in via lockbox", WIFI, TV, KITCHEN, CLEANED, "Free parking", LONG_STAY],
    amenities: [
      { title: "Bathroom", items: ["Walk-in shower", "Hair dryer", "Cleaning products", "Hot water", "Bath mat"] },
      { title: "Safety", items: SAFETY_STANDARD },
      { title: "Bedroom & laundry", items: LAUNDRY_STANDARD.filter((i) => i !== "Safe") },
      { title: "Kitchen & dining", items: ["Fully equipped kitchen"] },
      { title: "Comfort & essentials", items: ["Wi-Fi", "Free parking on premises"] },
      { title: "Entertainment & outdoors", items: ["TV", "Garden"] },
    ],
    gallery: [
      { src: leyside3, alt: "Hallway and staircase at Leyside Haven" },
      { src: leyside2, alt: "Front door and herringbone-floored hallway at Leyside Haven" },
      { src: leyside4, alt: "Entrance with coat hooks and shoe storage at Leyside Haven" },
    ],
    aliases: ["leyside-haven,-northampton-"],
  },
  {
    slug: "silverstone-house",
    name: "Silverstone House",
    area: "Northampton",
    region: "Northampton",
    kind: "3-bedroom house",
    image: silverstone,
    guests: 6,
    bedrooms: 3,
    bathrooms: 1,
    beds: 3,
    guestyId: "696ce6a6a93baa0015889c94",
    tourUrl: "https://ambershorepix.co.uk/360tours/Elevate_Living_Estates/NN57AZ/",
    summary:
      "A three-bedroom house in Northampton with a private back garden and outdoor dining, a short walk from local shops and 15 minutes' walk from the rugby stadium.",
    sleeping: ["Bedroom 1: king bed (zip & link)", "Bedroom 2: king bed (zip & link)", "Bedroom 3: king bed (zip & link)"],
    highlights: ["24/7 self check-in via lockbox", "Private back garden", WIFI, TV, KITCHEN, CLEANED, "Free on-street parking", LONG_STAY],
    amenities: [
      { title: "Bathroom", items: ["Bath", "Hair dryer", "Cleaning products", "Shampoo and conditioner", "Body soap and shower gel", "Hot water"] },
      { title: "Safety", items: ["Ring doorbell camera", "Smoke alarm", "Carbon monoxide alarm", "Fire extinguisher", "First aid kit"] },
      { title: "Bedroom & laundry", items: ["Washing machine", "Dryer", "Towels, bed sheets, soap and toilet paper", "Hangers", "Cotton bed linen", "Iron", "Clothes drying rack"] },
      {
        title: "Kitchen & dining",
        items: ["Fridge and mini fridge", "Microwave", "Electric cooker and oven", "Cooking basics", "Dishes and cutlery", "Kettle", "Toaster", "Coffee", "Wine glasses"],
      },
      {
        title: "Comfort & essentials",
        items: ["Wi-Fi", "Dedicated workspace", "Central heating", "Travel cot and high chair on request", "Free on-street parking", "Stays of 28+ days allowed", "Housekeeping at extra cost", "Launderette nearby"],
      },
      { title: "Entertainment & outdoors", items: ["TV", "Books and board games", "Private back garden", "Outdoor dining area"] },
    ],
    nearby: [
      "Local shops: 5 min walk",
      "Rugby stadium: 15 min walk",
      "Train station: 10 min drive",
      "Sixfields restaurants: 10 min drive",
      "Derngate Theatre: 15 min drive",
      "Whittlebury Hall & Spa: 25 min drive",
      "Rushden Lakes: 35 min drive",
      "Luton Airport: 45 min drive",
    ],
    gallery: [
      { src: silverstone2, alt: "Bedroom with a welcome tray of fruit and prosecco at Silverstone House" },
      { src: silverstone3, alt: "Made-up bed and three windows at Silverstone House" },
    ],
  },
  {
    slug: "arbour-court",
    name: "Arbour Court",
    area: "Northampton",
    region: "Northampton",
    kind: "3-bedroom home",
    image: arbour,
    guests: 5,
    bedrooms: 3,
    bathrooms: 1.5,
    beds: 5,
    guestyId: "69472d8d8fc6f70013f6a45d",
    tourUrl: "https://ambershorepix.co.uk/360tours/Elevate_Living_Estates/NN38HB/",
    summary:
      "A three-bedroom home in Northampton with five single beds, a desk for remote work, a garden and free parking.",
    sleeping: ["Bedroom 1: 1 single bed", "Bedroom 2: 2 single beds", "Bedroom 3: 2 single beds", "Living room: double sofa bed"],
    highlights: ["24/7 self check-in via lockbox", WIFI, TV, KITCHEN, CLEANED, "Free parking", LONG_STAY],
    notes: [
      "There is no lift: the property is on the 2nd floor.",
      "Need a different bed set-up? Give us at least 24 hours' notice.",
    ],
    amenities: [
      { title: "Bathroom", items: BATHROOM_STANDARD },
      { title: "Safety", items: ["Security camera in front of the door", ...SAFETY_STANDARD.slice(1)] },
      { title: "Bedroom & laundry", items: LAUNDRY_STANDARD },
      { title: "Kitchen & dining", items: ["Fully equipped kitchen"] },
      { title: "Comfort & essentials", items: [...COMFORT_STANDARD, "Free on-street parking"] },
      { title: "Entertainment & outdoors", items: ["TV", "Garden", "Outdoor furniture"] },
    ],
    gallery: [
      { src: arbour2, alt: "Living room with a striped sofa at Arbour Court" },
      { src: arbour5, alt: "Twin bedroom with two single beds at Arbour Court" },
      { src: arbour4, alt: "Desk and office chair for remote work at Arbour Court" },
      { src: arbour3, alt: "Bright landing and hallway at Arbour Court" },
    ],
    aliases: ["arbo"],
  },
];

export const HERO_IMAGE = arka;

/** Finds a home by its slug, or by an old Wix slug (decoded or not). */
export function findProperty(slug: string): { property: Property; canonical: boolean } | null {
  let decoded = slug;
  try {
    decoded = decodeURIComponent(slug);
  } catch {
    // Malformed escapes: match the raw slug.
  }
  const key = decoded.toLowerCase();
  for (const property of PROPERTIES) {
    if (property.slug === key) return { property, canonical: property.slug === slug };
    if (property.aliases?.includes(key)) return { property, canonical: false };
  }
  return null;
}

/** "2.5" bathrooms reads as "2.5 bathrooms"; 1 reads as "1 bathroom". */
export function plural(n: number, word: string) {
  return `${n} ${word}${n === 1 ? "" : "s"}`;
}
