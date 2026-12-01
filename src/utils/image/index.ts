const DEFAULT_AVATAR_SIZE = 320;
const AVATAR_QUALITY = 0.86;

export async function resizeImageToSquare(file: File, size = DEFAULT_AVATAR_SIZE) {
  if (!file.type.startsWith("image/")) throw new Error("Escolha um arquivo de imagem.");

  const bitmap = await createImageBitmap(file);
  const side = Math.min(bitmap.width, bitmap.height);
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;

  const context = canvas.getContext("2d");
  if (!context) throw new Error("Não foi possível processar a imagem.");

  context.drawImage(
    bitmap,
    (bitmap.width - side) / 2,
    (bitmap.height - side) / 2,
    side,
    side,
    0,
    0,
    size,
    size,
  );
  bitmap.close();

  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (blob) => blob ? resolve(blob) : reject(new Error("Não foi possível processar a imagem.")),
      "image/webp",
      AVATAR_QUALITY,
    );
  });
}
