import iconFiles from "./vikan-icons.json";

/** Vikan menu icons (category + application) matched to Faberkimya product groups. */
export const menuIconBySlug: Record<string, string> = {
  "mətbəx": "Food Service, Restaurants, & Kitchens",
  "yuma": "Wet Cleaning",
  "yuyucu-v-dezinfeksiya": "Clean in Place (CIP)",
  "dezinfeksiya": "Hospitals & Office Buildings",
  "qida-s-nayesi-mu-ssis-l-rind-gigiyena-qaydalar": "Food Handling",
  "sas-yuyucu-vasitlr": "Wet Cleaning",
  "lav-yuyucu-vasitlr": "Detail Cleaning",
  "lkaparan-v-aardc-vasitlr": "Dry Cleaning",
  "axs-sthlr-qulluq": "Windows & Glossy Surfaces",
  "dm-n-qulluq": "Floors & Walls",
  "xala-tmizlm": "Brushes",
  "xsusi-vasitlr": "Hard-to-Reach Areas",
  "hamam-otann-gigiyenas": "Restrooms & Toilets",
  "tmizlik-arabalar": "Mobile Cleaning Station",
  "tək-istifadəlik-məhsullar": "Spill & Hazard Response",
  "kagiz-məhsullari": "Waste Handling",
  "dispenserlər": "Wall Brackets",
  "hovuza-qulluq": "Water Guns & Hoses",
  "vanna-otagi": "Tubs & Undercarriages",
  "ferdi-gigiyena": "Garments",
  "sanitar-qovsaq": "Restrooms & Toilets",
  "umumi-temizlik": "Floors & Walls",
  "camasirxana": "Wet Cleaning",
  "hovuz-temizliyi": "Water Guns & Hoses",
  "qida-istehsali": "Food Handling",
  "aqro-heyvandarliq": "Shovels, Fork & Rake",
  "fabex": "Microfiber Mops & Cloths",
  "uctemplast": "Brooms, Deck & Wall Scrubs",
  "utp": "Mobile Cleaning Station",
  "rindo": "Brushes",
  "rulopak": "Wall Brackets",
  "vialli": "Buckets",
  "seko": "Couplings",
  "gulsan": "Squeegees",
  "ateker": "Handles",
};
const fileByName = new Map(iconFiles.map((icon) => [icon.name, icon.file]));
const fallbackIcon = iconFiles[0]?.file ?? "";

/** Alt kateqoriyalar üçün Tabler ikonları: public/media/menu-icons/<slug>.svg (siyahı həmin qovluqdakı README-dədir). */
const menuIconSvgSlugs = new Set([
  "ferdi-gigiyena", "sanitar-qovsaq", "umumi-temizlik", "camasirxana", "hovuz-temizliyi", "qida-istehsali", "aqro-heyvandarliq",
]);

/** Brend adları olan alt kateqoriyalar: ikon göstərilmir (loqo əlavə olunarsa burada qeyd edin). */
const brandSlugs = new Set(["fabex", "uctemplast", "utp", "rindo", "rulopak", "vialli", "seko", "gulsan", "ateker"]);

/** Menyu ikonunun faylı: əvvəl menu-icons, yoxdursa köhnə Vikan dəsti. */
export function menuIconFile(slug: string) {
  if (brandSlugs.has(slug)) return "";
  if (menuIconSvgSlugs.has(slug)) return `/media/menu-icons/${slug}.svg`;
  const name = menuIconBySlug[slug];
  return (name && fileByName.get(name)) || fallbackIcon;
}
