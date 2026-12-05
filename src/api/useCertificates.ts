import { useEffect, useState } from "react";
import { fetchCertificates, type Certificate } from "./client";

/** Sertifikat siyahısı: yüklənənə qədər null, xəta və ya boş siyahıda []. */
export function useCertificates(): Certificate[] | null {
  const [items, setItems] = useState<Certificate[] | null>(null);
  useEffect(() => {
    let alive = true;
    fetchCertificates()
      .then((data) => alive && setItems(data.items))
      .catch(() => alive && setItems([]));
    return () => {
      alive = false;
    };
  }, []);
  return items;
}
