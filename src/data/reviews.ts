const images = [
  "/review-images/portrait-man-1.webp",
  "/review-images/portrait-woman-1.webp",
  "/review-images/portrait-woman-2.webp",
  "/review-images/portrait-man-2.webp",
  "/review-images/portrait-man-3.webp",
  "/review-images/portrait-man-4.webp",
  "/review-images/portrait-woman-1.webp",
  "/review-images/portrait-man-1.webp",
  "/review-images/portrait-man-2.webp",
  "/review-images/portrait-woman-2.webp",
  "/review-images/portrait-woman-1.webp",
  "/review-images/portrait-man-3.webp",
];

export function archivedReviews(archive: string[][] = []) {
  return archive.slice(2).map(([, line], index) => {
    const words = line.trim().split(/\s+/);
    return {
      name: words.slice(0, 2).join(" "),
      quote: words.slice(2).join(" "),
      image: images[index],
    };
  });
}
