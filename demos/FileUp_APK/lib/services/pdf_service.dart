import 'dart:typed_data';
import 'dart:ui' as ui;
import 'package:pdf/pdf.dart' as p;
import 'package:pdf/widgets.dart' as pw;
import 'package:printing/printing.dart';
import 'package:syncfusion_flutter_pdf/pdf.dart' as sf;
import 'docx_service.dart';

class PdfService {
  /// Converts Quill Delta JSON ops into a styled, multi-page A4 PDF.
  static Future<Uint8List> deltaToPdf(
    List<dynamic> ops, {
    String title = 'Document',
    bool showPageNumbers = true,
  }) async {
    final doc = pw.Document(title: title, creator: 'FileUp');
    final lines = _opsToLines(ops);

    final widgets = <pw.Widget>[];
    int orderedCounter = 0;

    for (final line in lines) {
      final attrs = line.blockAttrs;
      final header = attrs['header'];
      final alignStr = attrs['align'];
      final listType = attrs['list'];

      final textAlign = switch (alignStr) {
        'center' => pw.TextAlign.center,
        'right' => pw.TextAlign.right,
        'justify' => pw.TextAlign.justify,
        _ => pw.TextAlign.left,
      };

      double baseSize = 11.5;
      bool forceBold = false;
      double bottomSpace = 6;
      if (header == 1) {
        baseSize = 20;
        forceBold = true;
        bottomSpace = 10;
      } else if (header == 2) {
        baseSize = 16;
        forceBold = true;
        bottomSpace = 8;
      } else if (header == 3) {
        baseSize = 13.5;
        forceBold = true;
        bottomSpace = 6;
      }

      if (line.segments.isEmpty) {
        orderedCounter = 0;
        widgets.add(pw.SizedBox(height: 8));
        continue;
      }

      final spans = <pw.InlineSpan>[];
      if (listType == 'bullet') {
        spans.add(pw.TextSpan(
          text: '•  ',
          style: pw.TextStyle(fontWeight: pw.FontWeight.bold, fontSize: baseSize),
        ));
        orderedCounter = 0;
      } else if (listType == 'ordered') {
        orderedCounter++;
        spans.add(pw.TextSpan(
          text: '$orderedCounter.  ',
          style: pw.TextStyle(fontWeight: pw.FontWeight.bold, fontSize: baseSize),
        ));
      } else if (listType == 'checked') {
        spans.add(pw.TextSpan(
          text: '[x]  ',
          style: pw.TextStyle(fontWeight: pw.FontWeight.bold, fontSize: baseSize),
        ));
        orderedCounter = 0;
      } else if (listType == 'unchecked') {
        spans.add(pw.TextSpan(
          text: '[ ]  ',
          style: pw.TextStyle(fontWeight: pw.FontWeight.bold, fontSize: baseSize),
        ));
        orderedCounter = 0;
      } else {
        orderedCounter = 0;
      }

      for (final seg in line.segments) {
        final sAttrs = seg.attrs;
        double fontSize = baseSize;
        if (sAttrs['size'] == 'small') fontSize = 9.5;
        if (sAttrs['size'] == 'large') fontSize = 15;
        if (sAttrs['size'] == 'huge') fontSize = 19;

        p.PdfColor? textColor;
        final colorHex = sAttrs['color'];
        if (colorHex is String && colorHex.startsWith('#') && colorHex.length == 7) {
          textColor = p.PdfColor.fromHex(colorHex);
        }

        spans.add(pw.TextSpan(
          text: seg.text,
          style: pw.TextStyle(
            fontSize: fontSize,
            fontWeight: (forceBold || sAttrs['bold'] == true)
                ? pw.FontWeight.bold
                : pw.FontWeight.normal,
            fontStyle: sAttrs['italic'] == true
                ? pw.FontStyle.italic
                : pw.FontStyle.normal,
            decoration: sAttrs['underline'] == true
                ? pw.TextDecoration.underline
                : (sAttrs['strike'] == true
                    ? pw.TextDecoration.lineThrough
                    : pw.TextDecoration.none),
            color: textColor,
          ),
        ));
      }

      widgets.add(
        pw.Padding(
          padding: pw.EdgeInsets.only(
            left: listType != null ? 16 : 0,
            bottom: bottomSpace,
          ),
          child: pw.RichText(
            textAlign: textAlign,
            text: pw.TextSpan(children: spans),
          ),
        ),
      );
    }

    doc.addPage(
      pw.MultiPage(
        pageFormat: p.PdfPageFormat.a4,
        margin: const pw.EdgeInsets.all(42),
        footer: showPageNumbers
            ? (context) => pw.Align(
                  alignment: pw.Alignment.centerRight,
                  child: pw.Text(
                    'Page ${context.pageNumber} of ${context.pagesCount}',
                    style: const pw.TextStyle(fontSize: 9, color: p.PdfColors.grey600),
                  ),
                )
            : null,
        build: (context) => widgets,
      ),
    );

    return doc.save();
  }

  /// Converts a Word (.docx) file directly into a styled PDF.
  static Future<Uint8List> docxToPdf(Uint8List docxBytes, {String title = 'Document'}) async {
    final ops = DocxService.docxToDelta(docxBytes);
    return deltaToPdf(ops, title: title);
  }

  /// Extracts text from a PDF file.
  static String extractText(Uint8List pdfBytes) {
    final document = sf.PdfDocument(inputBytes: pdfBytes);
    try {
      final extractor = sf.PdfTextExtractor(document);
      final buffer = StringBuffer();
      for (int i = 0; i < document.pages.count; i++) {
        final pageText = extractor.extractText(startPageIndex: i, endPageIndex: i);
        if (pageText.trim().isNotEmpty) {
          buffer.writeln(pageText.trim());
          if (i < document.pages.count - 1) buffer.writeln('\n');
        }
      }
      return buffer.toString().trim();
    } finally {
      document.dispose();
    }
  }

  /// Converts a PDF file into a Word (.docx) file.
  static Uint8List pdfToDocx(Uint8List pdfBytes, {String title = 'Converted Document'}) {
    final text = extractText(pdfBytes);
    final content = text.isEmpty
        ? 'No extractable text found in this PDF (it may be a scanned image PDF).'
        : text;
    return DocxService.plainTextToDocx(content, title: title);
  }

  /// Converts a PDF's text content into Quill Delta ops for editing in Word Studio.
  static List<Map<String, dynamic>> pdfToDelta(Uint8List pdfBytes) {
    final text = extractText(pdfBytes);
    if (text.isEmpty) {
      return [
        {'insert': 'No extractable text found in this PDF.\n'}
      ];
    }
    final lines = text.replaceAll('\r\n', '\n').split('\n');
    final ops = <Map<String, dynamic>>[];
    for (final line in lines) {
      if (line.isNotEmpty) ops.add({'insert': line});
      ops.add({'insert': '\n'});
    }
    return ops;
  }

  /// Converts a list of scanned/gallery image bytes into a multi-page A4 PDF.
  static Future<Uint8List> imagesToPdf(List<Uint8List> images) async {
    final doc = pw.Document(creator: 'FileUp Scanner');
    for (final bytes in images) {
      final image = pw.MemoryImage(bytes);
      doc.addPage(
        pw.Page(
          pageFormat: p.PdfPageFormat.a4,
          margin: const pw.EdgeInsets.all(16),
          build: (context) => pw.Center(
            child: pw.Image(image, fit: pw.BoxFit.contain),
          ),
        ),
      );
    }
    return doc.save();
  }

  /// Merges multiple PDF byte arrays into one PDF.
  static Uint8List mergePdfs(List<Uint8List> pdfBytesList) {
    final output = sf.PdfDocument();
    try {
      for (final bytes in pdfBytesList) {
        final src = sf.PdfDocument(inputBytes: bytes);
        for (int i = 0; i < src.pages.count; i++) {
          final template = src.pages[i].createTemplate();
          final pageSize = src.pages[i].size;
          output.pageSettings.size = pageSize;
          output.pageSettings.margins.all = 0;
          final newPage = output.pages.add();
          newPage.graphics.drawPdfTemplate(template, const ui.Offset(0, 0));
        }
        src.dispose();
      }
      return Uint8List.fromList(output.saveSync());
    } finally {
      output.dispose();
    }
  }

  /// Extracts specific 1-based page numbers into a new PDF.
  static Uint8List splitPdf(Uint8List pdfBytes, List<int> oneBasedPages) {
    final src = sf.PdfDocument(inputBytes: pdfBytes);
    final output = sf.PdfDocument();
    try {
      for (final pNum in oneBasedPages) {
        final idx = pNum - 1;
        if (idx >= 0 && idx < src.pages.count) {
          final template = src.pages[idx].createTemplate();
          output.pageSettings.size = src.pages[idx].size;
          output.pageSettings.margins.all = 0;
          final newPage = output.pages.add();
          newPage.graphics.drawPdfTemplate(template, const ui.Offset(0, 0));
        }
      }
      return Uint8List.fromList(output.saveSync());
    } finally {
      src.dispose();
      output.dispose();
    }
  }

  /// Adds text annotation, watermark, or drawn signature image to a PDF page.
  static Uint8List annotatePdfPage({
    required Uint8List pdfBytes,
    required int pageIndex,
    String? textOverlay,
    String? watermarkText,
    Uint8List? signaturePng,
    double textX = 60,
    double textY = 80,
  }) {
    final doc = sf.PdfDocument(inputBytes: pdfBytes);
    try {
      if (pageIndex < 0 || pageIndex >= doc.pages.count) {
        throw RangeError('Invalid page index $pageIndex');
      }
      final page = doc.pages[pageIndex];
      final graphics = page.graphics;
      final size = page.getClientSize();

      if (watermarkText != null && watermarkText.trim().isNotEmpty) {
        graphics.save();
        graphics.setTransparency(0.22);
        graphics.translateTransform(size.width / 2, size.height / 2);
        graphics.rotateTransform(-35);
        final font = sf.PdfStandardFont(sf.PdfFontFamily.helvetica, 44, style: sf.PdfFontStyle.bold);
        final brush = sf.PdfSolidBrush(sf.PdfColor(45, 63, 232));
        final textSize = font.measureString(watermarkText);
        graphics.drawString(
          watermarkText,
          font,
          brush: brush,
          bounds: ui.Rect.fromLTWH(-textSize.width / 2, -textSize.height / 2, textSize.width, textSize.height),
        );
        graphics.restore();
      }

      if (textOverlay != null && textOverlay.trim().isNotEmpty) {
        final font = sf.PdfStandardFont(sf.PdfFontFamily.helvetica, 14, style: sf.PdfFontStyle.bold);
        final brush = sf.PdfSolidBrush(sf.PdfColor(15, 23, 42));
        graphics.drawString(
          textOverlay,
          font,
          brush: brush,
          bounds: ui.Rect.fromLTWH(textX, textY, size.width - textX - 24, 120),
        );
      }

      if (signaturePng != null && signaturePng.isNotEmpty) {
        final sigImage = sf.PdfBitmap(signaturePng);
        graphics.drawImage(
          sigImage,
          ui.Rect.fromLTWH(size.width - 180, size.height - 110, 140, 70),
        );
      }

      return Uint8List.fromList(doc.saveSync());
    } finally {
      doc.dispose();
    }
  }

  /// Returns total page count of a PDF.
  static int getPageCount(Uint8List pdfBytes) {
    final doc = sf.PdfDocument(inputBytes: pdfBytes);
    try {
      return doc.pages.count;
    } finally {
      doc.dispose();
    }
  }

  /// Rasterizes all PDF pages into PNG images for crisp viewing.
  static Future<List<Uint8List>> renderPages(Uint8List pdfBytes, {double dpi = 130}) async {
    final images = <Uint8List>[];
    await for (final page in Printing.raster(pdfBytes, dpi: dpi)) {
      images.add(await page.toPng());
    }
    return images;
  }

  static List<_PdfLine> _opsToLines(List<dynamic> ops) {
    final lines = <_PdfLine>[];
    var current = <_PdfSeg>[];
    for (final raw in ops) {
      if (raw is! Map) continue;
      final insert = raw['insert'];
      if (insert is! String) continue;
      final attrs = raw['attributes'] is Map
          ? Map<String, dynamic>.from(raw['attributes'] as Map)
          : <String, dynamic>{};

      final parts = insert.split('\n');
      for (int i = 0; i < parts.length; i++) {
        if (parts[i].isNotEmpty) {
          current.add(_PdfSeg(parts[i], attrs));
        }
        if (i < parts.length - 1) {
          lines.add(_PdfLine(current, attrs));
          current = <_PdfSeg>[];
        }
      }
    }
    if (current.isNotEmpty) {
      lines.add(_PdfLine(current, const {}));
    }
    return lines;
  }
}

class _PdfSeg {
  final String text;
  final Map<String, dynamic> attrs;
  const _PdfSeg(this.text, this.attrs);
}

class _PdfLine {
  final List<_PdfSeg> segments;
  final Map<String, dynamic> blockAttrs;
  const _PdfLine(this.segments, this.blockAttrs);
}
