document.addEventListener("DOMContentLoaded", function () {
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var currentSlide = 0;
  var cards = document.querySelectorAll(".exhibition__cards-card");
  var totalSlides = cards.length;
  var cardsContainer = document.querySelector(".exhibition__cards");
  var prevBtn = document.getElementById("prevBtn");
  var nextBtn = document.getElementById("nextBtn");
  var carousel = document.querySelector(".exhibition__carousel");
  var autoTimer = null;
  var autoplay = !reduceMotion;

  if (!cards.length || !cardsContainer || !prevBtn || !nextBtn || !carousel) return;

  function equalizeHeights() {
    var max = 0;
    cards.forEach(function (card) {
      card.style.minHeight = "";
    });
    cards.forEach(function (card) {
      max = Math.max(max, card.offsetHeight);
    });
    cards.forEach(function (card) {
      card.style.minHeight = max + "px";
    });
  }

  function announceToScreenReader(message) {
    var announcement = document.createElement("div");
    announcement.setAttribute("aria-live", "polite");
    announcement.setAttribute("aria-atomic", "true");
    announcement.className = "sr-only";
    announcement.textContent = message;
    document.body.appendChild(announcement);
    setTimeout(function () {
      if (announcement.parentNode) announcement.parentNode.removeChild(announcement);
    }, 1000);
  }

  function isMobile() {
    return window.innerWidth <= 767;
  }

  function updateCarousel() {
    if (isMobile()) {
      var cardWidth = cards[0].offsetWidth;
      var gap = 20;
      var translateX = -(currentSlide * (cardWidth + gap));
      cardsContainer.style.transform = "translateX(" + translateX + "px)";

      cards.forEach(function (card, index) {
        card.setAttribute("aria-hidden", index !== currentSlide ? "true" : "false");
      });

      var title =
        (cards[currentSlide].querySelector("h4") || {}).textContent ||
        "Feature " + (currentSlide + 1);
      announceToScreenReader(
        "Showing: " + title + ". " + (currentSlide + 1) + " of " + totalSlides
      );
    } else {
      cardsContainer.style.transform = "none";
      cards.forEach(function (card) {
        card.removeAttribute("aria-hidden");
      });
    }

    var isFirst = currentSlide === 0;
    var isLast = currentSlide === totalSlides - 1;
    prevBtn.disabled = isFirst;
    nextBtn.disabled = isLast;
    prevBtn.setAttribute("aria-disabled", String(isFirst));
    nextBtn.setAttribute("aria-disabled", String(isLast));
  }

  function nextSlide() {
    if (currentSlide < totalSlides - 1) {
      currentSlide++;
      updateCarousel();
    } else if (autoplay && isMobile()) {
      currentSlide = 0;
      updateCarousel();
    }
  }

  function prevSlide() {
    if (currentSlide > 0) {
      currentSlide--;
      updateCarousel();
    }
  }

  function startAuto() {
    stopAuto();
    if (!autoplay || reduceMotion || !isMobile()) return;
    autoTimer = setInterval(nextSlide, 5000);
  }

  function stopAuto() {
    if (autoTimer) {
      clearInterval(autoTimer);
      autoTimer = null;
    }
  }

  prevBtn.addEventListener("click", function () {
    prevSlide();
    startAuto();
  });
  nextBtn.addEventListener("click", function () {
    nextSlide();
    startAuto();
  });

  carousel.addEventListener("keydown", function (e) {
    if (!isMobile()) return;
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      prevSlide();
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      nextSlide();
    }
  });

  var startX = 0;
  cardsContainer.addEventListener("touchstart", function (e) {
    startX = e.touches[0].clientX;
    stopAuto();
  }, { passive: true });

  cardsContainer.addEventListener("touchend", function (e) {
    if (!isMobile()) return;
    var diff = startX - e.changedTouches[0].clientX;
    if (Math.abs(diff) > 60) {
      if (diff > 0) nextSlide();
      else prevSlide();
    }
    startAuto();
  }, { passive: true });

  carousel.addEventListener("mouseenter", stopAuto);
  carousel.addEventListener("mouseleave", startAuto);

  window.addEventListener("resize", function () {
    currentSlide = 0;
    equalizeHeights();
    updateCarousel();
    startAuto();
  });

  if (isMobile()) {
    carousel.setAttribute("tabindex", "0");
    carousel.setAttribute(
      "aria-label",
      "Exhibition features carousel. Use arrow keys to navigate."
    );
  }

  equalizeHeights();
  updateCarousel();
  startAuto();
});
