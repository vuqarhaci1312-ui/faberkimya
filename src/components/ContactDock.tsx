import { company } from "../data/catalog";
import styles from "./ContactDock.module.css";

/** "(055) 266-60-10" → "994552666010" (wa.me beynəlxalq formatı istəyir). */
function toWhatsApp(phone: string) {
  const digits = phone.replace(/\D/g, "");
  return digits.startsWith("0") ? `994${digits.slice(1)}` : digits;
}

/** Sağ aşağı küncdə sabit qalan WhatsApp və zəng düymələri. */
export function ContactDock() {
  const mobile = company.phones[1] ?? company.phones[0];
  const whatsapp = mobile ? `https://wa.me/${toWhatsApp(mobile)}` : null;
  const call = company.phoneHrefs[0];

  return (
    <div className={styles.dock}>
      {whatsapp ? (
        <a className={`${styles.btn} ${styles.whatsapp}`} href={whatsapp} target="_blank" rel="noopener noreferrer" aria-label={`WhatsApp: ${mobile}`}>
          <svg viewBox="0 0 24 24" width="28" height="28" aria-hidden="true">
            <path
              fill="currentColor"
              d="M17.47 14.38c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.64.07-.3-.15-1.26-.46-2.39-1.47-.88-.79-1.48-1.76-1.65-2.06-.17-.3-.02-.46.13-.6.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.03-.52-.07-.15-.67-1.6-.91-2.2-.24-.58-.49-.5-.67-.5h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48 0 1.46 1.07 2.88 1.21 3.08.15.2 2.1 3.2 5.08 4.49.71.31 1.26.49 1.69.63.71.23 1.36.2 1.87.12.57-.08 1.76-.72 2.01-1.42.25-.7.25-1.29.17-1.42-.07-.12-.27-.2-.57-.34Zm-5.42 7.4h-.01a9.87 9.87 0 0 1-5.03-1.38l-.36-.21-3.74.98 1-3.65-.24-.37a9.86 9.86 0 0 1-1.51-5.26c0-5.45 4.44-9.88 9.9-9.88 2.64 0 5.12 1.03 6.99 2.9a9.82 9.82 0 0 1 2.89 6.99c0 5.45-4.44 9.88-9.89 9.88Zm8.41-18.3A11.81 11.81 0 0 0 12.05 0C5.5 0 .16 5.34.16 11.89c0 2.1.55 4.14 1.59 5.95L.06 24l6.3-1.65a11.88 11.88 0 0 0 5.68 1.45h.01c6.55 0 11.89-5.34 11.89-11.89 0-3.18-1.24-6.16-3.48-8.41Z"
            />
          </svg>
        </a>
      ) : null}
      {call ? (
        <a className={`${styles.btn} ${styles.call}`} href={call} aria-label={company.phones[0]}>
          <svg width="24" height="24" viewBox="0 0 20 20" fill="none" aria-hidden="true">
            <path d="M7.50246 2.25746C7.19873 1.49815 6.46332 1.00024 5.64551 1.00024H2.89474C1.8483 1.00024 1 1.84834 1 2.89478C1 11.7895 8.21078 19.0002 17.1055 19.0002C18.1519 19.0002 19 18.1519 19 17.1054L19.0005 14.3542C19.0005 13.5364 18.5027 12.8011 17.7434 12.4974L15.1069 11.4432C14.4249 11.1704 13.6483 11.2931 13.0839 11.7634L12.4035 12.3309C11.6089 12.9931 10.4396 12.9405 9.7082 12.209L7.79222 10.2913C7.06079 9.55986 7.00673 8.39158 7.66895 7.59693L8.23633 6.91654C8.70661 6.3522 8.83049 5.5754 8.55766 4.89334L7.50246 2.25746Z" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </a>
      ) : null}
    </div>
  );
}
