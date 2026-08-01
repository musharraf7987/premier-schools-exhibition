
(function () {
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function bindSwipe(el, onSwipe, threshold) {
    threshold = threshold || 40;
    var startX = 0;
    var startY = 0;
    var active = false;

    el.addEventListener("touchstart", function (e) {
      active = true;
      startX = e.touches[0].clientX;
      startY = e.touches[0].clientY;
    }, { passive: true });

    el.addEventListener("touchend", function (e) {
      if (!active) return;
      active = false;
      var dx = e.changedTouches[0].clientX - startX;
      var dy = e.changedTouches[0].clientY - startY;
      if (Math.abs(dx) < threshold && Math.abs(dy) < threshold) return;
      if (Math.abs(dx) >= Math.abs(dy)) {
        onSwipe(dx < 0 ? "left" : "right");
      } else {
        onSwipe(dy < 0 ? "up" : "down");
      }
    }, { passive: true });
  }

  function initSchoolsSlider() {
    var rows = document.querySelectorAll(".schools__logo .row");
    var schoolsLogo = document.querySelector(".schools__logo");
    if (!schoolsLogo || !rows.length) return;

    schoolsLogo.setAttribute("tabindex", "0");
    schoolsLogo.setAttribute(
      "aria-label",
      "Participating school logos. Continuously scrolling. Hover or focus to pause."
    );

    if (reduceMotion) return;

    rows.forEach(function (row, index) {
      var images = row.querySelectorAll("img");
      if (!images.length) return;

      var imageWidth = 270;
      var position = 0;
      var animationId = null;
      var isPaused = false;

      images.forEach(function (img) {
        row.appendChild(img.cloneNode(true));
      });

      var totalWidth = imageWidth * images.length;

      if (index === 1) {
        position = -totalWidth;
        row.style.transform = "translateX(" + position + "px)";
      }

      function animate() {
        if (!isPaused) {
          var speed = 0.5;
          if (index === 0) {
            position -= speed;
            if (position <= -totalWidth) position = 0;
          } else {
            position += speed;
            if (position >= 0) position = -totalWidth;
          }
          row.style.transform = "translateX(" + position + "px)";
        }
        animationId = requestAnimationFrame(animate);
      }

      function pause() { isPaused = true; }
      function resume() { isPaused = false; }

      schoolsLogo.addEventListener("mouseenter", pause);
      schoolsLogo.addEventListener("mouseleave", resume);
      schoolsLogo.addEventListener("focusin", pause);
      schoolsLogo.addEventListener("focusout", function (e) {
        if (!schoolsLogo.contains(e.relatedTarget)) resume();
      });

      document.addEventListener("visibilitychange", function () {
        if (document.hidden) {
          if (animationId) cancelAnimationFrame(animationId);
          animationId = null;
        } else if (!animationId) {
          animate();
        }
      });

      animate();
    });
  }

  function initHeroSlider() {
    var sliderContainer = document.querySelector(".slider-container");
    var heroSlider = document.querySelector(".hero__wrapper-slider");
    if (!sliderContainer || !heroSlider) return;

    var pauseBtn = document.getElementById("hero-pause");
    var axis = "vertical";
    var position = 0;
    var animationId = null;
    var isPaused = false;
    var userPaused = false;
    var speed = 0.3;

    heroSlider.setAttribute("tabindex", "0");
    heroSlider.setAttribute("role", "region");
    heroSlider.setAttribute("aria-roledescription", "carousel");
    heroSlider.setAttribute(
      "aria-label",
      "Featured schools gallery. Dual-axis slider. Use arrow keys or swipe. Space pauses."
    );


    var rows = Array.prototype.slice.call(
      sliderContainer.querySelectorAll(".slider-row")
    );
    var uniqueCount = Math.min(4, rows.length);
    var uniqueRows = rows.slice(0, uniqueCount);

    rows.slice(uniqueCount).forEach(function (r) {
      if (r.parentNode) r.parentNode.removeChild(r);
    });


    uniqueRows.forEach(function (row) {
      sliderContainer.appendChild(row.cloneNode(true));
    });

    function isMobile() {
      return window.innerWidth <= 767;
    }

    function syncAxis() {
      axis = isMobile() ? "horizontal" : "vertical";
      sliderContainer.classList.toggle("is-horizontal", axis === "horizontal");
      if (axis === "horizontal") {

        sliderContainer.style.transform = "";
        if (!reduceMotion && !userPaused && !isPaused) {
          sliderContainer.style.animationPlayState = "running";
        }
      } else {
        sliderContainer.style.animation = "none";
      }
    }

    function loopSize() {
      if (axis === "horizontal") {
        return sliderContainer.scrollWidth / 2;
      }

      return sliderContainer.scrollHeight / 2;
    }

    function apply() {
      if (axis === "horizontal") return;
      sliderContainer.style.transform = "translateY(" + position + "px)";
    }

    function tick() {
      if (axis === "vertical" && !isPaused && !userPaused && !reduceMotion) {
        position -= speed;
        var size = loopSize();
        if (size > 0 && Math.abs(position) >= size) position = 0;
        apply();
      }
      animationId = requestAnimationFrame(tick);
    }

    function pause(reason) {
      isPaused = true;
      sliderContainer.style.animationPlayState = "paused";
      if (pauseBtn) {
        pauseBtn.setAttribute("aria-pressed", "true");
        pauseBtn.setAttribute("aria-label", "Resume gallery autoplay");
        pauseBtn.textContent = "▶";
      }
      if (reason) {
        var live = document.getElementById("hero-live");
        if (live) live.textContent = reason;
      }
    }

    function resume() {
      if (userPaused || reduceMotion) return;
      isPaused = false;
      sliderContainer.style.animationPlayState = "running";
      if (pauseBtn) {
        pauseBtn.setAttribute("aria-pressed", "false");
        pauseBtn.setAttribute("aria-label", "Pause gallery autoplay");
        pauseBtn.textContent = "❚❚";
      }
    }

    function step(dir) {
      pause();
      if (axis === "vertical") {
        position += dir * 100;
        var size = loopSize();
        if (size > 0) {
          if (position > 0) position = -(size - (position % size));
          if (Math.abs(position) >= size) position %= -size || 0;
        }
        apply();
      }
      setTimeout(function () {
        if (!userPaused) resume();
      }, 2000);
    }

    heroSlider.addEventListener("mouseenter", function () {
      if (!userPaused) pause();
    });
    heroSlider.addEventListener("mouseleave", function () {
      if (!userPaused) resume();
    });
    heroSlider.addEventListener("focusin", function () {
      if (!userPaused) pause();
    });
    heroSlider.addEventListener("focusout", function (e) {
      if (!heroSlider.contains(e.relatedTarget) && !userPaused) resume();
    });

    heroSlider.addEventListener("keydown", function (e) {
      if (e.key === "ArrowUp" || e.key === "ArrowLeft") {
        e.preventDefault();
        step(1);
      } else if (e.key === "ArrowDown" || e.key === "ArrowRight") {
        e.preventDefault();
        step(-1);
      } else if (e.key === " ") {
        e.preventDefault();
        userPaused = !userPaused;
        if (userPaused) pause("Gallery paused");
        else resume();
      }
    });

    bindSwipe(heroSlider, function (dir) {
      if (axis === "vertical") {
        if (dir === "up") step(-1);
        if (dir === "down") step(1);
      } else {

        pause();
        setTimeout(function () {
          if (!userPaused) resume();
        }, 1500);
      }
    });

    if (pauseBtn) {
      pauseBtn.addEventListener("click", function () {
        userPaused = !userPaused;
        if (userPaused) pause("Gallery paused");
        else resume();
      });
    }

    window.addEventListener("resize", function () {
      position = 0;
      syncAxis();
      apply();
    });

    document.addEventListener("visibilitychange", function () {
      if (document.hidden) pause();
      else if (!userPaused) resume();
    });

    syncAxis();

    if (reduceMotion) {
      userPaused = true;
      pause("Autoplay off (reduced motion)");
    } else {
      tick();
    }
  }

  document.addEventListener("DOMContentLoaded", function () {
    initSchoolsSlider();
    initHeroSlider();
  });
})();
