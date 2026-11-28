/**
 * PowersWheels Logistics — Main Frontend JavaScript
 * Vanilla JS implementation for navigation, sliders, scroll reveal, and form validation.
 */

document.addEventListener("DOMContentLoaded", () => {
  initStickyHeader();
  initMobileNavigation();
  initActiveNavOnScroll();
  initScrollReveal();
  initFleetCarousel();
  initTestimonialSlider();
  initEquipmentQuickSelect();
  initQuoteFormValidation();
  initNewsletterForm();
  initLegalModal();
  initBackToTop();
});

/* ==========================================================================
   1. STICKY HEADER BACKGROUND ON SCROLL
   ========================================================================== */
function initStickyHeader() {
  const header = document.getElementById("header");
  if (!header) return;

  const toggleHeaderState = () => {
    if (window.scrollY > 40) {
      header.classList.add("scrolled");
    } else {
      header.classList.remove("scrolled");
    }
  };

  toggleHeaderState();
  window.addEventListener("scroll", toggleHeaderState, { passive: true });
}

/* ==========================================================================
   2. MOBILE HAMBURGER NAVIGATION
   ========================================================================== */
function initMobileNavigation() {
  const hamburgerBtn = document.getElementById("hamburgerBtn");
  const mobileCloseBtn = document.getElementById("mobileCloseBtn");
  const mobileDrawer = document.getElementById("mobileDrawer");
  const mobileBackdrop = document.getElementById("mobileBackdrop");
  const mobileLinks = document.querySelectorAll(
    ".mobile-nav-link, .mobile-cta",
  );

  if (!hamburgerBtn || !mobileDrawer || !mobileBackdrop) return;

  const openMenu = () => {
    mobileDrawer.classList.add("active");
    mobileBackdrop.classList.add("active");
    hamburgerBtn.setAttribute("aria-expanded", "true");
    mobileDrawer.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
  };

  const closeMenu = () => {
    mobileDrawer.classList.remove("active");
    mobileBackdrop.classList.remove("active");
    hamburgerBtn.setAttribute("aria-expanded", "false");
    mobileDrawer.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
  };

  hamburgerBtn.addEventListener("click", openMenu);
  if (mobileCloseBtn) mobileCloseBtn.addEventListener("click", closeMenu);
  mobileBackdrop.addEventListener("click", closeMenu);

  mobileLinks.forEach((link) => {
    link.addEventListener("click", closeMenu);
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && mobileDrawer.classList.contains("active")) {
      closeMenu();
    }
  });

  window.addEventListener("resize", () => {
    if (window.innerWidth > 1120 && mobileDrawer.classList.contains("active")) {
      closeMenu();
    }
  });
}

/* ==========================================================================
   3. ACTIVE NAVIGATION LINK INDICATOR ON SCROLL
   ========================================================================== */
function initActiveNavOnScroll() {
  const sections = document.querySelectorAll("main section[id]");
  const desktopLinks = document.querySelectorAll(".nav-link");
  const mobileLinks = document.querySelectorAll(".mobile-nav-link");

  if (!sections.length) return;

  const updateActiveLinks = () => {
    const scrollPos = window.scrollY + 140;

    sections.forEach((section) => {
      const top = section.offsetTop;
      const height = section.offsetHeight;
      const id = section.getAttribute("id");

      if (scrollPos >= top && scrollPos < top + height) {
        desktopLinks.forEach((link) => {
          link.classList.toggle(
            "active",
            link.getAttribute("href") === `#${id}`,
          );
        });
        mobileLinks.forEach((link) => {
          link.classList.toggle(
            "active",
            link.getAttribute("href") === `#${id}`,
          );
        });
      }
    });
  };

  window.addEventListener("scroll", updateActiveLinks, { passive: true });
}

/* ==========================================================================
   4. SCROLL REVEAL ANIMATIONS (IntersectionObserver)
   ========================================================================== */
function initScrollReveal() {
  const revealElements = document.querySelectorAll(".reveal");
  if (!revealElements.length) return;

  if (!("IntersectionObserver" in window)) {
    revealElements.forEach((el) => el.classList.add("is-visible"));
    return;
  }

  const observer = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          obs.unobserve(entry.target);
        }
      });
    },
    {
      threshold: 0.12,
      rootMargin: "0px 0px -40px 0px",
    },
  );

  revealElements.forEach((el) => observer.observe(el));
}

/* ==========================================================================
   5. OUR FLEET / EQUIPMENT CAROUSEL (Buttons, Dots, Touch Swipe, Autoplay)
   ========================================================================== */
function initFleetCarousel() {
  const wrapper = document.getElementById("fleetCarouselWrapper");
  const track = document.getElementById("fleetTrack");
  const prevBtn = document.getElementById("fleetPrevBtn");
  const nextBtn = document.getElementById("fleetNextBtn");
  const dotsContainer = document.getElementById("fleetDots");

  if (!wrapper || !track || !prevBtn || !nextBtn || !dotsContainer) return;

  const cards = Array.from(track.children);
  let currentIndex = 0;
  let autoplayTimer = null;

  const getVisibleCards = () => {
    if (window.innerWidth <= 600) return 1;
    if (window.innerWidth <= 1120) return 2;
    return 3;
  };

  const getMaxIndex = () => Math.max(0, cards.length - getVisibleCards());

  const buildDots = () => {
    dotsContainer.innerHTML = "";
    const maxIndex = getMaxIndex();

    for (let i = 0; i <= maxIndex; i++) {
      const dot = document.createElement("button");
      dot.className = `carousel-dot${i === currentIndex ? " active" : ""}`;
      dot.setAttribute("aria-label", `Go to equipment slide ${i + 1}`);
      dot.addEventListener("click", () => {
        currentIndex = i;
        updateCarousel();
        resetAutoplay();
      });
      dotsContainer.appendChild(dot);
    }
  };

  const updateCarousel = () => {
    const maxIndex = getMaxIndex();
    if (currentIndex > maxIndex) currentIndex = maxIndex;
    if (currentIndex < 0) currentIndex = 0;

    const cardWidth = cards[0].getBoundingClientRect().width;
    const gap = 24;
    const offset = currentIndex * (cardWidth + gap);
    track.style.transform = `translateX(-${offset}px)`;

    const dots = dotsContainer.querySelectorAll(".carousel-dot");
    dots.forEach((dot, index) => {
      dot.classList.toggle("active", index === currentIndex);
    });
  };

  const nextSlide = () => {
    const maxIndex = getMaxIndex();
    currentIndex = currentIndex >= maxIndex ? 0 : currentIndex + 1;
    updateCarousel();
  };

  const prevSlide = () => {
    const maxIndex = getMaxIndex();
    currentIndex = currentIndex <= 0 ? maxIndex : currentIndex - 1;
    updateCarousel();
  };

  prevBtn.addEventListener("click", () => {
    prevSlide();
    resetAutoplay();
  });

  nextBtn.addEventListener("click", () => {
    nextSlide();
    resetAutoplay();
  });

  // Touch / Swipe Support
  let startX = 0;
  let isSwiping = false;

  wrapper.addEventListener(
    "touchstart",
    (e) => {
      startX = e.touches[0].clientX;
      isSwiping = true;
      stopAutoplay();
    },
    { passive: true },
  );

  wrapper.addEventListener(
    "touchend",
    (e) => {
      if (!isSwiping) return;
      const diff = startX - e.changedTouches[0].clientX;
      if (Math.abs(diff) > 45) {
        if (diff > 0) nextSlide();
        else prevSlide();
      }
      isSwiping = false;
      startAutoplay();
    },
    { passive: true },
  );

  // Autoplay with pause on hover
  const startAutoplay = () => {
    stopAutoplay();
    autoplayTimer = setInterval(nextSlide, 5000);
  };

  const stopAutoplay = () => {
    if (autoplayTimer) clearInterval(autoplayTimer);
  };

  const resetAutoplay = () => {
    stopAutoplay();
    startAutoplay();
  };

  wrapper.addEventListener("mouseenter", stopAutoplay);
  wrapper.addEventListener("mouseleave", startAutoplay);

  window.addEventListener("resize", () => {
    buildDots();
    updateCarousel();
  });

  buildDots();
  updateCarousel();
  startAutoplay();
}

/* ==========================================================================
   6. TESTIMONIALS SLIDER
   ========================================================================== */
function initTestimonialSlider() {
  const slider = document.getElementById("testimonialSlider");
  const track = document.getElementById("testimonialTrack");
  const prevBtn = document.getElementById("testimonialPrevBtn");
  const nextBtn = document.getElementById("testimonialNextBtn");
  const dotsContainer = document.getElementById("testimonialDots");

  if (!slider || !track || !prevBtn || !nextBtn || !dotsContainer) return;

  const cards = Array.from(track.children);
  let currentIndex = 0;

  const getVisibleCount = () => (window.innerWidth <= 860 ? 1 : 2);
  const getMaxIndex = () => Math.max(0, cards.length - getVisibleCount());

  const buildDots = () => {
    dotsContainer.innerHTML = "";
    const maxIndex = getMaxIndex();

    for (let i = 0; i <= maxIndex; i++) {
      const dot = document.createElement("button");
      dot.className = `carousel-dot${i === currentIndex ? " active" : ""}`;
      dot.setAttribute("aria-label", `Go to testimonial ${i + 1}`);
      dot.addEventListener("click", () => {
        currentIndex = i;
        updateSlider();
      });
      dotsContainer.appendChild(dot);
    }
  };

  const updateSlider = () => {
    const maxIndex = getMaxIndex();
    if (currentIndex > maxIndex) currentIndex = maxIndex;
    if (currentIndex < 0) currentIndex = 0;

    const cardWidth = cards[0].getBoundingClientRect().width;
    const gap = 24;
    track.style.transform = `translateX(-${currentIndex * (cardWidth + gap)}px)`;

    const dots = dotsContainer.querySelectorAll(".carousel-dot");
    dots.forEach((dot, idx) => {
      dot.classList.toggle("active", idx === currentIndex);
    });
  };

  prevBtn.addEventListener("click", () => {
    const maxIndex = getMaxIndex();
    currentIndex = currentIndex <= 0 ? maxIndex : currentIndex - 1;
    updateSlider();
  });

  nextBtn.addEventListener("click", () => {
    const maxIndex = getMaxIndex();
    currentIndex = currentIndex >= maxIndex ? 0 : currentIndex + 1;
    updateSlider();
  });

  // Touch support
  let touchStartX = 0;
  slider.addEventListener(
    "touchstart",
    (e) => {
      touchStartX = e.touches[0].clientX;
    },
    { passive: true },
  );

  slider.addEventListener(
    "touchend",
    (e) => {
      const diff = touchStartX - e.changedTouches[0].clientX;
      if (Math.abs(diff) > 45) {
        const maxIndex = getMaxIndex();
        if (diff > 0) {
          currentIndex = currentIndex >= maxIndex ? 0 : currentIndex + 1;
        } else {
          currentIndex = currentIndex <= 0 ? maxIndex : currentIndex - 1;
        }
        updateSlider();
      }
    },
    { passive: true },
  );

  window.addEventListener("resize", () => {
    buildDots();
    updateSlider();
  });

  buildDots();
  updateSlider();
}

/* ==========================================================================
   7. EQUIPMENT "LEARN MORE" AUTO-SELECT IN QUOTE FORM
   ========================================================================== */
function initEquipmentQuickSelect() {
  const equipmentLinks = document.querySelectorAll(
    ".fleet-link[data-equipment]",
  );
  const truckTypeSelect = document.getElementById("truckType");

  if (!equipmentLinks.length || !truckTypeSelect) return;

  equipmentLinks.forEach((link) => {
    link.addEventListener("click", () => {
      const chosenEquipment = link.getAttribute("data-equipment");
      if (chosenEquipment) {
        truckTypeSelect.value = chosenEquipment;
      }
    });
  });
}

/* ==========================================================================
   8. QUOTE / CONTACT FORM VALIDATION (Honest Frontend-Only Feedback)
   ========================================================================== */
function initQuoteFormValidation() {
  const form = document.getElementById("quoteForm");
  const feedback = document.getElementById("formFeedback");
  if (!form || !feedback) return;

  const fields = {
    fullName: {
      el: document.getElementById("fullName"),
      err: document.getElementById("fullNameError"),
      validate: (val) =>
        val.trim().length >= 2
          ? ""
          : "Please enter your full name (at least 2 characters).",
    },
    companyName: {
      el: document.getElementById("companyName"),
      err: document.getElementById("companyNameError"),
      validate: (val) =>
        val.trim().length >= 2
          ? ""
          : "Please enter your company or carrier name.",
    },
    phoneNumber: {
      el: document.getElementById("phoneNumber"),
      err: document.getElementById("phoneNumberError"),
      validate: (val) => {
        const digits = val.replace(/\D/g, "");
        return digits.length >= 7
          ? ""
          : "Please enter a valid phone number (at least 7 digits).";
      },
    },
    emailAddress: {
      el: document.getElementById("emailAddress"),
      err: document.getElementById("emailAddressError"),
      validate: (val) => {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(val.trim())
          ? ""
          : "Please enter a valid email address.";
      },
    },
    truckType: {
      el: document.getElementById("truckType"),
      err: document.getElementById("truckTypeError"),
      validate: (val) =>
        val.trim() !== "" ? "" : "Please select your truck or equipment type.",
    },
    numTrucks: {
      el: document.getElementById("numTrucks"),
      err: document.getElementById("numTrucksError"),
      validate: (val) => {
        const count = Number(val);
        return Number.isInteger(count) && count >= 1 && count <= 500
          ? ""
          : "Please enter a valid number of trucks (1 to 500).";
      },
    },
    message: {
      el: document.getElementById("message"),
      err: document.getElementById("messageError"),
      validate: (val) =>
        val.trim().length >= 10
          ? ""
          : "Please provide at least 10 characters about your lanes or dispatch needs.",
    },
  };

  const validateSingleField = (key) => {
    const field = fields[key];
    const message = field.validate(field.el.value);
    const parentGroup = field.el.closest(".form-group");

    field.err.textContent = message;
    if (parentGroup) {
      parentGroup.classList.toggle("invalid", Boolean(message));
    }
    return message === "";
  };

  Object.keys(fields).forEach((key) => {
    fields[key].el.addEventListener("blur", () => validateSingleField(key));
    fields[key].el.addEventListener("input", () => {
      if (fields[key].el.closest(".form-group").classList.contains("invalid")) {
        validateSingleField(key);
      }
    });
  });

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    feedback.className = "form-feedback";
    feedback.textContent = "";

    let isFormValid = true;
    Object.keys(fields).forEach((key) => {
      if (!validateSingleField(key)) {
        isFormValid = false;
      }
    });

    if (!isFormValid) {
      feedback.classList.add("error");
      feedback.textContent =
        "Please correct the highlighted fields above before submitting.";
      return;
    }

    const driverName = fields.fullName.el.value.trim();
    const selectedTruck = fields.truckType.el.value;
    const fleetSize = fields.numTrucks.el.value;

    feedback.classList.add("success");
    feedback.textContent = `Validation passed for ${driverName} (${fleetSize} × ${selectedTruck}). Demo notice: No backend server is connected yet, so no external message was transmitted.`;
    form.reset();
  });
}

/* ==========================================================================
   9. NEWSLETTER SUBSCRIPTION VALIDATION
   ========================================================================== */
function initNewsletterForm() {
  const form = document.getElementById("newsletterForm");
  const input = document.getElementById("newsletterEmail");
  const feedback = document.getElementById("newsletterFeedback");

  if (!form || !input || !feedback) return;

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const email = input.value.trim();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(email)) {
      feedback.className = "newsletter-feedback invalid";
      feedback.textContent = "Please enter a valid email address.";
      return;
    }

    feedback.className = "newsletter-feedback valid";
    feedback.textContent = `Email validated (${email}). Demo notice: Connect a backend endpoint to store subscriptions.`;
    form.reset();
  });
}

/* ==========================================================================
   10. PRIVACY POLICY & TERMS MODAL
   ========================================================================== */
function initLegalModal() {
  const modal = document.getElementById("legalModal");
  const backdrop = document.getElementById("legalModalBackdrop");
  const closeBtn = document.getElementById("legalModalClose");
  const titleEl = document.getElementById("legalModalTitle");
  const bodyEl = document.getElementById("legalModalBody");
  const triggers = document.querySelectorAll(".legal-modal-trigger");

  if (!modal || !titleEl || !bodyEl) return;

  const contentMap = {
    privacy: {
      title: "Privacy Policy (Placeholder)",
      html: `
        <p><strong>PowersWheels Logistics</strong> respects carrier and visitor privacy. This website template demonstrates client-side form validation only and does not transmit or store personal data on an external server.</p>
        <p>Before deploying to production, replace this placeholder notice with your official company privacy policy covering carrier packet handling, contact records, and communication preferences.</p>
      `,
    },
    terms: {
      title: "Terms & Conditions (Placeholder)",
      html: `
        <p>Welcome to <strong>PowersWheels Logistics</strong>. Dispatch services, load coordination, and administrative support are governed by a formal carrier-dispatcher agreement signed prior to active dispatching.</p>
        <p>Before launching publicly, update this placeholder modal with your official service terms, billing policies, and carrier responsibilities.</p>
      `,
    },
  };

  const openModal = (type) => {
    const item = contentMap[type] || contentMap.privacy;
    titleEl.textContent = item.title;
    bodyEl.innerHTML = item.html;
    modal.classList.add("active");
    modal.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
  };

  const closeModal = () => {
    modal.classList.remove("active");
    modal.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
  };

  triggers.forEach((trigger) => {
    trigger.addEventListener("click", (e) => {
      e.preventDefault();
      openModal(trigger.getAttribute("data-modal"));
    });
  });

  if (closeBtn) closeBtn.addEventListener("click", closeModal);
  if (backdrop) backdrop.addEventListener("click", closeModal);

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && modal.classList.contains("active")) {
      closeModal();
    }
  });
}

/* ==========================================================================
   11. BACK TO TOP BUTTON
   ========================================================================== */
function initBackToTop() {
  const backToTopBtn = document.getElementById("backToTopBtn");
  if (!backToTopBtn) return;

  const toggleVisibility = () => {
    if (window.scrollY > 450) {
      backToTopBtn.classList.add("visible");
    } else {
      backToTopBtn.classList.remove("visible");
    }
  };

  window.addEventListener("scroll", toggleVisibility, { passive: true });
  backToTopBtn.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });
}
