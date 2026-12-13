// Keep the exported HTML completely self-contained when opened from disk.
if (
  import.meta.env.PROD &&
  location.protocol !== "file:" &&
  /\/(index\.html)?$/.test(location.pathname)
) {
  for (const [rel, href] of [
    ["manifest", "./app.webmanifest"],
    ["apple-touch-icon", "./icon-180.png"],
    ["icon", "./icon-192.png"],
  ]) {
    const link = document.createElement("link");
    link.rel = rel;
    link.href = href;
    document.head.append(link);
  }
  if ("serviceWorker" in navigator && window.isSecureContext) {
    navigator.serviceWorker
      .register("./sw.js")
      .catch((error) => console.warn("Offline mode unavailable", error));
  }
}
