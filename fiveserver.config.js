module.exports = {
  // make sure / with or without ?q= goes to index.html
  rewrites: [{ from: /^\/(?:\?.*)?$/, to: "/index.html" }],
  directoryListing: false,
  open: "index.html",
};
