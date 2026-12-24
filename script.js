document.documentElement.classList.replace("no-js", "js");

const menuButton = document.querySelector(".menu-toggle");
const navigation = document.querySelector("#primary-navigation");
const navigationLinks = navigation.querySelectorAll("a");

function closeMenu() {
  menuButton.setAttribute("aria-expanded", "false");
  navigation.classList.remove("is-open");
}

menuButton.addEventListener("click", () => {
  const isExpanded = menuButton.getAttribute("aria-expanded") === "true";
  menuButton.setAttribute("aria-expanded", String(!isExpanded));
  navigation.classList.toggle("is-open", !isExpanded);
});

navigationLinks.forEach((link) => {
  link.addEventListener("click", closeMenu);
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && menuButton.getAttribute("aria-expanded") === "true") {
    closeMenu();
    menuButton.focus();
  }
});

const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");
const prefersReducedMotion = motionPreference.matches;
const revealElements = document.querySelectorAll(".reveal");
const hero = document.querySelector(".hero");
const journeyScene = document.querySelector(".journey-scene");

if ("IntersectionObserver" in window && !prefersReducedMotion) {
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });

  revealElements.forEach((element) => revealObserver.observe(element));
} else {
  revealElements.forEach((element) => element.classList.add("is-visible"));
}

if (hero || journeyScene) {
  let sceneFrame = 0;
  let maxScroll = 0;
  let heroHeight = 1;
  let sceneStops = [];
  const sceneSections = Array.from(document.querySelectorAll("[data-scene-section]"));
  const sceneProperties = [
    "--sky-top",
    "--sky-mid",
    "--sky-bottom",
    "--mountain-opacity",
    "--tree-opacity",
    "--glow-opacity",
    "--star-opacity",
    "--moon-opacity",
    "--moon-drift",
    "--balloon-x",
    "--balloon-y",
    "--balloon-turn",
    "--balloon-scale",
    "--balloon-opacity",
    "--cloud-far-x",
    "--cloud-far-y",
    "--cloud-near-x",
    "--cloud-near-y",
    "--mountain-far-x",
    "--mountain-far-y",
    "--mountain-mid-x",
    "--mountain-mid-y",
    "--mountain-near-x",
    "--mountain-near-y",
    "--tree-shift",
    "--tree-rise",
    "--mist-opacity",
    "--mist-shift",
    "--cloud-far-scale",
    "--cloud-near-scale",
    "--mountain-far-scale",
    "--mountain-mid-scale",
    "--mountain-near-scale",
    "--tree-scale",
    "--copy-shift",
    "--art-shift",
    "--art-scale",
    "--hero-fade"
  ];

  const sceneStates = {
    hero: {
      skyTop: [48, 36, 61], skyMid: [151, 100, 133], skyBottom: [228, 166, 149],
      zoom: 1, mountainOpacity: 1, treeOpacity: 1, glow: 0.88, stars: 0.02,
      moon: 0, balloonX: 75, balloonY: 31, balloonTurn: -3, balloonScale: 1, balloonOpacity: 1, mist: 0.68
    },
    about: {
      skyTop: [56, 42, 72], skyMid: [167, 112, 145], skyBottom: [238, 190, 166],
      zoom: 1.04, mountainOpacity: 0.98, treeOpacity: 1, glow: 0.82, stars: 0.02,
      moon: 0, balloonX: 24, balloonY: 35, balloonTurn: 4, balloonScale: 0.92, balloonOpacity: 0.94, mist: 0.61
    },
    work: {
      skyTop: [49, 39, 68], skyMid: [116, 77, 117], skyBottom: [201, 143, 148],
      zoom: 1.1, mountainOpacity: 0.94, treeOpacity: 0.96, glow: 0.74, stars: 0.12,
      moon: 0.04, balloonX: 79, balloonY: 29, balloonTurn: -6, balloonScale: 0.86, balloonOpacity: 0.92, mist: 0.53
    },
    experience: {
      skyTop: [67, 45, 79], skyMid: [183, 118, 143], skyBottom: [240, 190, 157],
      zoom: 1.07, mountainOpacity: 0.96, treeOpacity: 0.98, glow: 0.86, stars: 0.04,
      moon: 0, balloonX: 30, balloonY: 47, balloonTurn: 5, balloonScale: 0.78, balloonOpacity: 0.88, mist: 0.63
    },
    credentials: {
      skyTop: [45, 37, 66], skyMid: [120, 84, 127], skyBottom: [196, 146, 157],
      zoom: 1.13, mountainOpacity: 0.91, treeOpacity: 0.91, glow: 0.69, stars: 0.2,
      moon: 0.2, balloonX: 74, balloonY: 26, balloonTurn: -3, balloonScale: 0.7, balloonOpacity: 0.8, mist: 0.46
    },
    skills: {
      skyTop: [49, 39, 69], skyMid: [145, 95, 132], skyBottom: [220, 159, 151],
      zoom: 1.12, mountainOpacity: 0.92, treeOpacity: 0.94, glow: 0.79, stars: 0.12,
      moon: 0.28, balloonX: 22, balloonY: 34, balloonTurn: 4, balloonScale: 0.65, balloonOpacity: 0.76, mist: 0.52
    },
    elsewhere: {
      skyTop: [38, 34, 59], skyMid: [88, 66, 104], skyBottom: [151, 103, 133],
      zoom: 1.17, mountainOpacity: 0.86, treeOpacity: 0.85, glow: 0.55, stars: 0.55,
      moon: 0.72, balloonX: 68, balloonY: 34, balloonTurn: -4, balloonScale: 0.55, balloonOpacity: 0.69, mist: 0.38
    },
    contact: {
      skyTop: [25, 27, 45], skyMid: [55, 45, 73], skyBottom: [112, 72, 98],
      zoom: 1.2, mountainOpacity: 0.82, treeOpacity: 0.8, glow: 0.41, stars: 0.86,
      moon: 1, balloonX: 31, balloonY: 25, balloonTurn: 5, balloonScale: 0.42, balloonOpacity: 0.55, mist: 0.26
    },
    footer: {
      skyTop: [20, 23, 40], skyMid: [40, 37, 61], skyBottom: [76, 57, 82],
      zoom: 1.16, mountainOpacity: 0.78, treeOpacity: 0.72, glow: 0.34, stars: 1,
      moon: 1, balloonX: 77, balloonY: 23, balloonTurn: -2, balloonScale: 0.34, balloonOpacity: 0.4, mist: 0.2
    }
  };

  function clamp(value, min, max) {
    return Math.min(max, Math.max(min, value));
  }

  function smoothstep(value) {
    return value * value * (3 - 2 * value);
  }

  function refreshSceneMetrics() {
    maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    heroHeight = hero ? Math.max(hero.offsetHeight, 1) : 1;

    const measuredStops = sceneSections.map((section) => {
      const rect = section.getBoundingClientRect();
      const sectionTop = rect.top + window.scrollY;
      const anchor = sectionTop + Math.min(rect.height * 0.42, window.innerHeight * 0.7);
      return {
        name: section.dataset.sceneSection,
        progress: clamp(anchor / maxScroll, 0, 1),
        state: sceneStates[section.dataset.sceneSection]
      };
    }).filter((stop) => stop.state);

    sceneStops = [{ name: "hero", progress: 0, state: sceneStates.hero }];
    measuredStops.forEach((stop) => {
      if (stop.name === "hero" || stop.name === "footer") {
        return;
      }
      const previous = sceneStops[sceneStops.length - 1];
      if (stop.progress > previous.progress + 0.001) {
        sceneStops.push(stop);
      }
    });
    sceneStops.push({ name: "footer", progress: 1, state: sceneStates.footer });
    scheduleScrollSceneUpdate();
  }

  function mixValue(a, b, amount) {
    if (Array.isArray(a)) {
      return a.map((value, index) => value + (b[index] - value) * amount);
    }
    return a + (b - a) * amount;
  }

  function colorString(color) {
    return `rgb(${color.map((channel) => Math.round(channel)).join(" ")})`;
  }

  function getSceneState(progress) {
    if (progress >= 1) {
      return sceneStops[sceneStops.length - 1];
    }

    let nextIndex = sceneStops.findIndex((stop) => stop.progress >= progress);
    if (nextIndex <= 0) {
      return sceneStops[0];
    }
    if (nextIndex === -1) {
      return sceneStops[sceneStops.length - 1];
    }

    const start = sceneStops[nextIndex - 1];
    const end = sceneStops[nextIndex];
    const span = Math.max(end.progress - start.progress, 0.001);
    const amount = smoothstep(clamp((progress - start.progress) / span, 0, 1));
    const state = {};

    Object.keys(start.state).forEach((key) => {
      state[key] = mixValue(start.state[key], end.state[key], amount);
    });

    return { name: amount < 0.5 ? start.name : end.name, state };
  }

  function updateScrollScene() {
    sceneFrame = 0;

    if (motionPreference.matches) {
      if (journeyScene) {
        sceneProperties.forEach((property) => journeyScene.style.removeProperty(property));
      }

      if (hero) {
        ["--copy-shift", "--art-shift", "--art-scale", "--hero-fade"].forEach((property) => {
          hero.style.removeProperty(property);
        });
      }
      return;
    }

    const journeyProgress = clamp(window.scrollY / maxScroll, 0, 1);
    const scene = getSceneState(journeyProgress);
    const state = scene.state;
    const mobileFactor = window.innerWidth <= 760 ? 0.58 : 1;
    const travel = (amount, factor = mobileFactor) => `${amount * factor}`;

    if (journeyScene) {
      journeyScene.dataset.phase = scene.name;
      journeyScene.style.setProperty("--sky-top", colorString(state.skyTop));
      journeyScene.style.setProperty("--sky-mid", colorString(state.skyMid));
      journeyScene.style.setProperty("--sky-bottom", colorString(state.skyBottom));
      journeyScene.style.setProperty("--mountain-opacity", String(state.mountainOpacity));
      journeyScene.style.setProperty("--tree-opacity", String(state.treeOpacity));
      journeyScene.style.setProperty("--cloud-far-scale", String(1.06 * state.zoom));
      journeyScene.style.setProperty("--cloud-near-scale", String(1.12 * state.zoom));
      journeyScene.style.setProperty("--mountain-far-scale", String(1.06 * state.zoom));
      journeyScene.style.setProperty("--mountain-mid-scale", String(1.09 * state.zoom));
      journeyScene.style.setProperty("--mountain-near-scale", String(1.12 * state.zoom));
      journeyScene.style.setProperty("--tree-scale", String(1.08 * state.zoom));
      journeyScene.style.setProperty("--glow-opacity", String(state.glow));
      journeyScene.style.setProperty("--star-opacity", String(state.stars));
      journeyScene.style.setProperty("--moon-opacity", String(state.moon));
      journeyScene.style.setProperty("--moon-drift", `${travel(journeyProgress * -7)}vw`);
      journeyScene.style.setProperty("--balloon-x", `${state.balloonX}%`);
      journeyScene.style.setProperty("--balloon-y", `${state.balloonY + Math.sin(journeyProgress * Math.PI * 4) * 1.7 * mobileFactor}%`);
      journeyScene.style.setProperty("--balloon-turn", `${state.balloonTurn + Math.sin(journeyProgress * Math.PI * 3) * 2.2}deg`);
      journeyScene.style.setProperty("--balloon-scale", String(state.balloonScale));
      journeyScene.style.setProperty("--balloon-opacity", String(state.balloonOpacity));
      journeyScene.style.setProperty("--cloud-far-x", `${travel(journeyProgress * -9)}vw`);
      journeyScene.style.setProperty("--cloud-far-y", `${journeyProgress * -2.4 * mobileFactor}vh`);
      journeyScene.style.setProperty("--cloud-near-x", `${travel(journeyProgress * 17)}vw`);
      journeyScene.style.setProperty("--cloud-near-y", `${journeyProgress * 3.2 * mobileFactor}vh`);
      journeyScene.style.setProperty("--mountain-far-x", `${travel(journeyProgress * -5)}vw`);
      journeyScene.style.setProperty("--mountain-far-y", `${journeyProgress * -1.4 * mobileFactor}vh`);
      journeyScene.style.setProperty("--mountain-mid-x", `${travel(journeyProgress * 8)}vw`);
      journeyScene.style.setProperty("--mountain-mid-y", `${journeyProgress * 1.5 * mobileFactor}vh`);
      journeyScene.style.setProperty("--mountain-near-x", `${travel(journeyProgress * -13)}vw`);
      journeyScene.style.setProperty("--mountain-near-y", `${journeyProgress * 2.5 * mobileFactor}vh`);
      journeyScene.style.setProperty("--tree-shift", `${travel(journeyProgress * 19)}vw`);
      journeyScene.style.setProperty("--tree-rise", `${journeyProgress * 4 * mobileFactor}vh`);
      journeyScene.style.setProperty("--mist-opacity", String(state.mist));
      journeyScene.style.setProperty("--mist-shift", `${travel(journeyProgress * -11)}vw`);
    }

    if (hero) {
      const heroProgress = clamp(window.scrollY / heroHeight, 0, 1);
      hero.style.setProperty("--copy-shift", `${heroProgress * -24}px`);
      hero.style.setProperty("--art-shift", `${heroProgress * 32}px`);
      hero.style.setProperty("--art-scale", String(1 - heroProgress * 0.04));
      hero.style.setProperty("--hero-fade", String(1 - heroProgress * 0.16));
    }
  }

  function scheduleScrollSceneUpdate() {
    if (!sceneFrame) {
      sceneFrame = window.requestAnimationFrame(updateScrollScene);
    }
  }

  window.addEventListener("scroll", scheduleScrollSceneUpdate, { passive: true });
  window.addEventListener("resize", refreshSceneMetrics, { passive: true });
  window.addEventListener("load", refreshSceneMetrics, { once: true });
  motionPreference.addEventListener("change", scheduleScrollSceneUpdate);
  refreshSceneMetrics();
}

if ("IntersectionObserver" in window) {
  const sectionObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) {
        return;
      }

      const currentLink = navigation.querySelector(`a[href="#${entry.target.id}"]`);
      navigation.querySelectorAll("[aria-current='location']").forEach((link) => {
        link.removeAttribute("aria-current");
      });

      if (currentLink) {
        currentLink.setAttribute("aria-current", "location");
      }
    });
  }, {
    rootMargin: "-38% 0px -52% 0px",
    threshold: 0
  });

  document.querySelectorAll("main section[id]").forEach((section) => sectionObserver.observe(section));
}
