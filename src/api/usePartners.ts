import { useEffect, useState } from "react";
import { fetchPartners, type Partner } from "./client";

/** Partnyor siyahısı: yüklənənə qədər null, xəta və ya boş siyahıda []. */
export function usePartners(): Partner[] | null {
  const [items, setItems] = useState<Partner[] | null>(null);
  useEffect(() => {
    let alive = true;
    fetchPartners()
      .then((data) => alive && setItems(data.items))
      .catch(() => alive && setItems([]));
    return () => {
      alive = false;
    };
  }, []);
  return items;
}
