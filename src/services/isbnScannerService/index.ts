import { Capacitor } from "@capacitor/core";
import { t } from "../../i18n/index.ts";

const ISBN_13 = /^97[89]\d{10}$/;

export function isIsbnScannerAvailable() {
  return Capacitor.isNativePlatform();
}

function isCancellation(error: unknown) {
  return error instanceof Error && /cancel/i.test(error.message);
}

export async function scanIsbn(): Promise<string | null> {
  const { BarcodeFormat, BarcodeScanner } = await import("@capacitor-mlkit/barcode-scanning");
  const { available } = await BarcodeScanner.isGoogleBarcodeScannerModuleAvailable();

  if (!available) {
    await BarcodeScanner.installGoogleBarcodeScannerModule();
    throw new Error(t("addMedia.baixandoOLeitorDeCodigos"));
  }

  try {
    const { barcodes } = await BarcodeScanner.scan({ formats: [BarcodeFormat.Ean13, BarcodeFormat.Ean8, BarcodeFormat.UpcA] });
    const values = barcodes.map((barcode) => (barcode.rawValue ?? "").replace(/\D/g, "")).filter(Boolean);

    return values.find((value) => ISBN_13.test(value)) ?? values[0] ?? null;
  } catch (error) {
    if (isCancellation(error)) return null;
    throw error;
  }
}
