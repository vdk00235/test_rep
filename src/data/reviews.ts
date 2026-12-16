const images = [
  "/review-images/workspace-laptop.webp",
  "/review-images/desk-laptop.webp",
  "/review-images/modern-workspace.webp",
  "/review-images/team-devices.webp",
  "/review-images/bright-office.webp",
  "/review-images/creative-desk.webp",
];

export function archivedReviews(archive: string[][] = []) {
  return archive.slice(2).map(([, line], index) => {
    const words = line.trim().split(/\s+/);
    return {
      name: words.slice(0, 2).join(" "),
      quote: words.slice(2).join(" "),
      image: images[index % images.length],
    };
  });
}
