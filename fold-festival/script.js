(() => {
  const content = window.FESTIVAL_CONTENT;
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  function getValue(path) {
    return path.split(".").reduce((value, part) => value && value[part], content);
  }

  function setConfiguredText() {
    document.querySelectorAll("[data-copy]").forEach((element) => {
      const value = getValue(element.dataset.copy);
      if (typeof value === "string") {
        element.textContent = value;
      }
    });

    document.querySelectorAll("[data-placeholder]").forEach((element) => {
      const value = getValue(element.dataset.placeholder);
      if (typeof value === "string") {
        element.setAttribute("placeholder", value);
      }
    });

    document.querySelectorAll("[data-aria-label]").forEach((element) => {
      const value = getValue(element.dataset.ariaLabel);
      if (typeof value === "string") {
        element.setAttribute("aria-label", value);
      }
    });

    document.querySelectorAll(".fold-balloon").forEach((image) => {
      image.alt = content.art.balloonAlt;
      image.setAttribute("aria-hidden", "true");
    });

    document.querySelectorAll(".fold-moon").forEach((image) => {
      image.alt = content.art.moonAlt;
      image.setAttribute("aria-hidden", "true");
    });
  }

  function appendLinks(list, items) {
    items.forEach((item) => {
      const listItem = document.createElement("li");
      const link = document.createElement("a");
      link.textContent = item.label;
      link.href = item.href || "#footer";
      if (item.dialog) {
        link.dataset.dialog = item.dialog;
      }
      listItem.append(link);
      list.append(listItem);
    });
  }

  function renderNavigation() {
    appendLinks(document.querySelector("#navigation-links"), content.navigation.primary);
    appendLinks(document.querySelector("#footer-primary-links"), content.footer.primaryLinks);
    appendLinks(document.querySelector("#footer-visit-links"), content.footer.visitLinks);
    appendLinks(document.querySelector("#footer-legal-links"), content.footer.legalLinks);
  }

  function renderThemes() {
    const themes = document.querySelector("#film-themes");
    content.films.themes.forEach((theme) => {
      const article = document.createElement("article");
      article.className = "film-theme";

      const number = document.createElement("span");
      number.className = "film-theme__number";
      number.textContent = theme.number;

      const heading = document.createElement("h3");
      heading.textContent = theme.label;

      const description = document.createElement("p");
      description.textContent = theme.text;

      article.append(number, heading, description);
      themes.append(article);
    });
  }

  function renderFilmEntries() {
    if (!content.films.entries.length) {
      return;
    }

    document.querySelector(".film-note").hidden = true;
    const list = document.querySelector("#film-entries");
    content.films.entries.forEach((film, index) => {
      const article = document.createElement("article");
      article.className = "film-entry";

      const number = document.createElement("span");
      number.className = "film-entry__number";
      number.textContent = String(index + 1).padStart(2, "0");

      const body = document.createElement("div");
      const title = document.createElement("h3");
      title.textContent = film.title;
      const synopsis = document.createElement("p");
      synopsis.textContent = film.synopsis;
      body.append(title, synopsis);

      article.append(number, body);
      if (film.href) {
        const link = document.createElement("a");
        link.className = "text-link";
        link.href = film.href;
        link.textContent = film.linkLabel || "Film details";
        article.append(link);
      }
      list.append(article);
    });
  }

  function renderVenueLocations() {
    const locations = document.querySelector("#venue-locations");
    content.venue.locations.forEach((location) => {
      const item = document.createElement("div");
      item.className = "venue-location";

      const label = document.createElement("span");
      label.className = "eyebrow";
      label.textContent = content.venue.placeLabel;

      const name = document.createElement("strong");
      name.textContent = location.name;

      const altitude = document.createElement("span");
      altitude.className = "venue-location__altitude";
      altitude.textContent = `${content.venue.heightLabel}: ${location.altitude}`;

      item.append(label, name, altitude);
      if (location.note) {
        const note = document.createElement("span");
        note.className = "venue-location__note";
        note.textContent = location.note;
        item.append(note);
      }
      locations.append(item);
    });
  }

  function renderQuestions() {
    const list = document.querySelector("#faq-list");
    content.journal.questions.forEach((item, index) => {
      const detail = document.createElement("details");
      detail.className = "faq-item";

      const summary = document.createElement("summary");
      const number = document.createElement("span");
      number.className = "faq-item__number";
      number.textContent = String(index + 1).padStart(2, "0");

      const question = document.createElement("span");
      question.textContent = item.question;

      const indicator = document.createElement("span");
      indicator.className = "faq-item__indicator";
      indicator.setAttribute("aria-hidden", "true");
      indicator.textContent = "+";
      summary.append(number, question, indicator);

      const answer = document.createElement("p");
      answer.className = "faq-item__answer";
      answer.textContent = item.answer;

      detail.append(summary, answer);
      list.append(detail);
    });
  }

  setConfiguredText();
  renderNavigation();
  renderThemes();
  renderFilmEntries();
  renderVenueLocations();
  renderQuestions();

  const menuToggle = document.querySelector(".menu-toggle");
  const navigation = document.querySelector(".primary-navigation");

  function closeMenu(returnFocus) {
    menuToggle.setAttribute("aria-expanded", "false");
    navigation.classList.remove("is-open");
    if (returnFocus) {
      menuToggle.focus();
    }
  }

  menuToggle.addEventListener("click", () => {
    const isOpen = menuToggle.getAttribute("aria-expanded") === "true";
    menuToggle.setAttribute("aria-expanded", String(!isOpen));
    navigation.classList.toggle("is-open", !isOpen);
    if (!isOpen) {
      navigation.querySelector("a")?.focus();
    }
  });

  navigation.addEventListener("click", (event) => {
    if (event.target.closest("a")) {
      closeMenu(false);
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && menuToggle.getAttribute("aria-expanded") === "true") {
      closeMenu(true);
    }
  });

  const infoDialog = document.querySelector("#info-dialog");
  const dialogTitle = document.querySelector("#dialog-title");
  const dialogCopy = document.querySelector("#dialog-copy");

  document.querySelector("#footer-legal-links").addEventListener("click", (event) => {
    const link = event.target.closest("[data-dialog]");
    if (!link) {
      return;
    }
    event.preventDefault();
    const entry = link.dataset.dialog;
    dialogTitle.textContent = content.dialog[`${entry}Title`];
    dialogCopy.textContent = content.dialog[`${entry}Copy`];
    infoDialog.showModal();
  });

  const newsletterForm = document.querySelector("#newsletter-form");
  const emailInput = document.querySelector("#newsletter-email");
  const formStatus = document.querySelector("#form-status");

  newsletterForm.addEventListener("submit", (event) => {
    event.preventDefault();
    if (!emailInput.checkValidity()) {
      emailInput.reportValidity();
      return;
    }
    formStatus.textContent = content.footer.formPreviewStatus;
    newsletterForm.reset();
  });

  const sceneHosts = [...document.querySelectorAll("[data-scene-host]")];
  let animationFrame = 0;

  function clamp(value) {
    return Math.max(0, Math.min(1, value));
  }

  function updateScenes() {
    animationFrame = 0;
    if (document.body.classList.contains("has-webgl")) {
      return;
    }

    if (reducedMotion.matches || window.innerWidth < 700) {
      sceneHosts.forEach((host) => host.style.setProperty("--scene-progress", "0"));
      return;
    }

    sceneHosts.forEach((host) => {
      const bounds = host.getBoundingClientRect();
      const isHero = host.dataset.sceneHost === "hero";
      const travel = isHero ? window.innerHeight : Math.max(bounds.height - window.innerHeight, 1);
      const progress = clamp(-bounds.top / travel);
      host.style.setProperty("--scene-progress", progress.toFixed(4));
    });
  }

  function scheduleSceneUpdate() {
    if (!animationFrame) {
      animationFrame = window.requestAnimationFrame(updateScenes);
    }
  }

  window.addEventListener("scroll", scheduleSceneUpdate, { passive: true });
  window.addEventListener("resize", scheduleSceneUpdate);
  reducedMotion.addEventListener?.("change", scheduleSceneUpdate);
  scheduleSceneUpdate();
})();
