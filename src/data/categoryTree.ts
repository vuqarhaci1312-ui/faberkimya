import type { Category } from "./types";

export type MenuCategory = Category & { key: string };

export type MenuGroup = {
  parent: MenuCategory;
  /**
   * Menyuda və ana səhifədəki kateqoriya sütununda görünən şəkil.
   * Dəyişmək üçün yeni faylı public/media/category-lines/ qovluğuna qoyub yolu burada yeniləyin.
   */
  image: string;
  children: MenuCategory[];
};

function item(slug: string, key: string): MenuCategory {
  return { slug, key, name: "", path: `/mehsullar/${slug}` };
}

export const categoryTree: MenuGroup[] = [
  {
    parent: item("pesekar-kimyevi", "menu.chemicals"),
    image: "/media/category-lines/temizlik.png",
    children: [
      item("ferdi-gigiyena", "menu.chemicals.personal"),
      item("sanitar-qovsaq", "menu.chemicals.washroom"),
      item("umumi-temizlik", "menu.chemicals.general"),
      item("camasirxana", "menu.chemicals.laundry"),
      item("hovuz-temizliyi", "menu.chemicals.pool"),
      item("qida-istehsali", "menu.chemicals.food"),
      item("aqro-heyvandarliq", "menu.chemicals.agro"),
    ],
  },
  {
    parent: item("pesekar-salfet", "menu.napkins"),
    image: "/media/category-lines/kagiz-gigiyena-mehsullari.png",
    children: [item("fabex", "menu.napkins.fabex")],
  },
  {
    parent: item("pesekar-avadanliq", "menu.equipment"),
    image: "/media/category-lines/temizlik-avadanligi.png",
    children: [
      item("uctemplast", "menu.equipment.uctemplast"),
      item("utp", "menu.equipment.utp"),
      item("rindo", "menu.equipment.rindo"),
    ],
  },
  {
    parent: item("pesekar-dispenser", "menu.dispensers"),
    image: "/media/category-lines/dispenserler.png",
    children: [
      item("rulopak", "menu.dispensers.rulopak"),
      item("vialli", "menu.dispensers.vialli"),
      item("seko", "menu.dispensers.seko"),
      item("gulsan", "menu.dispensers.gulsan"),
      item("ateker", "menu.dispensers.ateker"),
    ],
  },
];

export const menuKeyBySlug: Record<string, string> = Object.fromEntries(
  categoryTree.flatMap((group) => [group.parent, ...group.children].map((entry) => [entry.slug, entry.key])),
);

export function menuCategory(slug?: string) {
  if (!slug) return undefined;
  for (const group of categoryTree) {
    if (group.parent.slug === slug) return group.parent;
    const child = group.children.find((entry) => entry.slug === slug);
    if (child) return child;
  }
  return undefined;
}

export function groupForSlug(slug?: string) {
  if (!slug) return undefined;
  return categoryTree.find((group) => group.parent.slug === slug || group.children.some((child) => child.slug === slug));
}
