import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { company } from "../data/catalog";
import { SUPPORTED_LANGS, type Lang } from "../i18n/I18nProvider";
import { useI18n } from "../i18n/I18nProvider";
import { categoryTitleKey } from "../i18n/categoryKeys";
import { stripLangPrefix, useLang, useLangPath } from "../i18n/langPath";
import { categoryTree } from "../data/categoryTree";
import { menuIconFile } from "../data/menuIcons";
import styles from "./Header.module.css";

const groups = categoryTree.map((group) => ({
  key: group.parent.key,
  slug: group.parent.slug,
  image: group.image,
  items: group.children,
}));

const iconForSlug = menuIconFile;

export function Header() {
  const location = useLocation();
  const navigate = useNavigate();
  const path = useLangPath();
  const lang = useLang();
  const { t, categoryName } = useI18n();
  const [menu, setMenu] = useState<"mobile" | null>(null);
  const [mobileScreen, setMobileScreen] = useState<"main" | "groups" | "items">("main");
  const [mobileGroup, setMobileGroup] = useState<(typeof groups)[number] | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [langsOpen, setLangsOpen] = useState(false);
  const langMenuRef = useRef<HTMLDivElement>(null);
  const [query, setQuery] = useState("");
  const searchId = useId();
  const searchRef = useRef<HTMLFormElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setMenu(null);
    setSearchOpen(false);
    setQuery("");
    setLangsOpen(false);
    setMobileScreen("main");
    setMobileGroup(null);
  }, [location.pathname, location.search]);

  function openMobileMenu() {
    setMobileScreen("main");
    setMobileGroup(null);
    setMenu("mobile");
  }

  function closeMobileMenu() {
    setMenu(null);
    setMobileScreen("main");
    setMobileGroup(null);
  }

  function goMobileBack() {
    if (mobileScreen === "items") {
      setMobileScreen("groups");
      setMobileGroup(null);
      return;
    }
    setMobileScreen("main");
  }

  useEffect(() => {
    if (menu !== "mobile") return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [menu]);

  useEffect(() => {
    if (!searchOpen) return;
    const onPointer = (event: MouseEvent) => {
      if (!searchRef.current?.contains(event.target as Node) && !query.trim()) setSearchOpen(false);
    };
    document.addEventListener("mousedown", onPointer);
    return () => document.removeEventListener("mousedown", onPointer);
  }, [searchOpen, query]);

  function openSearch() {
    setSearchOpen(true);
    window.setTimeout(() => searchInputRef.current?.focus(), 60);
  }

  useEffect(() => {
    if (!langsOpen) return;
    const onPointer = (event: MouseEvent) => {
      if (!langMenuRef.current?.contains(event.target as Node)) setLangsOpen(false);
    };
    document.addEventListener("mousedown", onPointer);
    return () => document.removeEventListener("mousedown", onPointer);
  }, [langsOpen]);

  function chooseLang(next: Lang) {
    const rest = stripLangPrefix(location.pathname);
    navigate(`/${next}${rest === "/" ? "" : rest}${location.search}${location.hash}`);
    setLangsOpen(false);
  }

  function labelFor(slug: string, key?: string) {
    const translated = key ? t(key) : "";
    if (translated) return translated;
    const fromApi = categoryName(slug, "");
    if (fromApi) return fromApi;
    const fallbackKey = categoryTitleKey[slug];
    return fallbackKey ? t(fallbackKey) : "";
  }

  function submitSearch(event: FormEvent) {
    event.preventDefault();
    const q = query.trim();
    if (!q) return;
    navigate(`${path("/axtaris")}?q=${encodeURIComponent(q)}`);
  }

  return (
    <header className={`${styles.header} ${styles.solid} ${searchOpen ? styles.searching : ""}`}>
      <Link className={styles.logo} to={path("/")} aria-label="Faberkimya ana səhifə">
        {company.logo ? <img src={company.logo} alt="Faberkimya" /> : <span>Faberkimya</span>}
      </Link>
      <nav className={styles.nav} aria-label="Əsas">
        <ul>
          <li><NavLink to={path("/sirket")}>{t("nav.about", "Şirkət haqqında")}</NavLink></li>
          <li><NavLink to={path("/kataloqlar")}>{t("nav.catalogs", "Kataloqlar")}</NavLink></li>
          <li><NavLink to={path("/sertifikatlar")}>{t("nav.certificates", "Sertifikatlar")}</NavLink></li>
          <li><NavLink to={path("/elaqe")}>{t("nav.contact_us", "Bizimlə əlaqə")}</NavLink></li>
        </ul>
      </nav>
      <div className={styles.tools}>
        <form
          ref={searchRef}
          className={`${styles.searchBar} ${searchOpen ? styles.searchBarOpen : ""}`}
          onSubmit={submitSearch}
          role="search"
        >
          <button
            type="button"
            className={styles.searchToggle}
            aria-label={t("nav.search")}
            aria-expanded={searchOpen}
            onClick={() => {
              if (!searchOpen) openSearch();
              else if (query.trim()) searchRef.current?.requestSubmit();
              else searchInputRef.current?.focus();
            }}
          >
            <SearchIcon />
            <span className={styles.searchLabel} aria-hidden={searchOpen}>{t("nav.search")}</span>
          </button>
          <label htmlFor={searchId} className={styles.srOnly}>{t("nav.search")}</label>
          <input
            ref={searchInputRef}
            id={searchId}
            className={styles.searchInput}
            type="search"
            value={query}
            placeholder={`${t("nav.search")}…`}
            tabIndex={searchOpen ? 0 : -1}
            onChange={(event) => setQuery(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Escape") {
                setQuery("");
                setSearchOpen(false);
              }
            }}
          />
        </form>
        <div className={styles.langMenu} ref={langMenuRef}>
          <button
            type="button"
            className={styles.langTrigger}
            aria-label={`${t("lang.switcher_label")}: ${lang.toUpperCase()}`}
            aria-expanded={langsOpen}
            aria-haspopup="listbox"
            onClick={() => setLangsOpen((open) => !open)}
          >
            <img src={flagSrc(lang, "1x1")} alt="" />
          </button>
          {langsOpen ? (
            <ul className={styles.langList} role="listbox" aria-label={t("lang.switcher_label")}>
              {SUPPORTED_LANGS.filter((code) => code !== lang).map((code) => (
                <li key={code}>
                  <button
                    type="button"
                    role="option"
                    aria-selected={false}
                    className={styles.langOption}
                    onClick={() => chooseLang(code)}
                  >
                    <img className={styles.flag} src={flagSrc(code, "4x3")} alt="" />
                    <span>{code.toUpperCase()}</span>
                  </button>
                </li>
              ))}
            </ul>
          ) : null}
        </div>
        <button type="button" className={styles.burger} aria-label="Menyunu aç" onClick={openMobileMenu}>
          <span /><span /><span />
        </button>
      </div>
      {menu === "mobile" ? (
        <div className={styles.mobile} role="dialog" aria-modal="true" aria-label="Mobil menyu">
          <div className={styles.mobileBar}>
            {mobileScreen === "main" ? (
              <span className={styles.mobileBarSide} />
            ) : (
              <button type="button" className={styles.mobileBack} onClick={goMobileBack}>
                ←
              </button>
            )}
            <p className={styles.mobileBarTitle}>
              {mobileScreen === "items" && mobileGroup
                ? labelFor(mobileGroup.slug, mobileGroup.key)
                : mobileScreen === "groups"
                  ? t("nav.products")
                  : t("brand.name")}
            </p>
            <button type="button" className={styles.mobileClose} aria-label="Bağla" onClick={closeMobileMenu}>
              ×
            </button>
          </div>
          <div className={styles.mobileViewport}>
            <div className={styles.mobileTrack} data-screen={mobileScreen}>
              <nav className={styles.mobilePane} aria-label="Əsas menyu">
                <ul className={styles.mobileMenu}>
                  <li>
                    <button type="button" className={styles.mobileRow} onClick={() => setMobileScreen("groups")}>
                      <span>{t("nav.products")}</span>
                      <Arrow />
                    </button>
                  </li>
                  <li>
                    <Link className={styles.mobileRow} to={path("/sirket")} onClick={closeMobileMenu}>
                      <span>{t("nav.about")}</span>
                      <Arrow />
                    </Link>
                  </li>
                  <li>
                    <Link className={styles.mobileRow} to={path("/kataloqlar")} onClick={closeMobileMenu}>
                      <span>{t("nav.catalogs")}</span>
                      <Arrow />
                    </Link>
                  </li>
                  <li>
                    <Link className={styles.mobileRow} to={path("/sertifikatlar")} onClick={closeMobileMenu}>
                      <span>{t("nav.certificates", "Sertifikatlar")}</span>
                      <Arrow />
                    </Link>
                  </li>
                  <li>
                    <Link className={styles.mobileRow} to={path("/elaqe")} onClick={closeMobileMenu}>
                      <span>{t("nav.contact_us")}</span>
                      <Arrow />
                    </Link>
                  </li>
                </ul>
              </nav>
              <nav className={styles.mobilePane} aria-label="Məhsul qrupları">
                <ul className={styles.mobileMenu}>
                  <li>
                    <Link className={styles.mobileRow} to={path("/mehsullar")} onClick={closeMobileMenu}>
                      <span>{t("nav.all_products")}</span>
                      <Arrow />
                    </Link>
                  </li>
                  {groups.map((group) => (
                    <li key={group.slug}>
                      <button
                        type="button"
                        className={styles.mobileRow}
                        onClick={() => {
                          setMobileGroup(group);
                          setMobileScreen("items");
                        }}
                      >
                        <span className={styles.mobileRowLabel}>
                          <img className={styles.mobileThumb} src={group.image} alt="" />
                          {labelFor(group.slug, group.key)}
                        </span>
                        <Arrow />
                      </button>
                    </li>
                  ))}
                </ul>
              </nav>
              <nav className={styles.mobilePane} aria-label={mobileGroup ? labelFor(mobileGroup.slug, mobileGroup.key) : "Alt kateqoriyalar"}>
                <ul className={styles.mobileMenu}>
                  {mobileGroup ? (
                    <li>
                      <Link className={styles.mobileRow} to={path(`/mehsullar/${mobileGroup.slug}`)} onClick={closeMobileMenu}>
                        <span>{t("nav.all_products")}</span>
                        <Arrow />
                      </Link>
                    </li>
                  ) : null}
                  {mobileGroup?.items.map((category) => (
                    <li key={category.slug}>
                      <Link
                        className={`${styles.mobileRow} ${styles.mobileRowIcon}`}
                        to={path(`/mehsullar/${category.slug}`)}
                        onClick={closeMobileMenu}
                      >
                        <span className={styles.mobileRowLabel}>
                          {iconForSlug(category.slug) ? <img src={iconForSlug(category.slug)} alt="" /> : null}
                          {labelFor(category.slug, category.key)}
                        </span>
                        <Arrow />
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>
            </div>
          </div>
        </div>
      ) : null}
    </header>
  );
}

function Arrow() {
  return <span className={styles.mobileArrow} aria-hidden="true">→</span>;
}

function SearchIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <path d="M13 13.0002L19 19.0002M8 15.0002C4.13401 15.0002 1 11.8662 1 8.00024C1 4.13425 4.13401 1.00024 8 1.00024C11.866 1.00024 15 4.13425 15 8.00024C15 11.8662 11.866 15.0002 8 15.0002Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/** Orijinal bayraqlar: public/media/flags (flag-icons, MIT). İngilis dili üçün Britaniya bayrağı. */
function flagSrc(code: Lang, ratio: "1x1" | "4x3") {
  const country = code === "en" ? "gb" : code;
  return `/media/flags/${country}-${ratio}.svg`;
}


