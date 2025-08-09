export async function getBestThumbnailUrl(videoId) {
  const maxresUrl = `https://img.youtube.com/vi/${videoId}/maxresdefault.jpg`;
  const hqUrl = `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`;

  const isGrayPlaceholder = await checkIfGrayThumbnail(maxresUrl);
  return isGrayPlaceholder ? hqUrl : maxresUrl;
}

function checkIfGrayThumbnail(url) {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.src = url;

    img.onload = () => {
      // Create canvas and draw the image
      const canvas = document.createElement("canvas");
      canvas.width = img.width;
      canvas.height = img.height;

      const ctx = canvas.getContext("2d");
      ctx.drawImage(img, 0, 0);

      const pixel = ctx.getImageData(10, 10, 1, 1).data;
      const isGray =
        pixel[0] === pixel[1] && pixel[1] === pixel[2] && pixel[0] === 204; // Gray range

      resolve(isGray);
    };

    img.onerror = () => resolve(false); // fallback if image fails
  });
}
