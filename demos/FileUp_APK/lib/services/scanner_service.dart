import 'dart:typed_data';
import 'package:image/image.dart' as img;

enum ScanFilter {
  original('Original'),
  magicColor('Magic Color'),
  blackAndWhite('B&W Scan'),
  grayscale('Grayscale');

  final String label;
  const ScanFilter(this.label);
}

class ScannerService {
  static Uint8List applyFilter(Uint8List bytes, ScanFilter filter) {
    if (filter == ScanFilter.original) return bytes;

    final decoded = img.decodeImage(bytes);
    if (decoded == null) return bytes;

    img.Image processed = img.Image.from(decoded);

    switch (filter) {
      case ScanFilter.original:
        return bytes;
      case ScanFilter.magicColor:
        // Boost contrast & brighten whites for crisp document scan look
        processed = img.adjustColor(
          processed,
          contrast: 1.35,
          brightness: 1.08,
          saturation: 1.15,
        );
        break;
      case ScanFilter.blackAndWhite:
        processed = img.grayscale(processed);
        processed = img.adjustColor(processed, contrast: 1.75, brightness: 1.12);
        // Clean threshold for sharp black text on white paper
        for (final pixel in processed) {
          final lum = pixel.r.toInt();
          final v = lum > 142 ? 255 : (lum < 85 ? 0 : lum);
          pixel.r = v;
          pixel.g = v;
          pixel.b = v;
        }
        break;
      case ScanFilter.grayscale:
        processed = img.grayscale(processed);
        processed = img.adjustColor(processed, contrast: 1.2);
        break;
    }

    return Uint8List.fromList(img.encodeJpg(processed, quality: 92));
  }

  static Uint8List rotate90(Uint8List bytes) {
    final decoded = img.decodeImage(bytes);
    if (decoded == null) return bytes;
    final rotated = img.copyRotate(decoded, angle: 90);
    return Uint8List.fromList(img.encodeJpg(rotated, quality: 92));
  }
}
