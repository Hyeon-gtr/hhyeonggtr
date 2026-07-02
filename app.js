const DATA_URL = "data.json";
const LANGUAGE_KEY = "hyeon:selected-language";
const ADMIN_PASSWORD_KEY = "hyeon:admin-password";
const THEME_KEY = "hyeon:selected-theme";
const DEFAULT_ADMIN_PASSWORD = "akxoddl104";
const THEME_OPTIONS = ["light", "dark", "system"];
const BACK_TO_TOP_SCROLL_OFFSET = 500;
const ADMIN_TABS = [
  { id: "site", label: "Site / Header" },
  { id: "hero", label: "Hero" },
  { id: "banners", label: "Banners" },
  { id: "about", label: "About" },
  { id: "strengths", label: "Strengths" },
  { id: "gear", label: "Gear" },
  { id: "sound", label: "Playing Style" },
  { id: "teams", label: "Teams / Projects" },
  { id: "instagram", label: "Instagram" },
  { id: "gallery", label: "Gallery" },
  { id: "contact", label: "Contact / Inquiry Form" },
  { id: "footer", label: "Footer" },
  { id: "advanced", label: "Advanced JSON" }
];

const state = {
  data: null,
  initialData: null,
  lang: "ko",
  theme: "system",
  effectiveTheme: "light",
  menuOpen: false,
  adminOpen: false,
  adminAuthenticated: false,
  adminTab: "site",
  adminMessage: ""
};

const app = document.getElementById("app");
let adminRoot = null;
let jsonApplyTimer = null;
let revealObserver = null;

init();

async function init() {
  try {
    state.data = await loadData();
    state.initialData = cloneData(state.data);
    state.lang = getInitialLanguage(state.data);
    state.theme = getInitialTheme(state.data);
    applyTheme();
    bindGlobalShortcuts();
    renderPublic();
  } catch (error) {
    console.error(error);
    renderLoadError();
  }
}

async function loadData() {
  const response = await fetch(DATA_URL, { cache: "no-store" });
  if (!response.ok) {
    throw new Error(`Unable to load ${DATA_URL}`);
  }
  return response.json();
}

function bindGlobalShortcuts() {
  document.addEventListener("keydown", (event) => {
    const isShortcut = (event.ctrlKey || event.metaKey) && event.shiftKey && event.key.toLowerCase() === "a";
    if (!isShortcut) return;
    event.preventDefault();
    openAdmin();
  });

  const media = window.matchMedia?.("(prefers-color-scheme: dark)");
  media?.addEventListener?.("change", () => {
    if (state.theme === "system") {
      applyTheme();
    }
  });

  window.addEventListener("scroll", updateBackToTopVisibility, { passive: true });
  window.addEventListener("resize", updateBackToTopVisibility);
}

function renderPublic() {
  applyDocumentMeta();
  document.body.classList.toggle("menu-is-open", state.menuOpen);
  document.body.classList.toggle("admin-is-open", state.adminOpen);
  app.className = "app-shell";
  app.replaceChildren(renderHeader(), renderMain(), renderFooter(), renderBackToTopButton());
  setupRevealAnimations();
  updateBackToTopVisibility();
}

function setupRevealAnimations() {
  if (revealObserver) {
    revealObserver.disconnect();
    revealObserver = null;
  }

  const targets = collectRevealTargets();
  if (!targets.length) return;

  targets.forEach((target) => {
    target.classList.add("reveal");
    if (target.matches(".image-frame")) {
      target.classList.add("reveal-image");
    }
  });

  const prefersReducedMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
  if (prefersReducedMotion || !("IntersectionObserver" in window)) {
    targets.forEach((target) => target.classList.add("reveal-visible"));
    return;
  }

  revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("reveal-visible");
      observer.unobserve(entry.target);
    });
  }, {
    rootMargin: "0px 0px -8% 0px",
    threshold: 0.12
  });

  targets.forEach((target) => revealObserver.observe(target));
}

function collectRevealTargets() {
  const selectors = [
    ".hero__copy > *",
    ".hero__media > .image-frame",
    ".hero__press-stack > .image-frame",
    ".banner-card",
    ".section-heading",
    ".about-layout__photo",
    ".editorial-copy",
    ".feature-card",
    ".gear-card",
    ".sound-lead",
    ".index-block",
    ".team-card",
    ".account-row",
    ".embed-frame",
    ".postcard",
    ".contact-sheet-card",
    ".contact-card",
    ".inquiry-form"
  ];
  const targets = [];
  const seen = new Set();

  app.querySelectorAll(selectors.join(",")).forEach((target) => {
    if (seen.has(target)) return;
    seen.add(target);
    setRevealDelay(target);
    targets.push(target);
  });

  return targets;
}

function setRevealDelay(target) {
  const parent = target.parentElement;
  const siblingIndex = parent ? Array.from(parent.children).indexOf(target) : 0;
  const isHero = Boolean(target.closest(".hero"));
  const staggered = target.matches(".banner-card, .feature-card, .gear-card, .index-block, .team-card, .postcard, .contact-sheet-card, .contact-card");
  const delay = isHero ? Math.min(siblingIndex * 70, 350) : staggered ? Math.min(siblingIndex * 55, 260) : 0;

  target.style.setProperty("--reveal-delay", `${delay}ms`);
}

function renderHeader() {
  const header = createEl("header", "site-header");
  const inner = createEl("div", "site-header__inner");
  const brand = createEl("a", "brand");
  const logo = createLogoMark(state.data.site?.logo);
  const name = createEl("span", "brand__name", state.data.site?.name || "HYEON");
  const nav = createEl("nav", `site-nav${state.menuOpen ? " is-open" : ""}`);
  const menuList = createEl("ul", "site-nav__list");
  const actions = createEl("div", "site-header__actions");
  const languageSwitch = createEl("div", "language-switch");
  const themeButton = createEl("button", "theme-toggle");
  const adminButton = createEl("button", "admin-entry", t("ui.admin"));
  const menuButton = createEl("button", "menu-toggle");

  brand.href = "#home";
  brand.setAttribute("aria-label", state.data.site?.name || "HYEON");
  brand.append(logo, name);

  visibleItems(state.data.menu).forEach((item) => {
    const li = createEl("li");
    const link = createEl("a", "site-nav__link", localText(item.label));
    setHref(link, item.href || "#");
    link.addEventListener("click", () => {
      state.menuOpen = false;
      document.body.classList.remove("menu-is-open");
      nav.classList.remove("is-open");
      menuButton.setAttribute("aria-expanded", "false");
    });
    li.append(link);
    menuList.append(li);
  });

  languageSwitch.setAttribute("aria-label", t("ui.language"));
  getLanguages().forEach((language) => {
    const button = createEl("button", "language-switch__button", language.shortLabel || language.code.toUpperCase());
    button.type = "button";
    button.title = language.label || language.code;
    button.setAttribute("aria-pressed", String(language.code === state.lang));
    button.addEventListener("click", () => {
      state.lang = language.code;
      state.menuOpen = false;
      writeStorage(LANGUAGE_KEY, state.lang);
      renderPublic();
    });
    languageSwitch.append(button);
  });

  adminButton.type = "button";
  adminButton.addEventListener("click", openAdmin);

  themeButton.type = "button";
  themeButton.textContent = getThemeLabel();
  themeButton.title = "Light / Dark / System";
  themeButton.setAttribute("aria-label", `Theme: ${state.theme}`);
  themeButton.addEventListener("click", () => {
    const currentIndex = THEME_OPTIONS.indexOf(state.theme);
    state.theme = THEME_OPTIONS[(currentIndex + 1) % THEME_OPTIONS.length];
    writeStorage(THEME_KEY, state.theme);
    applyTheme();
    renderPublic();
  });

  menuButton.type = "button";
  menuButton.setAttribute("aria-label", state.menuOpen ? t("ui.closeMenu") : t("ui.menu"));
  menuButton.setAttribute("aria-expanded", String(state.menuOpen));
  menuButton.append(createEl("span"), createEl("span"), createEl("span"));
  menuButton.addEventListener("click", () => {
    state.menuOpen = !state.menuOpen;
    renderPublic();
  });

  nav.append(menuList);
  actions.append(languageSwitch, themeButton, adminButton, menuButton);
  inner.append(brand, nav, actions);
  header.append(inner);
  return header;
}

function renderMain() {
  const main = createEl("main");
  main.append(
    renderHero(),
    renderBanners(),
    renderAbout(),
    renderStrengths(),
    renderGear(),
    renderSound(),
    renderTeams(),
    renderInstagram(),
    renderGallery(),
    renderContact()
  );
  return main;
}

function renderHero() {
  const section = createEl("section", "hero");
  section.id = "home";

  const copy = createEl("div", "hero__copy");
  const issue = createEl("p", "eyebrow", `${state.data.site?.issueLabel || "ISSUE"} / ${state.data.site?.locationLabel || "SEOUL-TOKYO"}`);
  const title = createEl("h1", "hero__title", state.data.site?.name || "HYEON");
  const role = createEl("p", "hero__role", t("hero.roleTitle"));
  const intro = createEl("p", "hero__intro", t("hero.intro"));
  const notes = renderInlineTags(visibleItems(state.data.hero?.notes).map((item) => localText(item.label)), "hero__notes");
  const buttons = createEl("div", "hero__buttons");

  visibleItems(state.data.hero?.buttons).forEach((buttonData) => {
    const link = createEl("a", `button button--${buttonData.style || "secondary"}`, localText(buttonData.label));
    setHref(link, buttonData.href || "#");
    buttons.append(link);
  });

  copy.append(issue, title, role, intro, notes, buttons);

  const media = createEl("div", "hero__media");
  const mainImage = createImageFrame(state.data.site?.heroImage, "hero", "hero__image", state.data.site?.name || "HYEON");
  const pressStack = createEl("div", "hero__press-stack");
  pressStack.append(
    createImageFrame(state.data.site?.profileImage, "profile", "hero__profile-image", state.data.site?.name || "HYEON"),
    createImageFrame(state.data.site?.businessCardImage, "businessCard", "hero__business-card", state.data.site?.name || "HYEON")
  );
  media.append(mainImage, pressStack);

  section.append(copy, media);
  return section;
}

function renderBanners() {
  const banners = visibleItems(state.data.banners).filter(isBannerCurrent);
  const wrap = createEl("section", "banner-strip");

  banners.forEach((banner) => {
    const item = banner.url ? createEl("a", `banner-card banner-card--${banner.type || "olive"}`) : createEl("article", `banner-card banner-card--${banner.type || "olive"}`);
    if (banner.url) setHref(item, banner.url);
    item.append(
      createEl("strong", "banner-card__text", localText(banner.text)),
      createEl("span", "banner-card__subtext", localText(banner.subtext))
    );
    wrap.append(item);
  });

  return wrap;
}

function renderAbout() {
  const section = createSection("about");
  const layout = createEl("div", "about-layout");
  const photo = createImageFrame(state.data.site?.profileImage, "profile", "about-layout__photo", state.data.site?.name || "HYEON");
  const copy = createEl("article", "editorial-copy");
  const paragraphs = getLocalizedArray(state.data.about?.paragraphs);

  paragraphs.forEach((paragraph) => {
    copy.append(createEl("p", "", paragraph));
  });

  layout.append(photo, copy);
  section.append(layout);
  return section;
}

function renderStrengths() {
  const section = createSection("strengths");
  const grid = createEl("div", "feature-grid");

  visibleItems(state.data.strengths).forEach((strength) => {
    const card = createEl("article", "feature-card");
    card.append(
      createEl("span", "feature-card__label", strength.label || ""),
      createEl("h3", "feature-card__title", localText(strength.title)),
      createEl("p", "feature-card__description", localText(strength.description))
    );
    grid.append(card);
  });

  section.append(grid);
  return section;
}

function renderGear() {
  const section = createSection("gear");
  const grid = createEl("div", "gear-grid");

  visibleItems(state.data.gear).forEach((item) => {
    const card = createEl("article", "gear-card");
    const body = createEl("div", "gear-card__body");
    body.append(
      createEl("span", "gear-card__category", item.category || ""),
      createEl("h3", "gear-card__title", item.name || ""),
      createEl("p", "gear-card__description", localText(item.description)),
      renderInlineTags(item.tags || [], "gear-card__tags")
    );
    card.append(createImageFrame(item.image, "gear", "gear-card__image", item.name), body);
    grid.append(card);
  });

  section.append(grid);
  return section;
}

function renderSound() {
  const section = createSection("sound");
  const layout = createEl("div", "sound-layout");
  const description = createEl("p", "sound-lead", localText(state.data.sound?.description));
  const indexes = createEl("div", "sound-indexes");

  indexes.append(
    renderIndexBlock("Genre", visibleItems(state.data.sound?.genreTags)),
    renderIndexBlock("Tone Words", visibleItems(state.data.sound?.toneWords)),
    renderIndexBlock("Setup", visibleItems(state.data.sound?.setupTags))
  );

  layout.append(description, indexes);
  section.append(layout);
  return section;
}

function renderTeams() {
  const section = createSection("teams");
  const grid = createEl("div", "team-grid");

  visibleItems(state.data.teams).forEach((team) => {
    const card = createEl("article", "team-card");
    const body = createEl("div", "team-card__body");
    const links = visibleItems(team.links).filter((link) => link.url);

    body.append(
      createEl("span", "team-card__role", localText(team.role)),
      createEl("h3", "team-card__title", team.name || ""),
      createEl("p", "team-card__description", localText(team.description))
    );

    if (links.length) {
      const linkWrap = createEl("div", "team-card__links");
      links.forEach((linkData) => {
        const link = createEl("a", "text-link", linkData.label || t("ui.open"));
        setHref(link, linkData.url);
        linkWrap.append(link);
      });
      body.append(linkWrap);
    }

    card.append(createImageFrame(team.image, "team", "team-card__image", team.name), body);
    grid.append(card);
  });

  section.append(grid);
  return section;
}

function renderInstagram() {
  const section = createSection("instagram");
  const config = state.data.instagram || {};
  const account = createEl("div", "account-row");
  const profileButton = createEl("a", "button button--primary", localText(config.portfolioCtaLabel) || t("ui.viewInstagram"));

  setHref(profileButton, config.profileUrl || "#");
  account.append(createEl("span", "account-row__handle", config.username || "@hhyeon_0302"), profileButton);
  section.append(account);

  if (config.mode === "embed") {
    if (config.embedCode) {
      section.append(createEmbedFrame(config.embedCode));
    } else {
      section.append(createEl("div", "empty-state", "EMBED CODE PENDING"));
    }
    return section;
  }

  const grid = createEl("div", "instagram-grid");
  visibleItems(config.posts).forEach((post) => {
    const card = createEl("article", "postcard");
    const caption = createEl("p", "postcard__caption", localText(post.caption));
    const link = createEl("a", "text-link", t("ui.open"));

    setHref(link, post.url || config.profileUrl || "#");
    card.append(createImageFrame(post.image, "instagram", "postcard__image", localText(post.caption)), caption, link);
    grid.append(card);
  });

  section.append(grid);
  return section;
}

function renderGallery() {
  const section = createSection("gallery");
  const grid = createEl("div", "gallery-grid");

  visibleItems(state.data.gallery).forEach((item) => {
    const figure = createEl("figure", "contact-sheet-card");
    const caption = createEl("figcaption", "contact-sheet-card__caption");
    caption.append(
      createEl("span", "contact-sheet-card__category", localText(item.category)),
      createEl("strong", "contact-sheet-card__title", localText(item.title))
    );
    figure.append(createImageFrame(item.image, item.placeholder || "gallery", "contact-sheet-card__image", localText(item.alt)), caption);
    grid.append(figure);
  });

  section.append(grid);
  return section;
}

function renderContact() {
  const section = createSection("contact");
  const grid = createEl("div", "contact-grid");

  visibleItems(state.data.contactLinks).forEach((item) => {
    const hasHref = Boolean(item.href && isSafeUrl(item.href));
    const card = hasHref ? createEl("a", "contact-card") : createEl("article", "contact-card contact-card--pending");
    if (hasHref) setHref(card, item.href);

    card.append(
      createEl("span", "contact-card__label", localText(item.label)),
      createEl("strong", "contact-card__value", localText(item.value) || t("ui.pending")),
      createEl("span", "contact-card__type", item.type || t("ui.contact"))
    );
    grid.append(card);
  });

  section.append(grid);
  if (state.data.contactForm?.visible !== false) {
    section.append(renderInquiryForm());
  }
  return section;
}

function renderInquiryForm() {
  const config = state.data.contactForm || {};
  const form = createEl("form", "inquiry-form");
  const heading = createEl("div", "inquiry-form__heading");
  const fields = createEl("div", "inquiry-form__fields");
  const helper = renderInquiryHelper(config);
  const noteText = localText(config.formSubmitNote);
  const note = noteText ? createEl("p", "inquiry-form__note", noteText) : null;
  const submit = createEl("button", "button button--primary", localText(config.submitLabel) || "Send");

  heading.append(
    createEl("h3", "inquiry-form__title", localText(config.title) || "Site Inquiry Form"),
    helper
  );
  if (note) heading.append(note);

  visibleItems(config.fields).forEach((field) => {
    const fieldWrap = createEl("label", `inquiry-field inquiry-field--${field.type === "textarea" ? "wide" : "short"}`);
    const label = createEl("span", "", localText(field.label));
    const control = field.type === "textarea" ? createEl("textarea", "inquiry-input") : createEl("input", "inquiry-input");

    control.name = field.id;
    control.required = Boolean(field.required);
    control.placeholder = localText(field.placeholder);
    if (field.type !== "textarea") {
      control.type = field.type || "text";
    }

    fieldWrap.append(label, control);
    fields.append(fieldWrap);
  });

  submit.type = "submit";
  form.noValidate = true;
  form.addEventListener("submit", handleInquirySubmit);
  form.append(heading, fields, submit, createInquiryStatus());
  return form;
}

function renderInquiryHelper(config) {
  const wrap = createEl("div", "inquiry-form__helper");
  const helperText = localText(config.helperText);
  const instagram = state.data.instagram || {};
  const profileUrl = instagram.profileUrl || "";

  helperText
    .split(/\n+/)
    .map((line) => line.trim())
    .filter(Boolean)
    .forEach((line) => wrap.append(createEl("p", "", line)));

  if (profileUrl && isSafeUrl(profileUrl)) {
    const link = createEl("a", "text-link inquiry-form__portfolio-link", localText(instagram.portfolioCtaLabel) || t("ui.viewInstagram"));
    setHref(link, profileUrl);
    wrap.append(link);
  }

  return wrap;
}

async function handleInquirySubmit(event) {
  event.preventDefault();

  const form = event.currentTarget;
  const config = state.data.contactForm || {};
  const values = collectInquiryValues(form, config);
  const validation = validateInquiryValues(values, config, form);

  if (!validation.ok) {
    showInquiryStatus(form, validation.message.replace(/\n/g, " "), "error");
    window.alert(validation.message);
    validation.control?.focus();
    return;
  }

  setInquirySubmitting(form, true);
  showInquiryStatus(form, inquirySendingMessage(), "pending");

  const recipient = String(config.recipientEmail || "kevin104@naver.com").trim();
  const name = getInquiryName(values) || "Unknown";
  const subjectPrefix = config.subjectPrefix || "Session Inquiry from";
  const subject = `${subjectPrefix} ${name}`;
  const payload = buildInquiryPayload(values, config, { recipient, subject });

  try {
    if (config.formMode === "formsubmit") {
      await submitFormSubmitInquiry(config.formSubmitEndpoint, payload);
    } else if (config.formMode === "external" && isSafeExternalFormUrl(config.externalActionUrl)) {
      await submitExternalInquiry(config.externalActionUrl, payload);
    } else {
      await submitApiInquiry(config.apiEndpoint || "/api/contact", payload);
    }

    form.reset();
    showInquiryStatus(form, inquirySuccessMessage(), "success");
  } catch (error) {
    console.error(error);
    showInquiryStatus(form, inquiryErrorMessage(error), "error");
  } finally {
    setInquirySubmitting(form, false);
  }
}

function collectInquiryValues(form, config) {
  const values = {};
  visibleItems(config.fields).forEach((field) => {
    const key = String(field.id || "");
    const control = form.elements[key];
    const value = control ? String(control.value || "").trim() : "";
    values[key] = value;
    values[normalizeInquiryKey(key)] = value;
  });
  return values;
}

function normalizeInquiryKey(key) {
  return String(key || "").replace(/[^a-z0-9]/gi, "").toLowerCase();
}

function getInquiryValue(values, key) {
  return values[key] || values[normalizeInquiryKey(key)] || "";
}

function getInquiryName(values) {
  return getInquiryValue(values, "name") || getInquiryValue(values, "fullName") || getInquiryValue(values, "full_name");
}

function validateInquiryValues(values, config, form) {
  const requiredLabel = {
    ko: "필수 항목을 입력해주세요.",
    en: "Please fill in the required fields.",
    ja: "必須項目を入力してください。",
    zh: "请填写必填项目。"
  };
  const invalidUrlLabel = {
    ko: "올바른 링크 형식으로 입력해주세요. 예: https://example.com",
    en: "Please enter a valid link. Example: https://example.com",
    ja: "正しいリンク形式で入力してください。例: https://example.com",
    zh: "请输入有效链接。例如：https://example.com"
  };

  for (const field of visibleItems(config.fields)) {
    const key = String(field.id || "");
    const value = getInquiryValue(values, key);
    const control = form.elements[key];

    if (field.required && !value) {
      return {
        ok: false,
        message: `${requiredLabel[state.lang] || requiredLabel.ko}\n- ${localText(field.label)}`,
        control
      };
    }

    if (field.type === "url" && value) {
      try {
        new URL(value);
      } catch {
        return {
          ok: false,
          message: `${invalidUrlLabel[state.lang] || invalidUrlLabel.ko}\n- ${localText(field.label)}`,
          control
        };
      }
    }
  }

  return { ok: true };
}

function buildInquiryBody(values, config) {
  return buildInquiryEntries(values, config)
    .map((entry) => `${entry.label}: ${entry.value || "-"}`)
    .join("\n");
}

function buildInquiryEntries(values, config) {
  return visibleItems(config.fields).map((field) => ({
    id: String(field.id || ""),
    label: localText(field.label),
    value: getInquiryValue(values, field.id)
  }));
}

function buildInquiryPayload(values, config, meta) {
  return {
    recipientEmail: meta.recipient,
    subject: meta.subject,
    name: getInquiryName(values),
    contact: getInquiryValue(values, "contact"),
    language: state.lang,
    pageUrl: window.location.href,
    fields: buildInquiryEntries(values, config),
    body: buildInquiryBody(values, config)
  };
}

function createInquiryStatus() {
  const status = createEl("div", "inquiry-form__status");
  status.setAttribute("aria-live", "polite");
  return status;
}

function showInquiryStatus(form, message, status) {
  const target = form.querySelector(".inquiry-form__status");
  if (!target) return;

  target.dataset.status = status || "";
  target.replaceChildren(createEl("span", "", message));
}

function inquirySendingMessage() {
  const messages = {
    ko: "문의 내용을 보내는 중입니다...",
    en: "Sending your inquiry...",
    ja: "問い合わせ内容を送信しています...",
    zh: "正在发送咨询内容..."
  };
  return messages[state.lang] || messages.ko;
}

function inquirySuccessMessage() {
  const messages = {
    ko: "문의가 전송되었습니다. 확인 후 연락드릴게요.",
    en: "Your inquiry has been sent. I will get back to you after checking it.",
    ja: "問い合わせを送信しました。確認後、連絡します。",
    zh: "咨询已发送。确认后会尽快联系你。"
  };
  return messages[state.lang] || messages.ko;
}

function inquiryErrorMessage(error) {
  const messages = {
    ko: "문의 전송에 실패했습니다. 인스타그램 또는 이메일로 문의해주세요.",
    en: "The inquiry could not be sent. Please contact me through Instagram or email.",
    ja: "問い合わせを送信できませんでした。Instagramまたはメールでご連絡ください。",
    zh: "咨询发送失败。请通过 Instagram 或邮箱联系我。"
  };
  return error?.userMessage || messages[state.lang] || messages.ko;
}

function setInquirySubmitting(form, isSubmitting) {
  const submit = form.querySelector('button[type="submit"]');
  if (submit) submit.disabled = isSubmitting;
  form.classList.toggle("is-submitting", isSubmitting);
}

async function submitApiInquiry(endpoint, payload) {
  const response = await fetch(endpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload)
  });
  return readInquiryResponse(response);
}

async function submitFormSubmitInquiry(endpoint, payload) {
  const target = endpoint || "https://formsubmit.co/ajax/kevin104@naver.com";
  const response = await fetch(target, {
    method: "POST",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json"
    },
    body: JSON.stringify(buildFormSubmitData(payload))
  });
  return readInquiryResponse(response);
}

function buildFormSubmitData(payload) {
  const data = {};
  const name = payload.name || "Unknown";
  const contact = payload.contact || "";
  const replyTo = extractInquiryEmail(contact);
  const message = buildFormSubmitMessage(payload);

  data.name = name;
  data.email = replyTo;
  data.contact = contact;
  data._replyto = replyTo;
  data._subject = payload.subject || `Session Inquiry from ${name}`;
  data._captcha = "false";
  data.message = message;
  data.pageUrl = payload.pageUrl || "";
  data.language = payload.language || "";

  (payload.fields || []).forEach((field) => {
    if (!field.label) return;
    data[field.label] = field.value || "-";
  });

  return data;
}

function buildFormSubmitMessage(payload) {
  const lines = [];
  (payload.fields || []).forEach((field) => {
    if (!field.label) return;
    lines.push(`${field.label}: ${field.value || "-"}`);
  });
  lines.push(`pageUrl: ${payload.pageUrl || "-"}`);
  lines.push(`language: ${payload.language || "-"}`);
  return lines.join("\n");
}

function extractInquiryEmail(value) {
  const match = String(value || "").match(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i);
  return match ? match[0] : "";
}

async function submitExternalInquiry(actionUrl, payload) {
  const response = await fetch(actionUrl, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload)
  });
  return readInquiryResponse(response);
}

async function readInquiryResponse(response) {
  const result = await response.json().catch(() => ({}));
  if (!response.ok || result.ok === false) {
    const message = result.message || result.error;
    const error = new Error(message || `Inquiry request failed: ${response.status}`);
    if (message) error.userMessage = message;
    throw error;
  }
  return result;
}

function isSafeExternalFormUrl(url) {
  if (!url) return false;
  try {
    const parsed = new URL(url, window.location.href);
    return ["http:", "https:"].includes(parsed.protocol);
  } catch {
    return false;
  }
}

function renderFooter() {
  const footer = createEl("footer", "site-footer");
  const inner = createEl("div", "site-footer__inner");
  const mark = createEl("div", "site-footer__mark");
  const text = createEl("div", "site-footer__text");
  const adminButton = createEl("button", "footer-admin", t("ui.admin"));

  adminButton.type = "button";
  adminButton.addEventListener("click", openAdmin);

  mark.append(createLogoMark(state.data.site?.logo));
  text.append(
    createEl("strong", "", state.data.site?.name || "HYEON"),
    createEl("span", "", localText(state.data.footer?.slogan) || ""),
    createEl("span", "", localText(state.data.footer?.copyright))
  );
  inner.append(mark, text, adminButton);
  footer.append(inner);
  return footer;
}

function renderBackToTopButton() {
  const button = createEl("button", "back-to-top", "TOP");
  button.id = "backToTop";
  button.type = "button";
  button.setAttribute("aria-label", "Back to top");
  button.addEventListener("click", scrollBackToTop);
  return button;
}

function updateBackToTopVisibility() {
  const button = document.getElementById("backToTop");
  if (!button) return;

  const shouldShow = !state.adminOpen && window.scrollY > BACK_TO_TOP_SCROLL_OFFSET && !doesBackToTopOverlapContent(button);
  button.classList.toggle("is-visible", shouldShow);
}

function scrollBackToTop() {
  const prefersReducedMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
  window.scrollTo({ top: 0, behavior: prefersReducedMotion ? "auto" : "smooth" });
}

function doesBackToTopOverlapContent(button) {
  const buttonRect = button.getBoundingClientRect();
  const blockingSelectors = [
    ".contact-card",
    ".inquiry-form input",
    ".inquiry-form textarea",
    ".inquiry-form button[type='submit']",
    ".footer-admin",
    ".admin-entry",
    ".menu-toggle",
    ".language-switch",
    ".theme-toggle"
  ];

  return Array.from(document.querySelectorAll(blockingSelectors.join(","))).some((element) => {
    const rect = element.getBoundingClientRect();
    const visible = rect.width > 0 && rect.height > 0 && rect.bottom > 0 && rect.top < window.innerHeight;
    return visible && rectsIntersect(buttonRect, rect);
  });
}

function rectsIntersect(a, b) {
  return a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top;
}

function createSection(key) {
  const section = createEl("section", "section-band");
  const heading = createEl("div", "section-heading");
  section.id = key;
  heading.append(
    createEl("p", "eyebrow", t(`sections.${key}.kicker`)),
    createEl("h2", "section-heading__title", t(`sections.${key}.title`)),
    createEl("p", "section-heading__description", t(`sections.${key}.description`))
  );
  section.append(heading);
  return section;
}

function renderIndexBlock(title, items) {
  const block = createEl("article", "index-block");
  block.append(createEl("h3", "index-block__title", title));
  items.forEach((item, index) => {
    const row = createEl("div", "index-block__row");
    row.append(createEl("span", "", String(index + 1).padStart(2, "0")), createEl("strong", "", localText(item.text || item)));
    block.append(row);
  });
  return block;
}

function renderInlineTags(tags, className) {
  const list = createEl("ul", `tag-list ${className || ""}`.trim());
  (tags || []).forEach((tag) => {
    const li = createEl("li", "tag-list__item", localText(tag));
    list.append(li);
  });
  return list;
}

function createImageFrame(src, placeholderKey, className, alt) {
  const frame = createEl("div", `image-frame ${className || ""}`.trim());
  const label = placeholderText(placeholderKey || "image");

  const showPlaceholder = () => {
    frame.classList.add("is-missing");
    frame.replaceChildren(createEl("span", "image-frame__placeholder", label));
  };

  if (!src || !isLocalImagePath(src)) {
    showPlaceholder();
    return frame;
  }

  const image = document.createElement("img");
  image.src = src;
  image.alt = alt || label;
  image.loading = "lazy";
  image.decoding = "async";
  image.addEventListener("error", showPlaceholder, { once: true });
  frame.append(image);
  return frame;
}

function createLogoMark(src) {
  const mark = createEl("span", "logo-mark");
  if (!src || !isLocalImagePath(src)) {
    mark.append(createEl("span", "logo-mark__placeholder", placeholderText("logo")));
    return mark;
  }

  const image = document.createElement("img");
  image.src = src;
  image.alt = state.data.site?.name || "HYEON";
  image.loading = "lazy";
  image.decoding = "async";
  image.addEventListener("error", () => {
    mark.replaceChildren(createEl("span", "logo-mark__placeholder", placeholderText("logo")));
  });
  mark.append(image);
  return mark;
}

function createEmbedFrame(embedCode) {
  const frame = document.createElement("iframe");
  frame.className = "embed-frame";
  frame.title = "Instagram embed";
  frame.loading = "lazy";
  frame.sandbox = "allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox";
  frame.srcdoc = `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><style>body{margin:0;background:#fbf7ef;font-family:system-ui,sans-serif}iframe,img,blockquote{max-width:100%}</style></head><body>${embedCode}</body></html>`;
  return frame;
}

function openAdmin() {
  state.adminOpen = true;
  state.adminMessage = "";
  document.body.classList.add("admin-is-open");
  updateBackToTopVisibility();
  renderAdmin();
}

function closeAdmin() {
  state.adminOpen = false;
  state.adminMessage = "";
  document.body.classList.remove("admin-is-open");
  updateBackToTopVisibility();
  removeAdminRoot();
}

function renderAdmin() {
  removeAdminRoot();
  if (!state.adminOpen) return;

  adminRoot = createEl("div", "admin-overlay");
  if (state.adminAuthenticated) {
    adminRoot.append(renderAdminPanel());
  } else {
    adminRoot.append(renderAdminLogin());
  }
  document.body.append(adminRoot);
}

function renderAdminLogin() {
  const card = createEl("form", "admin-login");
  const close = createEl("button", "admin-close", "×");
  const title = createEl("h2", "", "Admin Mode");
  const description = createEl("p", "", "로컬 편집 도구입니다. 관리자 비밀번호를 입력해 주세요.");
  const input = createEl("input", "admin-input");
  const submit = createEl("button", "button button--primary", "열기");
  const message = createEl("p", "admin-message", state.adminMessage);

  close.type = "button";
  close.setAttribute("aria-label", "Close admin");
  close.addEventListener("click", closeAdmin);
  input.type = "password";
  input.placeholder = "Password";
  input.autocomplete = "current-password";
  submit.type = "submit";

  card.addEventListener("submit", (event) => {
    event.preventDefault();
    if (input.value === getAdminPassword()) {
      state.adminAuthenticated = true;
      state.adminMessage = "";
      renderAdmin();
      return;
    }
    state.adminMessage = "비밀번호가 맞지 않습니다.";
    renderAdmin();
  });

  card.append(close, title, description, input, submit, message);
  window.setTimeout(() => input.focus(), 0);
  return card;
}

function renderAdminPanel() {
  const panel = createEl("section", "admin-panel");
  const header = createEl("div", "admin-panel__header");
  const titleWrap = createEl("div");
  const close = createEl("button", "admin-close", "×");

  titleWrap.append(createEl("p", "eyebrow", "LOCAL DIY EDITOR"), createEl("h2", "", "HYEON Admin Mode"));
  close.type = "button";
  close.setAttribute("aria-label", "Close admin");
  close.addEventListener("click", closeAdmin);
  header.append(titleWrap, close);

  panel.append(
    header,
    renderAdminActions(),
    renderAdminTabs(),
    renderAdminCurrentTab()
  );
  return panel;
}

function renderAdminTabs() {
  const tabs = createEl("div", "admin-tabs");
  ADMIN_TABS.forEach((tab) => {
    const button = createEl("button", "admin-tab", tab.label);
    button.type = "button";
    button.setAttribute("aria-pressed", String(state.adminTab === tab.id));
    button.addEventListener("click", () => {
      state.adminTab = tab.id;
      renderAdmin();
    });
    tabs.append(button);
  });
  return tabs;
}

function renderAdminCurrentTab() {
  const renderers = {
    site: renderAdminSiteTab,
    hero: renderAdminHeroTab,
    banners: () => renderAdminCardsTab("Banners", "홈 상단에 표시되는 공지/상태 배너입니다.", state.data.banners, createBannerItem, renderBannerEditor),
    about: renderAdminAboutTab,
    strengths: () => renderAdminCardsTab("Strengths", "HYEON의 강점을 카드로 정리합니다.", state.data.strengths, createStrengthItem, renderStrengthEditor),
    gear: () => renderAdminCardsTab("Gear", "장비 이름, 카테고리, 이미지 경로, 태그를 관리합니다.", state.data.gear, createGearItem, renderGearEditor),
    sound: renderAdminSoundTab,
    teams: () => renderAdminCardsTab("Teams / Projects", "팀과 프로젝트를 추가하거나 숨길 수 있습니다.", state.data.teams, createTeamItem, renderTeamEditor),
    instagram: renderAdminInstagramTab,
    gallery: () => renderAdminCardsTab("Gallery", "프로필, 공연, 장비, 스튜디오 사진 항목을 관리합니다.", state.data.gallery, createGalleryItem, renderGalleryEditor),
    contact: renderAdminContactTab,
    footer: renderAdminFooterTab,
    advanced: renderAdminAdvancedTab
  };

  const renderer = renderers[state.adminTab] || renderers.site;
  const wrap = createEl("div", "admin-tab-panel");
  wrap.append(renderer());
  return wrap;
}

function renderAdminActions() {
  const wrap = createEl("div", "admin-actions");
  const importInput = createEl("input");
  const importLabel = createEl("label", "admin-file-button", "Import JSON");
  const copyButton = createEl("button", "button button--secondary", "Copy JSON");
  const downloadButton = createEl("button", "button button--primary", "Download data.json");
  const resetButton = createEl("button", "button button--secondary", "Reset");
  const passwordInput = createEl("input", "admin-input");
  const savePassword = createEl("button", "button button--secondary", "Save Password");
  const clearPassword = createEl("button", "button button--text", "Use default password");
  const message = createEl("p", "admin-message", state.adminMessage);

  importInput.type = "file";
  importInput.accept = "application/json,.json";
  importInput.hidden = true;
  importInput.addEventListener("change", handleImportJson);
  importLabel.append(importInput);

  copyButton.type = "button";
  copyButton.addEventListener("click", copyJson);
  downloadButton.type = "button";
  downloadButton.addEventListener("click", downloadJson);
  resetButton.type = "button";
  resetButton.addEventListener("click", () => {
    state.data = cloneData(state.initialData);
    state.lang = getInitialLanguage(state.data);
    state.adminMessage = "처음 불러온 data.json으로 되돌렸습니다.";
    renderPublic();
    renderAdmin();
  });

  passwordInput.type = "password";
  passwordInput.placeholder = "New local admin password";
  savePassword.type = "button";
  savePassword.addEventListener("click", () => {
    if (!passwordInput.value.trim()) {
      setAdminMessage("새 비밀번호를 입력해 주세요.");
      return;
    }
    writeStorage(ADMIN_PASSWORD_KEY, passwordInput.value.trim());
    passwordInput.value = "";
    setAdminMessage("로컬 Admin 비밀번호를 변경했습니다.");
  });
  clearPassword.type = "button";
  clearPassword.addEventListener("click", () => {
    removeStorage(ADMIN_PASSWORD_KEY);
    setAdminMessage("기본 비밀번호로 되돌렸습니다.");
  });

  wrap.append(importLabel, copyButton, downloadButton, resetButton, passwordInput, savePassword, clearPassword, message);
  return wrap;
}

function renderAdminSiteTab() {
  const card = createAdminCard("Site / Header", "사이트 이름, 언어, 테마, 이미지 경로, 섹션 제목을 관리합니다.");
  const grid = createEl("div", "admin-field-grid");

  grid.append(
    adminInput("Site name", state.data.site?.name, (value) => setPath(["site", "name"], value)),
    adminInput("Issue label", state.data.site?.issueLabel, (value) => setPath(["site", "issueLabel"], value)),
    adminInput("Location label", state.data.site?.locationLabel, (value) => setPath(["site", "locationLabel"], value)),
    adminSelect("Default theme", state.data.site?.defaultTheme || "system", THEME_OPTIONS, (value) => {
      setPath(["site", "defaultTheme"], value);
      if (!readStorage(THEME_KEY)) {
        state.theme = value;
        applyTheme();
      }
    }),
    adminImageInput("Logo path", state.data.site?.logo, (value) => setPath(["site", "logo"], value), "assets/logo/hyeon-logo.png"),
    adminImageInput("Hero image path", state.data.site?.heroImage, (value) => setPath(["site", "heroImage"], value), "assets/images/hero.jpg"),
    adminImageInput("Profile image path", state.data.site?.profileImage, (value) => setPath(["site", "profileImage"], value), "assets/images/profile.jpg"),
    adminImageInput("Business card path", state.data.site?.businessCardImage, (value) => setPath(["site", "businessCardImage"], value), "assets/images/business-card.jpg")
  );
  card.append(grid, createImageHelp(), renderSectionHeadingEditor());
  return card;
}

function renderSectionHeadingEditor() {
  const wrap = createEl("div", "admin-subsection");
  wrap.append(createEl("h3", "", "Section Labels"));
  Object.keys(getLangBlock().sections || {}).forEach((sectionKey) => {
    const details = createEl("details", "admin-details");
    details.append(createEl("summary", "", sectionKey));
    const grid = createEl("div", "admin-field-grid admin-field-grid--inside");
    getLanguages().forEach((language) => {
      const code = language.code;
      grid.append(
        adminInput(`${language.shortLabel} kicker`, getByPath(state.data, ["i18n", code, "sections", sectionKey, "kicker"]), (value) => setPath(["i18n", code, "sections", sectionKey, "kicker"], value)),
        adminInput(`${language.shortLabel} title`, getByPath(state.data, ["i18n", code, "sections", sectionKey, "title"]), (value) => setPath(["i18n", code, "sections", sectionKey, "title"], value)),
        adminTextarea(`${language.shortLabel} description`, getByPath(state.data, ["i18n", code, "sections", sectionKey, "description"]), (value) => setPath(["i18n", code, "sections", sectionKey, "description"], value))
      );
    });
    details.append(grid);
    wrap.append(details);
  });
  return wrap;
}

function renderAdminHeroTab() {
  const card = createAdminCard("Hero", "첫 화면 문구, CTA 버튼, 짧은 키워드를 수정합니다.");
  card.append(
    adminLocalizedTextareaGroup("Role title", (code) => getByPath(state.data, ["i18n", code, "hero", "roleTitle"]), (code, value) => setPath(["i18n", code, "hero", "roleTitle"], value)),
    adminLocalizedTextareaGroup("Intro", (code) => getByPath(state.data, ["i18n", code, "hero", "intro"]), (code, value) => setPath(["i18n", code, "hero", "intro"], value)),
    renderAdminCardsTab("Hero Buttons", "Instagram, Email Inquiry 같은 메인 버튼입니다.", state.data.hero.buttons, createHeroButtonItem, renderHeroButtonEditor),
    renderAdminCardsTab("Hero Notes", "히어로 아래 작은 태그입니다.", state.data.hero.notes, createHeroNoteItem, renderHeroNoteEditor)
  );
  return card;
}

function renderAdminAboutTab() {
  const card = createAdminCard("About", "소개 문단을 언어별로 수정합니다. 문단 사이는 빈 줄로 구분하세요.");
  getLanguages().forEach((language) => {
    card.append(adminTextarea(`${language.shortLabel} profile text`, (state.data.about?.paragraphs?.[language.code] || []).join("\n\n"), (value) => setPath(["about", "paragraphs", language.code], splitParagraphs(value))));
  });
  return card;
}

function renderAdminSoundTab() {
  const card = createAdminCard("Playing Style", "사운드 설명과 장르/톤/셋업 태그를 관리합니다.");
  card.append(
    adminLocalizedTextareaGroup("Sound description", (code) => state.data.sound?.description?.[code], (code, value) => setPath(["sound", "description", code], value)),
    renderTagEditor("Genre Tags", state.data.sound.genreTags),
    renderTagEditor("Tone Words", state.data.sound.toneWords),
    renderTagEditor("Setup Tags", state.data.sound.setupTags)
  );
  return card;
}

function renderAdminInstagramTab() {
  const card = createAdminCard("Instagram", "추천은 embed 모드입니다. 외부 피드 위젯 코드를 붙여 넣고, manual 카드는 fallback으로만 사용하세요.");
  const grid = createEl("div", "admin-field-grid");
  grid.append(
    adminSelect("Mode", state.data.instagram?.mode || "embed", ["embed", "manual"], (value) => setPath(["instagram", "mode"], value)),
    adminInput("Username", state.data.instagram?.username, (value) => setPath(["instagram", "username"], value)),
    adminInput("Profile URL", state.data.instagram?.profileUrl, (value) => setPath(["instagram", "profileUrl"], value)),
    adminTextarea("Embed code", state.data.instagram?.embedCode || "", (value) => setPath(["instagram", "embedCode"], value))
  );
  card.append(grid, renderAdminCardsTab("Manual Posts", "embed를 쓰지 않을 때 보여줄 postcard 카드입니다.", state.data.instagram.posts, createInstagramPostItem, renderInstagramPostEditor));
  return card;
}

function renderAdminContactTab() {
  const card = createAdminCard("Contact / Inquiry Form", "Instagram, 이메일 링크, 사이트 문의 폼을 관리합니다. 파일 업로드 대신 링크 필드를 사용합니다.");
  const form = state.data.contactForm;
  const grid = createEl("div", "admin-field-grid");
  grid.append(
    adminCheckbox("Show inquiry form", form.visible !== false, (checked) => setPath(["contactForm", "visible"], checked)),
    adminInput("Recipient email", form.recipientEmail, (value) => setPath(["contactForm", "recipientEmail"], value)),
    adminSelect("Form mode", form.formMode || "formsubmit", ["formsubmit", "api", "external"], (value) => setPath(["contactForm", "formMode"], value)),
    adminInput("API endpoint", form.apiEndpoint || "/api/contact", (value) => setPath(["contactForm", "apiEndpoint"], value)),
    adminInput("FormSubmit endpoint", form.formSubmitEndpoint || "https://formsubmit.co/ajax/kevin104@naver.com", (value) => setPath(["contactForm", "formSubmitEndpoint"], value)),
    adminInput("External form action URL", form.externalActionUrl, (value) => setPath(["contactForm", "externalActionUrl"], value)),
    adminInput("Subject prefix", form.subjectPrefix, (value) => setPath(["contactForm", "subjectPrefix"], value))
  );
  card.append(
    grid,
    adminLocalizedInputGroup("Form title", (code) => form.title?.[code], (code, value) => setPath(["contactForm", "title", code], value)),
    adminLocalizedTextareaGroup("Helper text", (code) => form.helperText?.[code], (code, value) => setPath(["contactForm", "helperText", code], value)),
    adminLocalizedInputGroup("Submit button label", (code) => form.submitLabel?.[code], (code, value) => setPath(["contactForm", "submitLabel", code], value)),
    renderAdminCardsTab("Contact Links", "Instagram과 Email은 기본 표시입니다. 다른 플랫폼은 실제 URL이 있을 때 켜세요.", state.data.contactLinks, createContactLinkItem, renderContactLinkEditor),
    renderAdminCardsTab("Form Fields", "문의 폼 입력칸입니다. 파일 업로드는 추가하지 마세요.", state.data.contactForm.fields, createContactFieldItem, renderContactFieldEditor)
  );
  return card;
}

function renderAdminFooterTab() {
  const card = createAdminCard("Footer", "하단 슬로건과 저작권 문구를 수정합니다.");
  card.append(
    adminLocalizedInputGroup("Slogan", (code) => localTextForCode(state.data.footer?.slogan, code), (code, value) => setPath(["footer", "slogan", code], value)),
    adminLocalizedInputGroup("Copyright", (code) => state.data.footer?.copyright?.[code], (code, value) => setPath(["footer", "copyright", code], value))
  );
  return card;
}

function renderAdminAdvancedTab() {
  const card = createAdminCard("Advanced JSON", "백업이나 고급 수정이 필요할 때만 사용하세요. 일반 수정은 앞의 탭을 권장합니다.");
  card.append(renderAdminFullJson());
  return card;
}

function renderAdminCardsTab(title, helper, items, createItem, renderEditor) {
  const wrap = createEl("div", "admin-card-list");
  const header = createEl("div", "admin-card-list__header");
  const copy = createEl("div");
  const addButton = createEl("button", "button button--secondary", "Add");

  copy.append(createEl("h3", "", title), createEl("p", "admin-help", helper));
  addButton.type = "button";
  addButton.addEventListener("click", () => {
    items.push(createItem());
    updateAdminAfterStructureChange(`${title} 항목을 추가했습니다.`);
  });
  header.append(copy, addButton);
  wrap.append(header);

  items.forEach((item, index) => {
    const card = createEl("article", "admin-item-card");
    const itemHeader = createEl("div", "admin-item-card__header");
    const titleText = item.name || localText(item.title) || localText(item.label) || item.type || `${title} ${index + 1}`;
    const deleteButton = createEl("button", "button button--text", "Delete");

    deleteButton.type = "button";
    deleteButton.addEventListener("click", () => {
      items.splice(index, 1);
      updateAdminAfterStructureChange(`${title} 항목을 삭제했습니다.`);
    });
    itemHeader.append(createEl("strong", "", titleText), adminCheckbox("Visible", item.visible !== false, (checked) => {
      item.visible = checked;
      updateDataOnly();
    }), deleteButton);
    card.append(itemHeader, renderEditor(item, index));
    wrap.append(card);
  });
  return wrap;
}

function createAdminCard(title, helper) {
  const card = createEl("div", "admin-card");
  card.append(createEl("h3", "", title), createEl("p", "admin-help", helper));
  return card;
}

function createImageHelp() {
  const help = createEl("div", "admin-image-help");
  help.append(
    createEl("strong", "", "Image path guide"),
    createEl("p", "", "이미지 파일을 assets/logo/, assets/images/, assets/gallery/, assets/instagram/ 안에 넣고 상대 경로를 입력하세요."),
    createEl("p", "", "예: assets/gallery/live-01.jpg"),
    createEl("p", "", "Mac 로컬 경로(/Users/name/Desktop/photo.jpg)는 사용하지 마세요.")
  );
  return help;
}

function adminImageInput(label, value, onInput, placeholder) {
  const field = adminInput(label, value, onInput);
  const input = field.querySelector("input");
  if (input) input.placeholder = placeholder;
  return field;
}

function adminCheckbox(label, checked, onChange) {
  const wrap = createEl("label", "admin-check");
  const input = createEl("input");
  input.type = "checkbox";
  input.checked = Boolean(checked);
  input.addEventListener("change", () => {
    onChange(input.checked);
    updateDataOnly();
  });
  wrap.append(input, createEl("span", "", label));
  return wrap;
}

function adminLocalizedInputGroup(label, getValue, setValue) {
  return adminLocalizedFieldGroup(label, getValue, setValue, "input");
}

function adminLocalizedTextareaGroup(label, getValue, setValue) {
  return adminLocalizedFieldGroup(label, getValue, setValue, "textarea");
}

function adminLocalizedFieldGroup(label, getValue, setValue, type) {
  const wrap = createEl("div", "admin-localized");
  wrap.append(createEl("h4", "", label));
  const grid = createEl("div", "admin-lang-grid");
  getLanguages().forEach((language) => {
    const field = type === "textarea"
      ? adminTextarea(language.shortLabel || language.code, getValue(language.code), (value) => setValue(language.code, value))
      : adminInput(language.shortLabel || language.code, getValue(language.code), (value) => setValue(language.code, value));
    grid.append(field);
  });
  wrap.append(grid);
  return wrap;
}

function renderHeroButtonEditor(item) {
  const grid = createEl("div", "admin-field-grid");
  grid.append(
    adminInput("Link", item.href, (value) => (item.href = value)),
    adminSelect("Style", item.style || "secondary", ["primary", "secondary", "text"], (value) => (item.style = value)),
    adminLocalizedInputGroup("Button label", (code) => item.label?.[code], (code, value) => setObjectLang(item, "label", code, value))
  );
  return grid;
}

function renderHeroNoteEditor(item) {
  return adminLocalizedInputGroup("Note label", (code) => item.label?.[code], (code, value) => setObjectLang(item, "label", code, value));
}

function renderBannerEditor(item) {
  const grid = createEl("div", "admin-field-grid");
  grid.append(
    adminInput("URL", item.url, (value) => (item.url = value)),
    adminSelect("Style", item.type || "olive", ["olive", "brown"], (value) => (item.type = value)),
    adminInput("Start date", item.startDate, (value) => (item.startDate = value)),
    adminInput("End date", item.endDate, (value) => (item.endDate = value)),
    adminLocalizedInputGroup("Text", (code) => item.text?.[code], (code, value) => setObjectLang(item, "text", code, value)),
    adminLocalizedInputGroup("Subtext", (code) => item.subtext?.[code], (code, value) => setObjectLang(item, "subtext", code, value))
  );
  return grid;
}

function renderStrengthEditor(item) {
  const grid = createEl("div", "admin-field-grid");
  grid.append(
    adminInput("Small label", item.label, (value) => (item.label = value)),
    adminLocalizedInputGroup("Title", (code) => item.title?.[code], (code, value) => setObjectLang(item, "title", code, value)),
    adminLocalizedTextareaGroup("Description", (code) => item.description?.[code], (code, value) => setObjectLang(item, "description", code, value))
  );
  return grid;
}

function renderGearEditor(item) {
  const grid = createEl("div", "admin-field-grid");
  grid.append(
    adminInput("Name", item.name, (value) => (item.name = value)),
    adminInput("Category", item.category, (value) => (item.category = value)),
    adminImageInput("Image path", item.image, (value) => (item.image = value), "assets/gallery/gear-01.jpg"),
    adminInput("Tags", (item.tags || []).join(", "), (value) => (item.tags = parseCommaList(value))),
    adminLocalizedTextareaGroup("Description", (code) => item.description?.[code], (code, value) => setObjectLang(item, "description", code, value))
  );
  return grid;
}

function renderTeamEditor(item) {
  const grid = createEl("div", "admin-field-grid");
  grid.append(
    adminInput("Name", item.name, (value) => (item.name = value)),
    adminImageInput("Image / logo path", item.image, (value) => (item.image = value), "assets/images/team-logo.png"),
    adminInput("Tags", (item.tags || []).join(", "), (value) => (item.tags = parseCommaList(value))),
    adminLocalizedInputGroup("Role", (code) => item.role?.[code], (code, value) => setObjectLang(item, "role", code, value)),
    adminLocalizedTextareaGroup("Description", (code) => item.description?.[code], (code, value) => setObjectLang(item, "description", code, value)),
    renderAdminCardsTab("Links", "팀/프로젝트 링크입니다.", item.links || (item.links = []), createSimpleLinkItem, renderSimpleLinkEditor)
  );
  return grid;
}

function renderInstagramPostEditor(item) {
  const grid = createEl("div", "admin-field-grid");
  grid.append(
    adminImageInput("Thumbnail path", item.image, (value) => (item.image = value), "assets/instagram/post-01.jpg"),
    adminInput("Post URL", item.url, (value) => (item.url = value)),
    adminLocalizedTextareaGroup("Caption", (code) => item.caption?.[code], (code, value) => setObjectLang(item, "caption", code, value))
  );
  return grid;
}

function renderGalleryEditor(item) {
  const grid = createEl("div", "admin-field-grid");
  grid.append(
    adminImageInput("Image path", item.image, (value) => (item.image = value), "assets/gallery/live-01.jpg"),
    adminSelect("Placeholder", item.placeholder || "gallery", ["profile", "gallery", "gear", "businessCard", "image"], (value) => (item.placeholder = value)),
    adminLocalizedInputGroup("Title", (code) => item.title?.[code], (code, value) => setObjectLang(item, "title", code, value)),
    adminLocalizedInputGroup("Category", (code) => item.category?.[code], (code, value) => setObjectLang(item, "category", code, value)),
    adminLocalizedInputGroup("Alt text", (code) => item.alt?.[code], (code, value) => setObjectLang(item, "alt", code, value))
  );
  return grid;
}

function renderContactLinkEditor(item) {
  const grid = createEl("div", "admin-field-grid");
  grid.append(
    adminInput("Type", item.type, (value) => (item.type = value)),
    adminInput("Value", localText(item.value), (value) => (item.value = value)),
    adminInput("URL", item.href, (value) => (item.href = value)),
    adminLocalizedInputGroup("Label", (code) => item.label?.[code], (code, value) => setObjectLang(item, "label", code, value))
  );
  return grid;
}

function renderContactFieldEditor(item) {
  const grid = createEl("div", "admin-field-grid");
  grid.append(
    adminInput("Field ID", item.id, (value) => (item.id = value)),
    adminSelect("Type", item.type || "text", ["text", "url", "email", "textarea"], (value) => (item.type = value)),
    adminCheckbox("Required", Boolean(item.required), (checked) => (item.required = checked)),
    adminLocalizedInputGroup("Label", (code) => item.label?.[code], (code, value) => setObjectLang(item, "label", code, value)),
    adminLocalizedInputGroup("Placeholder", (code) => item.placeholder?.[code], (code, value) => setObjectLang(item, "placeholder", code, value))
  );
  return grid;
}

function renderSimpleLinkEditor(item) {
  const grid = createEl("div", "admin-field-grid");
  grid.append(
    adminInput("Label", item.label, (value) => (item.label = value)),
    adminInput("URL", item.url, (value) => (item.url = value))
  );
  return grid;
}

function renderTagEditor(title, items) {
  return renderAdminCardsTab(title, "짧은 태그를 추가, 삭제, 숨김 처리할 수 있습니다.", items, createTagItem, (item) => {
    const grid = createEl("div", "admin-field-grid");
    grid.append(adminInput("Text", item.text, (value) => (item.text = value)));
    return grid;
  });
}

function createHeroButtonItem() {
  return { href: "#contact", visible: true, style: "secondary", label: blankLang("New Button") };
}

function createHeroNoteItem() {
  return { visible: true, label: blankLang("New Note") };
}

function createBannerItem() {
  return { visible: true, type: "olive", url: "", startDate: "", endDate: "", text: blankLang("New banner"), subtext: blankLang("") };
}

function createStrengthItem() {
  return { visible: true, label: "NEW", title: blankLang("New Strength"), description: blankLang("") };
}

function createGearItem() {
  return { visible: true, name: "New Gear", category: "", description: blankLang(""), image: "", tags: [] };
}

function createTeamItem() {
  return { visible: true, name: "New Project", role: blankLang(""), description: blankLang(""), image: "", links: [], tags: [] };
}

function createInstagramPostItem() {
  return { visible: true, image: "", url: state.data.instagram?.profileUrl || "", caption: blankLang("") };
}

function createGalleryItem() {
  return { visible: true, title: blankLang("New Photo"), category: blankLang("Gallery"), placeholder: "gallery", image: "", alt: blankLang("") };
}

function createContactLinkItem() {
  return { visible: false, type: "custom", label: blankLang("Custom Link"), value: "", href: "" };
}

function createContactFieldItem() {
  return { visible: true, id: "customField", type: "text", required: false, label: blankLang("New Field"), placeholder: blankLang("") };
}

function createSimpleLinkItem() {
  return { label: "Link", url: "", visible: true };
}

function createTagItem() {
  return { text: "New Tag", visible: true };
}

function blankLang(value = "") {
  return { ko: value, en: value, ja: value, zh: value };
}

function setObjectLang(target, key, code, value) {
  if (!target[key] || typeof target[key] !== "object") target[key] = {};
  target[key][code] = value;
}

function localTextForCode(value, code) {
  if (value === null || value === undefined) return "";
  if (typeof value === "string" || typeof value === "number") return String(value);
  if (typeof value === "object") return String(value[code] ?? value.ko ?? value.en ?? Object.values(value)[0] ?? "");
  return "";
}

function parseCommaList(value) {
  return value
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
}

function updateDataOnly() {
  syncFullJsonTextarea();
  renderPublic();
}

function updateAdminAfterStructureChange(message) {
  state.adminMessage = message;
  renderPublic();
  renderAdmin();
}

function renderAdminFullJson() {
  const wrap = createEl("div", "admin-card");
  const textarea = createEl("textarea", "admin-textarea admin-textarea--full");
  textarea.dataset.adminJson = "full";
  textarea.value = getCurrentJson();
  textarea.spellcheck = false;
  textarea.addEventListener("input", () => {
    window.clearTimeout(jsonApplyTimer);
    jsonApplyTimer = window.setTimeout(() => {
      try {
        state.data = JSON.parse(textarea.value);
        renderPublic();
        setAdminMessage("전체 JSON 미리보기를 적용했습니다.", false);
      } catch {
        setAdminMessage("전체 JSON 형식을 확인해 주세요.", false);
      }
    }, 450);
  });

  wrap.append(createEl("h3", "", "전체 data.json"), textarea);
  return wrap;
}

function adminInput(label, value, onInput) {
  const wrap = createEl("label", "admin-field");
  const span = createEl("span", "", label);
  const input = createEl("input", "admin-input");
  input.value = value || "";
  input.addEventListener("input", () => {
    onInput(input.value);
    syncFullJsonTextarea();
    renderPublic();
  });
  wrap.append(span, input);
  return wrap;
}

function adminSelect(label, value, options, onChange) {
  const wrap = createEl("label", "admin-field");
  const span = createEl("span", "", label);
  const select = createEl("select", "admin-input");
  options.forEach((optionValue) => {
    const option = createEl("option", "", optionValue);
    option.value = optionValue;
    option.selected = optionValue === value;
    select.append(option);
  });
  select.addEventListener("change", () => {
    onChange(select.value);
    syncFullJsonTextarea();
    renderPublic();
  });
  wrap.append(span, select);
  return wrap;
}

function adminTextarea(label, value, onInput) {
  const wrap = createEl("label", "admin-field admin-field--wide");
  const span = createEl("span", "", label);
  const textarea = createEl("textarea", "admin-textarea");
  textarea.value = value || "";
  textarea.addEventListener("input", () => {
    onInput(textarea.value);
    syncFullJsonTextarea();
    renderPublic();
  });
  wrap.append(span, textarea);
  return wrap;
}

function setPath(path, value) {
  let target = state.data;
  path.forEach((key, index) => {
    if (index === path.length - 1) {
      target[key] = value;
      return;
    }
    if (target[key] === undefined || target[key] === null) {
      target[key] = typeof path[index + 1] === "number" ? [] : {};
    }
    target = target[key];
  });
}

function getByPath(source, path) {
  return path.reduce((current, key) => (current && current[key] !== undefined ? current[key] : undefined), source);
}

function splitParagraphs(text) {
  return text
    .split(/\n{2,}/)
    .map((item) => item.trim())
    .filter(Boolean);
}

function handleImportJson(event) {
  const file = event.target.files?.[0];
  if (!file) return;

  const reader = new FileReader();
  reader.addEventListener("load", () => {
    try {
      state.data = JSON.parse(String(reader.result || ""));
      state.lang = getInitialLanguage(state.data);
      state.adminMessage = "JSON을 가져왔습니다.";
      renderPublic();
      renderAdmin();
    } catch {
      setAdminMessage("가져온 파일의 JSON 형식을 확인해 주세요.");
    }
  });
  reader.readAsText(file);
}

async function copyJson() {
  const json = getCurrentJson();
  try {
    await navigator.clipboard.writeText(json);
    setAdminMessage("JSON을 클립보드에 복사했습니다.");
  } catch {
    const textarea = document.querySelector('[data-admin-json="full"]');
    textarea?.select();
    document.execCommand("copy");
    setAdminMessage("JSON을 선택해 복사했습니다.");
  }
}

function downloadJson() {
  const blob = new Blob([getCurrentJson()], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const link = createEl("a");
  link.href = url;
  link.download = "data.json";
  document.body.append(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
  setAdminMessage("data.json 다운로드를 시작했습니다.");
}

function syncFullJsonTextarea() {
  const textarea = document.querySelector('[data-admin-json="full"]');
  if (textarea) textarea.value = getCurrentJson();
}

function setAdminMessage(message, rerender = true) {
  state.adminMessage = message;
  const messageNode = document.querySelector(".admin-message");
  if (messageNode) messageNode.textContent = message;
  if (rerender) renderAdmin();
}

function getCurrentJson() {
  return JSON.stringify(state.data, null, 2);
}

function getAdminPassword() {
  return readStorage(ADMIN_PASSWORD_KEY) || DEFAULT_ADMIN_PASSWORD;
}

function removeAdminRoot() {
  if (adminRoot) {
    adminRoot.remove();
    adminRoot = null;
  }
}

function getInitialLanguage(data) {
  const available = (data.site?.languages || []).map((language) => language.code);
  const fallback = data.site?.defaultLanguage || available[0] || "ko";
  const saved = readStorage(LANGUAGE_KEY);
  const browser = (navigator.language || "").slice(0, 2).toLowerCase();

  if (available.includes(saved)) return saved;
  if (available.includes(browser)) return browser;
  return fallback;
}

function getInitialTheme(data) {
  const saved = readStorage(THEME_KEY);
  if (THEME_OPTIONS.includes(saved)) return saved;
  const configured = data.site?.defaultTheme || "system";
  return THEME_OPTIONS.includes(configured) ? configured : "system";
}

function applyTheme() {
  const effective = getEffectiveTheme(state.theme);
  state.effectiveTheme = effective;
  document.documentElement.dataset.theme = effective;
  document.documentElement.dataset.themeChoice = state.theme;
}

function getEffectiveTheme(theme) {
  if (theme === "system") {
    return window.matchMedia?.("(prefers-color-scheme: dark)")?.matches ? "dark" : "light";
  }
  return theme === "dark" ? "dark" : "light";
}

function getThemeLabel() {
  if (state.theme === "system") return "SYS";
  return state.theme === "dark" ? "DARK" : "LIGHT";
}

function applyDocumentMeta() {
  const meta = getByPath(getLangBlock(), ["meta"]) || {};
  document.documentElement.lang = state.lang;
  document.title = meta.title || state.data.site?.name || "HYEON";

  let description = document.querySelector('meta[name="description"]');
  if (!description) {
    description = document.createElement("meta");
    description.name = "description";
    document.head.append(description);
  }
  description.content = meta.description || "";
}

function getLanguages() {
  return state.data.site?.languages || [];
}

function getLangBlock() {
  const translations = state.data.i18n || {};
  return translations[state.lang] || translations[state.data.site?.defaultLanguage] || translations.ko || Object.values(translations)[0] || {};
}

function t(path) {
  return localText(getByStringPath(getLangBlock(), path));
}

function placeholderText(key) {
  return t(`placeholders.${key}`) || t("placeholders.image") || "IMAGE PENDING";
}

function getByStringPath(source, path) {
  return path.split(".").reduce((current, key) => (current && current[key] !== undefined ? current[key] : undefined), source);
}

function localText(value) {
  if (value === null || value === undefined) return "";
  if (typeof value === "string" || typeof value === "number") return String(value);
  if (Array.isArray(value)) return value.map(localText).filter(Boolean).join(" ");
  if (typeof value === "object") {
    const fallback = state.data?.site?.defaultLanguage || "ko";
    return localText(value[state.lang] ?? value[fallback] ?? value.ko ?? value.en ?? Object.values(value)[0]);
  }
  return "";
}

function getLocalizedArray(value) {
  if (!value) return [];
  if (Array.isArray(value)) return value;
  const fallback = state.data?.site?.defaultLanguage || "ko";
  return value[state.lang] || value[fallback] || value.ko || value.en || [];
}

function visibleItems(items) {
  return (items || []).filter((item) => item && item.visible !== false);
}

function isBannerCurrent(banner) {
  const today = new Date();
  const start = banner.startDate ? new Date(`${banner.startDate}T00:00:00`) : null;
  const end = banner.endDate ? new Date(`${banner.endDate}T23:59:59`) : null;
  if (start && today < start) return false;
  if (end && today > end) return false;
  return true;
}

function isLocalImagePath(src) {
  if (!src || typeof src !== "string") return false;
  if (/^(https?:|data:|blob:)/i.test(src)) return false;
  return true;
}

function isSafeUrl(url) {
  if (!url) return false;
  if (url.startsWith("#")) return true;
  try {
    const parsed = new URL(url, window.location.href);
    return ["http:", "https:"].includes(parsed.protocol);
  } catch {
    return false;
  }
}

function setHref(element, href) {
  const safeHref = isSafeUrl(href) ? href : "#";
  element.href = safeHref;
  if (/^https?:\/\//i.test(safeHref)) {
    element.target = "_blank";
    element.rel = "noopener noreferrer";
  }
}

function createEl(tag, className, text) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (text !== undefined && text !== null) element.textContent = text;
  return element;
}

function cloneData(value) {
  return JSON.parse(JSON.stringify(value));
}

function readStorage(key) {
  try {
    return window.localStorage?.getItem(key) || "";
  } catch {
    return "";
  }
}

function writeStorage(key, value) {
  try {
    window.localStorage?.setItem(key, value);
  } catch {
    // Local storage can be unavailable in strict browser modes.
  }
}

function removeStorage(key) {
  try {
    window.localStorage?.removeItem(key);
  } catch {
    // Local storage can be unavailable in strict browser modes.
  }
}

function renderLoadError() {
  app.className = "app-shell app-shell--error";
  app.replaceChildren(createEl("main", "load-error", "data.json 파일을 읽지 못했습니다. README의 로컬 실행 방법으로 다시 열어 주세요."));
}
