import { Link } from "react-router-dom";
import { useI18n } from "../i18n/I18nProvider";
import { useLangPath } from "../i18n/langPath";
import styles from "./About.module.css";

export function AboutPage() {
  const { t } = useI18n();
  const path = useLangPath();
  // Bütün mətn bir sahədədir; abzaslar boş sətirlə ayrılır.
  const paragraphs = t("about.page", "").split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);

  return (
    <div className={styles.page}>
      <nav className={styles.crumbs} aria-label={t("nav.company")}>
        <Link to={path("/")}>{t("nav.home")}</Link>
        <span aria-hidden="true"> &gt; </span>
        <span>{t("nav.company")}</span>
      </nav>
      <h1>{t("nav.company")}</h1>
      {paragraphs.map((text, index) => (
        <p key={index} className={index === 0 ? styles.lead : styles.body}>{text}</p>
      ))}
    </div>
  );
}
