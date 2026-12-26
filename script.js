(function () {
  "use strict";

  var PHONE_RAW = "573025239575";
  var CONTACT_EMAIL = "elianaarenas972@gmail.com";

  function buildWhatsAppUrl(message) {
    var base = "https://wa.me/" + PHONE_RAW;
    if (!message) {
      return base;
    }
    return base + "?text=" + encodeURIComponent(message);
  }

  function createFallbackCard(label, variantClass) {
    var div = document.createElement("div");
    div.className = "img-fallback " + variantClass;
    div.setAttribute("role", "img");
    div.setAttribute("aria-label", label);
    div.innerHTML =
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<rect width="18" height="18" x="3" y="3" rx="2" ry="2"></rect>' +
      '<circle cx="9" cy="9" r="2"></circle>' +
      '<path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"></path>' +
      "</svg>" +
      "<span></span>";
    var span = div.querySelector("span");
    if (span) {
      span.textContent = label;
    }
    return div;
  }

  function initImageFallbacks() {
    var imgs = document.querySelectorAll("img[data-fallback]");
    imgs.forEach(function (img) {
      function applyFallback() {
        if (!img.parentElement) return;
        var label = img.getAttribute("data-fallback") || img.alt || "ELIANA.WEB";
        var variant = "img-fallback-square";
        if (img.classList.contains("img-portrait")) {
          variant = "img-fallback-portrait";
        } else if (img.classList.contains("img-about")) {
          variant = "img-fallback-about";
        }
        var card = createFallbackCard(label, variant);
        img.parentElement.replaceChild(card, img);
      }

      img.addEventListener("error", applyFallback);

      if (img.complete && img.naturalWidth === 0) {
        applyFallback();
      }
    });
  }

  function initMobileMenu() {
    var toggleBtn = document.getElementById("mobile-menu-toggle");
    var mobileMenu = document.getElementById("mobile-menu");
    if (!toggleBtn || !mobileMenu) return;

    function closeMenu() {
      mobileMenu.hidden = true;
      toggleBtn.setAttribute("aria-expanded", "false");
      toggleBtn.setAttribute("aria-label", "Abrir menú de navegación");
    }

    toggleBtn.addEventListener("click", function () {
      var isOpen = !mobileMenu.hidden;
      if (isOpen) {
        closeMenu();
      } else {
        mobileMenu.hidden = false;
        toggleBtn.setAttribute("aria-expanded", "true");
        toggleBtn.setAttribute("aria-label", "Cerrar menú de navegación");
      }
    });

    var links = mobileMenu.querySelectorAll(".mobile-nav-link");
    links.forEach(function (link) {
      link.addEventListener("click", closeMenu);
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && !mobileMenu.hidden) {
        closeMenu();
      }
    });
  }

  function initActiveNavSpy() {
    var sectionIds = ["inicio", "servicios", "sobre-mi", "contacto"];
    var sections = sectionIds
      .map(function (id) {
        return document.getElementById(id);
      })
      .filter(Boolean);

    if (sections.length === 0) return;

    var navLinks = document.querySelectorAll("[data-section]");

    function setActive(id) {
      navLinks.forEach(function (link) {
        if (link.getAttribute("data-section") === id) {
          link.classList.add("is-active");
        } else {
          link.classList.remove("is-active");
        }
      });
    }

    if ("IntersectionObserver" in window) {
      var observer = new IntersectionObserver(
        function (entries) {
          var visible = entries
            .filter(function (entry) {
              return entry.isIntersecting;
            })
            .sort(function (a, b) {
              return b.intersectionRatio - a.intersectionRatio;
            });

          if (visible[0] && visible[0].target.id) {
            setActive(visible[0].target.id);
          }
        },
        {
          rootMargin: "-25% 0px -55% 0px",
          threshold: [0.1, 0.25, 0.5],
        }
      );

      sections.forEach(function (section) {
        observer.observe(section);
      });
    }
  }

  function initCopyButtons() {
    var buttons = document.querySelectorAll(".copy-btn[data-copy]");
    buttons.forEach(function (btn) {
      btn.addEventListener("click", function () {
        var value = btn.getAttribute("data-copy") || "";
        var label = btn.getAttribute("data-label") || "dato";
        if (!value) return;

        function markCopied() {
          btn.classList.add("is-copied");
          btn.setAttribute("aria-label", label + " copiado");
          btn.setAttribute("title", "Copiado");
          window.setTimeout(function () {
            btn.classList.remove("is-copied");
            btn.setAttribute("aria-label", "Copiar " + label);
            btn.setAttribute("title", "Copiar " + label);
          }, 2200);
        }

        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard
            .writeText(value)
            .then(markCopied)
            .catch(function () {
              fallbackCopy(value, markCopied);
            });
        } else {
          fallbackCopy(value, markCopied);
        }
      });
    });
  }

  function fallbackCopy(text, onDone) {
    try {
      var textarea = document.createElement("textarea");
      textarea.value = text;
      textarea.setAttribute("readonly", "");
      textarea.style.position = "fixed";
      textarea.style.left = "-9999px";
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand("copy");
      document.body.removeChild(textarea);
      if (typeof onDone === "function") onDone();
    } catch (err) {
      // Clipboard unavailable in this context
    }
  }

  function initContactForm() {
    var form = document.getElementById("contact-form");
    var successBox = document.getElementById("contact-success");
    if (!form || !successBox) return;

    var nameInput = document.getElementById("contact-name");
    var methodInput = document.getElementById("contact-method");
    var messageInput = document.getElementById("contact-message");

    var nameError = document.getElementById("contact-name-error");
    var methodError = document.getElementById("contact-method-error");
    var messageError = document.getElementById("contact-message-error");

    var successSummary = document.getElementById("success-summary");
    var successWhatsapp = document.getElementById("success-whatsapp-link");
    var successEmail = document.getElementById("success-email-link");
    var resetBtn = document.getElementById("contact-reset-btn");

    var optionButtons = form.querySelectorAll("[data-service-option]");
    var serviceTriggerButtons = document.querySelectorAll("[data-select-service]");
    var selectedService = "Diseño de páginas web";

    function selectService(serviceName) {
      selectedService = serviceName;
      optionButtons.forEach(function (btn) {
        var matches = btn.getAttribute("data-service-option") === serviceName;
        btn.classList.toggle("is-selected", matches);
        btn.setAttribute("aria-checked", matches ? "true" : "false");
      });
      if (!successBox.hidden) {
        successBox.hidden = true;
        form.hidden = false;
      }
    }

    optionButtons.forEach(function (btn) {
      btn.addEventListener("click", function () {
        var service = btn.getAttribute("data-service-option");
        if (service) selectService(service);
      });
    });

    serviceTriggerButtons.forEach(function (btn) {
      btn.addEventListener("click", function () {
        var service = btn.getAttribute("data-select-service");
        if (service) selectService(service);
        var contactSection = document.getElementById("contacto");
        if (contactSection) {
          contactSection.scrollIntoView({ behavior: "smooth", block: "start" });
        }
      });
    });

    function showError(input, errorEl, text) {
      if (!input || !errorEl) return;
      input.classList.add("has-error");
      input.setAttribute("aria-invalid", "true");
      errorEl.textContent = text;
      errorEl.hidden = false;
    }

    function clearError(input, errorEl) {
      if (!input || !errorEl) return;
      input.classList.remove("has-error");
      input.removeAttribute("aria-invalid");
      errorEl.textContent = "";
      errorEl.hidden = true;
    }

    if (nameInput) {
      nameInput.addEventListener("input", function () {
        clearError(nameInput, nameError);
      });
    }
    if (methodInput) {
      methodInput.addEventListener("input", function () {
        clearError(methodInput, methodError);
      });
    }
    if (messageInput) {
      messageInput.addEventListener("input", function () {
        clearError(messageInput, messageError);
      });
    }

    form.addEventListener("submit", function (event) {
      event.preventDefault();

      var name = nameInput ? nameInput.value.trim() : "";
      var contact = methodInput ? methodInput.value.trim() : "";
      var message = messageInput ? messageInput.value.trim() : "";

      var hasError = false;

      clearError(nameInput, nameError);
      clearError(methodInput, methodError);
      clearError(messageInput, messageError);

      if (name.length < 2) {
        showError(nameInput, nameError, "Por favor escribe tu nombre.");
        hasError = true;
      }

      var emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      var phoneDigits = contact.replace(/\D/g, "");
      if (!emailRegex.test(contact) && phoneDigits.length < 7) {
        showError(
          methodInput,
          methodError,
          "Ingresa un correo electrónico válido o un número de WhatsApp."
        );
        hasError = true;
      }

      if (message.length < 10) {
        showError(
          messageInput,
          messageError,
          "Cuéntame brevemente qué necesitas (mínimo 10 caracteres)."
        );
        hasError = true;
      }

      if (hasError) return;

      var composedMessage = [
        "Hola Eliana, soy " + name + ".",
        "Me interesa: " + selectedService + ".",
        "Contacto: " + contact + ".",
        "",
        message,
      ].join("\n");

      var mailtoHref =
        "mailto:" +
        CONTACT_EMAIL +
        "?subject=" +
        encodeURIComponent("Consulta sobre " + selectedService + " — " + name) +
        "&body=" +
        encodeURIComponent(composedMessage);

      if (successSummary) {
        successSummary.textContent =
          "Gracias, " +
          name +
          ". Elige cómo prefieres enviarme tu consulta sobre " +
          selectedService +
          ":";
      }
      if (successWhatsapp) {
        successWhatsapp.setAttribute("href", buildWhatsAppUrl(composedMessage));
      }
      if (successEmail) {
        successEmail.setAttribute("href", mailtoHref);
      }

      form.hidden = true;
      successBox.hidden = false;
    });

    if (resetBtn) {
      resetBtn.addEventListener("click", function () {
        if (nameInput) nameInput.value = "";
        if (methodInput) methodInput.value = "";
        if (messageInput) messageInput.value = "";
        clearError(nameInput, nameError);
        clearError(methodInput, methodError);
        clearError(messageInput, messageError);
        successBox.hidden = true;
        form.hidden = false;
      });
    }
  }

  function initLightbox() {
    var lightbox = document.getElementById("image-lightbox");
    var lightboxImg = document.getElementById("lightbox-img");
    var lightboxCaption = document.getElementById("lightbox-caption");
    var closeBtn = document.getElementById("lightbox-close");
    var triggers = document.querySelectorAll("[data-lightbox-src]");

    if (!lightbox || !lightboxImg || !closeBtn) return;

    function openLightbox(src, alt, caption) {
      lightboxImg.setAttribute("src", src);
      lightboxImg.setAttribute("alt", alt || "");
      if (lightboxCaption) {
        lightboxCaption.textContent = caption || alt || "";
      }
      lightbox.hidden = false;
      document.body.style.overflow = "hidden";
    }

    function closeLightbox() {
      lightbox.hidden = true;
      lightboxImg.setAttribute("src", "");
      document.body.style.overflow = "";
    }

    triggers.forEach(function (btn) {
      btn.addEventListener("click", function () {
        var src = btn.getAttribute("data-lightbox-src");
        var alt = btn.getAttribute("data-lightbox-alt") || "";
        var caption = btn.getAttribute("data-lightbox-caption") || "";
        if (src) {
          openLightbox(src, alt, caption);
        }
      });
    });

    closeBtn.addEventListener("click", closeLightbox);

    lightbox.addEventListener("click", function (event) {
      if (event.target === lightbox) {
        closeLightbox();
      }
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && !lightbox.hidden) {
        closeLightbox();
      }
    });
  }

  function init() {
    try {
      initImageFallbacks();
      initMobileMenu();
      initActiveNavSpy();
      initCopyButtons();
      initContactForm();
      initLightbox();
    } catch (error) {
      // Prevent any script error from hiding page content
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
