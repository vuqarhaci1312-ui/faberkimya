import { useEffect, useState } from "react";
import { fetchCatalogs } from "../api/client";
import { Breadcrumb } from "../components/Breadcrumb";
import { useI18n } from "../i18n/I18nProvider";
import { useLang, useLangPath } from "../i18n/langPath";
import styles from "./Catalogs.module.css";

export type CatalogItem = {
  slug: string;
  title: string;
  subtitle: string;
  cover: string | null;
  file: string | null;
};

export function CatalogsPage() {
  const lang = useLang();
  const path = useLangPath();
  const { t } = useI18n();
  const [items, setItems] = useState<CatalogItem[] | null>(null);

  useEffect(() => {
    let active = true;
    fetchCatalogs(lang)
      .then((data) => {
        if (active) setItems(data.items as CatalogItem[]);
      })
      .catch(() => {
        if (active) setItems([]);
      });
    return () => {
      active = false;
    };
  }, [lang]);

  return (
    <div className={`wrap ${styles.page}`}>
      <Breadcrumb items={[{ label: t("nav.home", "Ana səhifə"), to: path("/") }, { label: t("catalogs.title", "Kataloqlar") }]} />
      <h1 className="h1">{t("catalogs.title", "Kataloqlar")}</h1>
      <p className={styles.intro}>{t("catalog.intro")}</p>

      {items === null ? null : items.length === 0 ? (
        <p className={styles.empty}>{t("catalogs.empty")}</p>
      ) : (
        <ul className={styles.grid}>
          {items.map((item) => (
            <li key={item.slug} className={styles.item}>
              <article className={styles.card}>
                <div className={styles.cover}>
                  {item.cover ? <img src={item.cover} alt="" loading="lazy" decoding="async" /> : null}
                </div>
                <div className={styles.body}>
                  <h2 className={styles.cardTitle}>{item.title}</h2>
                  {item.subtitle ? <p className={styles.cardLead}>{item.subtitle}</p> : null}
                  {item.file ? (
                    <a className={styles.cta} href={item.file} target="_blank" rel="noopener noreferrer">
                      {t("catalog.view")}
                    </a>
                  ) : null}
                </div>
              </article>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
