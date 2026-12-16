import 'dart:io';
import 'dart:typed_data';
import 'package:file_picker/file_picker.dart';
import 'package:flutter/material.dart';
import '../services/docx_service.dart';
import '../services/pdf_service.dart';
import '../services/storage_service.dart';
import '../theme/app_theme.dart';
import 'pdf_studio_screen.dart';
import 'word_studio_screen.dart';

class ConverterToolsScreen extends StatefulWidget {
  final VoidCallback? onSaved;
  const ConverterToolsScreen({super.key, this.onSaved});

  @override
  State<ConverterToolsScreen> createState() => _ConverterToolsScreenState();
}

class _ConverterToolsScreenState extends State<ConverterToolsScreen> {
  bool _busy = false;

  void _showResult(String title, String savedPath) {
    ScaffoldMessenger.of(context).showSnackBar(
      SnackBar(
        content: Text('$title saved!'),
        action: SnackBarAction(
          label: 'Share',
          onPressed: () => StorageService.shareFile(savedPath),
        ),
      ),
    );
  }

  Future<void> _pdfToWord() async {
    final res = await FilePicker.pickFiles(
      type: FileType.custom,
      allowedExtensions: ['pdf'],
    );
    if (res == null || res.files.single.path == null) return;

    setState(() => _busy = true);
    try {
      final path = res.files.single.path!;
      final bytes = await File(path).readAsBytes();
      final base = res.files.single.name.replaceAll(RegExp(r'\.pdf$', caseSensitive: false), '');
      final docxBytes = PdfService.pdfToDocx(bytes, title: base);
      final outName = '$base.docx';
      final savedPath = await StorageService.downloadFile(outName, docxBytes);
      widget.onSaved?.call();
      if (mounted) _showResult(outName, savedPath);
    } catch (e) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(content: Text('PDF → Word failed: $e'), backgroundColor: Colors.red),
        );
      }
    } finally {
      if (mounted) setState(() => _busy = false);
    }
  }

  Future<void> _wordToPdf() async {
    final res = await FilePicker.pickFiles(
      type: FileType.custom,
      allowedExtensions: ['docx'],
    );
    if (res == null || res.files.single.path == null) return;

    setState(() => _busy = true);
    try {
      final path = res.files.single.path!;
      final bytes = await File(path).readAsBytes();
      final base = res.files.single.name.replaceAll(RegExp(r'\.docx$', caseSensitive: false), '');
      final pdfBytes = await PdfService.docxToPdf(bytes, title: base);
      final outName = '$base.pdf';
      final savedPath = await StorageService.downloadFile(outName, pdfBytes);
      widget.onSaved?.call();
      if (!mounted) return;
      Navigator.push(
        context,
        MaterialPageRoute(
          builder: (_) => PdfStudioScreen(
            filePath: savedPath,
            fileName: outName,
            onSaved: widget.onSaved,
          ),
        ),
      );
    } catch (e) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(content: Text('Word → PDF failed: $e'), backgroundColor: Colors.red),
        );
      }
    } finally {
      if (mounted) setState(() => _busy = false);
    }
  }

  Future<void> _openAndEditWord() async {
    final res = await FilePicker.pickFiles(
      type: FileType.custom,
      allowedExtensions: ['docx'],
    );
    if (res == null || res.files.single.path == null) return;

    setState(() => _busy = true);
    try {
      final bytes = await File(res.files.single.path!).readAsBytes();
      final ops = DocxService.docxToDelta(bytes);
      final base = res.files.single.name.replaceAll(RegExp(r'\.docx$', caseSensitive: false), '');
      if (!mounted) return;
      Navigator.push(
        context,
        MaterialPageRoute(
          builder: (_) => WordStudioScreen(
            initialTitle: base,
            initialDelta: ops,
            onSaved: widget.onSaved,
          ),
        ),
      );
    } catch (e) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(content: Text('Could not open Word file: $e'), backgroundColor: Colors.red),
        );
      }
    } finally {
      if (mounted) setState(() => _busy = false);
    }
  }

  Future<void> _mergePdfs() async {
    final res = await FilePicker.pickFiles(
      type: FileType.custom,
      allowedExtensions: ['pdf'],
      allowMultiple: true,
    );
    if (res == null || res.files.length < 2) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          const SnackBar(content: Text('Please select at least 2 PDF files to merge.')),
        );
      }
      return;
    }

    setState(() => _busy = true);
    try {
      final list = <Uint8List>[];
      for (final f in res.files) {
        if (f.path != null) {
          list.add(await File(f.path!).readAsBytes());
        }
      }
      final merged = PdfService.mergePdfs(list);
      final outName = 'Merged_${DateTime.now().millisecondsSinceEpoch ~/ 1000}.pdf';
      final savedPath = await StorageService.downloadFile(outName, merged);
      widget.onSaved?.call();
      if (!mounted) return;
      Navigator.push(
        context,
        MaterialPageRoute(
          builder: (_) => PdfStudioScreen(
            filePath: savedPath,
            fileName: outName,
            onSaved: widget.onSaved,
          ),
        ),
      );
    } catch (e) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(content: Text('Merge failed: $e'), backgroundColor: Colors.red),
        );
      }
    } finally {
      if (mounted) setState(() => _busy = false);
    }
  }

  Future<void> _splitPdf() async {
    final res = await FilePicker.pickFiles(
      type: FileType.custom,
      allowedExtensions: ['pdf'],
    );
    if (res == null || res.files.single.path == null) return;

    final bytes = await File(res.files.single.path!).readAsBytes();
    final total = PdfService.getPageCount(bytes);
    if (!mounted) return;

    final ctrl = TextEditingController(text: '1');
    final rangeStr = await showDialog<String>(
      context: context,
      builder: (ctx) => AlertDialog(
        title: Text('Split PDF ($total pages)'),
        content: TextField(
          controller: ctrl,
          decoration: const InputDecoration(
            labelText: 'Pages to extract',
            hintText: 'e.g. 1, 3, 2-4',
          ),
        ),
        actions: [
          TextButton(onPressed: () => Navigator.pop(ctx), child: const Text('Cancel')),
          ElevatedButton(
            onPressed: () => Navigator.pop(ctx, ctrl.text.trim()),
            child: const Text('Extract'),
          ),
        ],
      ),
    );
    if (rangeStr == null || rangeStr.isEmpty) return;

    final pages = _parsePageRanges(rangeStr, total);
    if (pages.isEmpty) return;

    setState(() => _busy = true);
    try {
      final splitBytes = PdfService.splitPdf(bytes, pages);
      final base = res.files.single.name.replaceAll(RegExp(r'\.pdf$', caseSensitive: false), '');
      final outName = '${base}_pages.pdf';
      final savedPath = await StorageService.downloadFile(outName, splitBytes);
      widget.onSaved?.call();
      if (!mounted) return;
      Navigator.push(
        context,
        MaterialPageRoute(
          builder: (_) => PdfStudioScreen(
            filePath: savedPath,
            fileName: outName,
            onSaved: widget.onSaved,
          ),
        ),
      );
    } finally {
      if (mounted) setState(() => _busy = false);
    }
  }

  List<int> _parsePageRanges(String input, int maxPage) {
    final result = <int>[];
    for (final part in input.split(',')) {
      final trimmed = part.trim();
      if (trimmed.contains('-')) {
        final bounds = trimmed.split('-');
        if (bounds.length == 2) {
          final start = int.tryParse(bounds[0].trim());
          final end = int.tryParse(bounds[1].trim());
          if (start != null && end != null) {
            for (int i = start; i <= end; i++) {
              if (i >= 1 && i <= maxPage && !result.contains(i)) result.add(i);
            }
          }
        }
      } else {
        final single = int.tryParse(trimmed);
        if (single != null && single >= 1 && single <= maxPage && !result.contains(single)) {
          result.add(single);
        }
      }
    }
    return result;
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Convert & PDF Tools')),
      body: Column(
        children: [
          if (_busy) const LinearProgressIndicator(minHeight: 3),
          Expanded(
            child: ListView(
              padding: const EdgeInsets.all(16),
              children: [
                _ToolCard(
                  icon: Icons.transform_rounded,
                  color: AppTheme.pdfRed,
                  title: 'PDF → Word (.docx)',
                  subtitle: 'Extract text from any PDF into an editable Microsoft Word document.',
                  onTap: _busy ? null : _pdfToWord,
                ),
                _ToolCard(
                  icon: Icons.picture_as_pdf_rounded,
                  color: AppTheme.wordBlue,
                  title: 'Word (.docx) → PDF',
                  subtitle: 'Convert Word documents into clean, share-ready A4 PDFs.',
                  onTap: _busy ? null : _wordToPdf,
                ),
                _ToolCard(
                  icon: Icons.edit_note_rounded,
                  color: AppTheme.primaryIndigo,
                  title: 'Open & Edit Word (.docx)',
                  subtitle: 'Load any .docx file into Word Studio, edit formatting, and export.',
                  onTap: _busy ? null : _openAndEditWord,
                ),
                _ToolCard(
                  icon: Icons.call_merge_rounded,
                  color: AppTheme.scanEmerald,
                  title: 'Merge Multiple PDFs',
                  subtitle: 'Combine 2 or more PDF files into a single document.',
                  onTap: _busy ? null : _mergePdfs,
                ),
                _ToolCard(
                  icon: Icons.content_cut_rounded,
                  color: AppTheme.toolAmber,
                  title: 'Split / Extract PDF Pages',
                  subtitle: 'Pick specific page numbers or ranges to create a new PDF.',
                  onTap: _busy ? null : _splitPdf,
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }
}

class _ToolCard extends StatelessWidget {
  final IconData icon;
  final Color color;
  final String title;
  final String subtitle;
  final VoidCallback? onTap;

  const _ToolCard({
    required this.icon,
    required this.color,
    required this.title,
    required this.subtitle,
    this.onTap,
  });

  @override
  Widget build(BuildContext context) {
    return Card(
      margin: const EdgeInsets.only(bottom: 12),
      child: ListTile(
        contentPadding: const EdgeInsets.symmetric(horizontal: 16, vertical: 10),
        leading: Container(
          padding: const EdgeInsets.all(12),
          decoration: BoxDecoration(
            color: color.withValues(alpha: 0.12),
            borderRadius: BorderRadius.circular(14),
          ),
          child: Icon(icon, color: color, size: 28),
        ),
        title: Text(title, style: const TextStyle(fontWeight: FontWeight.w700, fontSize: 16)),
        subtitle: Padding(
          padding: const EdgeInsets.only(top: 4),
          child: Text(subtitle, style: const TextStyle(fontSize: 13)),
        ),
        trailing: const Icon(Icons.chevron_right_rounded),
        onTap: onTap,
      ),
    );
  }
}
