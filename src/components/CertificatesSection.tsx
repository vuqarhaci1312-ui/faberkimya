import { useCallback, useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import { Link } from "react-router-dom";
import { useCertificates } from "../api/useCertificates";
import { useLangPath } from "../i18n/langPath";
import styles from "./CertificatesSection.module.css";

const AUTOPLAY_MS = 4500;

// Ekranda eyni anda neçə kart göründüyünə görə slider-in dayanma nöqtələri (nöqtə sayı)
function measure(track: HTMLDivElement) {
  const cards = Array.from(track.children) as HTMLElement[];
  if (cards.length < 2) return { step: 0, pages: 1 };
  const gap = parseFloat(getComputedStyle(track).columnGap || "0") || 0;
  const step = cards[1].offsetLeft - cards[0].offsetLeft;
  const perView = Math.max(1, Math.round((track.clientWidth + gap) / step));
  return { step, pages: Math.max(1, cards.length - perView + 1) };
}

export function CertificatesSection() {
  const path = useLangPath();
  const items = useCertificates();
  const hasItems = (items?.length ?? 0) > 0;
  const trackRef = useRef<HTMLDivElement>(null);
  const [pages, setPages] = useState(1);
  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [dragging, setDragging] = useState(false);
  const dragRef = useRef<{ startX: number; startScroll: number } | null>(null);

  const update = useCallback(() => {
    const track = trackRef.current;
    if (!track) return;
    const { step, pages: count } = measure(track);
    setPages(count);
    if (step > 0) {
      setActiveIndex(Math.min(count - 1, Math.max(0, Math.round(track.scrollLeft / step))));
    }
  }, []);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    update();
    track.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      track.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [update, hasItems]);

  // Avtomatik irəliləmə: son nöqtədən sonra əvvələ qayıdır
  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (paused || dragging || reduced) return;
    const timer = window.setInterval(() => {
      const track = trackRef.current;
      if (!track) return;
      const { step, pages: count } = measure(track);
      if (step <= 0) return;
      const current = Math.min(count - 1, Math.round(track.scrollLeft / step));
      const next = current >= count - 1 ? 0 : current + 1;
      track.scrollTo({ left: next * step, behavior: "smooth" });
    }, AUTOPLAY_MS);
    return () => window.clearInterval(timer);
  }, [paused, dragging, pages, hasItems]);

  function goTo(index: number) {
    const track = trackRef.current;
    if (!track) return;
    const { step } = measure(track);
    track.scrollTo({ left: index * step, behavior: "smooth" });
  }

  // Mausla sürükləmə (touch cihazlarda native scroll işləyir)
  function onPointerDown(event: ReactPointerEvent<HTMLDivElement>) {
    if (event.pointerType !== "mouse" || !trackRef.current) return;
    dragRef.current = { startX: event.clientX, startScroll: trackRef.current.scrollLeft };
    setDragging(true);
  }

  function onPointerMove(event: ReactPointerEvent<HTMLDivElement>) {
    const drag = dragRef.current;
    const track = trackRef.current;
    if (!drag || !track) return;
    track.scrollLeft = drag.startScroll - (event.clientX - drag.startX);
  }

  function endDrag() {
    const track = trackRef.current;
    const wasDragging = dragRef.current !== null;
    dragRef.current = null;
    setDragging(false);
    if (!wasDragging || !track) return;
    const { step, pages: count } = measure(track);
    if (step <= 0) return;
    const nearest = Math.min(count - 1, Math.max(0, Math.round(track.scrollLeft / step)));
    goTo(nearest);
  }

  if (!hasItems || !items) return null;

  return (
    <section className={styles.section} aria-labelledby="home-certificates-heading">
      <div className={styles.inner}>
        <header className={styles.toolbar}>
          <h2 id="home-certificates-heading" className={styles.heading}>
            Sertifikatlarımız
          </h2>
          <Link to={path("/sertifikatlar")} className={styles.viewAll}>
            Hamısına bax <span aria-hidden="true">→</span>
          </Link>
        </header>

        <div
          className={styles.viewport}
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
          onFocus={() => setPaused(true)}
          onBlur={() => setPaused(false)}
        >
          <div
            ref={trackRef}
            className={`${styles.track} ${dragging ? styles.trackDragging : ""}`}
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={endDrag}
            onPointerLeave={endDrag}
            onPointerCancel={endDrag}
            onDragStart={(event) => event.preventDefault()}
          >
            {items.map((certificate, index) => (
              <figure key={certificate.id} className={styles.slide}>
                <img
                  src={certificate.image}
                  alt={certificate.title}
                  width={certificate.width}
                  height={certificate.height}
                  loading={index < 4 ? "eager" : "lazy"}
                  decoding="async"
                  draggable={false}
                />
              </figure>
            ))}
          </div>
        </div>

        {pages > 1 ? (
          <div className={styles.dots} role="tablist" aria-label="Sertifikat slaydları">
            {Array.from({ length: pages }, (_, index) => (
              <button
                key={index}
                type="button"
                role="tab"
                aria-selected={index === activeIndex}
                aria-label={`Slayd ${index + 1} / ${pages}`}
                className={index === activeIndex ? styles.dotOn : styles.dot}
                onClick={() => goTo(index)}
              />
            ))}
          </div>
        ) : null}
      </div>
    </section>
  );
}
