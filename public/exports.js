// Shared by the React wiki and the standalone investigation reports.
document.addEventListener("click", async (event) => {
  const button = event.target.closest("[data-copy-markdown]");
  if (!button) return;
  const tools = button.closest(".export-tools");
  const status = tools.querySelector('[role="status"]');
  const url = tools.querySelector("a").href;
  button.disabled = true;
  status.textContent = "Copying…";
  try {
    const response = await fetch(url);
    if (
      !response.ok ||
      response.headers.get("content-type")?.includes("text/html")
    ) {
      throw new Error("Markdown unavailable");
    }
    await navigator.clipboard.writeText(await response.text());
    status.textContent = "Markdown copied";
  } catch {
    status.textContent = "Open View Markdown to copy manually.";
  } finally {
    button.disabled = false;
  }
});
