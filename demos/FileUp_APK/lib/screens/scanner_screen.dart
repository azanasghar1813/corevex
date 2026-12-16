import 'dart:typed_data';
import 'package:flutter/material.dart';
import 'package:image_picker/image_picker.dart';
import '../services/pdf_service.dart';
import '../services/scanner_service.dart';
import '../services/storage_service.dart';
import '../theme/app_theme.dart';
import 'pdf_studio_screen.dart';

class _ScannedPage {
  Uint8List originalBytes;
  Uint8List displayBytes;
  ScanFilter filter;

  _ScannedPage({
    required this.originalBytes,
    required this.displayBytes,
    this.filter = ScanFilter.magicColor,
  });
}

class ScannerScreen extends StatefulWidget {
  final VoidCallback? onSaved;
  const ScannerScreen({super.key, this.onSaved});

  @override
  State<ScannerScreen> createState() => _ScannerScreenState();
}

class _ScannerScreenState extends State<ScannerScreen> {
  final ImagePicker _picker = ImagePicker();
  final List<_ScannedPage> _pages = [];
  int _selectedIndex = 0;
  bool _processing = false;

  Future<void> _captureFromCamera() async {
    final xFile = await _picker.pickImage(source: ImageSource.camera, imageQuality: 92);
    if (xFile == null) return;
    await _addImages([xFile]);
  }

  Future<void> _pickFromGallery() async {
    final files = await _picker.pickMultiImage(imageQuality: 92);
    if (files.isEmpty) return;
    await _addImages(files);
  }

  Future<void> _addImages(List<XFile> files) async {
    setState(() => _processing = true);
    try {
      for (final f in files) {
        final raw = await f.readAsBytes();
        final filtered = ScannerService.applyFilter(raw, ScanFilter.magicColor);
        _pages.add(_ScannedPage(
          originalBytes: raw,
          displayBytes: filtered,
          filter: ScanFilter.magicColor,
        ));
      }
      if (_pages.isNotEmpty) {
        _selectedIndex = _pages.length - 1;
      }
    } finally {
      if (mounted) setState(() => _processing = false);
    }
  }

  void _applyFilter(ScanFilter filter) {
    if (_pages.isEmpty) return;
    setState(() => _processing = true);
    final page = _pages[_selectedIndex];
    final updated = ScannerService.applyFilter(page.originalBytes, filter);
    setState(() {
      page.filter = filter;
      page.displayBytes = updated;
      _processing = false;
    });
  }

  void _rotateCurrent() {
    if (_pages.isEmpty) return;
    setState(() => _processing = true);
    final page = _pages[_selectedIndex];
    page.originalBytes = ScannerService.rotate90(page.originalBytes);
    page.displayBytes = ScannerService.applyFilter(page.originalBytes, page.filter);
    setState(() => _processing = false);
  }

  void _deleteCurrent() {
    if (_pages.isEmpty) return;
    setState(() {
      _pages.removeAt(_selectedIndex);
      if (_selectedIndex >= _pages.length && _pages.isNotEmpty) {
        _selectedIndex = _pages.length - 1;
      }
    });
  }

  Future<void> _exportPdf({required bool shareAfter}) async {
    if (_pages.isEmpty) return;
    final nameCtrl = TextEditingController(
      text: 'Scan_${DateTime.now().millisecondsSinceEpoch ~/ 1000}',
    );
    final fileName = await showDialog<String>(
      context: context,
      builder: (ctx) => AlertDialog(
        title: const Text('Save Scanned PDF'),
        content: TextField(
          controller: nameCtrl,
          decoration: const InputDecoration(
            labelText: 'File Name',
            suffixText: '.pdf',
          ),
        ),
        actions: [
          TextButton(onPressed: () => Navigator.pop(ctx), child: const Text('Cancel')),
          ElevatedButton(
            onPressed: () => Navigator.pop(ctx, nameCtrl.text.trim()),
            child: const Text('Save'),
          ),
        ],
      ),
    );

    if (fileName == null || fileName.isEmpty) return;

    setState(() => _processing = true);
    try {
      final pdfBytes = await PdfService.imagesToPdf(
        _pages.map((p) => p.displayBytes).toList(),
      );
      final fullName = fileName.endsWith('.pdf') ? fileName : '$fileName.pdf';
      final savedPath = await StorageService.downloadFile(fullName, pdfBytes);
      widget.onSaved?.call();

      if (!mounted) return;
      setState(() => _processing = false);
      if (shareAfter) {
        await StorageService.shareFile(savedPath, text: 'Scanned with FileUp');
      } else {
        Navigator.push(
          context,
          MaterialPageRoute(
            builder: (_) => PdfStudioScreen(
              filePath: savedPath,
              fileName: fullName,
              onSaved: widget.onSaved,
            ),
          ),
        );
      }
    } catch (e) {
      if (mounted) {
        setState(() => _processing = false);
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(content: Text('PDF creation failed: $e'), backgroundColor: Colors.red),
        );
      }
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Smart Scanner'),
        actions: [
          if (_pages.isNotEmpty) ...[
            IconButton(
              tooltip: 'Rotate 90°',
              icon: const Icon(Icons.rotate_right_rounded),
              onPressed: _processing ? null : _rotateCurrent,
            ),
            IconButton(
              tooltip: 'Delete Page',
              icon: const Icon(Icons.delete_outline_rounded, color: Colors.red),
              onPressed: _processing ? null : _deleteCurrent,
            ),
          ],
        ],
      ),
      body: Column(
        children: [
          if (_processing) const LinearProgressIndicator(minHeight: 3),
          Expanded(
            child: _pages.isEmpty
                ? Center(
                    child: Padding(
                      padding: const EdgeInsets.all(28),
                      child: Column(
                        mainAxisSize: MainAxisSize.min,
                        children: [
                          Container(
                            padding: const EdgeInsets.all(24),
                            decoration: BoxDecoration(
                              color: AppTheme.scanEmerald.withValues(alpha: 0.12),
                              shape: BoxShape.circle,
                            ),
                            child: const Icon(
                              Icons.document_scanner_rounded,
                              size: 56,
                              color: AppTheme.scanEmerald,
                            ),
                          ),
                          const SizedBox(height: 18),
                          const Text(
                            'CamScanner-Grade Document Scan',
                            style: TextStyle(fontSize: 19, fontWeight: FontWeight.w700),
                            textAlign: TextAlign.center,
                          ),
                          const SizedBox(height: 8),
                          Text(
                            'Capture pages with your camera or import from gallery, apply Magic Color / B&W filters, and export a crisp multi-page PDF.',
                            textAlign: TextAlign.center,
                            style: TextStyle(color: Colors.grey.shade600),
                          ),
                          const SizedBox(height: 24),
                          Row(
                            mainAxisAlignment: MainAxisAlignment.center,
                            children: [
                              ElevatedButton.icon(
                                onPressed: _captureFromCamera,
                                icon: const Icon(Icons.camera_alt_rounded),
                                label: const Text('Camera'),
                              ),
                              const SizedBox(width: 12),
                              OutlinedButton.icon(
                                onPressed: _pickFromGallery,
                                icon: const Icon(Icons.photo_library_rounded),
                                label: const Text('Gallery'),
                              ),
                            ],
                          ),
                        ],
                      ),
                    ),
                  )
                : Column(
                    children: [
                      Expanded(
                        child: InteractiveViewer(
                          child: Center(
                            child: Padding(
                              padding: const EdgeInsets.all(14),
                              child: ClipRRect(
                                borderRadius: BorderRadius.circular(12),
                                child: Image.memory(
                                  _pages[_selectedIndex].displayBytes,
                                  fit: BoxFit.contain,
                                ),
                              ),
                            ),
                          ),
                        ),
                      ),
                      // Filter Strip
                      SizedBox(
                        height: 48,
                        child: ListView(
                          scrollDirection: Axis.horizontal,
                          padding: const EdgeInsets.symmetric(horizontal: 12),
                          children: ScanFilter.values.map((f) {
                            final selected = _pages[_selectedIndex].filter == f;
                            return Padding(
                              padding: const EdgeInsets.only(right: 8),
                              child: ChoiceChip(
                                label: Text(f.label),
                                selected: selected,
                                onSelected: (_) => _applyFilter(f),
                              ),
                            );
                          }).toList(),
                        ),
                      ),
                      const SizedBox(height: 6),
                      // Page Thumbnails
                      SizedBox(
                        height: 76,
                        child: ListView.builder(
                          scrollDirection: Axis.horizontal,
                          padding: const EdgeInsets.symmetric(horizontal: 12),
                          itemCount: _pages.length + 1,
                          itemBuilder: (_, i) {
                            if (i == _pages.length) {
                              return GestureDetector(
                                onTap: _captureFromCamera,
                                child: Container(
                                  width: 56,
                                  margin: const EdgeInsets.only(right: 8),
                                  decoration: BoxDecoration(
                                    borderRadius: BorderRadius.circular(10),
                                    border: Border.all(color: AppTheme.primaryIndigo),
                                  ),
                                  child: const Icon(Icons.add_a_photo_rounded,
                                      color: AppTheme.primaryIndigo),
                                ),
                              );
                            }
                            final isSel = i == _selectedIndex;
                            return GestureDetector(
                              onTap: () => setState(() => _selectedIndex = i),
                              child: Container(
                                width: 56,
                                margin: const EdgeInsets.only(right: 8),
                                decoration: BoxDecoration(
                                  borderRadius: BorderRadius.circular(10),
                                  border: Border.all(
                                    color: isSel ? AppTheme.primaryIndigo : Colors.grey.shade300,
                                    width: isSel ? 2.5 : 1,
                                  ),
                                ),
                                child: ClipRRect(
                                  borderRadius: BorderRadius.circular(8),
                                  child: Image.memory(_pages[i].displayBytes, fit: BoxFit.cover),
                                ),
                              ),
                            );
                          },
                        ),
                      ),
                      const SizedBox(height: 8),
                    ],
                  ),
          ),
        ],
      ),
      bottomNavigationBar: _pages.isEmpty
          ? null
          : SafeArea(
              child: Padding(
                padding: const EdgeInsets.fromLTRB(14, 6, 14, 10),
                child: Row(
                  children: [
                    IconButton.outlined(
                      tooltip: 'Add from Gallery',
                      onPressed: _pickFromGallery,
                      icon: const Icon(Icons.add_photo_alternate_rounded),
                    ),
                    const SizedBox(width: 8),
                    Expanded(
                      child: OutlinedButton.icon(
                        onPressed: _processing ? null : () => _exportPdf(shareAfter: true),
                        icon: const Icon(Icons.share_rounded),
                        label: const Text('Share PDF'),
                      ),
                    ),
                    const SizedBox(width: 8),
                    Expanded(
                      child: ElevatedButton.icon(
                        onPressed: _processing ? null : () => _exportPdf(shareAfter: false),
                        icon: const Icon(Icons.picture_as_pdf_rounded),
                        label: const Text('Save PDF'),
                      ),
                    ),
                  ],
                ),
              ),
            ),
    );
  }
}
