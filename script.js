import { history } from "./history.js";
import { getBestThumbnailUrl, handleDownload } from "./utils/index.js";

document.addEventListener("DOMContentLoaded", async () => {
  await history.init();

  const urlInput = document.querySelector("#url");
  const thumbnailContainer = document.querySelector(".thumbnail-container");
  const thumbnailImage = thumbnailContainer.querySelector("img");
  const downloadThumbnailButton = thumbnailContainer.querySelector("button");
  const errorElement = document.querySelector("#error");
  const clearInputBtn = document.querySelector("#clearInputBtn");

  const url = new URL(window.location.href);

  const query = url.searchParams.get("q");

  if (query && getYoutubeVideoId(query)) {
    urlInput.value = query;
    await handleUrlInput();
  }

  function getYoutubeVideoId(urlString) {
    try {
      const url = new URL(urlString);
      console.log("url: ", url);

      // Handle shorts
      if (
        url.hostname.includes("youtube.com") &&
        url.pathname.includes("shorts")
      ) {
        return url.pathname.split("/")[2];
      }

      // Handle youtu.be
      if (url.hostname === "youtu.be") {
        return url.pathname.slice(1);
      }

      // Handle youtube.com
      if (url.hostname.includes("youtube.com")) {
        return url.searchParams.get("v");
      }

      return null;
    } catch (error) {
      return null;
    }
  }

  async function clearInput() {
    urlInput.value = "";
    await handleUrlInput();
  }

  function handleQueryParam(query) {
    const u = new URL(window.location.href);
    if (query) u.searchParams.set("q", query);
    else u.searchParams.delete("q");
    window.history.replaceState({}, "", u);
  }

  async function handleUrlInput() {
    const url = urlInput.value;

    handleQueryParam(url);

    if (!url) {
      thumbnailImage.src = "";
      thumbnailContainer.hidden = true;
      errorElement.hidden = true;
      clearInputBtn.classList.add("hidden");

      return;
    }

    clearInputBtn.classList.remove("hidden");

    const videoId = getYoutubeVideoId(url);
    console.log("videoId: ", videoId);

    if (videoId) {
      thumbnailImage.src = await getBestThumbnailUrl(videoId);
      thumbnailContainer.hidden = false;
      errorElement.hidden = true;
      if (!history.items.some((item) => item.videoId === videoId)) {
        await history.add(videoId);
      }
    } else {
      thumbnailImage.src = "";
      thumbnailContainer.hidden = true;
      errorElement.hidden = false;
    }
  }

  urlInput.addEventListener("input", handleUrlInput);
  clearInputBtn.addEventListener("click", clearInput);

  downloadThumbnailButton.addEventListener("click", () => {
    handleDownload(thumbnailImage.src);
  });

  // `https://img.youtube.com/vi/${videoId}/maxresdefault.jpg`
});
