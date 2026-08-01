document.addEventListener("DOMContentLoaded", function () {
  function announceToScreenReader(message, priority) {
    var announcement = document.createElement("div");
    announcement.setAttribute("aria-live", priority || "polite");
    announcement.setAttribute("aria-atomic", "true");
    announcement.className = "sr-only";
    announcement.textContent = message;
    document.body.appendChild(announcement);
    setTimeout(function () {
      if (announcement.parentNode) {
        announcement.parentNode.removeChild(announcement);
      }
    }, 1000);
  }

  function getFieldLabel(field) {
    var label = document.querySelector('label[for="' + field.id + '"]');
    if (label) return label.textContent.trim();
    return field.placeholder || field.name || "Field";
  }

  function showFieldError(field, message) {
    var errorElement = document.getElementById(field.id + "-error");
    if (!errorElement) {
      errorElement = document.createElement("div");
      errorElement.id = field.id + "-error";
      errorElement.className = "field-error";
      errorElement.setAttribute("role", "alert");
      field.parentNode.insertBefore(errorElement, field.nextSibling);
    }
    errorElement.textContent = message;
    field.setAttribute("aria-describedby", errorElement.id);
    field.classList.add("error");
  }

  function clearFieldError(field) {
    var errorElement = document.getElementById(field.id + "-error");
    if (errorElement) {
      errorElement.textContent = "";
    }
    field.classList.remove("error");
    if (field.getAttribute("aria-describedby") === field.id + "-error") {
      field.removeAttribute("aria-describedby");
    }
  }

  function validateField(field) {
    var value = field.value.trim();
    var isValid = true;
    var errorMessage = "";

    if (field.hasAttribute("required") && !value) {
      isValid = false;
      errorMessage = getFieldLabel(field) + " is required";
    }

    if (field.type === "tel" && value) {
      var phoneRegex = /^\+?[1-9][\d]{7,14}$/;
      if (!phoneRegex.test(value.replace(/[\s\-()]/g, ""))) {
        isValid = false;
        errorMessage = "Please enter a valid phone number";
      }
    }

    field.setAttribute("aria-invalid", (!isValid).toString());
    if (!isValid) {
      showFieldError(field, errorMessage);
    } else {
      clearFieldError(field);
    }
    return isValid;
  }

  function enhanceFormAccessibility() {
    var form = document.querySelector("form");
    if (!form) return;

    var inputs = form.querySelectorAll("input, textarea");

    inputs.forEach(function (input) {
      input.addEventListener("blur", function () {
        validateField(input);
      });
      input.addEventListener("input", function () {
        if (input.classList.contains("error")) validateField(input);
      });
    });

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var isValid = true;
      inputs.forEach(function (input) {
        if (!validateField(input)) isValid = false;
      });

      if (isValid) {
        announceToScreenReader("Form submitted successfully");
        form.reset();
      } else {
        announceToScreenReader("Please correct the errors in the form", "assertive");
        var firstInvalid = form.querySelector('[aria-invalid="true"]');
        if (firstInvalid) firstInvalid.focus();
      }
    });
  }

  function enhanceButtonAccessibility() {
    document.querySelectorAll(".register__btn").forEach(function (button) {
      if (!button.hasAttribute("tabindex") && button.tagName !== "BUTTON" && button.tagName !== "A") {
        button.setAttribute("tabindex", "0");
        button.setAttribute("role", "button");
      }

      button.addEventListener("keydown", function (e) {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          button.click();
        }
      });
    });
  }

  enhanceFormAccessibility();
  enhanceButtonAccessibility();
});
