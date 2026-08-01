
document.addEventListener("DOMContentLoaded", function () {
  var sliderContainer = document.querySelector(".slider-container");
  if (!sliderContainer) return;

  sliderContainer.addEventListener("mouseenter", function () {
    this.style.animationPlayState = "paused";
  });

  sliderContainer.addEventListener("mouseleave", function () {
    var pauseBtn = document.getElementById("hero-pause");
    if (pauseBtn && pauseBtn.getAttribute("aria-pressed") === "true") return;
    this.style.animationPlayState = "running";
  });
});
