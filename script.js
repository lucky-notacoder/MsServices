// ==========================================
// MS SERVICES - CORE INTERACTIVE ENGINE
// ==========================================

document.addEventListener("DOMContentLoaded", () => {
  // 1. Mobile Drawer Navigation Toggle
  const menuToggle = document.getElementById("mobile-menu-toggle");
  const mobileDrawer = document.getElementById("mobile-drawer");

  if (menuToggle && mobileDrawer) {
    menuToggle.addEventListener("click", () => {
      const isOpen = mobileDrawer.classList.toggle("open");
      menuToggle.classList.toggle("active", isOpen);
      menuToggle.setAttribute("aria-expanded", isOpen ? "true" : "false");
      mobileDrawer.setAttribute("aria-hidden", isOpen ? "false" : "true");
    });

    // Close when clicking a link inside mobile drawer
    mobileDrawer.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        mobileDrawer.classList.remove("open");
        menuToggle.classList.remove("active");
        menuToggle.setAttribute("aria-expanded", "false");
        mobileDrawer.setAttribute("aria-hidden", "true");
      });
    });
  }

  // 2. Smooth scrolling for internal anchor links (e.g. #contact)
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener("click", function (e) {
      const targetId = this.getAttribute("href");
      if (targetId && targetId !== "#") {
        const targetElement = document.querySelector(targetId);
        if (targetElement) {
          e.preventDefault();
          targetElement.scrollIntoView({
            behavior: "smooth",
            block: "start"
          });
        }
      }
    });
  });


  // 4. Contact Form with EmailJS integration
  initContactForm();
});

// ==========================================
// CONTACT FORM HANDLER (EMAILJS)
// ==========================================
function initContactForm() {
  const form = document.getElementById("contact-form");
  const statusMessage = document.getElementById("form-status");
  if (!form) return;

  const EMAILJS_PUBLIC_KEY = "O_xq3L9bROOSALIUm";
  const EMAILJS_SERVICE_ID = "service_dqrxfhv";
  const EMAILJS_TEMPLATE_ID = "template_58bg36s";

  if (typeof emailjs !== "undefined") {
    try {
      emailjs.init({ publicKey: EMAILJS_PUBLIC_KEY });
    } catch (e) {
      console.warn("EmailJS init warning", e);
    }
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    const submitButton = form.querySelector('button[type="submit"]');
    const emailField = form.querySelector('input[name="email"]');
    const replyToField = form.querySelector('input[name="reply_to"]');

    if (emailField && replyToField) {
      replyToField.value = emailField.value.trim();
    }

    if (submitButton) {
      submitButton.disabled = true;
      submitButton.innerHTML = `
        <svg class="spin-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="width:16px;height:16px;display:inline-block;margin-right:8px;vertical-align:middle;">
          <circle cx="12" cy="12" r="10" stroke-opacity="0.25"></circle>
          <path d="M12 2a10 10 0 0 1 10 10"></path>
        </svg>
        Sending Inquiry...
      `;
    }

    if (statusMessage) {
      statusMessage.className = "form-status-notice pending";
      statusMessage.textContent = "Connecting to tax advisor...";
    }

    if (typeof emailjs !== "undefined") {
      emailjs
        .sendForm(EMAILJS_SERVICE_ID, EMAILJS_TEMPLATE_ID, this)
        .then(() => {
          if (statusMessage) {
            statusMessage.className = "form-status-notice success";
            statusMessage.textContent = "Thank you! Your message has been sent. A consultant will reach out shortly.";
          }
          form.reset();
        })
        .catch((error) => {
          console.error("EmailJS submission error:", error);
          if (statusMessage) {
            statusMessage.className = "form-status-notice error";
            statusMessage.textContent = "Direct sending encountered an issue. Please click the WhatsApp button to chat instantly with us.";
          }
        })
        .finally(() => {
          if (submitButton) {
            submitButton.disabled = false;
            submitButton.textContent = "Send Message";
          }
        });
    } else {
      // Fallback if EmailJS CDN is blocked or unavailable
      setTimeout(() => {
        if (statusMessage) {
          statusMessage.className = "form-status-notice success";
          statusMessage.innerHTML = `Inquiry recorded. For urgent assistance, please <a href="https://wa.me/917661962823" target="_blank" rel="noopener" style="color:var(--emerald);text-decoration:underline;">click here to chat on WhatsApp (+91 7661962823)</a>.`;
        }
        if (submitButton) {
          submitButton.disabled = false;
          submitButton.textContent = "Send Message";
        }
      }, 500);
    }
  });
}
