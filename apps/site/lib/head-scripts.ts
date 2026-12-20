// Inline scripts the root layout runs before first paint. They live in a plain module, not next
// to the theme toggle: a string exported from a "use client" file reaches the server as a client
// reference, not as the string.

/** The saved or system colour scheme, so a dark-mode visitor never sees a white flash. */
export const themeScript = `try{var t=localStorage.getItem("theme");if(t==="dark"||(!t&&matchMedia("(prefers-color-scheme: dark)").matches))document.documentElement.classList.add("dark")}catch(e){}`;

/** A page shown inside the motion modal's frame drops the site's own header, footer and back link. */
export const embedScript = `if(self!==top){var e=document.createElement("style");e.textContent="[data-site-chrome],[data-lab-back]{display:none!important}";document.head.appendChild(e)}`;
