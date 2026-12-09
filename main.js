(() => {
  "use strict";

  const menuToggle = document.querySelector(".menu-toggle");
  const navigation = document.querySelector("#primary-navigation");
  const menuLinks = navigation ? navigation.querySelectorAll("a") : [];
  const dialog = document.querySelector(".reservation-dialog");
  const reservationForm = document.querySelector("#reservation-form");
  const reservationStatus = document.querySelector("#reservation-status");
  const dateInput = document.querySelector("#reservation-date");
  const year = document.querySelector("#current-year");
  let returnFocus = null;

  if (year) year.textContent = String(new Date().getFullYear());

  function closeMenu() {
    if (!menuToggle || !navigation) return;
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "Abrir menu");
    navigation.classList.remove("is-open");
  }

  if (menuToggle && navigation) {
    menuToggle.addEventListener("click", () => {
      const willOpen = menuToggle.getAttribute("aria-expanded") !== "true";
      menuToggle.setAttribute("aria-expanded", String(willOpen));
      menuToggle.setAttribute("aria-label", willOpen ? "Fechar menu" : "Abrir menu");
      navigation.classList.toggle("is-open", willOpen);
    });
    menuLinks.forEach((link) => link.addEventListener("click", closeMenu));
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && menuToggle.getAttribute("aria-expanded") === "true") {
        closeMenu();
        menuToggle.focus();
      }
    });
  }

  function openReservation(event) {
    if (!dialog || typeof dialog.showModal !== "function") return;
    returnFocus = event.currentTarget;
    closeMenu();
    if (reservationStatus) {
      reservationStatus.hidden = true;
      reservationStatus.textContent = "";
    }
    dialog.showModal();
    const nameInput = document.querySelector("#reservation-name");
    if (nameInput) nameInput.focus();
    document.body.classList.add("dialog-open");
  }

  document.querySelectorAll("[data-open-reservation]").forEach((button) => {
    button.addEventListener("click", openReservation);
  });

  document.querySelectorAll("[data-close-dialog]").forEach((button) => {
    button.addEventListener("click", () => dialog && dialog.close());
  });

  if (dialog) {
    dialog.addEventListener("click", (event) => {
      if (event.target === dialog) dialog.close();
    });
    dialog.addEventListener("close", () => {
      document.body.classList.remove("dialog-open");
      if (returnFocus && typeof returnFocus.focus === "function") returnFocus.focus();
    });
    dialog.addEventListener("keydown", (event) => {
      if (event.key !== "Tab") return;
      const focusable = Array.from(dialog.querySelectorAll(
        'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
      )).filter((element) => !element.hidden);
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    });
  }

  if (dateInput) {
    const today = new Date();
    const localToday = new Date(today.getTime() - today.getTimezoneOffset() * 60000)
      .toISOString()
      .slice(0, 10);
    dateInput.min = localToday;
  }

  if (reservationForm && reservationStatus) {
    reservationForm.addEventListener("submit", (event) => {
      event.preventDefault();
      if (!reservationForm.reportValidity()) return;

      const formData = new FormData(reservationForm);
      const guestName = String(formData.get("name")).trim();
      const phone = String(formData.get("phone")).trim();
      const guests = String(formData.get("guests"));
      const date = String(formData.get("date")).split("-").reverse().join("/");
      const time = String(formData.get("time")).toLowerCase();

      reservationStatus.innerHTML =
        "<strong>Solicitação organizada, " + escapeHtml(guestName) + ".</strong><br>" +
        escapeHtml(guests) + " · " + escapeHtml(date) + " · " + escapeHtml(time) +
        "<br>Para confirmar a disponibilidade, ligue para <a href=\"tel:+551147474342\">(11) 4747-4342</a>. " +
        "Tenha seu telefone (" + escapeHtml(phone) + ") à mão.";
      reservationStatus.hidden = false;
      reservationStatus.focus();
    });
  }

  function escapeHtml(value) {
    return value.replace(/[&<>"']/g, (character) => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#039;"
    })[character]);
  }
})();
