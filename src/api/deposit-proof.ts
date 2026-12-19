import { t } from "../i18n";

const MAX_UPLOAD = 18 * 1024 * 1024;
const TARGET = 800 * 1024;

export async function prepareDepositProof(file: File): Promise<File> {
  if (!file.size) throw new Error(t("اختر صورة إثبات التحويل.", "Choose a transfer proof image.", "Choisissez une image du justificatif."));
  const url = URL.createObjectURL(file);
  const image = new Image();
  try {
    image.src = url;
    try {
      await image.decode();
    } catch {
      // HEIC and TIFF may require the server's decoder.
      if (file.size > MAX_UPLOAD)
        throw new Error(t("الصورة كبيرة جدًا. الحد الأقصى 18 ميغابايت لهذه الصيغة.", "This format supports images up to 18 MiB.", "Cette image doit faire moins de 18 Mio."));
      return file;
    }
    const width = image.naturalWidth, height = image.naturalHeight;
    if (!width || !height || width * height > 50_000_000)
      throw new Error(t("أبعاد الصورة كبيرة جدًا. اختر نسخة أصغر.", "Image dimensions are too large. Choose a smaller copy.", "Dimensions trop grandes. Choisissez une copie plus petite."));
    if (file.size <= TARGET && Math.max(width, height) <= 2400 &&
        ["image/jpeg", "image/png", "image/webp", "image/gif", "image/avif"].includes(file.type))
      return file;
    const canvas = document.createElement("canvas");
    let scale = Math.min(1, 2400 / Math.max(width, height));
    for (let attempt = 0; attempt < 5; attempt++) {
      canvas.width = Math.max(1, Math.round(width * scale));
      canvas.height = Math.max(1, Math.round(height * scale));
      const context = canvas.getContext("2d");
      if (!context) throw new Error(t("تعذرت معالجة الصورة. جرّب صورة أخرى.", "Unable to process this image.", "Impossible de traiter cette image."));
      context.fillStyle = "#fff";
      context.fillRect(0, 0, canvas.width, canvas.height);
      context.drawImage(image, 0, 0, canvas.width, canvas.height);
      const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.86));
      if (blob && blob.size <= TARGET)
        return new File([blob], "deposit-proof.jpg", { type: "image/jpeg", lastModified: file.lastModified });
      scale *= 0.8;
    }
    throw new Error(t("تعذر ضغط الصورة. اختر نسخة أصغر.", "Unable to compress this image. Choose a smaller copy.", "Compression impossible. Choisissez une copie plus petite."));
  } finally {
    URL.revokeObjectURL(url);
  }
}
