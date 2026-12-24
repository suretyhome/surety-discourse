import { apiInitializer } from "discourse/lib/api";

// Correct accessibility problems in Discourse's own markup that CSS can't fix.
// Remove each one when Discourse fixes it.
function fixMarkup() {
  // Avatars that open nothing, because profiles are hidden from visitors, are
  // still tab stops and have a label that isn't allowed without a role.
  document
    .querySelectorAll("a.non-clickable[aria-label]:not([href], [role])")
    .forEach((avatar) => {
      avatar.setAttribute("role", "img");
      avatar.removeAttribute("tabindex");
    });

  // Avatar links in search results have no name. Don't use the username: the
  // theme hides usernames for privacy.
  document
    .querySelectorAll(".fps-result .author > a:not([aria-label])")
    .forEach((link) => link.setAttribute("aria-label", "Author's profile"));

  // The banner role is only for the site header, not for ads.
  document
    .querySelectorAll(".c-ad[role='banner']")
    .forEach((ad) => ad.removeAttribute("role"));

  // Open header menus get an empty aria-expanded, so they aren't announced.
  document
    .querySelectorAll(".d-header [aria-expanded='']")
    .forEach((button) => button.setAttribute("aria-expanded", "true"));

  // The navigation role on this list stops its items from being list items.
  document
    .querySelectorAll(".body-page ul.nav-pills[role='navigation']")
    .forEach((list) => list.removeAttribute("role"));

  // A label must include the visible text, so voice control users can say it.
  document
    .querySelectorAll("a.post-date[aria-label], .post-info.edits button[aria-label]")
    .forEach((control) => {
      const text = control.textContent.trim();
      // Keep the original label, because Discourse refreshes the visible time.
      const original = (control.dataset.originalLabel ??=
        control.getAttribute("aria-label"));
      const label = original.includes(text) ? original : `${text}, ${original}`;

      if (control.getAttribute("aria-label") !== label) {
        control.setAttribute("aria-label", label);
      }
    });
}

function closeMenuOnEscape(event) {
  const button = document.getElementById("toggle-hamburger-menu");

  if (
    event.key === "Escape" &&
    !event.defaultPrevented &&
    button?.getAttribute("aria-expanded") === "true" &&
    document.querySelector(".hamburger-panel")
  ) {
    button.click();
    button.focus();
  }
}

export default apiInitializer(() => {
  let scheduled = false;

  new MutationObserver(() => {
    if (!scheduled) {
      scheduled = true;
      setTimeout(() => {
        scheduled = false;
        fixMarkup();
      }, 50);
    }
  }).observe(document.body, { childList: true, subtree: true });

  fixMarkup();
  document.addEventListener("keydown", closeMenuOnEscape);
});
