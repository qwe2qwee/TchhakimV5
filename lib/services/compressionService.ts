import LZString from "lz-string";

class CompressionService {
  compress(text: string): { content: string; isCompressed: boolean } {
    try {
      // لا تضغط النصوص القصيرة
      if (text.length <= 100) {
        return {
          content: text,
          isCompressed: false,
        };
      }

      const compressed = LZString.compressToUTF16(text);

      // استخدم الضغط فقط إذا قلل الحجم فعليًا
      if (compressed && compressed.length < text.length) {
        return {
          content: compressed,
          isCompressed: true,
        };
      }
    } catch (error) {
      console.error("Compression failed:", error);
    }

    return {
      content: text,
      isCompressed: false,
    };
  }

  decompress(compressedText: string): string {
    try {
      const decompressed = LZString.decompressFromUTF16(compressedText);
      return decompressed || compressedText;
    } catch (error) {
      console.error("Decompression failed:", error);
      return compressedText;
    }
  }

  // حساب نسبة التوفير في الحجم
  getCompressionRatio(original: string, compressed: string): number {
    if (!original || original.length === 0) return 0;
    return ((original.length - compressed.length) / original.length) * 100;
  }

  // التحقق إذا كان النص يستحق الضغط
  shouldCompress(text: string): boolean {
    return text.length > 100;
  }

  compressBinary(data: Uint8Array): {
    content: Uint8Array;
    isCompressed: boolean;
  } {
    try {
      if (data.length <= 500) return { content: data, isCompressed: false };

      const binaryString = new TextDecoder().decode(data);
      const compressedString = LZString.compressToUTF16(binaryString);
      const compressed = new TextEncoder().encode(compressedString);

      if (compressed.length < data.length) {
        return { content: compressed, isCompressed: true };
      }
    } catch (error) {
      console.error("فشل ضغط البيانات الثنائية:", error);
    }

    return { content: data, isCompressed: false };
  }

  decompressBinary(compressed: Uint8Array): Uint8Array {
    try {
      const compressedString = new TextDecoder().decode(compressed);
      const decompressedString = LZString.decompressFromUTF16(compressedString);
      if (!decompressedString) return compressed;

      return new TextEncoder().encode(decompressedString);
    } catch (error) {
      console.error("فشل فك ضغط البيانات الثنائية:", error);
      return compressed;
    }
  }
}

export const compressionService = new CompressionService();
