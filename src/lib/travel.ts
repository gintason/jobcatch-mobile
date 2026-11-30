/**
 * Flights (Aviasales) and hotels (Klook) through our Travelpayouts affiliate links.
 *
 * Until TP_MARKER is filled in, searches open the plain affiliate short links (commission is
 * tracked, but the traveller re-enters the route on Aviasales). Once the marker is set, the
 * chosen route, dates and passengers are carried straight into the Aviasales results page.
 */
export const AVIASALES_LINK = "https://aviasales.tpx.gr/hSkuT0UR";
export const KLOOK_LINK = "https://klook.tpx.gr/9aRSpVy3";
/** Travelpayouts partner marker (numbers only, from the Travelpayouts dashboard). */
export const TP_MARKER = "";

export interface Airport { code: string; city: string; name: string; country: string; local: boolean }

const ng = (code: string, city: string, name: string): Airport => ({ code, city, name, country: "Nigeria", local: true });
const intl = (code: string, city: string, name: string, country: string): Airport => ({ code, city, name, country, local: false });

export const AIRPORTS: Airport[] = [
  ng("LOS", "Lagos", "Murtala Muhammed"), ng("ABV", "Abuja", "Nnamdi Azikiwe"), ng("PHC", "Port Harcourt", "Port Harcourt Intl"),
  ng("KAN", "Kano", "Mallam Aminu Kano"), ng("ENU", "Enugu", "Akanu Ibiam"), ng("QOW", "Owerri", "Sam Mbakwe"),
  ng("BNI", "Benin City", "Benin Airport"), ng("CBQ", "Calabar", "Margaret Ekpo"), ng("QUO", "Uyo", "Victor Attah"),
  ng("ABB", "Asaba", "Asaba Intl"), ng("QRW", "Warri", "Osubi Airport"), ng("IBA", "Ibadan", "Ibadan Airport"),
  ng("ILR", "Ilorin", "Ilorin Intl"), ng("AKR", "Akure", "Akure Airport"), ng("KAD", "Kaduna", "Kaduna Intl"),
  ng("JOS", "Jos", "Yakubu Gowon"), ng("YOL", "Yola", "Yola Airport"), ng("MIU", "Maiduguri", "Maiduguri Intl"),
  ng("SKO", "Sokoto", "Sadiq Abubakar III"), ng("BCU", "Bauchi", "Sir Abubakar Tafawa Balewa"), ng("GMO", "Gombe", "Gombe Lawanti"),
  ng("DKA", "Katsina", "Umaru Musa Yar'Adua"), ng("MXJ", "Minna", "Minna Airport"), ng("MDI", "Makurdi", "Makurdi Airport"),
  intl("ACC", "Accra", "Kotoka Intl", "Ghana"), intl("LFW", "Lomé", "Gnassingbé Eyadéma", "Togo"), intl("COO", "Cotonou", "Cadjehoun", "Benin"),
  intl("ABJ", "Abidjan", "Félix-Houphouët-Boigny", "Côte d'Ivoire"), intl("DSS", "Dakar", "Blaise Diagne", "Senegal"),
  intl("DLA", "Douala", "Douala Intl", "Cameroon"), intl("NBO", "Nairobi", "Jomo Kenyatta", "Kenya"), intl("ADD", "Addis Ababa", "Bole Intl", "Ethiopia"),
  intl("KGL", "Kigali", "Kigali Intl", "Rwanda"), intl("JNB", "Johannesburg", "O. R. Tambo", "South Africa"), intl("CPT", "Cape Town", "Cape Town Intl", "South Africa"),
  intl("CAI", "Cairo", "Cairo Intl", "Egypt"), intl("CMN", "Casablanca", "Mohammed V", "Morocco"),
  intl("DXB", "Dubai", "Dubai Intl", "UAE"), intl("AUH", "Abu Dhabi", "Zayed Intl", "UAE"), intl("DOH", "Doha", "Hamad Intl", "Qatar"),
  intl("JED", "Jeddah", "King Abdulaziz", "Saudi Arabia"), intl("MED", "Medina", "Prince Mohammad bin Abdulaziz", "Saudi Arabia"),
  intl("RUH", "Riyadh", "King Khalid", "Saudi Arabia"), intl("IST", "Istanbul", "Istanbul Airport", "Türkiye"),
  intl("LHR", "London", "Heathrow", "United Kingdom"), intl("LGW", "London", "Gatwick", "United Kingdom"), intl("MAN", "Manchester", "Manchester Airport", "United Kingdom"),
  intl("CDG", "Paris", "Charles de Gaulle", "France"), intl("AMS", "Amsterdam", "Schiphol", "Netherlands"), intl("FRA", "Frankfurt", "Frankfurt Airport", "Germany"),
  intl("BRU", "Brussels", "Brussels Airport", "Belgium"), intl("DUB", "Dublin", "Dublin Airport", "Ireland"), intl("MAD", "Madrid", "Barajas", "Spain"),
  intl("FCO", "Rome", "Fiumicino", "Italy"), intl("ZRH", "Zurich", "Zurich Airport", "Switzerland"),
  intl("JFK", "New York", "John F. Kennedy", "United States"), intl("IAD", "Washington DC", "Dulles Intl", "United States"),
  intl("ATL", "Atlanta", "Hartsfield–Jackson", "United States"), intl("IAH", "Houston", "George Bush Intercontinental", "United States"),
  intl("YYZ", "Toronto", "Pearson Intl", "Canada"), intl("YUL", "Montreal", "Trudeau Intl", "Canada"),
  intl("PEK", "Beijing", "Capital Intl", "China"), intl("PVG", "Shanghai", "Pudong Intl", "China"), intl("CAN", "Guangzhou", "Baiyun Intl", "China"),
  intl("HKG", "Hong Kong", "Hong Kong Intl", "Hong Kong"), intl("DEL", "New Delhi", "Indira Gandhi Intl", "India"), intl("BOM", "Mumbai", "Chhatrapati Shivaji", "India"),
  intl("SIN", "Singapore", "Changi", "Singapore"), intl("KUL", "Kuala Lumpur", "KLIA", "Malaysia"), intl("BKK", "Bangkok", "Suvarnabhumi", "Thailand"),
];

export const airport = (code: string) => AIRPORTS.find((a) => a.code === code);
export const airportLabel = (a: Airport) => `${a.city} (${a.code})`;

export type TripScope = "local" | "international";
export type TripType = "oneway" | "return";

export interface FlightSearch {
  from: string; to: string; depart: string; ret?: string;   // dates as YYYY-MM-DD
  adults: number; children: number; infants: number;
}

const ddmm = (iso: string) => `${iso.slice(8, 10)}${iso.slice(5, 7)}`;

/** Aviasales results path, e.g. LOS0512ABV1 (one-way, 1 adult) or LOS0512ABV20121 (return 20 Dec). */
export function aviasalesPath(s: FlightSearch) {
  const pax = `${s.adults}${s.children || s.infants ? `${s.children}${s.infants ? s.infants : ""}` : ""}`;
  return `${s.from}${ddmm(s.depart)}${s.to}${s.ret ? ddmm(s.ret) : ""}${pax}`;
}

/** Where to send the traveller: the affiliate deep link when the marker is known, else the affiliate short link. */
export function flightUrl(s: FlightSearch) {
  if (!TP_MARKER) return AVIASALES_LINK;
  return `https://www.aviasales.com/search/${aviasalesPath(s)}?marker=${TP_MARKER}`;
}

export function hotelUrl() { return KLOOK_LINK; }

/** Local-date helpers (avoid UTC shifts from toISOString). */
export const isoDate = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
export const parseIso = (s: string) => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d); };
export const addDays = (d: Date, n: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
export const prettyDate = (s: string) => parseIso(s).toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short", year: "numeric" });

/** Popular destinations shown as quick picks. */
export const POPULAR_LOCAL = [["LOS", "ABV"], ["ABV", "LOS"], ["LOS", "PHC"], ["LOS", "ENU"], ["ABV", "KAN"], ["LOS", "QOW"]] as const;
export const POPULAR_INTL = [["LOS", "ACC"], ["LOS", "DXB"], ["LOS", "LHR"], ["ABV", "IST"], ["LOS", "JFK"], ["LOS", "JNB"]] as const;
export const HOTEL_CITIES = ["Lagos", "Abuja", "Port Harcourt", "Accra", "Dubai", "London", "Istanbul", "Nairobi", "Cairo", "Paris"];
