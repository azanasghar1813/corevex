enum DocType { pdf, docx, image, other }

class DocFileItem {
  final String path;
  final String name;
  final DocType type;
  final int sizeBytes;
  final DateTime modifiedAt;

  const DocFileItem({
    required this.path,
    required this.name,
    required this.type,
    required this.sizeBytes,
    required this.modifiedAt,
  });

  static DocType detectType(String path) {
    final lower = path.toLowerCase();
    if (lower.endsWith('.pdf')) return DocType.pdf;
    if (lower.endsWith('.docx') || lower.endsWith('.doc')) return DocType.docx;
    if (lower.endsWith('.png') ||
        lower.endsWith('.jpg') ||
        lower.endsWith('.jpeg')) {
      return DocType.image;
    }
    return DocType.other;
  }

  String get formattedSize {
    if (sizeBytes < 1024) return '$sizeBytes B';
    if (sizeBytes < 1024 * 1024) {
      return '${(sizeBytes / 1024).toStringAsFixed(1)} KB';
    }
    return '${(sizeBytes / (1024 * 1024)).toStringAsFixed(2)} MB';
  }
}
