import 'dart:typed_data';
import 'package:flutter/material.dart';
import 'package:flutter_quill/flutter_quill.dart';
import '../data/templates.dart';
import '../services/docx_service.dart';
import '../services/pdf_service.dart';
import '../services/storage_service.dart';
import '../theme/app_theme.dart';
import 'pdf_studio_screen.dart';

class WordStudioScreen extends StatefulWidget {
  final String initialTitle;
  final List<dynamic>? initialDelta;
  final VoidCallback? onSaved;

  const WordStudioScreen({
    super.key,
    this.initialTitle = 'Untitled_Document',
    this.initialDelta,
    this.onSaved,
  });

  @override
  State<WordStudioScreen> createState() => _WordStudioScreenState();
}

class _WordStudioScreenState extends State<WordStudioScreen> {
  late QuillController _controller;
  late TextEditingController _titleController;
  final FocusNode _editorFocus = FocusNode();
  final ScrollController _scrollController = ScrollController();
  bool _isExporting = false;

  @override
  void initState() {
    super.initState();
    _titleController = TextEditingController(text: widget.initialTitle);
    final ops = widget.initialDelta ?? DocTemplates.all.last.delta;
    _controller = QuillController(
      document: Document.fromJson(ops),
      selection: const TextSelection.collapsed(offset: 0),
    );
  }

  @override
  void dispose() {
    _controller.dispose();
    _titleController.dispose();
    _editorFocus.dispose();
    _scrollController.dispose();
    super.dispose();
  }

  String get _safeTitle {
    final t = _titleController.text.trim();
    return t.isEmpty ? 'FileUp_Document' : t;
  }

  void _insertPaperBlock(String type) {
    final index = _controller.selection.baseOffset;
    final insertAt = index < 0 ? _controller.document.length - 1 : index;

    String snippet = '';
    switch (type) {
      case 'mcq':
        snippet =
            '\nQ. [Write question here]\n    (a) Option A    (b) Option B    (c) Option C    (d) Option D\n';
        break;
      case 'section':
        snippet = '\nSECTION — [Title] (Marks: 20)\n____________________________________________________\n';
        break;
      case 'header':
        snippet =
            'INSTITUTION NAME\nExamination Paper — Subject\nTime: 2 Hours          Total Marks: 50\n____________________________________________________\n\n';
        break;
      case 'divider':
        snippet = '\n____________________________________________________\n';
        break;
    }
    _controller.document.insert(insertAt, snippet);
    _controller.updateSelection(
      TextSelection.collapsed(offset: insertAt + snippet.length),
      ChangeSource.local,
    );
  }

  Future<void> _loadTemplateDialog() async {
    final chosen = await showModalBottomSheet<DocTemplate>(
      context: context,
      showDragHandle: true,
      builder: (ctx) => ListView(
        shrinkWrap: true,
        padding: const EdgeInsets.fromLTRB(16, 0, 16, 24),
        children: [
          const Text(
            'Load Format Template',
            style: TextStyle(fontSize: 18, fontWeight: FontWeight.w700),
          ),
          const SizedBox(height: 12),
          ...DocTemplates.all.map(
            (t) => Card(
              margin: const EdgeInsets.only(bottom: 10),
              child: ListTile(
                leading: CircleAvatar(
                  backgroundColor: AppTheme.primaryIndigo.withValues(alpha: 0.12),
                  child: const Icon(Icons.description_rounded, color: AppTheme.primaryIndigo),
                ),
                title: Text(t.title, style: const TextStyle(fontWeight: FontWeight.w600)),
                subtitle: Text(t.subtitle),
                trailing: Chip(label: Text(t.category)),
                onTap: () => Navigator.pop(ctx, t),
              ),
            ),
          ),
        ],
      ),
    );

    if (chosen != null && mounted) {
      setState(() {
        _controller.dispose();
        _controller = QuillController(
          document: Document.fromJson(chosen.delta),
          selection: const TextSelection.collapsed(offset: 0),
        );
        _titleController.text = chosen.title.replaceAll(' ', '_');
      });
    }
  }

  Future<void> _exportDocument({
    required bool asPdf,
    required bool shareAfter,
    bool previewPdf = false,
  }) async {
    setState(() => _isExporting = true);
    try {
      final ops = _controller.document.toDelta().toJson();
      final ext = asPdf ? 'pdf' : 'docx';
      final fileName = '$_safeTitle.$ext';

      final Uint8List bytes = asPdf
          ? await PdfService.deltaToPdf(ops, title: _safeTitle)
          : DocxService.deltaToDocx(ops, title: _safeTitle);

      final savedPath = await StorageService.downloadFile(fileName, bytes);
      widget.onSaved?.call();

      if (!mounted) return;
      if (previewPdf && asPdf) {
        Navigator.push(
          context,
          MaterialPageRoute(
            builder: (_) => PdfStudioScreen(
              filePath: savedPath,
              fileName: fileName,
              onSaved: widget.onSaved,
            ),
          ),
        );
      } else if (shareAfter) {
        await StorageService.shareFile(savedPath, text: 'Created with FileUp');
      } else {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(
            content: Text('Saved $fileName to $savedPath'),
            behavior: SnackBarBehavior.floating,
          ),
        );
      }
    } catch (e) {
      if (!mounted) return;
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(content: Text('Export failed: $e'), backgroundColor: Colors.red),
      );
    } finally {
      if (mounted) setState(() => _isExporting = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: TextField(
          controller: _titleController,
          style: const TextStyle(fontWeight: FontWeight.w700, fontSize: 17),
          decoration: const InputDecoration(
            border: InputBorder.none,
            enabledBorder: InputBorder.none,
            filled: false,
            hintText: 'Document Title',
            isDense: true,
          ),
        ),
        actions: [
          IconButton(
            tooltip: 'Templates',
            icon: const Icon(Icons.auto_awesome_mosaic_rounded),
            onPressed: _loadTemplateDialog,
          ),
          PopupMenuButton<String>(
            icon: const Icon(Icons.save_alt_rounded),
            tooltip: 'Export / Save / Share',
            onSelected: (val) {
              switch (val) {
                case 'save_pdf':
                  _exportDocument(asPdf: true, shareAfter: false, previewPdf: true);
                  break;
                case 'save_docx':
                  _exportDocument(asPdf: false, shareAfter: false);
                  break;
                case 'share_pdf':
                  _exportDocument(asPdf: true, shareAfter: true);
                  break;
                case 'share_docx':
                  _exportDocument(asPdf: false, shareAfter: true);
                  break;
              }
            },
            itemBuilder: (_) => const [
              PopupMenuItem(
                value: 'save_pdf',
                child: ListTile(
                  leading: Icon(Icons.picture_as_pdf_rounded, color: AppTheme.pdfRed),
                  title: Text('Save & Preview PDF'),
                  contentPadding: EdgeInsets.zero,
                ),
              ),
              PopupMenuItem(
                value: 'save_docx',
                child: ListTile(
                  leading: Icon(Icons.description_rounded, color: AppTheme.wordBlue),
                  title: Text('Save as Word (.docx)'),
                  contentPadding: EdgeInsets.zero,
                ),
              ),
              PopupMenuDivider(),
              PopupMenuItem(
                value: 'share_pdf',
                child: ListTile(
                  leading: Icon(Icons.share_rounded),
                  title: Text('Share as PDF'),
                  contentPadding: EdgeInsets.zero,
                ),
              ),
              PopupMenuItem(
                value: 'share_docx',
                child: ListTile(
                  leading: Icon(Icons.ios_share_rounded),
                  title: Text('Share as Word (.docx)'),
                  contentPadding: EdgeInsets.zero,
                ),
              ),
            ],
          ),
        ],
      ),
      body: Column(
        children: [
          if (_isExporting) const LinearProgressIndicator(minHeight: 3),
          // Quick Paper Formatting Strip
          Container(
            height: 44,
            padding: const EdgeInsets.symmetric(horizontal: 10),
            color: Theme.of(context).colorScheme.surfaceContainerHighest.withValues(alpha: 0.45),
            child: ListView(
              scrollDirection: Axis.horizontal,
              children: [
                _QuickChip(
                  icon: Icons.title_rounded,
                  label: 'Paper Header',
                  onTap: () => _insertPaperBlock('header'),
                ),
                _QuickChip(
                  icon: Icons.view_headline_rounded,
                  label: 'Section',
                  onTap: () => _insertPaperBlock('section'),
                ),
                _QuickChip(
                  icon: Icons.quiz_outlined,
                  label: '+ MCQ',
                  onTap: () => _insertPaperBlock('mcq'),
                ),
                _QuickChip(
                  icon: Icons.horizontal_rule_rounded,
                  label: 'Divider',
                  onTap: () => _insertPaperBlock('divider'),
                ),
              ],
            ),
          ),
          // Rich MS Word-style Toolbar
          QuillSimpleToolbar(
            controller: _controller,
            config: const QuillSimpleToolbarConfig(
              multiRowsDisplay: false,
              showFontFamily: false,
              showCodeBlock: false,
              showInlineCode: false,
              showSubscript: false,
              showSuperscript: false,
              showSearchButton: false,
            ),
          ),
          const Divider(height: 1),
          // A4 Paper Surface
          Expanded(
            child: Container(
              color: Theme.of(context).brightness == Brightness.dark
                  ? const Color(0xFF0F172A)
                  : const Color(0xFFE2E8F0),
              padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 14),
              child: Container(
                decoration: BoxDecoration(
                  color: Theme.of(context).brightness == Brightness.dark
                      ? const Color(0xFF1E293B)
                      : Colors.white,
                  borderRadius: BorderRadius.circular(12),
                  boxShadow: [
                    BoxShadow(
                      color: Colors.black.withValues(alpha: 0.08),
                      blurRadius: 16,
                      offset: const Offset(0, 4),
                    ),
                  ],
                ),
                padding: const EdgeInsets.all(18),
                child: QuillEditor(
                  controller: _controller,
                  focusNode: _editorFocus,
                  scrollController: _scrollController,
                  config: const QuillEditorConfig(
                    placeholder: 'Start typing your document or exam paper...',
                    expands: true,
                    padding: EdgeInsets.zero,
                  ),
                ),
              ),
            ),
          ),
        ],
      ),
      bottomNavigationBar: SafeArea(
        child: Padding(
          padding: const EdgeInsets.fromLTRB(14, 8, 14, 10),
          child: Row(
            children: [
              Expanded(
                child: OutlinedButton.icon(
                  onPressed: _isExporting
                      ? null
                      : () => _exportDocument(asPdf: false, shareAfter: false),
                  icon: const Icon(Icons.description_rounded, color: AppTheme.wordBlue),
                  label: const Text('Save Word'),
                ),
              ),
              const SizedBox(width: 10),
              Expanded(
                child: ElevatedButton.icon(
                  onPressed: _isExporting
                      ? null
                      : () => _exportDocument(asPdf: true, shareAfter: false, previewPdf: true),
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

class _QuickChip extends StatelessWidget {
  final IconData icon;
  final String label;
  final VoidCallback onTap;

  const _QuickChip({
    required this.icon,
    required this.label,
    required this.onTap,
  });

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.symmetric(horizontal: 4, vertical: 6),
      child: ActionChip(
        avatar: Icon(icon, size: 16, color: AppTheme.primaryIndigo),
        label: Text(label, style: const TextStyle(fontSize: 12, fontWeight: FontWeight.w600)),
        onPressed: onTap,
        visualDensity: VisualDensity.compact,
      ),
    );
  }
}
