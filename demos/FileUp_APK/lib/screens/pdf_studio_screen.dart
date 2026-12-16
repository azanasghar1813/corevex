import 'dart:io';
import 'dart:typed_data';
import 'dart:ui' as ui;
import 'package:flutter/material.dart';
import 'package:flutter/rendering.dart';
import '../services/pdf_service.dart';
import '../services/storage_service.dart';
import 'word_studio_screen.dart';

class PdfStudioScreen extends StatefulWidget {
  final String filePath;
  final String fileName;
  final VoidCallback? onSaved;

  const PdfStudioScreen({
    super.key,
    required this.filePath,
    required this.fileName,
    this.onSaved,
  });

  @override
  State<PdfStudioScreen> createState() => _PdfStudioScreenState();
}

class _PdfStudioScreenState extends State<PdfStudioScreen> {
  late Uint8List _pdfBytes;
  List<Uint8List> _pageImages = [];
  bool _loading = true;
  int _currentPage = 0;
  final PageController _pageController = PageController();

  @override
  void initState() {
    super.initState();
    _loadPdf();
  }

  @override
  void dispose() {
    _pageController.dispose();
    super.dispose();
  }

  Future<void> _loadPdf() async {
    setState(() => _loading = true);
    try {
      _pdfBytes = await File(widget.filePath).readAsBytes();
      final imgs = await PdfService.renderPages(_pdfBytes, dpi: 130);
      if (mounted) {
        setState(() {
          _pageImages = imgs;
          _loading = false;
        });
      }
    } catch (e) {
      if (mounted) {
        setState(() => _loading = false);
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(content: Text('Failed to render PDF: $e'), backgroundColor: Colors.red),
        );
      }
    }
  }

  Future<void> _editInWordStudio() async {
    final ops = PdfService.pdfToDelta(_pdfBytes);
    final baseName = widget.fileName.replaceAll(RegExp(r'\.pdf$', caseSensitive: false), '');
    if (!mounted) return;
    Navigator.push(
      context,
      MaterialPageRoute(
        builder: (_) => WordStudioScreen(
          initialTitle: '${baseName}_Edited',
          initialDelta: ops,
          onSaved: widget.onSaved,
        ),
      ),
    );
  }

  Future<void> _convertToWord() async {
    setState(() => _loading = true);
    try {
      final baseName = widget.fileName.replaceAll(RegExp(r'\.pdf$', caseSensitive: false), '');
      final docxBytes = PdfService.pdfToDocx(_pdfBytes, title: baseName);
      final outName = '$baseName.docx';
      final savedPath = await StorageService.downloadFile(outName, docxBytes);
      widget.onSaved?.call();
      if (!mounted) return;
      setState(() => _loading = false);
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(
          content: Text('Converted to Word: $outName'),
          action: SnackBarAction(
            label: 'Share',
            onPressed: () => StorageService.shareFile(savedPath),
          ),
        ),
      );
    } catch (e) {
      if (mounted) {
        setState(() => _loading = false);
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(content: Text('Conversion error: $e'), backgroundColor: Colors.red),
        );
      }
    }
  }

  Future<void> _openAnnotateSheet() async {
    final textCtrl = TextEditingController();
    final watermarkCtrl = TextEditingController();
    final sigKey = GlobalKey();
    final strokes = <List<Offset>>[];

    final result = await showModalBottomSheet<bool>(
      context: context,
      isScrollControlled: true,
      showDragHandle: true,
      builder: (ctx) => StatefulBuilder(
        builder: (ctx, setModalState) => Padding(
          padding: EdgeInsets.fromLTRB(
            18,
            0,
            18,
            MediaQuery.of(ctx).viewInsets.bottom + 20,
          ),
          child: SingleChildScrollView(
            child: Column(
              mainAxisSize: MainAxisSize.min,
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  'Annotate & Sign Page ${_currentPage + 1}',
                  style: const TextStyle(fontSize: 18, fontWeight: FontWeight.w700),
                ),
                const SizedBox(height: 12),
                TextField(
                  controller: textCtrl,
                  decoration: const InputDecoration(
                    labelText: 'Add Text Note (optional)',
                    hintText: 'e.g. Approved by Principal',
                    prefixIcon: Icon(Icons.text_fields_rounded),
                  ),
                ),
                const SizedBox(height: 10),
                TextField(
                  controller: watermarkCtrl,
                  decoration: const InputDecoration(
                    labelText: 'Add Watermark (optional)',
                    hintText: 'e.g. CONFIDENTIAL or FILEUP',
                    prefixIcon: Icon(Icons.branding_watermark_rounded),
                  ),
                ),
                const SizedBox(height: 14),
                Row(
                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                  children: [
                    const Text('Draw Signature (optional)',
                        style: TextStyle(fontWeight: FontWeight.w600)),
                    TextButton(
                      onPressed: () => setModalState(() => strokes.clear()),
                      child: const Text('Clear'),
                    ),
                  ],
                ),
                Container(
                  height: 130,
                  width: double.infinity,
                  decoration: BoxDecoration(
                    color: Colors.grey.shade100,
                    borderRadius: BorderRadius.circular(12),
                    border: Border.all(color: Colors.grey.shade300),
                  ),
                  child: RepaintBoundary(
                    key: sigKey,
                    child: GestureDetector(
                      onPanStart: (d) {
                        setModalState(() => strokes.add([d.localPosition]));
                      },
                      onPanUpdate: (d) {
                        setModalState(() => strokes.last.add(d.localPosition));
                      },
                      child: CustomPaint(
                        painter: _SignaturePainter(strokes),
                        size: Size.infinite,
                      ),
                    ),
                  ),
                ),
                const SizedBox(height: 16),
                SizedBox(
                  width: double.infinity,
                  child: ElevatedButton.icon(
                    onPressed: () => Navigator.pop(ctx, true),
                    icon: const Icon(Icons.check_rounded),
                    label: const Text('Apply & Save New PDF'),
                  ),
                ),
              ],
            ),
          ),
        ),
      ),
    );

    if (result != true) return;

    Uint8List? sigPng;
    if (strokes.isNotEmpty) {
      final boundary = sigKey.currentContext?.findRenderObject() as RenderRepaintBoundary?;
      if (boundary != null) {
        final image = await boundary.toImage(pixelRatio: 2.0);
        final byteData = await image.toByteData(format: ui.ImageByteFormat.png);
        sigPng = byteData?.buffer.asUint8List();
      }
    }

    setState(() => _loading = true);
    try {
      final updatedBytes = PdfService.annotatePdfPage(
        pdfBytes: _pdfBytes,
        pageIndex: _currentPage,
        textOverlay: textCtrl.text,
        watermarkText: watermarkCtrl.text,
        signaturePng: sigPng,
      );
      final baseName = widget.fileName.replaceAll(RegExp(r'\.pdf$', caseSensitive: false), '');
      final outName = '${baseName}_signed.pdf';
      final savedPath = await StorageService.downloadFile(outName, updatedBytes);
      widget.onSaved?.call();
      _pdfBytes = updatedBytes;
      final imgs = await PdfService.renderPages(_pdfBytes, dpi: 130);
      if (mounted) {
        setState(() {
          _pageImages = imgs;
          _loading = false;
        });
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(content: Text('Saved annotated PDF to $savedPath')),
        );
      }
    } catch (e) {
      if (mounted) {
        setState(() => _loading = false);
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(content: Text('Annotation failed: $e'), backgroundColor: Colors.red),
        );
      }
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: Text(widget.fileName, overflow: TextOverflow.ellipsis),
        actions: [
          IconButton(
            tooltip: 'Edit Text in Word Studio',
            icon: const Icon(Icons.edit_document),
            onPressed: _loading ? null : _editInWordStudio,
          ),
          IconButton(
            tooltip: 'Share PDF',
            icon: const Icon(Icons.share_rounded),
            onPressed: () => StorageService.shareFile(widget.filePath),
          ),
        ],
      ),
      body: _loading
          ? const Center(child: CircularProgressIndicator())
          : _pageImages.isEmpty
              ? const Center(child: Text('No pages found in PDF.'))
              : Column(
                  children: [
                    Expanded(
                      child: PageView.builder(
                        controller: _pageController,
                        itemCount: _pageImages.length,
                        onPageChanged: (i) => setState(() => _currentPage = i),
                        itemBuilder: (_, index) => InteractiveViewer(
                          minScale: 0.8,
                          maxScale: 4.0,
                          child: Center(
                            child: Container(
                              margin: const EdgeInsets.all(12),
                              decoration: BoxDecoration(
                                color: Colors.white,
                                borderRadius: BorderRadius.circular(8),
                                boxShadow: [
                                  BoxShadow(
                                    color: Colors.black.withValues(alpha: 0.12),
                                    blurRadius: 12,
                                  ),
                                ],
                              ),
                              child: Image.memory(_pageImages[index], fit: BoxFit.contain),
                            ),
                          ),
                        ),
                      ),
                    ),
                    Padding(
                      padding: const EdgeInsets.symmetric(vertical: 6),
                      child: Text(
                        'Page ${_currentPage + 1} of ${_pageImages.length}',
                        style: const TextStyle(fontWeight: FontWeight.w600),
                      ),
                    ),
                  ],
                ),
      bottomNavigationBar: SafeArea(
        child: Padding(
          padding: const EdgeInsets.fromLTRB(12, 4, 12, 10),
          child: Row(
            children: [
              Expanded(
                child: OutlinedButton.icon(
                  onPressed: _loading ? null : _openAnnotateSheet,
                  icon: const Icon(Icons.draw_rounded),
                  label: const Text('Sign / Edit'),
                ),
              ),
              const SizedBox(width: 8),
              Expanded(
                child: ElevatedButton.icon(
                  onPressed: _loading ? null : _convertToWord,
                  icon: const Icon(Icons.description_rounded),
                  label: const Text('PDF → Word'),
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}

class _SignaturePainter extends CustomPainter {
  final List<List<Offset>> strokes;
  _SignaturePainter(this.strokes);

  @override
  void paint(Canvas canvas, Size size) {
    final paint = Paint()
      ..color = const Color(0xFF0F172A)
      ..strokeWidth = 2.8
      ..strokeCap = StrokeCap.round
      ..style = PaintingStyle.stroke;

    for (final stroke in strokes) {
      if (stroke.length < 2) continue;
      final path = Path()..moveTo(stroke.first.dx, stroke.first.dy);
      for (int i = 1; i < stroke.length; i++) {
        path.lineTo(stroke[i].dx, stroke[i].dy);
      }
      canvas.drawPath(path, paint);
    }
  }

  @override
  bool shouldRepaint(covariant _SignaturePainter oldDelegate) => true;
}
