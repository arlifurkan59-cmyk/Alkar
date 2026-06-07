"use client";

import { useEffect } from "react";

const COMMENT_STORAGE_KEY = "alkar_comment_records_v1";

type PaymentType = "monthly" | "full";

type MemberRecord = {
  id: string;
  name: string;
  phone: string;
  startDate: string;
  endDate: string;
  feeAmount: number;
  paymentType: PaymentType;
  lastPaymentDate: string;
  totalCollected: number;
  createdAt: string;
};

type CommentRecord = {
  id: string;
  name: string;
  message: string;
  createdAt: string;
};

type MemberPayload = {
  name: string;
  phone: string;
  startDate: string;
  endDate: string;
  feeAmount: number;
  paymentType: PaymentType;
  lastPaymentDate: string;
};

type MemberListFilter = "all" | "expired" | "expiring-soon";

type QuotaGroupKey = "crossfit" | "boxing" | "private-lesson";

type QuotaSetting = {
  groupKey: QuotaGroupKey;
  groupName: string;
  totalCapacity: number;
  filledCount: number;
};

type ApiErrorPayload = {
  error?: string;
};

const QUOTA_ORDER: QuotaGroupKey[] = ["crossfit", "boxing", "private-lesson"];
const QUOTA_GROUP_NAMES: Record<QuotaGroupKey, string> = {
  crossfit: "Atletik Performans",
  boxing: "Boks Grubu",
  "private-lesson": "Özel Ders",
};

const DEFAULT_QUOTA_SETTINGS: QuotaSetting[] = [
  { groupKey: "crossfit", groupName: QUOTA_GROUP_NAMES.crossfit, totalCapacity: 18, filledCount: 14 },
  { groupKey: "boxing", groupName: QUOTA_GROUP_NAMES.boxing, totalCapacity: 12, filledCount: 9 },
  {
    groupKey: "private-lesson",
    groupName: QUOTA_GROUP_NAMES["private-lesson"],
    totalCapacity: 8,
    filledCount: 5,
  },
];

class ApiRequestError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = "ApiRequestError";
    this.status = status;
  }
}

async function requestApi<T>(url: string, init?: RequestInit): Promise<T> {
  const response = await fetch(url, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(init?.headers ?? {}),
    },
    credentials: "include",
  });

  const bodyText = await response.text();
  let data: T | ApiErrorPayload | null = null;
  if (bodyText) {
    try {
      data = JSON.parse(bodyText) as T | ApiErrorPayload;
    } catch {
      data = null;
    }
  }

  if (!response.ok) {
    const fallbackMessage = "İşlem sırasında bir hata oluştu.";
    const errorMessage =
      data && typeof data === "object" && "error" in data && typeof data.error === "string"
        ? data.error
        : `${fallbackMessage} (HTTP ${response.status})`;
    throw new ApiRequestError(errorMessage, response.status);
  }

  return (data ?? {}) as T;
}

async function checkAdminSession() {
  const data = await requestApi<{ authenticated: boolean }>("/api/admin/session");
  return data.authenticated;
}

async function loginAdmin(username: string, password: string) {
  await requestApi("/api/admin/login", {
    method: "POST",
    body: JSON.stringify({ username, password }),
  });
}

async function logoutAdmin() {
  await requestApi("/api/admin/logout", {
    method: "POST",
  });
}

async function fetchMembers() {
  const data = await requestApi<{ members: MemberRecord[] }>("/api/members");
  return data.members;
}

async function createMember(payload: MemberPayload) {
  const data = await requestApi<{ member: MemberRecord }>("/api/members", {
    method: "POST",
    body: JSON.stringify(payload),
  });
  return data.member;
}

async function collectMonthlyPayment(memberId: string) {
  const data = await requestApi<{ member: MemberRecord }>(`/api/members/${memberId}`, {
    method: "PATCH",
    body: JSON.stringify({ action: "collect-monthly" }),
  });
  return data.member;
}

async function deleteMember(memberId: string) {
  await requestApi(`/api/members/${memberId}`, {
    method: "DELETE",
  });
}

async function fetchQuotaSettings() {
  const data = await requestApi<{ quotas: QuotaSetting[] }>("/api/quotas");
  return data.quotas;
}

async function saveQuotaSettings(quotas: QuotaSetting[]) {
  const data = await requestApi<{ quotas: QuotaSetting[] }>("/api/quotas", {
    method: "PUT",
    body: JSON.stringify({ quotas }),
  });
  return data.quotas;
}

function scheduleDeferredTask(task: () => void) {
  const win = window as Window & {
    requestIdleCallback?: (
      callback: IdleRequestCallback,
      options?: IdleRequestOptions
    ) => number;
    cancelIdleCallback?: (handle: number) => void;
  };

  if (typeof win.requestIdleCallback === "function") {
    const idleId = win.requestIdleCallback(() => task(), { timeout: 1200 });
    return () => {
      if (typeof win.cancelIdleCallback === "function") {
        win.cancelIdleCallback(idleId);
      }
    };
  }

  const timeoutId = setTimeout(task, 300);
  return () => clearTimeout(timeoutId);
}

export default function HomeClientBehavior() {
  useEffect(() => {
    const openingCleanup = initOpeningScreen();
    const revealCleanup = initScrollReveal();
    const premiumMotionCleanup = initPremiumMotion();

    setCurrentYear();
    initHeroLight();
    initNavigation();
    initCounters();
    initFAQ();
    initComments();
    initDeferredMap();
    const adminFallbackCleanup = initAdminButtonFallback();
    initAdminPanel();
    initServiceWorker();

    const cancelGalleryInit = scheduleDeferredTask(() => {
      initGalleryLightbox();
    });

    return () => {
      openingCleanup();
      revealCleanup();
      premiumMotionCleanup();
      adminFallbackCleanup();
      cancelGalleryInit();
    };
  }, []);

  return null;
}

function initDeferredMap() {
  const mapFrame = document.querySelector<HTMLIFrameElement>(".contact-map iframe[data-map-src]");
  if (!mapFrame) {
    return;
  }

  const mapSrc = mapFrame.getAttribute("data-map-src");
  if (!mapSrc) {
    return;
  }

  const loadMap = () => {
    if (mapFrame.getAttribute("src") !== mapSrc) {
      mapFrame.setAttribute("src", mapSrc);
    }
  };

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) {
          return;
        }
        loadMap();
        observer.disconnect();
      });
    },
    { rootMargin: "220px 0px" }
  );
  observer.observe(mapFrame);
}

function initAdminButtonFallback() {
  const openButton = document.getElementById("openAdminLogin");
  const modal = document.getElementById("adminLoginModal");
  const closeButton = document.getElementById("adminLoginClose");
  const messageEl = document.getElementById("adminLoginMessage");

  if (!openButton || !modal) {
    return () => {};
  }

  const onOpen = () => {
    modal.classList.add("open");
    modal.setAttribute("aria-hidden", "false");
    if (messageEl) {
      messageEl.textContent = "";
      messageEl.classList.remove("error");
    }
    document.body.classList.add("lightbox-open");
  };

  const onClose = () => {
    modal.classList.remove("open");
    modal.setAttribute("aria-hidden", "true");
    document.body.classList.remove("lightbox-open");
  };

  openButton.addEventListener("click", onOpen);
  closeButton?.addEventListener("click", onClose);
  modal.addEventListener("click", (event) => {
    if (event.target === modal) {
      onClose();
    }
  });

  return () => {
    openButton.removeEventListener("click", onOpen);
    closeButton?.removeEventListener("click", onClose);
  };
}

function initOpeningScreen() {
  const openingScreen = document.getElementById("openingScreen");
  if (!openingScreen) {
    document.body.classList.add("opening-complete");
    return () => {};
  }

  document.body.classList.add("opening-active");

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (prefersReducedMotion) {
    openingScreen.classList.add("opening-screen--hidden");
    document.body.classList.add("opening-complete");
    const removeTimeout = window.setTimeout(() => {
      openingScreen.remove();
    }, 140);
    return () => {
      window.clearTimeout(removeTimeout);
    };
  }

  const closeTimeout = window.setTimeout(() => {
    openingScreen.classList.add("opening-screen--hidden");
    document.body.classList.add("opening-complete");
  }, 1300);

  const removeTimeout = window.setTimeout(() => {
    openingScreen.remove();
  }, 2000);

  return () => {
    window.clearTimeout(closeTimeout);
    window.clearTimeout(removeTimeout);
  };
}

function initScrollReveal() {
  const revealTargets = Array.from(
    document.querySelectorAll<HTMLElement>(
      ".hero-content, .section-head, .about-text, .about-frame, .about-grid .about-chip, .cards .card, .schedule-card, .faq-list details, .impact-cta-inner, .img-box, .contact-container, footer .footer-grid > div"
    )
  );

  if (revealTargets.length === 0) {
    return () => {};
  }

  revealTargets.forEach((target, index) => {
    target.classList.add("reveal-ready");
    target.style.setProperty("--reveal-delay", `${Math.min(index * 45, 260)}ms`);
  });

  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    revealTargets.forEach((target) => {
      target.classList.add("is-visible");
    });
    return () => {};
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) {
          return;
        }
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      });
    },
    {
      threshold: 0.12,
      rootMargin: "0px 0px -8% 0px",
    }
  );

  revealTargets.forEach((target) => {
    observer.observe(target);
  });

  return () => {
    observer.disconnect();
  };
}

function initPremiumMotion() {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    return () => {};
  }

  const cleanups: Array<() => void> = [];
  const hero = document.getElementById("hero");

  if (hero) {
    const onScroll = () => {
      const shift = Math.min(window.scrollY * 0.18, 72);
      hero.style.setProperty("--hero-shift", `${shift}px`);
    };

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    cleanups.push(() => {
      window.removeEventListener("scroll", onScroll);
    });
  }

  if (window.matchMedia("(pointer: fine)").matches) {
    const motionCards = Array.from(
      document.querySelectorAll<HTMLElement>(".cards .card, .schedule-card")
    );

    motionCards.forEach((card) => {
      const onMove = (event: PointerEvent) => {
        const rect = card.getBoundingClientRect();
        const x = (event.clientX - rect.left) / rect.width;
        const y = (event.clientY - rect.top) / rect.height;
        const rotateY = (x - 0.5) * 6;
        const rotateX = (0.5 - y) * 5;
        card.style.transform = `translateY(-8px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg)`;
      };

      const onLeave = () => {
        card.style.removeProperty("transform");
      };

      card.addEventListener("pointermove", onMove);
      card.addEventListener("pointerleave", onLeave);

      cleanups.push(() => {
        card.removeEventListener("pointermove", onMove);
        card.removeEventListener("pointerleave", onLeave);
      });
    });
  }

  return () => {
    cleanups.forEach((cleanup) => cleanup());
  };
}

function setCurrentYear() {
  const yearEl = document.getElementById("currentYear");
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }
}

function initHeroLight() {
  const light = document.querySelector<HTMLElement>(".hero-light");
  const hero = document.getElementById("hero");

  if (!light || !hero) {
    return;
  }

  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    return;
  }

  let targetX = hero.clientWidth * 0.24;
  let targetY = hero.clientHeight * 0.46;
  let currentX = targetX;
  let currentY = targetY;
  let rafId = 0;

  const animate = () => {
    currentX += (targetX - currentX) * 0.1;
    currentY += (targetY - currentY) * 0.1;
    light.style.left = `${currentX}px`;
    light.style.top = `${currentY}px`;
    rafId = window.requestAnimationFrame(animate);
  };

  light.style.left = `${currentX}px`;
  light.style.top = `${currentY}px`;
  rafId = window.requestAnimationFrame(animate);

  hero.addEventListener("pointermove", (event: PointerEvent) => {
    const rect = hero.getBoundingClientRect();
    targetX = event.clientX - rect.left;
    targetY = event.clientY - rect.top;
  });

  hero.addEventListener("pointerleave", () => {
    targetX = hero.clientWidth * 0.24;
    targetY = hero.clientHeight * 0.46;
  });

  window.addEventListener("resize", () => {
    const width = hero.clientWidth;
    const height = hero.clientHeight;
    targetX = Math.min(targetX, width);
    targetY = Math.min(targetY, height);
  });

  window.addEventListener("beforeunload", () => {
    window.cancelAnimationFrame(rafId);
  });
}

function initNavigation() {
  const header = document.getElementById("navbar");
  const backToTopBtn = document.getElementById("backToTop");
  const navLinks = document.getElementById("navLinks");
  const mobileMenuBtn = document.getElementById("mobileMenu");
  const navItems = Array.from(document.querySelectorAll<HTMLElement>(".nav-item"));
  const sections = navItems
    .map((link) => link.getAttribute("href"))
    .filter((href): href is string => Boolean(href && href.startsWith("#")))
    .map((href) => document.getElementById(href.slice(1)))
    .filter((element): element is HTMLElement => Boolean(element))
    .sort((a, b) => a.offsetTop - b.offsetTop);

  if (!header || !navLinks || !mobileMenuBtn) {
    return;
  }

  const closeMobileMenu = () => {
    navLinks.classList.remove("active");
    mobileMenuBtn.setAttribute("aria-expanded", "false");
    mobileMenuBtn.textContent = "☰";
    document.body.classList.remove("menu-open");
  };

  const toggleMobileMenu = () => {
    const isOpen = navLinks.classList.toggle("active");
    mobileMenuBtn.setAttribute("aria-expanded", String(isOpen));
    mobileMenuBtn.textContent = isOpen ? "✕" : "☰";
    document.body.classList.toggle("menu-open", isOpen);
  };

  mobileMenuBtn.addEventListener("click", toggleMobileMenu);

  navItems.forEach((link) => {
    link.addEventListener("click", () => {
      closeMobileMenu();
    });
  });

  document.addEventListener("click", (event) => {
    if (!navLinks.classList.contains("active")) {
      return;
    }

    const target = event.target;
    if (!(target instanceof Node)) {
      return;
    }

    if (!header.contains(target)) {
      closeMobileMenu();
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      closeMobileMenu();
    }
  });

  window.addEventListener("resize", () => {
    if (window.innerWidth > 820) {
      closeMobileMenu();
    }
  });

  const onScroll = () => {
    const y = window.scrollY;

    header.classList.toggle("shrink", y > 40);
    backToTopBtn?.classList.toggle("show", y > 520);

    const marker = y + 140;
    let activeId = "hero";

    for (const section of sections) {
      if (marker >= section.offsetTop) {
        activeId = section.id;
      }
    }

    navItems.forEach((link) => {
      const href = link.getAttribute("href");
      link.classList.toggle("active", href === `#${activeId}`);
    });
  };

  window.addEventListener("scroll", throttle(onScroll, 90), { passive: true });
  onScroll();

  backToTopBtn?.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });
}

function initCounters() {
  const counters = Array.from(document.querySelectorAll<HTMLElement>(".counter"));
  const statsSection = document.getElementById("stats");

  if (!statsSection || counters.length === 0) {
    return;
  }

  let hasAnimated = false;

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting || hasAnimated) {
          return;
        }

        hasAnimated = true;
        counters.forEach((counter) => animateCounter(counter));
      });
    },
    { threshold: 0.5 }
  );

  observer.observe(statsSection);
}

function animateCounter(counterEl: HTMLElement) {
  const target = Number(counterEl.getAttribute("data-target"));
  const duration = 1300;
  const startTime = performance.now();

  const update = (now: number) => {
    const elapsed = now - startTime;
    const progress = Math.min(elapsed / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    const value = Math.round(target * eased);

    counterEl.textContent = String(value);

    if (progress < 1) {
      requestAnimationFrame(update);
    }
  };

  requestAnimationFrame(update);
}

function initFAQ() {
  const faqItems = Array.from(
    document.querySelectorAll<HTMLDetailsElement>(".faq-list details")
  );

  faqItems.forEach((item) => {
    item.addEventListener("toggle", () => {
      if (!item.open) {
        return;
      }

      faqItems.forEach((other) => {
        if (other !== item) {
          other.open = false;
        }
      });
    });
  });
}

function initComments() {
  const form = document.getElementById("commentForm");
  const messageEl = document.getElementById("commentFormMessage");
  const list = document.getElementById("commentList");

  if (!(form instanceof HTMLFormElement) || !messageEl || !list) {
    return;
  }

  let comments = loadComments();

  const render = () => {
    list.innerHTML = "";

    if (comments.length === 0) {
      const emptyItem = document.createElement("div");
      emptyItem.className = "comment-item";
      emptyItem.innerHTML = `
        <h4>Alkar Boxing Topluluğu</h4>
        <p>İlk yorumu sen bırak ve yeni başlayanlara yol göster.</p>
        <span class="comment-meta">Bugün</span>
      `;
      list.appendChild(emptyItem);
      return;
    }

    comments.forEach((comment) => {
      const item = document.createElement("article");
      item.className = "comment-item";
      item.innerHTML = `
        <button type="button" class="comment-delete" data-id="${comment.id}" aria-label="Yorumu sil">
          <i class="fas fa-trash"></i>
        </button>
        <h4>${escapeHtml(comment.name)}</h4>
        <p>${escapeHtml(comment.message)}</p>
        <span class="comment-meta">${formatCommentDate(comment.createdAt)}</span>
      `;
      list.appendChild(item);
    });
  };

  render();

  form.addEventListener("submit", (event) => {
    event.preventDefault();

    const nameInput = form.elements.namedItem("commentName");
    const messageInput = form.elements.namedItem("commentMessage");

    if (!(nameInput instanceof HTMLInputElement) || !(messageInput instanceof HTMLTextAreaElement)) {
      return;
    }

    const name = nameInput.value.trim();
    const message = messageInput.value.trim();

    if (name.length < 2 || message.length < 8) {
      showFormMessage(
        messageEl,
        "İsim en az 2 karakter, yorum en az 8 karakter olmalı.",
        true
      );
      return;
    }

    const newComment: CommentRecord = {
      id: createId(),
      name,
      message,
      createdAt: new Date().toISOString(),
    };

    comments.unshift(newComment);
    comments = comments.slice(0, 30);
    saveComments(comments);
    render();
    form.reset();
    showFormMessage(messageEl, "Yorumun paylaşıldı, teşekkürler.", false);
  });

  list.addEventListener("click", (event) => {
    const target = event.target;
    if (!(target instanceof HTMLElement)) {
      return;
    }

    const button = target.closest<HTMLButtonElement>(".comment-delete");
    if (!button) {
      return;
    }

    const id = button.getAttribute("data-id");
    if (!id) {
      return;
    }

    comments = comments.filter((comment) => comment.id !== id);
    saveComments(comments);
    render();
  });
}

function initGalleryLightbox() {
  const triggers = Array.from(document.querySelectorAll<HTMLElement>(".gallery-trigger"));
  const lightbox = document.getElementById("galleryLightbox");
  const closeBtn = document.getElementById("lightboxClose");
  const prevBtn = document.getElementById("lightboxPrev");
  const nextBtn = document.getElementById("lightboxNext");
  const imageEl = document.getElementById("lightboxImage");

  if (
    triggers.length === 0 ||
    !lightbox ||
    !closeBtn ||
    !prevBtn ||
    !nextBtn ||
    !(imageEl instanceof HTMLImageElement)
  ) {
    return;
  }

  const items = triggers.map((trigger) => {
    const image = trigger.querySelector("img");
    return {
      src: trigger.getAttribute("data-full") || image?.getAttribute("src") || "",
      alt: image?.getAttribute("alt") || "Galeri görseli",
    };
  });

  let activeIndex = 0;

  const setSlide = (index: number) => {
    const total = items.length;
    activeIndex = (index + total) % total;
    const item = items[activeIndex];
    imageEl.setAttribute("src", item.src);
    imageEl.setAttribute("alt", item.alt);
  };

  const openLightbox = (index: number) => {
    setSlide(index);
    lightbox.classList.add("open");
    lightbox.setAttribute("aria-hidden", "false");
    document.body.classList.add("lightbox-open");
  };

  const closeLightbox = () => {
    lightbox.classList.remove("open");
    lightbox.setAttribute("aria-hidden", "true");
    document.body.classList.remove("lightbox-open");
  };

  const isOpen = () => lightbox.classList.contains("open");

  triggers.forEach((trigger, index) => {
    trigger.addEventListener("click", () => {
      openLightbox(index);
    });
  });

  closeBtn.addEventListener("click", closeLightbox);
  prevBtn.addEventListener("click", () => setSlide(activeIndex - 1));
  nextBtn.addEventListener("click", () => setSlide(activeIndex + 1));

  lightbox.addEventListener("click", (event) => {
    if (event.target === lightbox) {
      closeLightbox();
    }
  });

  document.addEventListener("keydown", (event) => {
    if (!isOpen()) {
      return;
    }

    if (event.key === "Escape") {
      closeLightbox();
      return;
    }

    if (event.key === "ArrowLeft") {
      setSlide(activeIndex - 1);
    }

    if (event.key === "ArrowRight") {
      setSlide(activeIndex + 1);
    }
  });
}

function initAdminPanel() {
  const modal = document.getElementById("adminLoginModal");
  const dashboardModal = document.getElementById("adminDashboardModal");
  const galleryLightbox = document.getElementById("galleryLightbox");
  const closeModalButton = document.getElementById("adminLoginClose");
  const closeDashboardButton = document.getElementById("adminDashboardClose");
  const logoutButton = document.getElementById("adminLogout");
  const openModalButtons = [document.getElementById("openAdminLogin")].filter(
    (el): el is HTMLElement => Boolean(el)
  );
  const loginForm = document.getElementById("adminLoginForm");
  const loginMessage = document.getElementById("adminLoginMessage");
  const usernameInput = document.getElementById("adminUsername");
  const passwordInput = document.getElementById("adminPassword");

  const memberForm = document.getElementById("memberForm");
  const memberFormMessage = document.getElementById("memberFormMessage");
  const memberTableBody = document.getElementById("memberTableBody");
  const memberListSummary = document.getElementById("memberListSummary");
  const memberFilterButtons = Array.from(
    document.querySelectorAll<HTMLElement>("[data-member-filter]")
  );
  const quotaForm = document.getElementById("quotaForm");
  const quotaFormMessage = document.getElementById("quotaFormMessage");
  const quotaCrossfitTotal = document.getElementById("quotaCrossfitTotal");
  const quotaCrossfitFilled = document.getElementById("quotaCrossfitFilled");
  const quotaBoxingTotal = document.getElementById("quotaBoxingTotal");
  const quotaBoxingFilled = document.getElementById("quotaBoxingFilled");
  const quotaPrivateTotal = document.getElementById("quotaPrivateTotal");
  const quotaPrivateFilled = document.getElementById("quotaPrivateFilled");

  const metricTotalMembers = document.getElementById("metricTotalMembers");
  const metricActiveMembers = document.getElementById("metricActiveMembers");
  const metricTotalRevenue = document.getElementById("metricTotalRevenue");

  if (
    !modal ||
    !closeModalButton ||
    !(loginForm instanceof HTMLFormElement) ||
    !loginMessage ||
    !(usernameInput instanceof HTMLInputElement) ||
    !(passwordInput instanceof HTMLInputElement) ||
    !dashboardModal ||
    !closeDashboardButton ||
    !logoutButton ||
    !(memberForm instanceof HTMLFormElement) ||
    !memberFormMessage ||
    !memberTableBody ||
    !memberListSummary ||
    !(quotaForm instanceof HTMLFormElement) ||
    !quotaFormMessage ||
    !(quotaCrossfitTotal instanceof HTMLInputElement) ||
    !(quotaCrossfitFilled instanceof HTMLInputElement) ||
    !(quotaBoxingTotal instanceof HTMLInputElement) ||
    !(quotaBoxingFilled instanceof HTMLInputElement) ||
    !(quotaPrivateTotal instanceof HTMLInputElement) ||
    !(quotaPrivateFilled instanceof HTMLInputElement) ||
    !metricTotalMembers ||
    !metricActiveMembers ||
    !metricTotalRevenue
  ) {
    return;
  }

  let members: MemberRecord[] = [];
  let quotaSettings = cloneQuotaSettings(DEFAULT_QUOTA_SETTINGS);
  let authenticated = false;
  let activeMemberFilter: MemberListFilter = "all";
  const pendingMemberActions = new Set<string>();

  const getMemberActionKey = (memberId: string, action: "collect-monthly" | "delete-member") =>
    `${memberId}:${action}`;

  const setMemberActionPending = (
    memberId: string,
    action: "collect-monthly" | "delete-member",
    pending: boolean
  ) => {
    const key = getMemberActionKey(memberId, action);
    if (pending) {
      pendingMemberActions.add(key);
    } else {
      pendingMemberActions.delete(key);
    }
    renderAll();
  };

  const syncBodyLock = () => {
    const shouldLock =
      modal.classList.contains("open") ||
      dashboardModal.classList.contains("open") ||
      galleryLightbox?.classList.contains("open");
    document.body.classList.toggle("lightbox-open", shouldLock);
  };

  const openModal = () => {
    modal.classList.add("open");
    modal.setAttribute("aria-hidden", "false");
    showFormMessage(loginMessage, "", false);
    syncBodyLock();
    usernameInput.focus();
  };

  const closeModal = () => {
    modal.classList.remove("open");
    modal.setAttribute("aria-hidden", "true");
    syncBodyLock();
  };

  const openDashboard = () => {
    if (!authenticated) {
      openModal();
      return;
    }

    dashboardModal.classList.add("open");
    dashboardModal.setAttribute("aria-hidden", "false");
    syncBodyLock();
  };

  const closeDashboard = () => {
    dashboardModal.classList.remove("open");
    dashboardModal.setAttribute("aria-hidden", "true");
    syncBodyLock();
  };

  const renderAll = () => {
    renderQuotaCards(quotaSettings);
    renderMembers(
      members,
      memberTableBody,
      memberListSummary,
      pendingMemberActions,
      activeMemberFilter,
      memberFilterButtons
    );
    renderMetrics(members, metricTotalMembers, metricActiveMembers, metricTotalRevenue);
  };

  memberFilterButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const filter = button.getAttribute("data-member-filter");
      if (
        filter !== "all" &&
        filter !== "expired" &&
        filter !== "expiring-soon"
      ) {
        return;
      }

      activeMemberFilter = filter;
      renderAll();
    });
  });

  const handleUnauthorized = () => {
    authenticated = false;
    closeDashboard();
    openModal();
    showFormMessage(loginMessage, "Oturum süresi doldu. Lütfen yeniden giriş yap.", true);
  };

  const syncMembers = async () => {
    try {
      members = await fetchMembers();
      renderAll();
      return true;
    } catch (error) {
      if (error instanceof ApiRequestError && error.status === 401) {
        handleUnauthorized();
        return false;
      }

      showFormMessage(
        memberFormMessage,
        "Üye listesi alınamadı. Lütfen tekrar dene.",
        true
      );
      return false;
    }
  };

  const syncQuotas = async () => {
    try {
      const loadedQuotas = await fetchQuotaSettings();
      quotaSettings = normalizeQuotaSettings(loadedQuotas);
      renderAll();
      populateQuotaForm(quotaSettings, {
        quotaCrossfitTotal,
        quotaCrossfitFilled,
        quotaBoxingTotal,
        quotaBoxingFilled,
        quotaPrivateTotal,
        quotaPrivateFilled,
      });
      return true;
    } catch {
      showFormMessage(
        quotaFormMessage,
        "Kontenjan ayarlari alinamadi. Varsayilan degerler gosteriliyor.",
        true
      );
      return false;
    }
  };

  openModalButtons.forEach((button) => {
    button.addEventListener("click", async () => {
      if (!authenticated) {
        openModal();
        return;
      }

      const [membersLoaded] = await Promise.all([syncMembers(), syncQuotas()]);
      if (membersLoaded) {
        openDashboard();
      }
    });
  });

  closeModalButton.addEventListener("click", closeModal);
  closeDashboardButton.addEventListener("click", closeDashboard);
  logoutButton.addEventListener("click", async () => {
    try {
      await logoutAdmin();
    } catch {
      // Sunucuya çıkış isteği ulaşmasa bile local oturumu kapat.
    }
    authenticated = false;
    closeDashboard();
    showFormMessage(loginMessage, "Oturum kapatıldı.", false);
  });

  modal.addEventListener("click", (event) => {
    if (event.target === modal) {
      closeModal();
    }
  });

  dashboardModal.addEventListener("click", (event) => {
    if (event.target === dashboardModal) {
      closeDashboard();
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape") {
      return;
    }

    if (modal.classList.contains("open")) {
      closeModal();
    }

    if (dashboardModal.classList.contains("open")) {
      closeDashboard();
    }
  });

  let loginPending = false;
  loginForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (loginPending) {
      return;
    }
    loginPending = true;
    showFormMessage(loginMessage, "Giriş yapılıyor...", false);

    try {
      await loginAdmin(usernameInput.value, passwordInput.value);
      authenticated = true;
      const [membersLoaded] = await Promise.all([syncMembers(), syncQuotas()]);
      if (!membersLoaded) {
        return;
      }
      showFormMessage(loginMessage, "Giriş başarılı.", false);
      closeModal();
      openDashboard();
      loginForm.reset();
    } catch (error) {
      const message =
        error instanceof ApiRequestError
          ? error.message
          : "Giriş işlemi sırasında hata oluştu.";
      showFormMessage(loginMessage, message, true);
      if (!(error instanceof ApiRequestError)) {
        window.alert("Giriş sırasında beklenmeyen bir hata oluştu. Sayfayı yenileyip tekrar dene.");
      }
    } finally {
      loginPending = false;
    }
  });

  memberForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    if (!authenticated) {
      showFormMessage(
        memberFormMessage,
        "Kayıt eklemek için admin girişi yapmalısın.",
        true
      );
      closeDashboard();
      openModal();
      return;
    }

    const nameInput = document.getElementById("memberName");
    const phoneInput = document.getElementById("memberPhone");
    const startDateInput = document.getElementById("memberStartDate");
    const endDateInput = document.getElementById("memberEndDate");
    const feeInput = document.getElementById("memberFee");
    const paymentTypeInput = document.getElementById("paymentType");
    const lastPaymentDateInput = document.getElementById("lastPaymentDate");

    if (
      !(nameInput instanceof HTMLInputElement) ||
      !(phoneInput instanceof HTMLInputElement) ||
      !(startDateInput instanceof HTMLInputElement) ||
      !(endDateInput instanceof HTMLInputElement) ||
      !(feeInput instanceof HTMLInputElement) ||
      !(paymentTypeInput instanceof HTMLSelectElement) ||
      !(lastPaymentDateInput instanceof HTMLInputElement)
    ) {
      return;
    }

    const name = nameInput.value.trim();
    const phone = phoneInput.value.trim();
    const startDate = startDateInput.value;
    const endDate = endDateInput.value;
    const feeAmount = Number(feeInput.value);
    const paymentType = paymentTypeInput.value as PaymentType;
    const lastPaymentDate =
      paymentType === "monthly"
        ? (lastPaymentDateInput.value || startDate)
        : endDate;

    if (
      name.length < 2 ||
      !phone ||
      !startDate ||
      !endDate ||
      !Number.isFinite(feeAmount) ||
      feeAmount <= 0
    ) {
      showFormMessage(memberFormMessage, "Lütfen tüm alanları doğru doldur.", true);
      return;
    }

    if (compareDateStrings(endDate, startDate) < 0) {
      showFormMessage(memberFormMessage, "Bitiş tarihi başlangıçtan önce olamaz.", true);
      return;
    }

    try {
      await createMember({
        name,
        phone,
        startDate,
        endDate,
        feeAmount,
        paymentType,
        lastPaymentDate,
      });
      const loaded = await syncMembers();
      if (!loaded) {
        return;
      }
      memberForm.reset();
      showFormMessage(memberFormMessage, "Üye kaydı başarıyla eklendi.", false);
    } catch (error) {
      const message =
        error instanceof ApiRequestError
          ? error.message
          : "Üye kaydı oluşturulamadı.";
      showFormMessage(memberFormMessage, message, true);
    }
  });

  quotaForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    if (!authenticated) {
      showFormMessage(
        quotaFormMessage,
        "Kontenjan ayarlamak için admin girişi yapmalısın.",
        true
      );
      closeDashboard();
      openModal();
      return;
    }

    let nextQuotas: QuotaSetting[];
    try {
      nextQuotas = normalizeQuotaSettings([
        {
          groupKey: "crossfit",
          groupName: QUOTA_GROUP_NAMES.crossfit,
          totalCapacity: Number(quotaCrossfitTotal.value),
          filledCount: Number(quotaCrossfitFilled.value),
        },
        {
          groupKey: "boxing",
          groupName: QUOTA_GROUP_NAMES.boxing,
          totalCapacity: Number(quotaBoxingTotal.value),
          filledCount: Number(quotaBoxingFilled.value),
        },
        {
          groupKey: "private-lesson",
          groupName: QUOTA_GROUP_NAMES["private-lesson"],
          totalCapacity: Number(quotaPrivateTotal.value),
          filledCount: Number(quotaPrivateFilled.value),
        },
      ]);
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Kontenjan bilgileri gecerli degil.";
      showFormMessage(quotaFormMessage, message, true);
      return;
    }

    const previousQuotas = cloneQuotaSettings(quotaSettings);
    quotaSettings = cloneQuotaSettings(nextQuotas);
    renderAll();

    try {
      const savedQuotas = await saveQuotaSettings(nextQuotas);
      quotaSettings = normalizeQuotaSettings(savedQuotas);
      renderAll();
      populateQuotaForm(quotaSettings, {
        quotaCrossfitTotal,
        quotaCrossfitFilled,
        quotaBoxingTotal,
        quotaBoxingFilled,
        quotaPrivateTotal,
        quotaPrivateFilled,
      });
      showFormMessage(quotaFormMessage, "Kontenjan ayarlari kaydedildi.", false);
    } catch (error) {
      if (error instanceof ApiRequestError && error.status === 401) {
        handleUnauthorized();
        return;
      }
      quotaSettings = previousQuotas;
      renderAll();
      populateQuotaForm(quotaSettings, {
        quotaCrossfitTotal,
        quotaCrossfitFilled,
        quotaBoxingTotal,
        quotaBoxingFilled,
        quotaPrivateTotal,
        quotaPrivateFilled,
      });
      const message =
        error instanceof ApiRequestError
          ? error.message
          : "Kontenjan ayarlari kaydedilemedi.";
      showFormMessage(quotaFormMessage, message, true);
    }
  });

  memberTableBody.addEventListener("click", async (event) => {
    const target = event.target;
    if (!(target instanceof HTMLElement)) {
      return;
    }

    const actionButton = target.closest<HTMLButtonElement>("button[data-action]");
    if (!actionButton) {
      return;
    }

    const memberId = actionButton.getAttribute("data-member-id");
    const action = actionButton.getAttribute("data-action");
    if (!memberId || !action) {
      return;
    }

    if (
      action !== "collect-monthly" &&
      action !== "delete-member"
    ) {
      return;
    }

    if (pendingMemberActions.has(getMemberActionKey(memberId, action))) {
      return;
    }

    const memberIndex = members.findIndex((member) => member.id === memberId);
    if (memberIndex === -1) {
      return;
    }

    if (action === "collect-monthly") {
      const member = members[memberIndex];
      const previousMember = { ...member };
      const optimisticMember: MemberRecord = {
        ...member,
        lastPaymentDate: getTodayDateString(),
        totalCollected: member.totalCollected + member.feeAmount,
      };

      members = members.map((item, index) => (index === memberIndex ? optimisticMember : item));
      setMemberActionPending(memberId, "collect-monthly", true);

      try {
        const updatedMember = await collectMonthlyPayment(memberId);
        members = members.map((item) => (item.id === memberId ? updatedMember : item));
        renderAll();
        showFormMessage(
          memberFormMessage,
          `${member.name} için aylık ödeme kaydı eklendi.`,
          false
        );
      } catch (error) {
        members = members.map((item) => (item.id === memberId ? previousMember : item));
        renderAll();
        const message =
          error instanceof ApiRequestError
            ? error.message
            : "Aylık ödeme kaydı güncellenemedi.";
        showFormMessage(memberFormMessage, message, true);
      } finally {
        setMemberActionPending(memberId, "collect-monthly", false);
      }
      return;
    }

    if (action === "delete-member") {
      const member = members[memberIndex];
      const shouldDelete = window.confirm(`${member.name} kaydını silmek istiyor musun?`);
      if (!shouldDelete) {
        return;
      }

      const previousMembers = [...members];
      members = members.filter((item) => item.id !== memberId);
      setMemberActionPending(memberId, "delete-member", true);

      try {
        await deleteMember(memberId);
        renderAll();
        showFormMessage(memberFormMessage, "Üye kaydı silindi.", false);
      } catch (error) {
        members = previousMembers;
        renderAll();
        const message =
          error instanceof ApiRequestError ? error.message : "Üye kaydı silinemedi.";
        showFormMessage(memberFormMessage, message, true);
      } finally {
        setMemberActionPending(memberId, "delete-member", false);
      }
    }
  });

  const bootstrap = async () => {
    renderAll();
    populateQuotaForm(quotaSettings, {
      quotaCrossfitTotal,
      quotaCrossfitFilled,
      quotaBoxingTotal,
      quotaBoxingFilled,
      quotaPrivateTotal,
      quotaPrivateFilled,
    });
    await syncQuotas();
    try {
      authenticated = await checkAdminSession();
      if (authenticated) {
        await Promise.all([syncMembers(), syncQuotas()]);
      }
    } catch {
      authenticated = false;
    }
  };

  void bootstrap();
}

type QuotaFormInputs = {
  quotaCrossfitTotal: HTMLInputElement;
  quotaCrossfitFilled: HTMLInputElement;
  quotaBoxingTotal: HTMLInputElement;
  quotaBoxingFilled: HTMLInputElement;
  quotaPrivateTotal: HTMLInputElement;
  quotaPrivateFilled: HTMLInputElement;
};

function cloneQuotaSettings(quotas: QuotaSetting[]) {
  return quotas.map((item) => ({ ...item }));
}

function normalizeQuotaSettings(quotas: QuotaSetting[]) {
  const quotaMap = new Map<QuotaGroupKey, QuotaSetting>();
  quotas.forEach((item) => {
    quotaMap.set(item.groupKey, item);
  });

  return QUOTA_ORDER.map((groupKey) => {
    const fallback = DEFAULT_QUOTA_SETTINGS.find((item) => item.groupKey === groupKey)!;
    const item = quotaMap.get(groupKey) ?? fallback;
    const totalCapacity = Math.trunc(Number(item.totalCapacity));
    const filledCount = Math.trunc(Number(item.filledCount));
    const groupName = item.groupName?.trim() || QUOTA_GROUP_NAMES[groupKey];

    if (!Number.isFinite(totalCapacity) || totalCapacity < 1) {
      throw new Error(`${groupName} için toplam kontenjan 1 veya daha büyük olmalı.`);
    }

    if (!Number.isFinite(filledCount) || filledCount < 0) {
      throw new Error(`${groupName} için dolu sayısı negatif olamaz.`);
    }

    if (filledCount > totalCapacity) {
      throw new Error(`${groupName} için dolu sayısı toplam kontenjandan büyük olamaz.`);
    }

    return {
      groupKey,
      groupName,
      totalCapacity,
      filledCount,
    };
  });
}

function getQuotaByKey(quotas: QuotaSetting[], groupKey: QuotaGroupKey) {
  return quotas.find((item) => item.groupKey === groupKey) ?? DEFAULT_QUOTA_SETTINGS.find((item) => item.groupKey === groupKey)!;
}

function renderQuotaCards(quotas: QuotaSetting[]) {
  QUOTA_ORDER.forEach((groupKey) => {
    const quota = getQuotaByKey(quotas, groupKey);
    const nameEl = document.getElementById(`quota-name-${groupKey}`);
    const textEl = document.getElementById(`quota-text-${groupKey}`);
    const progressEl = document.getElementById(`quota-progress-${groupKey}`);
    const noteEl = document.getElementById(`quota-note-${groupKey}`);

    const filled = quota.filledCount;
    const total = quota.totalCapacity;
    const remaining = Math.max(total - filled, 0);
    const ratio = total > 0 ? Math.round((filled / total) * 100) : 0;
    const percent = Math.max(0, Math.min(100, ratio));

    if (nameEl) {
      nameEl.textContent = quota.groupName;
    }
    if (textEl) {
      textEl.textContent = `${filled} / ${total} dolu`;
    }
    if (progressEl) {
      progressEl.setAttribute("style", `width:${percent}%`);
    }
    if (noteEl) {
      noteEl.textContent = `Kalan: ${remaining} kişi`;
    }
  });
}

function populateQuotaForm(quotas: QuotaSetting[], inputs: QuotaFormInputs) {
  const crossfit = getQuotaByKey(quotas, "crossfit");
  const boxing = getQuotaByKey(quotas, "boxing");
  const privateLesson = getQuotaByKey(quotas, "private-lesson");

  inputs.quotaCrossfitTotal.value = String(crossfit.totalCapacity);
  inputs.quotaCrossfitFilled.value = String(crossfit.filledCount);

  inputs.quotaBoxingTotal.value = String(boxing.totalCapacity);
  inputs.quotaBoxingFilled.value = String(boxing.filledCount);

  inputs.quotaPrivateTotal.value = String(privateLesson.totalCapacity);
  inputs.quotaPrivateFilled.value = String(privateLesson.filledCount);
}

function renderMembers(
  members: MemberRecord[],
  tableBody: HTMLElement,
  listSummary: HTMLElement,
  pendingMemberActions: Set<string>,
  activeFilter: MemberListFilter,
  filterButtons: HTMLElement[]
) {
  tableBody.innerHTML = "";

  const filteredMembers = members.filter((member) => matchesMemberFilter(member, activeFilter));
  syncMemberFilterButtons(filterButtons, activeFilter);

  if (filteredMembers.length === 0) {
    const row = document.createElement("tr");
    row.className = "empty-row";
    const cell = document.createElement("td");
    cell.colSpan = 8;
    cell.textContent =
      activeFilter === "all"
        ? "Henüz üye kaydı bulunmuyor."
        : "Bu filtrede gösterilecek üye bulunmuyor.";
    row.appendChild(cell);
    tableBody.appendChild(row);
    listSummary.textContent =
      activeFilter === "all" ? "Henüz üye yok." : getFilterSummary(activeFilter, 0, members.length);
    return;
  }

  const overdueCount = members.filter((member) => isMonthlyOverdue(member)).length;
  listSummary.textContent = getFilterSummary(activeFilter, filteredMembers.length, members.length, overdueCount);

  filteredMembers.forEach((member) => {
    const row = document.createElement("tr");

    const paymentText =
      member.paymentType === "monthly"
        ? `Aylık (${formatCurrency(member.feeAmount)})`
        : `Peşin (${formatCurrency(member.feeAmount)})`;

    row.appendChild(createCell(member.name));
    row.appendChild(createCell(member.phone));
    row.appendChild(createCell(formatDate(member.startDate)));
    row.appendChild(createCell(formatDate(member.endDate)));

    const paymentCell = createCell(paymentText);
    if (member.paymentType === "monthly") {
      const helper = document.createElement("small");
      helper.textContent = `Son ödeme: ${formatDate(member.lastPaymentDate)} / Sonraki vade: ${formatDate(
        getNextDueDate(member.lastPaymentDate)
      )}`;
      paymentCell.appendChild(document.createElement("br"));
      paymentCell.appendChild(helper);
    }
    row.appendChild(paymentCell);

    const statusCell = document.createElement("td");
    const active = isMemberActive(member);
    const overdue = isMonthlyOverdue(member);
    statusCell.innerHTML = `
      <span class="member-badge ${active ? "active" : "passive"}">${active ? "Aktif" : "Pasif"}</span>
      ${overdue ? '<span class="member-badge overdue">Ödeme Gecikmiş</span>' : ""}
    `;
    row.appendChild(statusCell);

    row.appendChild(createCell(formatCurrency(member.totalCollected)));

    const actionCell = document.createElement("td");
    actionCell.className = "member-actions";

    if (member.paymentType === "monthly") {
      const collectBusy = pendingMemberActions.has(`${member.id}:collect-monthly`);
      const collectButton = document.createElement("button");
      collectButton.type = "button";
      collectButton.className = "action-chip";
      collectButton.setAttribute("data-action", "collect-monthly");
      collectButton.setAttribute("data-member-id", member.id);
      collectButton.disabled = collectBusy;
      collectButton.textContent = collectBusy ? "İşleniyor..." : "Ödeme Alındı";
      actionCell.appendChild(collectButton);
    }

    const deleteBusy = pendingMemberActions.has(`${member.id}:delete-member`);
    const deleteButton = document.createElement("button");
    deleteButton.type = "button";
    deleteButton.className = "action-chip danger";
    deleteButton.setAttribute("data-action", "delete-member");
    deleteButton.setAttribute("data-member-id", member.id);
    deleteButton.disabled = deleteBusy;
    deleteButton.textContent = deleteBusy ? "Siliniyor..." : "Sil";
    actionCell.appendChild(deleteButton);

    row.appendChild(actionCell);
    tableBody.appendChild(row);
  });
}

function renderMetrics(
  members: MemberRecord[],
  totalMembersEl: HTMLElement,
  activeMembersEl: HTMLElement,
  totalRevenueEl: HTMLElement
) {
  const totalMembers = members.length;
  const activeMembers = members.filter((member) => isMemberActive(member)).length;
  const totalRevenue = members.reduce((sum, member) => sum + member.totalCollected, 0);

  totalMembersEl.textContent = String(totalMembers);
  activeMembersEl.textContent = String(activeMembers);
  totalRevenueEl.textContent = formatCurrency(totalRevenue);
}

function createCell(text: string) {
  const cell = document.createElement("td");
  cell.textContent = text;
  return cell;
}

function loadComments(): CommentRecord[] {
  const raw = localStorage.getItem(COMMENT_STORAGE_KEY);
  if (!raw) {
    return [];
  }

  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return [];
    }

    return parsed
      .map((item) => ({
        id: String(item.id),
        name: String(item.name ?? ""),
        message: String(item.message ?? ""),
        createdAt: String(item.createdAt ?? ""),
      }))
      .filter((item) => item.id && item.name && item.message);
  } catch {
    return [];
  }
}

function saveComments(comments: CommentRecord[]) {
  localStorage.setItem(COMMENT_STORAGE_KEY, JSON.stringify(comments));
}

function isMemberActive(member: MemberRecord) {
  return compareDateStrings(member.endDate, getTodayDateString()) >= 0;
}

function matchesMemberFilter(member: MemberRecord, filter: MemberListFilter) {
  if (filter === "expired") {
    return isMembershipExpired(member);
  }

  if (filter === "expiring-soon") {
    return hasThreeDaysLeft(member);
  }

  return true;
}

function syncMemberFilterButtons(buttons: HTMLElement[], activeFilter: MemberListFilter) {
  buttons.forEach((button) => {
    const filter = button.getAttribute("data-member-filter");
    const isActive = filter === activeFilter;
    button.classList.toggle("active", isActive);
    button.setAttribute("aria-pressed", isActive ? "true" : "false");
  });
}

function getFilterSummary(
  filter: MemberListFilter,
  filteredCount: number,
  totalCount: number,
  overdueCount?: number
) {
  if (filter === "expired") {
    return `${filteredCount} üyenin süresi dolmuş durumda.`;
  }

  if (filter === "expiring-soon") {
    return `${filteredCount} üyenin paket bitimine 3 gün veya daha az kaldı.`;
  }

  if ((overdueCount ?? 0) > 0) {
    return `${totalCount} üye var. ${overdueCount} aylık ödeme gecikmede.`;
  }

  return `${totalCount} üye listelendi.`;
}

function isMembershipExpired(member: MemberRecord) {
  return compareDateStrings(member.endDate, getTodayDateString()) < 0;
}

function hasThreeDaysLeft(member: MemberRecord) {
  const today = getTodayDateString();
  const threeDaysLater = addDaysToDateString(today, 3);
  if (!threeDaysLater) {
    return false;
  }

  return compareDateStrings(member.endDate, today) >= 0 && compareDateStrings(member.endDate, threeDaysLater) <= 0;
}

function isMonthlyOverdue(member: MemberRecord) {
  if (member.paymentType !== "monthly") {
    return false;
  }

  const nextDueDate = getNextDueDate(member.lastPaymentDate || member.startDate);
  return compareDateStrings(nextDueDate, getTodayDateString()) < 0;
}

function getNextDueDate(lastPaymentDate: string) {
  const parsed = parseDateString(lastPaymentDate);
  if (!parsed) {
    return lastPaymentDate;
  }

  const nextDate = new Date(parsed.year, parsed.month - 1, parsed.day);
  nextDate.setMonth(nextDate.getMonth() + 1);
  return formatDateToInput(nextDate);
}

function compareDateStrings(a: string, b: string) {
  const first = parseDateString(a);
  const second = parseDateString(b);
  if (!first || !second) {
    return 0;
  }

  const firstValue = new Date(first.year, first.month - 1, first.day).getTime();
  const secondValue = new Date(second.year, second.month - 1, second.day).getTime();
  return firstValue - secondValue;
}

function parseDateString(value: string) {
  const parts = value.split("-").map(Number);
  if (parts.length !== 3 || parts.some((item) => Number.isNaN(item))) {
    return null;
  }

  return { year: parts[0], month: parts[1], day: parts[2] };
}

function formatDate(value: string) {
  const dateParts = parseDateString(value);
  if (!dateParts) {
    return "-";
  }

  const day = String(dateParts.day).padStart(2, "0");
  const month = String(dateParts.month).padStart(2, "0");
  return `${day}.${month}.${dateParts.year}`;
}

function formatDateToInput(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function addDaysToDateString(value: string, days: number) {
  const parsed = parseDateString(value);
  if (!parsed) {
    return null;
  }

  const nextDate = new Date(parsed.year, parsed.month - 1, parsed.day);
  nextDate.setDate(nextDate.getDate() + days);
  return formatDateToInput(nextDate);
}

function getTodayDateString() {
  return formatDateToInput(new Date());
}

function formatCurrency(value: number) {
  return new Intl.NumberFormat("tr-TR", {
    style: "currency",
    currency: "TRY",
    maximumFractionDigits: 0,
  }).format(value);
}

function createId() {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
}

function showFormMessage(element: HTMLElement, text: string, isError: boolean) {
  element.textContent = text;
  element.classList.toggle("error", Boolean(isError));
}

function formatCommentDate(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return "Az önce";
  }

  return new Intl.DateTimeFormat("tr-TR", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  }).format(date);
}

function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function initServiceWorker() {
  if (!("serviceWorker" in navigator)) {
    return;
  }

  if (location.protocol === "file:") {
    return;
  }

  navigator.serviceWorker.register("/service-worker.js").catch(() => {
    // Servis worker zorunlu değil.
  });
}

function throttle<T extends (...args: never[]) => void>(fn: T, delay: number) {
  let wait = false;

  return function throttled(this: ThisParameterType<T>, ...args: Parameters<T>) {
    if (wait) {
      return;
    }

    fn.apply(this, args);
    wait = true;

    setTimeout(() => {
      wait = false;
    }, delay);
  };
}

