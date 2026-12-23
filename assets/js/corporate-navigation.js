const corporateHeader = document.querySelector(".corporate-header");

corporateHeader.addEventListener("click", (event) => {
  if (event.target.closest("a")) {
    corporateHeader.querySelectorAll("details[open]").forEach((details) => {
      details.open = false;
    });
  }
});

corporateHeader.addEventListener("keydown", (event) => {
  if (event.key !== "Escape") return;

  const details = event.target.closest("details[open]");
  if (!details) return;

  details.open = false;
  details.querySelector("summary").focus();
});
