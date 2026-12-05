import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useCertificates } from "../api/useCertificates";
import { useI18n } from "../i18n/I18nProvider";
import { useLangPath } from "../i18n/langPath";
import styles from "./Certificates.module.css";

export function CertificatesPage() {
  const { t } = useI18n();
  const path = useLangPath();
  const certificates = useCertificates() ?? [];
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const isOpen = openIndex !== null;

  useEffect(() => {
    if (!isOpen) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") setOpenIndex(null);
      if (event.key === "ArrowRight") setOpenIndex((i) => (i === null ? i : (i + 1) % certificates.length));
      if (event.key === "ArrowLeft") setOpenIndex((i) => (i === null ? i : (i - 1 + certificates.length) % certificates.length));
    }
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
    };
  }, [isOpen]);

  const current = openIndex !== null ? certificates[openIndex] : null;

  return (
    <div className={styles.page}>
      <nav className={styles.crumbs} aria-label="Naviqasiya">
        <Link to={path("/")}>{t("nav.home")}</Link>
        <span aria-hidden="true"> &gt; </span>
        <span>{t("nav.certificates", "Sertifikatlar")}</span>
      </nav>
      <h1 className={styles.title}>{t("nav.certificates", "Sertifikatlar")}</h1>
      <ul className={styles.grid}>
        {certificates.map((certificate, index) => (
          <li key={certificate.id}>
            <button
              type="button"
              className={styles.card}
              onClick={() => setOpenIndex(index)}
              aria-label={`${certificate.title} — böyüt`}
            >
              <img
                src={certificate.image}
                alt=""
                width={certificate.width}
                height={certificate.height}
                loading="lazy"
                decoding="async"
              />
            </button>
          </li>
        ))}
      </ul>

      {current ? (
        <div className={styles.lightbox} role="dialog" aria-modal="true" aria-label={current.title} onClick={() => setOpenIndex(null)}>
          <div className={styles.lightboxInner} onClick={(event) => event.stopPropagation()}>
            <button type="button" className={styles.lightboxClose} aria-label="Bağla" onClick={() => setOpenIndex(null)}>
              ×
            </button>
            <button
              type="button"
              className={`${styles.lightboxNav} ${styles.lightboxPrev}`}
              aria-label="Əvvəlki sertifikat"
              onClick={() => setOpenIndex((openIndex! - 1 + certificates.length) % certificates.length)}
            >
              ‹
            </button>
            <figure className={styles.lightboxFigure}>
              <img src={current.image} alt={current.title} width={current.width} height={current.height} />
              <figcaption>{current.title}</figcaption>
            </figure>
            <button
              type="button"
              className={`${styles.lightboxNav} ${styles.lightboxNext}`}
              aria-label="Növbəti sertifikat"
              onClick={() => setOpenIndex((openIndex! + 1) % certificates.length)}
            >
              ›
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
