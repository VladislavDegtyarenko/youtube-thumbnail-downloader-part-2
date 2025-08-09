export function handleDownload(src) {
  if (!src) return;

  openInNewTab(src);
}

function openInNewTab(url) {
  const a = document.createElement("a");
  a.href = url;
  a.download = "thumbnail.jpg";
  a.target = "_blank";
  a.click();
  a.remove();
}
