/* ============================================================
   KONFIGURACJA STRONY — edytuj tylko ten plik
   ============================================================ */
const SITE_CONFIG = {
  // --- Dane firmy (PODMIEŃ na własne) ---
  companyName: "SatCamp Wynajem",
  tagline: "Internet i prąd tam, gdzie ich nie ma",
  phone: "+48 600 000 000",
  email: "kontakt@satcamp-wynajem.pl",
  addressCity: "Kraków i okolice (do 100 km)",
  nip: "PL 000-000-00-00",

  // Link do wdrożonego Google Apps Script (Web App URL).
  // Zostaw pusty string "", żeby strona działała w trybie DEMO
  // (formularz pokaże komunikat zamiast realnie wysyłać dane,
  // a kalendarz użyje przykładowych dat z sekcji DEMO_BOOKINGS poniżej).
  bookingApiUrl: "https://script.google.com/macros/s/AKfycbxDLyy8Rv3wFb0JS6wYG3oeNsSHolzHvY7eMptTClj9UAntgHarl6Yl9cKiRWi5gGjh/exec",

  // Numer konta do przelewu zadatku / pełnej kwoty (PODMIEŃ)
  bankAccount: "PL00 0000 0000 0000 0000 0000 0000",
  depositInfo: "Zadatek 30% w ciągu 24h od zgłoszenia potwierdza termin. Reszta płatna przy odbiorze sprzętu.",

  // Social media (opcjonalnie, zostaw "" żeby ukryć)
  social: {
    facebook: "",
    instagram: ""
  }
};

// Przykładowe zajęte terminy używane WYŁĄCZNIE gdy bookingApiUrl jest pusty
// (tryb demo/podglądowy — po podłączeniu Google Sheets ta lista jest ignorowana)
const DEMO_BOOKINGS = [
  { start: "2026-07-20", end: "2026-07-24", status: "potwierdzone", equipment: "Starlink Standard" },
  { start: "2026-07-28", end: "2026-07-30", status: "oczekujące", equipment: "Bluett