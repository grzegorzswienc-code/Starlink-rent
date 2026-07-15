# Instrukcja wdrożenia — SatCamp Wynajem

Strona jest gotowa do otwarcia od razu (plik `index.html` w przeglądarce), ale żeby kalendarz i formularz rezerwacji działały naprawdę (a nie w trybie demo), trzeba wykonać dwa kroki: **A. podłączyć Google Sheets** i **B. wystawić stronę w internecie**. Zajmuje to około 15–20 minut, nie wymaga programowania.

---

## Co gdzie jest

| Plik | Do czego służy |
|---|---|
| `index.html` | Treść strony |
| `styles.css` | Wygląd |
| `script.js` | Logika strony (kalendarz, formularz, galeria) — nie musisz nic tu zmieniać |
| `config.js` | **Tu edytujesz dane firmy, ceny i link do Google Sheets** |
| `google-apps-script.gs` | Kod do wklejenia w Google Sheets |
| `INSTRUKCJA-WDROZENIA.md` | Ten plik |

---

## A. Podłączenie Google Sheets jako bazy rezerwacji

1. Wejdź na [sheets.google.com](https://sheets.google.com) i utwórz nowy, pusty arkusz. Nazwij go np. „Rezerwacje SatCamp”.
2. W menu wybierz **Rozszerzenia → Apps Script**.
3. Usuń domyślną zawartość edytora kodu i wklej **całą** zawartość pliku `google-apps-script.gs` (z tego folderu).
4. W wklejonym kodzie znajdź linię:
   ```
   to: "TWOJ-EMAIL@przyklad.pl",
   ```
   i podmień na swój prawdziwy adres e-mail — na niego będą przychodzić powiadomienia o nowych zgłoszeniach.
5. Zapisz projekt (ikona dyskietki lub Ctrl+S). Nadaj mu dowolną nazwę, np. „SatCamp API”.
6. Kliknij **Wdróż → Nowe wdrożenie** (Deploy → New deployment).
   - Typ: **Aplikacja internetowa** (Web app)
   - Opis: dowolny
   - Wykonaj jako: **Ja (Twój e-mail)**
   - Kto ma dostęp: **Każda osoba** (Anyone) — to jest wymagane, żeby strona mogła się komunikować z arkuszem
7. Kliknij **Wdróż**. Google poprosi o autoryzację — zaloguj się na swoje konto i zaakceptuj uprawnienia (może pojawić się ostrzeżenie „aplikacja niezweryfikowana” — to normalne dla własnych skryptów, kliknij „Zaawansowane” → „Przejdź do…”).
8. Po wdrożeniu dostaniesz **URL aplikacji internetowej** — długi link kończący się na `/exec`. Skopiuj go.
9. Otwórz plik `config.js` i wklej link jako wartość `bookingApiUrl`:
   ```js
   bookingApiUrl: "https://script.google.com/macros/s/XXXXXXXX/exec",
   ```
10. Zapisz plik. Gotowe — kalendarz i formularz na stronie zaczną korzystać z Twojego arkusza.

**Jak wygląda praca na co dzień:** każde zgłoszenie z formularza trafia jako nowy wiersz do zakładki „Rezerwacje” w arkuszu, ze statusem „Oczekujące”, i dostajesz o tym e-mail. Gdy klient wpłaci zadatek, wejdź do arkusza i w kolumnie **Status** zmień wartość na `Potwierdzone` — kalendarz na stronie automatycznie pokaże ten termin jako zajęty (czerwony), zamiast „oczekujący” (żółty).

---

## B. Wystawienie strony w internecie

Masz dwie proste opcje — obie darmowe:

### Opcja 1: Netlify (najprostsza, metoda „przeciągnij i upuść”)
1. Wejdź na [app.netlify.com/drop](https://app.netlify.com/drop).
2. Przeciągnij cały folder z plikami strony (`index.html`, `styles.css`, `script.js`, `config.js`) na stronę.
3. Netlify od razu wygeneruje adres typu `twoja-nazwa.netlify.app`. Możesz potem podłączyć własną domenę w ustawieniach.

### Opcja 2: GitHub Pages (jeśli już masz konto GitHub)
1. Utwórz nowe repozytorium, wrzuć do niego pliki strony.
2. W ustawieniach repozytorium włącz **Pages** wskazując główny branch.
3. Strona pojawi się pod adresem `twoja-nazwa.github.io/nazwa-repo`.

Do żadnej z tych opcji nie potrzebujesz bazy danych ani serwera — cała logika rezerwacji siedzi w Google Sheets, a strona jest zwykłym zestawem plików statycznych.

---

## Co jeszcze warto podmienić przed publikacją

W pliku `config.js`:
- `companyName`, `phone`, `email`, `addressCity`, `nip` — Twoje prawdziwe dane
- `bankAccount` — numer konta do zadatków
- ceny w `index.html` w sekcji „Oferta i cennik” (obecnie to przykładowe stawki)

W `index.html`:
- zdjęcia w sekcji „Galeria” i w kartach oferty — obecnie to darmowe zdjęcia stockowe z Unsplash jako placeholdery. Podmień `src="..."` na linki do własnych zdjęć, gdy tylko je zrobisz (najlepiej wrzucić je do tego samego folderu i użyć np. `src="zdjecia/camping1.jpg"`)
- sekcja „Opinie” — obecnie przykładowe recenzje

Jeśli utkniesz na którymś kroku, daj znać — pomogę dalej.
