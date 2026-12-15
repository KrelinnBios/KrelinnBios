const fallbackRepos = [
  {
    name: "Which Me",
    html_url: "https://whichme.xyz",
    description: "面向中英文用户的结构化自我探索测评网站。",
    language: "TypeScript",
    stargazers_count: 0,
    archived: false,
    fork: false,
  },
  {
    name: "PrismSelf",
    html_url: "https://prismself.vip/",
    description: "围绕性别理论、心理概念与人际关系的中文知识库。",
    language: "MDX",
    stargazers_count: 0,
    archived: false,
    fork: false,
  },
  {
    name: "NeoDBLite",
    html_url: "https://github.com/KrelinnBios/NeoDBLite",
    description: "面向 NeoDB 与兼容实例的非官方 Android 标记客户端。",
    language: "Kotlin",
    stargazers_count: 8,
    archived: false,
    fork: false,
  },
  {
    name: "YamiboPlus",
    html_url: "https://github.com/KrelinnBios/YamiboPlus",
    description: "面向百合会论坛的非官方原生 Android 客户端。",
    language: "Kotlin",
    stargazers_count: 8,
    archived: false,
    fork: false,
  },
  {
    name: "Toolbox",
    html_url: "https://usetoolbox.link/",
    description: "按用途整理的资源导航与在线工具。",
    language: "JavaScript",
    stargazers_count: 0,
    archived: false,
    fork: false,
  },
  {
    name: "AceSurvey",
    html_url: "https://survey.prismself.vip",
    description: "面向无性恋社群的问卷与卡片生成工具。",
    language: "HTML",
    stargazers_count: 0,
    archived: true,
    fork: false,
  },
  {
    name: "Bgm2NeoDB",
    html_url: "https://github.com/KrelinnBios/Bgm2NeoDB",
    description: "将 Bangumi 收藏迁移到 NeoDB 的本地网页工具。",
    language: "Python",
    stargazers_count: 1,
    archived: true,
    fork: false,
  },
  {
    name: "YamiboReaderLite",
    html_url: "https://github.com/KrelinnBios/YamiboReaderLite",
    description: "面向百合会论坛的非官方 Android 阅读客户端。",
    language: "Kotlin",
    stargazers_count: 26,
    archived: true,
    fork: false,
  },
];

const projectOrder = fallbackRepos.map((repo) => repo.name);
const knownArchivedProjects = new Set(fallbackRepos.filter((repo) => repo.archived).map((repo) => repo.name));

const excludedProjects = new Set([
  "KrelinnBios",
  "GitHubProfileLanguageDonut",
  "GitHubProfileContributionFocus",
]);

const languageColors = {
  Kotlin: "#a97bff",
  HTML: "#f06545",
  TypeScript: "#4f86e8",
  JavaScript: "#f1e05a",
  Python: "#3572a5",
  MDX: "#fcb32c",
};

const projectList = document.querySelector("#project-list");
const repoCount = document.querySelector("#repo-count");
const projectFilters = document.querySelector("#project-filters");
const welcomePopup = document.querySelector("#welcome-popup");
const contactEmail = document.querySelector(".contact-email");
const copyToast = document.querySelector("#copy-toast");

let copyToastTimer = 0;

function showCopyToast(message) {
  if (!copyToast) return;
  copyToast.textContent = message;
  copyToast.classList.add("is-visible");
  window.clearTimeout(copyToastTimer);
  copyToastTimer = window.setTimeout(() => {
    copyToast.classList.remove("is-visible");
  }, 1800);
}

if (welcomePopup) {
  window.setTimeout(() => {
    welcomePopup.classList.add("is-closing");
    window.setTimeout(() => {
      welcomePopup.hidden = true;
    }, 160);
  }, 2000);
}

if (contactEmail) {
  contactEmail.addEventListener("click", async (event) => {
    event.preventDefault();
    const address = contactEmail.getAttribute("href").replace(/^mailto:/i, "");
    try {
      await navigator.clipboard.writeText(address);
    } catch (error) {
      const tempInput = document.createElement("input");
      tempInput.value = address;
      document.body.appendChild(tempInput);
      tempInput.select();
      document.execCommand("copy");
      document.body.removeChild(tempInput);
    }
    contactEmail.classList.add("is-copied");
    contactEmail.setAttribute("aria-label", `已复制 ${address} 到剪贴板`);
    showCopyToast(`已复制邮箱到剪贴板：${address}`);
    window.clearTimeout(contactEmail._copyTimer);
    contactEmail._copyTimer = window.setTimeout(() => {
      contactEmail.classList.remove("is-copied");
      contactEmail.setAttribute("aria-label", `复制邮箱地址 ${address}`);
    }, 1400);
  });
}

function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>"']/g, (character) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  })[character]);
}

function cleanDescription(description) {
  return (description || "GitHub 公开仓库").replace(/^(?:可复用的\s*)?GitHub Action[:：]?\s*/u, "");
}

function orderProjects(repos) {
  const repoMap = new Map(repos.map((repo) => [repo.name, repo]));
  const fallbackMap = new Map(fallbackRepos.map((repo) => [repo.name, repo]));
  const merged = new Map();

  for (const source of [repoMap, fallbackMap]) {
    for (const [name, repo] of source) {
      if (!repo || repo.fork || excludedProjects.has(name) || merged.has(name)) continue;
      merged.set(name, repo);
    }
  }

  const known = projectOrder.filter((name) => merged.has(name));
  const extra = [...merged.keys()].filter((name) => !projectOrder.includes(name));
  const ordered = [...known, ...extra].map((name) => merged.get(name));

  return ordered.length > 0 ? ordered : fallbackRepos.slice();
}

const projectCategories = [
  { key: "site", label: "独立站点", names: ["Which Me", "PrismSelf"] },
  { key: "app", label: "Android 应用", names: ["NeoDBLite", "YamiboPlus", "YamiboReaderLite"] },
  { key: "tool", label: "网页工具", names: ["Toolbox", "AceSurvey", "Bgm2NeoDB"] },
];

const projectCategoryKeys = new Map(
  projectCategories.flatMap((category) => category.names.map((name) => [name, category.key]))
);

const otherCategory = { key: "other", label: "其他" };

let activeFilter = "all";
let currentProjects = [];
let renderedProjectFilters = "";
let renderedProjectRows = "";

function categoryKeyOf(name) {
  return projectCategoryKeys.get(name) || otherCategory.key;
}

function renderProjectFilters() {
  if (!projectFilters) return;

  const counts = new Map([["all", currentProjects.length]]);
  for (const repo of currentProjects) {
    const key = categoryKeyOf(repo.name);
    counts.set(key, (counts.get(key) || 0) + 1);
  }

  if (!counts.has(activeFilter)) activeFilter = "all";

  const categories = [...projectCategories, otherCategory].filter((category) => counts.get(category.key));
  const chips = [{ key: "all", label: "全部" }, ...categories];

  const markup = chips
    .map((chip) => {
      const active = chip.key === activeFilter;
      return `
        <button class="filter-chip${active ? " is-active" : ""}" type="button" data-filter="${chip.key}" aria-pressed="${active}">
          <span>${escapeHtml(chip.label)}</span>
        </button>
      `;
    })
    .join("");

  if (markup !== renderedProjectFilters) {
    projectFilters.innerHTML = markup;
    renderedProjectFilters = markup;
  }
}

function renderProjectRows() {
  const projects =
    activeFilter === "all"
      ? currentProjects
      : currentProjects.filter((repo) => categoryKeyOf(repo.name) === activeFilter);

  repoCount.textContent = projects.length;
  const markup = projects
    .map((repo, index) => {
      const language = repo.language || "Profile";
      const color = languageColors[repo.language] || "#8b949e";
      const stars = Number(repo.stargazers_count) || 0;
      const archiveLabel = repo.archived || knownArchivedProjects.has(repo.name)
        ? '<span class="archived">ARCHIVED</span>'
        : "";
      const description = repo.name === "PrismSelf"
        ? "围绕性别理论、心理概念与人际关系的中文知识库。"
        : cleanDescription(repo.description);
      const projectUrl =
        repo.name === "PrismSelf"
          ? "https://prismself.vip/"
          : repo.name === "AceSurvey"
            ? "https://survey.prismself.vip"
            : repo.name === "Toolbox"
              ? "https://usetoolbox.link/"
              : repo.html_url;

      return `
        <a class="project-row" href="${escapeHtml(projectUrl)}" target="_blank" rel="noreferrer">
          <span class="project-index">${String(index + 1).padStart(2, "0")}</span>
          <h3 class="project-title">${escapeHtml(repo.name)}</h3>
          <p class="project-description">${escapeHtml(description)}</p>
          <span class="project-meta">
            <span class="language">
              <span class="language-dot" style="--language-color: ${color}"></span>
              ${escapeHtml(language)}
            </span>
            <span class="stars" aria-label="${stars} 个星标">
              <span aria-hidden="true">★</span>
              <span>${stars}</span>
            </span>
            ${archiveLabel}
          </span>
        </a>
      `;
    })
    .join("");

  if (markup !== renderedProjectRows) {
    projectList.innerHTML = markup;
    renderedProjectRows = markup;
  }
}

function renderProjects(repos) {
  currentProjects = orderProjects(repos);
  renderProjectFilters();
  renderProjectRows();
}

if (projectFilters) {
  const panel = projectFilters.closest(".projects");
  let stickyFrame = null;
  const updateStickyFilter = () => {
    if (stickyFrame !== null) return;
    stickyFrame = requestAnimationFrame(() => {
      stickyFrame = null;
      const hasOwnScrollport = panel && getComputedStyle(panel).overflowY === "auto";
      const inset = Number.parseFloat(getComputedStyle(projectFilters).top) || 0;
      const top = inset + (hasOwnScrollport
        ? panel.getBoundingClientRect().top + panel.clientTop + Number.parseFloat(getComputedStyle(panel).paddingTop)
        : 0);
      projectFilters.toggleAttribute(
        "data-stuck",
        Math.abs(projectFilters.getBoundingClientRect().top - top) < 0.5,
      );
    });
  };

  document.addEventListener("scroll", updateStickyFilter, { capture: true, passive: true });
  window.addEventListener("resize", updateStickyFilter, { passive: true });
  const filterResizeObserver = new ResizeObserver(updateStickyFilter);
  if (panel) filterResizeObserver.observe(panel);
  if (projectList) filterResizeObserver.observe(projectList);
  updateStickyFilter();

  projectFilters.addEventListener("click", (event) => {
    const chip = event.target.closest(".filter-chip");
    if (!chip) return;
    const nextFilter = chip.dataset.filter || "all";
    if (nextFilter === activeFilter) return;
    activeFilter = nextFilter;
    for (const button of projectFilters.querySelectorAll(".filter-chip")) {
      const active = button.dataset.filter === activeFilter;
      button.classList.toggle("is-active", active);
      button.setAttribute("aria-pressed", String(active));
    }
    renderProjectRows();
  });
}

async function loadProjects() {
  renderProjects(fallbackRepos);

  try {
    const response = await fetch("./repos.json", {
      headers: { Accept: "application/json" },
    });

    if (!response.ok) throw new Error(`repos.json ${response.status}`);

    const repos = await response.json();
    renderProjects(repos);
  } catch (error) {
    console.warn("Could not refresh project data:", error);
  }
}

loadProjects();

const footerYear = document.querySelector("#footer-year");
if (footerYear) {
  footerYear.textContent = new Date().getFullYear();
}

function initializeScrollbar() {
  if (!window.ResizeObserver || !window.PointerEvent) return;

  const root = document.documentElement;
  const thumb = document.createElement("div");
  thumb.className = "page-scrollbar";
  thumb.tabIndex = 0;
  thumb.setAttribute("role", "scrollbar");
  thumb.setAttribute("aria-label", "页面滚动条");
  thumb.setAttribute("aria-controls", "main");
  thumb.setAttribute("aria-orientation", "vertical");
  thumb.setAttribute("aria-valuemin", "0");
  document.body.appendChild(thumb);

  let frame = 0;
  let drag = null;
  let measurements = null;
  const isTouchDevice = window.matchMedia && (
    window.matchMedia('(hover: none)').matches ||
    window.matchMedia('(pointer: coarse)').matches
  );
  let scrollTimer = null;
  let thumbVisible = false;

  function measure() {
    if (!measurements) {
      const height = root.clientHeight;
      const contentHeight = root.scrollHeight;
      const range = Math.max(0, contentHeight - height);
      const size = Math.min(height, Math.max(32, height * height / contentHeight));
      measurements = { range, size, travel: height - size };
    }
    return measurements;
  }

  function update() {
    frame = 0;
    const { range, size, travel } = measure();
    const position = Math.max(0, Math.min(range, window.scrollY));

    // 移动端：仅在滚动时显示
    if (isTouchDevice && !drag) {
      thumb.hidden = range === 0 || !thumbVisible;
    } else {
      thumb.hidden = range === 0;
    }

    thumb.style.height = `${size}px`;
    thumb.style.transform = `translateY(${range ? position / range * travel : 0}px)`;
    thumb.setAttribute("aria-valuemax", String(Math.round(range)));
    thumb.setAttribute("aria-valuenow", String(Math.round(position)));
  }

  function scheduleUpdate() {
    if (!frame) frame = window.requestAnimationFrame(update);
  }

  function invalidateMeasurements() {
    measurements = null;
    scheduleUpdate();
  }

  function showThumb() {
    if (!isTouchDevice) return;
    thumbVisible = true;
    if (scrollTimer) clearTimeout(scrollTimer);
    scheduleUpdate();
    scrollTimer = setTimeout(() => {
      thumbVisible = false;
      scheduleUpdate();
    }, 500);
  }

  thumb.addEventListener("pointerdown", (event) => {
    if (event.button !== 0 || !event.isPrimary) return;
    event.preventDefault();
    thumb.setPointerCapture(event.pointerId);
    drag = { pointerId: event.pointerId, offset: event.clientY - thumb.getBoundingClientRect().top };
    thumb.classList.add("is-dragging");
  });

  thumb.addEventListener("pointermove", (event) => {
    if (!drag || drag.pointerId !== event.pointerId) return;
    const { range, travel } = measure();
    const position = Math.max(0, Math.min(travel, event.clientY - drag.offset));
    window.scrollTo({ top: travel ? position / travel * range : 0, behavior: "instant" });
  });

  function stopDragging() {
    drag = null;
    thumb.classList.remove("is-dragging");
  }

  thumb.addEventListener("pointerup", stopDragging);
  thumb.addEventListener("pointercancel", stopDragging);
  thumb.addEventListener("lostpointercapture", stopDragging);
  thumb.addEventListener("keydown", (event) => {
    const { range } = measure();
    const targets = {
      ArrowUp: window.scrollY - 40,
      ArrowDown: window.scrollY + 40,
      PageUp: window.scrollY - root.clientHeight,
      PageDown: window.scrollY + root.clientHeight,
      Home: 0,
      End: range,
    };
    if (!(event.key in targets)) return;
    event.preventDefault();
    window.scrollTo({ top: Math.max(0, Math.min(range, targets[event.key])), behavior: "instant" });
  });

  window.addEventListener("scroll", scheduleUpdate, { passive: true });
  window.addEventListener("scroll", showThumb, { passive: true });
  window.addEventListener("touchmove", showThumb, { passive: true });
  window.addEventListener("resize", invalidateMeasurements);
  new ResizeObserver(invalidateMeasurements).observe(document.body);
  root.classList.add("has-page-scrollbar");
  update();
}

initializeScrollbar();

function initializeProfileLinkPress() {
  const links = document.querySelectorAll(".profile-link");
  document.addEventListener("pointerdown", (event) => {
    const target = event.target instanceof Element ? event.target.closest(".profile-link") : null;
    links.forEach((link) => {
      if (link !== target) link.classList.remove("is-pressed");
    });
    if (target) target.classList.add("is-pressed");
  });
  links.forEach((link) => {
    link.addEventListener("pointerleave", () => link.classList.remove("is-pressed"));
    link.addEventListener("pointercancel", () => link.classList.remove("is-pressed"));
  });
}

initializeProfileLinkPress();
