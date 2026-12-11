export interface EditorialSource {
  label: string;
  url: string;
}

export interface LicensedPhoto {
  src: string;
  alt: string;
  creator: string;
  sourceUrl: string;
  license: string;
  licenseUrl: string;
}

export interface CityEditorial {
  citySlug: string;
  kicker: string;
  intro: string;
  hero: LicensedPhoto;
}

export interface AttractionGuide {
  slug: string;
  citySlug: string;
  cityName: string;
  title: string;
  category: string;
  summary: string;
  overview: string[];
  highlights: string[];
  planningNote: string;
  photo?: LicensedPhoto;
  sources: EditorialSource[];
}

export interface FoodGuide {
  slug: string;
  citySlug: string;
  cityName: string;
  title: string;
  category: string;
  summary: string;
  story: string[];
  tryNote: string;
  photo?: LicensedPhoto;
  sources: EditorialSource[];
}

const CC_BY_SA_3 = "https://creativecommons.org/licenses/by-sa/3.0/";
const CC_BY_SA_4 = "https://creativecommons.org/licenses/by-sa/4.0/";

const photos = {
  brihadeeswarar: {
    src: "https://thumb.wikimedia.org/wikipedia/commons/thumb/2/20/Brihadeeswarar_Temple_view_1.JPG/960px-Brihadeeswarar_Temple_view_1.JPG",
    alt: "Brihadeeswarar Temple at Thanjavur",
    creator: "Mcasankar",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Brihadeeswarar_Temple_view_1.JPG",
    license: "CC BY-SA 3.0",
    licenseUrl: CC_BY_SA_3,
  },
  saraswathi: {
    src: "https://thumb.wikimedia.org/wikipedia/commons/thumb/7/77/Thanjavur_Maratha_Palace-Saraswathi_Mahal_Library-WUS02709.jpg/960px-Thanjavur_Maratha_Palace-Saraswathi_Mahal_Library-WUS02709.jpg",
    alt: "Saraswathi Mahal Library in the Thanjavur Maratha Palace complex",
    creator: "Rainer Halama",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Thanjavur_Maratha_Palace-Saraswathi_Mahal_Library-WUS02709.jpg",
    license: "CC BY-SA 4.0",
    licenseUrl: CC_BY_SA_4,
  },
  meenakshi: {
    src: "https://thumb.wikimedia.org/wikipedia/commons/thumb/c/c5/Meenakshi_Amman_Temple%2C_Madurai.jpg/960px-Meenakshi_Amman_Temple%2C_Madurai.jpg",
    alt: "Meenakshi Amman Temple in Madurai",
    creator: "DCSJ",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Meenakshi_Amman_Temple,_Madurai.jpg",
    license: "CC BY-SA 4.0",
    licenseUrl: CC_BY_SA_4,
  },
  nayak: {
    src: "https://thumb.wikimedia.org/wikipedia/commons/thumb/1/15/Thirumalai_Nayakar_Mahal%2CMadurai.jpg/960px-Thirumalai_Nayakar_Mahal%2CMadurai.jpg",
    alt: "Thirumalai Nayak Palace in Madurai",
    creator: "Senthiltsk",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Thirumalai_Nayakar_Mahal,Madurai.jpg",
    license: "CC BY-SA 4.0",
    licenseUrl: CC_BY_SA_4,
  },
  jigarthanda: {
    src: "https://upload.wikimedia.org/wikipedia/commons/thumb/0/02/Madurai_Jigarthanda.jpg/960px-Madurai_Jigarthanda.jpg",
    alt: "A glass of Madurai Jigarthanda",
    creator: "Srini297",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Madurai_Jigarthanda.jpg",
    license: "CC BY-SA 4.0",
    licenseUrl: CC_BY_SA_4,
  },
  nellaiappar: {
    src: "https://thumb.wikimedia.org/wikipedia/commons/thumb/9/9a/Nellaiappar_temple_tower.jpg/960px-Nellaiappar_temple_tower.jpg",
    alt: "Tower of Nellaiappar Temple in Tirunelveli",
    creator: "Theni.M.Subramani",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Nellaiappar_temple_tower.jpg",
    license: "CC BY-SA 3.0",
    licenseUrl: CC_BY_SA_3,
  },
  halwa: {
    src: "https://thumb.wikimedia.org/wikipedia/commons/thumb/0/04/Tirunelveli_halwa.jpg/960px-Tirunelveli_halwa.jpg",
    alt: "Traditional Tirunelveli halwa",
    creator: "Sriramlaxman",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Tirunelveli_halwa.jpg",
    license: "CC BY-SA 4.0",
    licenseUrl: CC_BY_SA_4,
  },
  doddabetta: {
    src: "https://thumb.wikimedia.org/wikipedia/commons/thumb/9/93/Doddabetta_peak.jpg/960px-Doddabetta_peak.jpg",
    alt: "View from Doddabetta Peak in the Nilgiris",
    creator: "Shafeequepgl",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Doddabetta_peak.jpg",
    license: "CC BY-SA 4.0",
    licenseUrl: CC_BY_SA_4,
  },
  botanical: {
    src: "https://thumb.wikimedia.org/wikipedia/commons/thumb/4/44/Ooty_Government_Botanical_garden.jpg/960px-Ooty_Government_Botanical_garden.jpg",
    alt: "Terraced flower beds at the Government Botanical Garden in Ooty",
    creator: "AmanDshutterbug",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Ooty_Government_Botanical_garden.jpg",
    license: "CC BY-SA 4.0",
    licenseUrl: CC_BY_SA_4,
  },
  railway: {
    src: "https://thumb.wikimedia.org/wikipedia/commons/thumb/7/72/Nilgiri_Mountain_Railway.jpg/960px-Nilgiri_Mountain_Railway.jpg",
    alt: "Nilgiri Mountain Railway crossing a bridge beside tea plantations",
    creator: "Nsmohan",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Nilgiri_Mountain_Railway.jpg",
    license: "CC BY-SA 4.0",
    licenseUrl: CC_BY_SA_4,
  },
} satisfies Record<string, LicensedPhoto>;

export const CITY_EDITORIALS: CityEditorial[] = [
  {
    citySlug: "thanjavur",
    kicker: "The Chola heartland",
    intro: "A city guide through monumental temple architecture, royal-era spaces, and a food tradition shaped by the Kaveri delta.",
    hero: photos.brihadeeswarar,
  },
  {
    citySlug: "madurai",
    kicker: "The city around the temple",
    intro: "Explore Madurai through its great temple complex, Nayak-era architecture, and food and drink traditions that are closely associated with the city.",
    hero: photos.meenakshi,
  },
  {
    citySlug: "tirunelveli",
    kicker: "Temples, river country and halwa",
    intro: "Discover Tirunelveli's temple heritage, then look beyond the city toward the Tamiraparani river landscape and the western foothills.",
    hero: photos.nellaiappar,
  },
  {
    citySlug: "ooty",
    kicker: "The Queen of the Nilgiris",
    intro: "A highland guide to wide Nilgiri views, botanical collections, and the heritage mountain railway linking the hills.",
    hero: photos.doddabetta,
  },
];

export const ATTRACTION_GUIDES: AttractionGuide[] = [
  {
    slug: "brihadeeswarar-temple",
    citySlug: "thanjavur",
    cityName: "Thanjavur",
    title: "Brihadeeswarar Temple",
    category: "Chola architecture",
    summary: "A monumental Chola-era temple and the defining landmark of Thanjavur.",
    overview: [
      "The Thanjavur district administration describes Brihadeeswarar Temple as a major example of Chola architecture. The complex is a natural starting point for understanding the city's historic identity.",
      "Look closely at the scale of the temple tower, the sculptural programme, and the relationship between the main shrine and the wider temple precinct. Allow time to explore respectfully and follow local visitor guidance.",
    ],
    highlights: [
      "Recognised by the district administration for its Chola architectural significance.",
      "A central landmark for a first-time heritage walk through Thanjavur.",
      "Pair the visit with the nearby palace and Saraswathi Mahal Library area.",
    ],
    planningNote: "Opening hours, entry requirements, dress guidance, and any photography restrictions can change. Confirm these with the temple or district administration before visiting.",
    photo: photos.brihadeeswarar,
    sources: [
      { label: "Thanjavur District — Big Brihadeeshwara Temple", url: "https://thanjavur.nic.in/tourist-place/big-brihadeeshwara-temple/" },
    ],
  },
  {
    slug: "thanjavur-palace",
    citySlug: "thanjavur",
    cityName: "Thanjavur",
    title: "Thanjavur Maratha Palace",
    category: "Royal history",
    summary: "A palace complex shaped by Nayak and Maratha-era history.",
    overview: [
      "The Thanjavur District administration dates the palace walls to the 14th century and describes the complex as having been built in parts by the Nayaks and the Marathas.",
      "The official district description highlights corridors, halls, decorated rooms, observation towers, stucco work, fresco-painted surfaces, an underground tunnel, and intricate carvings. Treat the palace as a complex of historic spaces rather than a single room or monument.",
    ],
    highlights: [
      "The district site places the palace about one kilometre from Brihadeeswarar Temple.",
      "Its fabric reflects more than one ruling period.",
      "The palace is a useful second stop on a Thanjavur heritage itinerary.",
    ],
    planningNote: "Access to individual areas and visitor arrangements may vary. Check current notices locally before planning a visit.",
    sources: [
      { label: "Thanjavur District — Thanjavur Palace", url: "https://thanjavur.nic.in/tourist-place/thanjavur-palace/" },
    ],
  },
  {
    slug: "saraswathi-mahal-library",
    citySlug: "thanjavur",
    cityName: "Thanjavur",
    title: "Saraswathi Mahal Library",
    category: "Manuscripts and learning",
    summary: "A historic library known for its rare manuscripts, books, maps, and paintings.",
    overview: [
      "The Thanjavur district administration describes Saraswathi Mahal as a collection developed under successive Nayak and Maratha rulers. Its holdings include manuscripts, books, maps, and paintings covering art, culture, and literature.",
      "The library became a public library in 1918. It offers a different perspective on the city: beyond temple architecture, Thanjavur is also a place of scholarship, preservation, and material culture.",
    ],
    highlights: [
      "Rare manuscript collections and historic printed works.",
      "Maps and paintings alongside literary and cultural material.",
      "A strong companion visit to the nearby palace precinct.",
    ],
    planningNote: "The district website publishes visitor timings and closure information, but those details should be rechecked before travel because public schedules can change.",
    photo: photos.saraswathi,
    sources: [
      { label: "Thanjavur District — Saraswathi Mahal Library", url: "https://thanjavur.nic.in/tourist-place/saraswathi-mahal-library/" },
    ],
  },
  {
    slug: "meenakshi-amman-temple",
    citySlug: "madurai",
    cityName: "Madurai",
    title: "Meenakshi Amman Temple",
    category: "Temple architecture",
    summary: "The twin Meenakshi–Sundareswarar temple complex around which Madurai's historic city has evolved.",
    overview: [
      "The Madurai district administration describes the Meenakshi–Sundareswarar complex as the pivot around which the city developed. It records the complex as covering about 65,000 square metres, with five major gateways and the celebrated Hall of a Thousand Pillars.",
      "For a first visit, focus on the scale of the precinct, its gateways, sculptural details, and the way the temple sits within the surrounding city. The district description notes contributions from successive dynasties.",
    ],
    highlights: [
      "A major architectural and cultural landmark in central Madurai.",
      "The Hall of a Thousand Pillars and sculpted stone pillars are notable features.",
      "A natural anchor for exploring the historic city on foot.",
    ],
    planningNote: "Check current temple notices for darshan arrangements, dress expectations, entry restrictions, and photography rules. This guide does not publish fixed opening hours.",
    photo: photos.meenakshi,
    sources: [
      { label: "Madurai District — Sri Meenakshi Sundareswarar Temple", url: "https://madurai.nic.in/tourist-place/sri-meenakshi-sundareswarar-temple/" },
    ],
  },
  {
    slug: "thirumalai-nayak-palace",
    citySlug: "madurai",
    cityName: "Madurai",
    title: "Thirumalai Nayak Palace",
    category: "Nayak-era architecture",
    summary: "A prominent palace landmark associated with the Nayak period in Madurai.",
    overview: [
      "Thirumalai Nayak Palace gives a second architectural perspective on Madurai beyond the temple complex. Its large interior spaces and ornamental details make it a useful stop for visitors interested in the city's later royal history.",
      "The palace is commonly paired with a visit to the Meenakshi temple area, but travellers should check the current visitor arrangements and whether any sections are temporarily closed.",
    ],
    highlights: [
      "A major historic building associated with the Nayak period.",
      "A useful complement to the Meenakshi temple visit.",
      "An architectural stop for travellers interested in royal-era Madurai.",
    ],
    planningNote: "Confirm current access, performances, photography rules, and visitor schedules with the local tourism or district authorities.",
    photo: photos.nayak,
    sources: [
      { label: "Madurai District — Tourist Places", url: "https://madurai.nic.in/tourist-places/" },
    ],
  },
  {
    slug: "nellaiappar-temple",
    citySlug: "tirunelveli",
    cityName: "Tirunelveli",
    title: "Nellaiappar Temple",
    category: "Temple heritage",
    summary: "A landmark temple in Tirunelveli Town dedicated to Nellaiappar and Gandhimathi Amman.",
    overview: [
      "Nellaiappar Temple is a principal heritage stop in Tirunelveli Town. The temple's official HR&CE listing identifies the presiding deities as Arulmigu Nellaiappar and Arultharum Gandhimathi Amman.",
      "Use this as the city-centre heritage anchor, then plan separate time for the river and waterfall landscapes outside the urban area.",
    ],
    highlights: [
      "Located in Tirunelveli Town.",
      "Dedicated to Nellaiappar and Gandhimathi Amman.",
      "A natural anchor for a walk through the city's temple heritage.",
    ],
    planningNote: "Check the temple's official visitor notices for current timings, festivals, access, and conduct requirements.",
    photo: photos.nellaiappar,
    sources: [
      { label: "Tamil Nadu HR&CE — Nellaiappar Temple", url: "https://hrce.tn.gov.in/" },
      { label: "Tamil Nadu Tourism — Nellaiappar Temple", url: "https://www.tamilnadutourism.com/attractions/temples/nellaiappar-temple-tirunelveli" },
    ],
  },
  {
    slug: "agastiyar-falls-papanasam",
    citySlug: "tirunelveli",
    cityName: "Tirunelveli",
    title: "Agastiyar Falls, Papanasam",
    category: "Day trip · Waterfall",
    summary: "A waterfall on the Tamiraparani, described by the district administration as 42 km west of Tirunelveli.",
    overview: [
      "The Tirunelveli District administration places Papanasam Falls, also called Agastiyar Falls, about 42 kilometres west of Tirunelveli on the Tamiraparani River.",
      "This is a regional excursion rather than a city-centre stop. Allow for road travel and check local conditions before setting out, especially during heavy rain or seasonal changes.",
    ],
    highlights: [
      "Official district distance reference: about 42 km west of Tirunelveli.",
      "Situated on the Tamiraparani River.",
      "A day-trip option for travellers exploring the western side of the district.",
    ],
    planningNote: "Water levels, access, bathing permissions, and road conditions are changeable. Follow district and local safety notices; do not enter restricted water areas.",
    sources: [
      { label: "Tirunelveli District — Famous Waterfalls", url: "https://tirunelveli.nic.in/famous-waterfalls/" },
    ],
  },
  {
    slug: "manimuthar-waterfalls",
    citySlug: "tirunelveli",
    cityName: "Tirunelveli",
    title: "Manimuthar Waterfalls",
    category: "Day trip · Waterfall",
    summary: "A waterfall above Manimuthar Dam, listed by the district administration about 35 km from Tirunelveli.",
    overview: [
      "The Tirunelveli District administration places Manimuthar Waterfalls about 35 kilometres from Tirunelveli city and describes it as a natural waterfall above Manimuthar Dam.",
      "Treat this as a separate regional outing from the city-centre attractions. Check current access and transport information before travelling.",
    ],
    highlights: [
      "Official district distance reference: about 35 km from Tirunelveli city.",
      "Located above Manimuthar Dam.",
      "Best planned as a dedicated excursion rather than an assumed nearby city stop.",
    ],
    planningNote: "Access, water conditions, and transport can change. Follow current district, forest, and local safety directions.",
    sources: [
      { label: "Tirunelveli District — Famous Waterfalls", url: "https://tirunelveli.nic.in/famous-waterfalls/" },
    ],
  },
  {
    slug: "doddabetta-peak",
    citySlug: "ooty",
    cityName: "Ooty",
    title: "Doddabetta Peak",
    category: "Mountain viewpoint",
    summary: "At 2,623 metres, Doddabetta is the highest peak in Tamil Nadu and around 10 km from Ooty bus stand.",
    overview: [
      "The Nilgiris District administration identifies Doddabetta as Tamil Nadu's highest peak, at 2,623 metres above mean sea level. Its official page places it about ten kilometres from Ooty bus stand.",
      "The viewpoint is a way to understand the wider Nilgiri landscape. Conditions at the summit can differ from town, so take layers and check local access information before heading up.",
    ],
    highlights: [
      "Height listed by the district: 2,623 metres above mean sea level.",
      "Around 10 km from Ooty bus stand according to the district page.",
      "A panoramic viewpoint within the Nilgiri Hills.",
    ],
    planningNote: "Visibility, weather, road access, and visitor facilities can vary. Recheck district notices before travel.",
    photo: photos.doddabetta,
    sources: [
      { label: "The Nilgiris District — Doddabetta", url: "https://nilgiris.nic.in/tourist-place/doddabetta-ooty/" },
    ],
  },
  {
    slug: "government-botanical-garden",
    citySlug: "ooty",
    cityName: "Ooty",
    title: "Government Botanical Garden",
    category: "Garden and plant collections",
    summary: "A 55-acre garden laid out in 1897, with lawns, rare trees, a fossil tree, and plant collections.",
    overview: [
      "The Nilgiris District administration says the Government Botanical Garden was laid out in 1897 and spreads across 55 acres. The district's description highlights rare tree species, a fossilised tree, lawns, an Italian-style garden, flowering plants, and a fern house.",
      "The district site also notes that a flower show and exhibition is held in May. Treat this as an annual programme note and confirm the dates for the year you plan to visit.",
    ],
    highlights: [
      "Established in 1897 according to the district administration.",
      "55-acre garden with varied plant collections.",
      "The district describes a fossilised tree estimated at 20 million years old.",
    ],
    planningNote: "Current entry arrangements, ticket prices, accessibility, and event dates should be confirmed with the garden or district administration.",
    photo: photos.botanical,
    sources: [
      { label: "The Nilgiris District — Botanical Garden", url: "https://nilgiris.nic.in/tourist-place/botanical-garden/" },
    ],
  },
  {
    slug: "nilgiri-mountain-railway",
    citySlug: "ooty",
    cityName: "Ooty",
    title: "Nilgiri Mountain Railway",
    category: "Heritage railway",
    summary: "A UNESCO-inscribed mountain railway linking the Nilgiri hills with a distinctive engineering story.",
    overview: [
      "UNESCO's Mountain Railways of India entry includes the Nilgiri Mountain Railway. UNESCO describes it as a metre-gauge single-track railway in Tamil Nadu, with construction completed in 1908 after work began in 1891.",
      "The railway is a transport experience as well as a heritage attraction. It is not a walk-in viewpoint: check the railway's official timetable, ticket availability, station arrangements, and current service notices before planning a ride.",
    ],
    highlights: [
      "Part of UNESCO's Mountain Railways of India World Heritage property.",
      "UNESCO records the Nilgiri line as approximately 46 km long.",
      "Construction was completed in 1908.",
    ],
    planningNote: "Train services and seats are subject to railway operations. Verify current timings and availability through Indian Railways before travel.",
    photo: photos.railway,
    sources: [
      { label: "UNESCO — Mountain Railways of India", url: "https://whc.unesco.org/en/list/944/" },
    ],
  },
];

export const FOOD_GUIDES: FoodGuide[] = [
  {
    slug: "thavala-adai",
    citySlug: "thanjavur",
    cityName: "Thanjavur",
    title: "Thavala Adai",
    category: "Traditional savoury",
    summary: "A rice-and-lentil preparation that Incredible India identifies with Thanjavur.",
    story: [
      "Incredible India's Thanjavur food guide describes Thavala Adai as a snack or light-dinner dish made with rice and lentils. The guide says it is traditionally cooked with a crisp exterior and softer centre.",
      "The same source mentions coconut chutney, tomato gothsu, or eggplant gothsu as accompaniments. Recipes vary between households, so treat this as a regional introduction rather than one fixed recipe.",
    ],
    tryNote: "Look for it in local traditional-food menus. WalkAbout does not currently verify individual restaurants, their opening hours, or whether a dish is available on a particular day.",
    sources: [
      { label: "Incredible India — Thanjavur Food and Cuisine", url: "https://www.prod.incredibleindia.gov.in/content/incredible-india-v2/en/destinations/thanjavur/food-and-cuisine.html" },
    ],
  },
  {
    slug: "jigarthanda",
    citySlug: "madurai",
    cityName: "Madurai",
    title: "Jigarthanda",
    category: "Cold dessert drink",
    summary: "A chilled Madurai speciality that Incredible India describes as a famous local dessert beverage.",
    story: [
      "Incredible India describes Jigarthanda as a cold beverage associated with Madurai. Its guide lists milk, almond gum, sarsaparilla root syrup, sugar, and ice cream among its ingredients.",
      "The name is often translated as 'cool liver'. The drink is commonly presented as a refreshing summer treat, but individual shops use their own proportions and variations.",
    ],
    tryNote: "Explore local shops and ask about their house version. This page does not rank vendors or claim that any specific shop is open or currently serving it.",
    photo: photos.jigarthanda,
    sources: [
      { label: "Incredible India — Madurai Food and Cuisine", url: "https://www.prod.incredibleindia.gov.in/content/incredible-india-v2/en/destinations/madurai/food-and-cuisine.html" },
    ],
  },
  {
    slug: "kari-dosai",
    citySlug: "madurai",
    cityName: "Madurai",
    title: "Kari Dosai",
    category: "Savoury dosa",
    summary: "A layered dosa preparation topped with egg and spiced minced mutton, as described by Incredible India.",
    story: [
      "Incredible India's Madurai food guide describes Kari Dosai as a thick dosa with an egg layer and a topping of spiced minced mutton. It credits the recipe to the Konar community.",
      "Because the topping described by the source contains mutton, this is a non-vegetarian dish. Menus and recipes vary between establishments.",
    ],
    tryNote: "Ask the restaurant about ingredients, preparation, and cross-contact if you have dietary requirements. WalkAbout has not verified particular outlets or their menus.",
    sources: [
      { label: "Incredible India — Madurai Food and Cuisine", url: "https://www.prod.incredibleindia.gov.in/content/incredible-india-v2/en/destinations/madurai/food-and-cuisine.html" },
    ],
  },
  {
    slug: "tirunelveli-halwa",
    citySlug: "tirunelveli",
    cityName: "Tirunelveli",
    title: "Tirunelveli Halwa",
    category: "Regional sweet",
    summary: "A well-known sweet associated with Tirunelveli's local food identity.",
    story: [
      "Tirunelveli Halwa is a signature food association for the city and appears in the local image and food record used for this guide. This entry introduces the sweet as a regional discovery rather than claiming a single definitive origin story or recipe.",
      "Ingredients, texture, and preparation differ between makers. WalkAbout will expand this entry with named producers only when their identity and current details can be verified.",
    ],
    tryNote: "Treat this as a prompt to explore local sweet shops. No specific shop, price, opening time, or product availability is being advertised or confirmed here.",
    photo: photos.halwa,
    sources: [
      { label: "Wikimedia Commons — Tirunelveli halwa photograph", url: "https://commons.wikimedia.org/wiki/File:Tirunelveli_halwa.jpg" },
    ],
  },
  {
    slug: "ooty-varkey",
    citySlug: "ooty",
    cityName: "Ooty",
    title: "Ooty Varkey",
    category: "GI-registered baked snack",
    summary: "A regional baked snack whose Geographical Indication registration is recorded by Intellectual Property India.",
    story: [
      "Intellectual Property India's Geographical Indications register lists Ooty Varkey as a registered foodstuff under application number 529. The register names the Ooty Varkey Producers Welfare Association as applicant and records the certificate date as 31 March 2023.",
      "That registration is a useful point of provenance. Individual products and recipes may vary, so a GI listing should not be taken as proof that every packet or seller is an authorised producer.",
    ],
    tryNote: "Look for clear producer and GI information on packaging, and buy from a source that can explain its provenance. WalkAbout does not currently list verified stockists.",
    sources: [
      { label: "Intellectual Property India — GI Application 529: Ooty Varkey", url: "https://search.ipindia.gov.in/GIRPublicSearch/Application/Details/529" },
    ],
  },
];

export function getCityEditorial(citySlug: string): CityEditorial | undefined {
  return CITY_EDITORIALS.find((city) => city.citySlug === citySlug);
}

export function getAttractionsForCity(citySlug: string): AttractionGuide[] {
  return ATTRACTION_GUIDES.filter((item) => item.citySlug === citySlug);
}

export function getFoodForCity(citySlug: string): FoodGuide[] {
  return FOOD_GUIDES.filter((item) => item.citySlug === citySlug);
}
