/* ============================================================
   SatCamp Wynajem — script.js
   Nie trzeba tu nic edytować — wszystkie dane są w config.js
   ============================================================ */
(function () {
  "use strict";

  /* ---------- Wstrzyknięcie danych firmy z config.js ---------- */
  function applyConfig() {
    const c = window.SITE_CONFIG || {};
    document.querySelectorAll("#brandName, #brandNameFooter, .brand-inline").forEach(el => {
      el.textContent = c.companyName || el.textContent;
    });
    document.title = document.title.replace("SatCamp Wynajem", c.companyName || "SatCamp Wynajem");

    const phoneLink = document.getElementById("phoneLink");
    if (phoneLink && c.phone) {
      phoneLink.textContent = c.phone;
      phoneLink.href = "tel:" + c.phone.replace(/\s+/g, "");
    }
    const emailLink = document.getElementById("emailLink");
    if (emailLink && c.email) {
      emailLink.textContent = c.email;
      emailLink.href = "mailto:" + c.email;
    }
    const addressLine = document.getElementById("addressLine");
    if (addressLine && c.addressCity) addressLine.textContent = c.addressCity;
    const nipLine = document.getElementById("nipLine");
    if (nipLine && c.nip) nipLine.textContent = "NIP: " + c.nip;

    document.getElementById("year").textContent = new Date().getFullYear();
  }

  /* ---------- Nawigacja mobilna ---------- */
  function initNav() {
    const toggle = document.getElementById("navToggle");
    const nav = document.getElementById("mainNav");
    toggle.addEventListener("click", () => nav.classList.toggle("open"));
    nav.querySelectorAll("a").forEach(a => a.addEventListener("click", () => nav.classList.remove("open")));
  }

  /* ---------- Lightbox galerii ---------- */
  function initGallery() {
    const grid = document.getElementById("galleryGrid");
    const lightbox = document.getElementById("lightbox");
    const lightboxImg = document.getElementById("lightboxImg");
    const closeBtn = document.getElementById("lightboxClose");

    grid.addEventListener("click", e => {
      if (e.target.tagName === "IMG") {
        lightboxImg.src = e.target.src.replace("w=800", "w=1600");
        lightboxImg.alt = e.target.alt;
        lightbox.classList.add("open");
      }
    });
    function close() { lightbox.classList.remove("open"); lightboxImg.src = ""; }
    closeBtn.addEventListener("click", close);
    lightbox.addEventListener("click", e => { if (e.target === lightbox) close(); });
    document.addEventListener("keydown", e => { if (e.key === "Escape") close(); });
  }

  /* ---------- FAQ akordeon ---------- */
  function initAccordion() {
    document.querySelectorAll(".acc-item").forEach(item => {
      const trigger = item.querySelector(".acc-trigger");
      trigger.addEventListener("click", () => {
        const wasOpen = item.classList.contains("open");
        document.querySelectorAll(".acc-item").forEach(i => i.classList.remove("open"));
        if (!wasOpen) item.classList.add("open");
      });
    });
  }

  /* ---------- Kalendarz ---------- */
  const monthNames = ["Styczeń","Luty","Marzec","Kwiecień","Maj","Czerwiec","Lipiec","Sierpień","Wrzesień","Październik","Listopad","Grudzień"];
  let viewDate = new Date();
  viewDate.setDate(1);
  let bookings = []; // { start: Date, end: Date, status: "pending"|"booked" }

  function toDateOnly(d) { return new Date(d.getFullYear(), d.getMonth(), d.getDate()); }

  function normalizeStatus(raw) {
    const s = (raw || "").toString().toLowerCase();
    if (s.includes("potwierdz") || s.includes("opłac") || s.includes("confirm") || s.includes("booked")) return "booked";
    return "pending"; // domyślnie traktujemy jako oczekujące na wpłatę
  }

  function loadBookings() {
    const url = (window.SITE_CONFIG || {}).bookingApiUrl;
    const statusEl = document.getElementById("calendarStatus");

    if (!url) {
      // Tryb DEMO — dane z config.js
      bookings = (window.DEMO_BOOKINGS || []).map(b => ({
        start: toDateOnly(new Date(b.start)),
        end: toDateOnly(new Date(b.end)),
        status: normalizeStatus(b.status)
      }));
      statusEl.textContent = "Tryb podglądowy (demo) — podłącz Google Sheets, żeby kalendarz pokazywał realne zgłoszenia. Instrukcja w pliku INSTRUKCJA-WDROZENIA.md.";
      renderCalendar();
      return;
    }

    statusEl.textContent = "Ładowanie dostępności…";
    fetch(url + "?action=list")
      .then(r => r.json())
      .then(data => {
        bookings = (data || []).map(b => ({
          start: toDateOnly(new Date(b.startDate)),
          end: toDateOnly(new Date(b.endDate)),
          status: normalizeStatus(b.status)
        }));
        statusEl.textContent = "Dostępność aktualizowana na bieżąco na podstawie zgłoszeń.";
        renderCalendar();
      })
      .catch(() => {
        statusEl.textContent = "Nie udało się pobrać aktualnej dostępności — spróbuj odświeżyć stronę lub skontaktuj się telefonicznie.";
        renderCalendar();
      });
  }

  function dayStatus(date) {
    let status = "free";
    for (const b of bookings) {
      if (date >= b.start && date <= b.end) {
        if (b.status === "booked") return "booked";
        status = "pending";
      }
    }
    return status;
  }

  function renderCalendar() {
    const grid = document.getElementById("calendarGrid");
    const label = document.getElementById("calendarMonthLabel");
    label.textContent = monthNames[viewDate.getMonth()] + " " + viewDate.getFullYear();
    grid.innerHTML = "";

    const weekdays = ["Pon","Wt","Śr","Czw","Pt","Sob","Nie"];
    weekdays.forEach(w => {
      const el = document.createElement("div");
      el.className = "cal-weekday";
      el.textContent = w;
      grid.appendChild(el);
    });

    const firstOfMonth = new Date(viewDate.getFullYear(), viewDate.getMonth(), 1);
    let startOffset = firstOfMonth.getDay() - 1; // Monday = 0
    if (startOffset < 0) startOffset = 6;

    const daysInMonth = new Date(viewDate.getFullYear(), viewDate.getMonth() + 1, 0).getDate();
    const today = toDateOnly(new Date());

    for (let i = 0; i < startOffset; i++) {
      const el = document.createElement("div");
      el.className = "cal-day empty";
      grid.appendChild(el);
    }

    for (let d = 1; d <= daysInMonth; d++) {
      const date = new Date(viewDate.getFullYear(), viewDate.getMonth(), d);
      const el = document.createElement("div");
      const status = dayStatus(date);
      el.className = "cal-day " + status;
      if (date.getTime() === today.getTime()) el.classList.add("today");
      if (date < today) el.classList.add("past");
      el.textContent = d;
      grid.appendChild(el);
    }
  }

  function initCalendarNav() {
    document.getElementById("prevMonth").addEventListener("click", () => {
      viewDate.setMonth(viewDate.getMonth() - 1);
      renderCalendar();
    });
    document.getElementById("nextMonth").addEventListener("click", () => {
      viewDate.setMonth(viewDate.getMonth() + 1);
      renderCalendar();
    });
  }

  /* ---------- Formularz rezerwacji ---------- */
  function initBookingForm() {
    const form = document.getElementById("bookingForm");
    const msg = document.getElementById("formMsg");
    const submitBtn = document.getElementById("bookingSubmit");

    form.addEventListener("submit", e => {
      e.preventDefault();
      msg.className = "form-msg";
      msg.textContent = "";

      const data = Object.fromEntries(new FormData(form).entries());

      if (new Date(data.endDate) < new Date(data.startDate)) {
        msg.textContent = "Data 'do' nie może być wcześniejsza niż data 'od'.";
        msg.className = "form-msg error";
        return;
      }

      const url = (window.SITE_CONFIG || {}).bookingApiUrl;
      const c = window.SITE_CONFIG || {};

      if (!url) {
        msg.innerHTML = "Formularz działa w trybie <strong>demo</strong> — zgłoszenie nie zostało nigdzie wysłane. " +
          "Podłącz Google Sheets (patrz INSTRUKCJA-WDROZENIA.md), albo napisz bezpośrednio na " +
          (c.email ? c.email : "adres kontaktowy") + ".";
        msg.className = "form-msg error";
        return;
      }

      submitBtn.disabled = true;
      submitBtn.textContent = "Wysyłanie…";

      fetch(url, {
        method: "POST",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify(data)
      })
        .then(r => r.json())
        .then(() => {
          msg.textContent = "Dziękujemy! Zgłoszenie zostało wysłane. Odezwiemy się w ciągu 24h z potwierdzeniem i danymi do zadatku.";
          msg.className = "form-msg success";
          form.reset();
          loadBookings();
        })
        .catch(() => {
          msg.textContent = "Coś poszło nie tak przy wysyłaniu. Spróbuj ponownie lub zadzwoń/napisz bezpośrednio.";
          msg.className = "form-msg error";
        })
        .finally(() => {
          submitBtn.disabled = false;
          submitBtn.textContent = "Wyślij zgłoszenie";
        });
    });
  }

  /* ---------- Start ---------- */
  document.addEventListener("DOMContentLoaded", () => {
    applyConfig();
    initNav();
    initGallery();
    initAccordion();
    initCalendarNav();
    initBookingForm();
    loadBookings();
  });
})();
