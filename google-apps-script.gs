/* ============================================================
   SatCamp Wynajem — Google Apps Script (Code.gs)
   ------------------------------------------------------------
   Wklej CAŁĄ zawartość tego pliku do Google Sheets:
   Rozszerzenia > Apps Script > (usuń domyślny kod) > wklej to.
   Instrukcja krok po kroku: patrz INSTRUKCJA-WDROZENIA.md
   ============================================================ */

const SHEET_NAME = "Rezerwacje";

// Kolumny w arkuszu — nie zmieniaj kolejności bez zmiany kodu poniżej
const COLUMNS = [
  "Znacznik czasu", "Imię i nazwisko", "Telefon", "E-mail",
  "Sprzęt", "Data od", "Data do", "Miejsce", "Uwagi", "Status"
];

function getSheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName(SHEET_NAME);
  if (!sheet) {
    sheet = ss.insertSheet(SHEET_NAME);
    sheet.appendRow(COLUMNS);
    sheet.setFrozenRows(1);
  }
  return sheet;
}

/* ---------- GET: zwraca listę rezerwacji do kalendarza na stronie ---------- */
function doGet(e) {
  const sheet = getSheet_();
  const rows = sheet.getDataRange().getValues();
  rows.shift(); // usuń nagłówek

  const bookings = rows
    .filter(r => r[5] && r[6]) // musi mieć datę od i do
    .filter(r => (r[9] || "").toString().toLowerCase() !== "odrzucone" && (r[9] || "").toString().toLowerCase() !== "anulowane")
    .map(r => ({
      name: r[1],
      equipment: r[4],
      startDate: formatDate_(r[5]),
      endDate: formatDate_(r[6]),
      status: r[9] || "Oczekujące"
    }));

  return ContentService
    .createTextOutput(JSON.stringify(bookings))
    .setMimeType(ContentService.MimeType.JSON);
}

/* ---------- POST: przyjmuje nowe zgłoszenie z formularza na stronie ---------- */
function doPost(e) {
  try {
    const data = JSON.parse(e.postData.contents);
    const sheet = getSheet_();

    sheet.appendRow([
      new Date(),
      data.name || "",
      data.phone || "",
      data.email || "",
      data.equipment || "",
      data.startDate || "",
      data.endDate || "",
      data.location || "",
      data.notes || "",
      "Oczekujące" // domyślny status — Ty zmieniasz ręcznie na "Potwierdzone" po wpłacie
    ]);

    // Opcjonalnie: mail z powiadomieniem do Ciebie (podmień adres poniżej)
    try {
      MailApp.sendEmail({
        to: "TWOJ-EMAIL@przyklad.pl", // <-- PODMIEŃ na swój adres
        subject: "Nowe zgłoszenie rezerwacji — " + (data.name || "brak imienia"),
        body:
          "Imię i nazwisko: " + (data.name || "") + "\n" +
          "Telefon: " + (data.phone || "") + "\n" +
          "E-mail: " + (data.email || "") + "\n" +
          "Sprzęt: " + (data.equipment || "") + "\n" +
          "Termin: " + (data.startDate || "") + " – " + (data.endDate || "") + "\n" +
          "Miejsce: " + (data.location || "") + "\n" +
          "Uwagi: " + (data.notes || "") + "\n\n" +
          "Otwórz arkusz, żeby zmienić status na 'Potwierdzone' po zaksięgowaniu zadatku."
      });
    } catch (mailErr) {
      // brak uprawnień do wysyłki maila nie powinien blokować zapisu zgłoszenia
    }

    return ContentService
      .createTextOutput(JSON.stringify({ ok: true }))
      .setMimeType(ContentService.MimeType.JSON);

  } catch (err) {
    return ContentService
      .createTextOutput(JSON.stringify({ ok: false, error: err.toString() }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}

function formatDate_(value) {
  if (value instanceof Date) {
    return Utilities.formatDate(value, Session.getScriptTimeZone(), "yyyy-MM-dd");
  }
  return value.toString();
}
