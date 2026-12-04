const menuToggle = document.getElementById("menuToggle");
const navLinks = document.getElementById("navLinks");

menuToggle.addEventListener("click", () => {
  const isOpen = navLinks.classList.toggle("open");
  menuToggle.setAttribute("aria-expanded", String(isOpen));
  menuToggle.setAttribute("aria-label", isOpen ? "Close navigation" : "Open navigation");
});

navLinks.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => {
    navLinks.classList.remove("open");
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "Open navigation");
  });
});

document.getElementById("year").textContent = new Date().getFullYear();

document.getElementById("contactForm").addEventListener("submit", (event) => {
  event.preventDefault();

  const form = event.currentTarget;
  const data = new FormData(form);
  const subject = encodeURIComponent("NEXORA website enquiry");
  const body = encodeURIComponent(
    `Name: ${data.get("name")}\n` +
    `Business: ${data.get("business") || "Not provided"}\n` +
    `Email: ${data.get("email")}\n` +
    `Industry: ${data.get("industry") || "Not specified"}\n\n` +
    `Message:\n${data.get("message")}`
  );

  // Replace this placeholder with NEXORA's real business email when ready.
  const recipient = "nexoracgpt@gmail.com";
  document.getElementById("formNote").textContent =
    "Your email app should open with the enquiry prepared. The enquiry email is addressed to nexoracgpt@gmail.com.";
  window.location.href = `mailto:${recipient}?subject=${subject}&body=${body}`;
});
