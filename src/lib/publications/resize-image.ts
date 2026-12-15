// Préparation des photos dans le navigateur, avant l'envoi au bucket :
// redimensionnement (1600 px max) et compression en WebP (JPEG en repli).
// Une photo de téléphone de 4 Mo descend ainsi autour de 200 Ko.

export const ACCEPTED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];
export const MAX_SOURCE_BYTES = 15 * 1024 * 1024;
const MAX_DIMENSION = 1600;
const QUALITY = 0.82;

export type PreparedImage = { blob: Blob; extension: "webp" | "jpg" };

function canvasToBlob(canvas: HTMLCanvasElement, type: string): Promise<Blob | null> {
    return new Promise((resolve) => canvas.toBlob(resolve, type, QUALITY));
}

export async function prepareImage(file: File): Promise<PreparedImage> {
    if (!ACCEPTED_IMAGE_TYPES.includes(file.type)) {
        throw new Error("Format non pris en charge : utilisez une image JPEG, PNG ou WebP.");
    }
    if (file.size > MAX_SOURCE_BYTES) {
        throw new Error("Image trop lourde (15 Mo maximum).");
    }

    const bitmap = await createImageBitmap(file);
    const scale = Math.min(1, MAX_DIMENSION / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);

    const context = canvas.getContext("2d");
    if (!context) throw new Error("Traitement de l’image impossible dans ce navigateur.");
    context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    bitmap.close();

    const webp = await canvasToBlob(canvas, "image/webp");
    if (webp && webp.type === "image/webp") return { blob: webp, extension: "webp" };

    const jpeg = await canvasToBlob(canvas, "image/jpeg");
    if (jpeg) return { blob: jpeg, extension: "jpg" };

    throw new Error("Compression de l’image impossible.");
}
