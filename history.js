import {
  getBestThumbnailUrl,
  getVideoUrlById,
  handleDownload,
} from "./utils/index.js";

const LOCAL_STORAGE_KEY = "yt-thmbn-dl-history";

const root = document.querySelector(".history");
const list = root.querySelector(".history__list");
const clearHistoryBtn = root.querySelector("#clear-history");

async function init() {
  const historyInLocalStorage = getHistoryFromLocalStorage();

  if (historyInLocalStorage) {
    history.items = historyInLocalStorage;
    await renderHistoryItemsInDOM();
    clearHistoryBtn.removeAttribute("disabled");
  }
}

function getHistoryFromLocalStorage() {
  const thumbnailsHistoryInLS = localStorage.getItem(LOCAL_STORAGE_KEY);

  if (thumbnailsHistoryInLS) {
    return JSON.parse(thumbnailsHistoryInLS);
  }

  // fallback
  return [];
}

async function renderHistoryItemsInDOM() {
  history.items.forEach(async (item) => {
    await renderItemInDOM(item);
  });
}

async function add(videoId) {
  const title = await getYoutubeVideoTitle(videoId);

  const entry = {
    title,
    videoId,
    dateCreated: new Date().getTime(),
  };

  history.items.push(entry);
  localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(history.items));

  // Render in DOM
  await renderItemInDOM(entry);
}

function remove(videoId) {
  console.log("remove videoId: ", videoId);
  history.items = history.items.filter((item) => item.videoId !== videoId);
  localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(history.items));

  // Remove from DOM
  const itemInDOM = history.dom.list.querySelector(
    `[data-videoid="${videoId}"]`
  );

  if (itemInDOM) {
    itemInDOM.remove();
  }

  console.log("history: ", history);
}

function clearHistory() {
  if (history.items.length > 0) {
    history.items = [];
    localStorage.setItem(LOCAL_STORAGE_KEY, history.items);

    list.innerHTML = "";
  }
}

async function renderItemInDOM({ videoId, title }) {
  const thumbnailUrl = await getBestThumbnailUrl(videoId);

  const historyItemDOM = document.createElement("li");
  historyItemDOM.classList.add("history__list_item");
  historyItemDOM.setAttribute("data-videoid", videoId);

  // Thumbnail image
  const thumbnail = document.createElement("img");
  thumbnail.classList.add("history__list_thumbnail");
  thumbnail.src = thumbnailUrl;
  thumbnail.alt = `Thumbnail image of video id: ${videoId}`;

  // Video title with link
  const heading = document.createElement("h3");
  const link = document.createElement("a");
  link.href = getVideoUrlById(videoId);
  link.target = "_blank";
  link.textContent = title || videoId;

  const openInNewTabIcon = document.createElement("img");
  openInNewTabIcon.src = "./assets/new-tab-icon.png";
  openInNewTabIcon.alt = "Open in new tab";
  link.appendChild(openInNewTabIcon);

  heading.appendChild(link);

  // Download button
  const downloadBtn = document.createElement("button");
  downloadBtn.classList.add("history__list_btn");
  downloadBtn.setAttribute("aria-label", "Download thumbnail");
  downloadBtn.innerHTML = `<img src="./assets/download.png" alt="" />`;
  downloadBtn.onclick = () => handleDownload(thumbnailUrl);

  // Delete button
  const deleteBtn = document.createElement("button");
  deleteBtn.classList.add("history__list_btn");
  downloadBtn.setAttribute("aria-label", "Delete thumbnail");
  deleteBtn.innerHTML = `<img src="./assets/delete.png" alt="" target="_blank" />`;
  deleteBtn.onclick = () => remove(videoId);

  // Append all to the list item
  historyItemDOM.appendChild(thumbnail);
  historyItemDOM.appendChild(heading);
  historyItemDOM.appendChild(downloadBtn);
  historyItemDOM.appendChild(deleteBtn);

  // Prepend to list element
  history.dom.list.prepend(historyItemDOM);
}

setTimeout(() => {
  history.dom.clearHistoryBtn.onclick = clearHistory;
}, 0);

async function getYoutubeVideoTitle(videoId) {
  const videoUrl = `https://www.youtube.com/watch?v=${videoId}`;

  try {
    const res = await fetch(
      `https://noembed.com/embed?dataType=json&url=${videoUrl}`
    );
    const data = await res.json();

    return data?.title;
  } catch (error) {
    console.error("Failed to fetch video title:", error);
    return null;
  }
}

export const history = {
  items: [],
  dom: {
    root,
    list,
    clearHistoryBtn,
  },
  init,
  add,
  remove,
  clearHistory,
};
