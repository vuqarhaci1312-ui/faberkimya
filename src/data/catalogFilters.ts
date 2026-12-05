import { categoryTree } from "./categoryTree";

export function filterParentGroups() {
  return categoryTree.map((group) => group.parent);
}

export function filterSubcategories(parentSlug: string) {
  return categoryTree.find((group) => group.parent.slug === parentSlug)?.children ?? [];
}
