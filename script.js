document.addEventListener("DOMContentLoaded", () => {
  const urlInput = document.querySelector("#url");
  const thumbnailContainer = document.querySelector(".thumbnail-container");
  const thumbnailImage = thumbnailContainer.querySelector("img");
  const downloadThumbnailButton = thumbnailContainer.querySelector("button");
  const errorElement = document.querySelector("#error");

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

  function handleUrlInput() {
    const url = urlInput.value;

    if (!url) {
      thumbnailImage.src = "";
      thumbnailContainer.hidden = true;
      errorElement.hidden = true;
      return;
    }

    const videoId = getYoutubeVideoId(url);
    console.log("videoId: ", videoId);

    if (videoId) {
      thumbnailImage.src = `https://img.youtube.com/vi/${videoId}/maxresdefault.jpg`;
      thumbnailContainer.hidden = false;
      errorElement.hidden = true;
    } else {
      thumbnailImage.src = "";
      thumbnailContainer.hidden = true;
      errorElement.hidden = false;
    }
  }

  urlInput.addEventListener("input", handleUrlInput);

  function handleDownload() {
    const thumbnailUrl = thumbnailImage.src;
    if (!thumbnailUrl) return;

    const a = document.createElement("a");
    a.href = thumbnailUrl;
    a.download = "thumbnail.jpg";
    a.target = "_blank";
    a.click();
    a.remove();
  }

  downloadThumbnailButton.addEventListener("click", handleDownload);

  // `https://img.youtube.com/vi/${videoId}/maxresdefault.jpg`
});
