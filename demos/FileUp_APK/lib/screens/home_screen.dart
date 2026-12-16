import 'dart:io';
import 'package:file_picker/file_picker.dart';
import 'package:flutter/material.dart';
import 'package:intl/intl.dart';
import '../data/templates.dart';
import '../models/doc_file.dart';
import '../services/docx_service.dart';
import '../services/pdf_service.dart';
import '../services/storage_service.dart';
import '../theme/app_theme.dart';
import 'converter_tools_screen.dart';
import 'pdf_studio_screen.dart';
import 'scanner_screen.dart';
import 'word_studio_screen.dart';

class HomeScreen extends StatefulWidget {
  final VoidCallback onToggleTheme;
  final bool isDark;

  const HomeScreen({
    super.key,
    required this.onToggleTheme,
    required this.isDark,
  });

  @override
  State<HomeScreen> createState() => _HomeScreenState();
}

class _HomeScreenState extends State<HomeScreen> {
  List<DocFileItem> _files = [];
  String _search = '';
  bool _loading = true;

  @override
  void initState() {
    super.initState();
    _refreshFiles();
  }

  Future<void> _refreshFiles() async {
    setState(() => _loading = true);
    final items = await StorageService.listFiles();
    if (mounted) {
      setState(() {
        _files = items;
        _loading = false;
      });
    }
  }

  Future<void> _openNewPaperOrDoc() async {
    final chosen = await showModalBottomSheet<DocTemplate>(
      context: context,
      showDragHandle: true,
      builder: (ctx) => ListView(
        shrinkWrap: true,
        padding: const EdgeInsets.fromLTRB(16, 0, 16, 24),
        children: [
          const Text(
            'Create New Document / Paper',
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
                trailing: const Icon(Icons.arrow_forward_ios_rounded, size: 16),
                onTap: () => Navigator.pop(ctx, t),
              ),
            ),
          ),
        ],
      ),
    );
    if (chosen == null || !mounted) return;
    Navigator.push(
      context,
      MaterialPageRoute(
        builder: (_) => WordStudioScreen(
          initialTitle: chosen.title.replaceAll(' ', '_'),
          initialDelta: chosen.delta,
          onSaved: _refreshFiles,
        ),
      ),
    );
  }

  Future<void> _pickAndOpenPdf() async {
    final res = await FilePicker.pickFiles(
      type: FileType.custom,
      allowedExtensions: ['pdf'],
    );
    if (res == null || res.files.single.path == null || !mounted) return;
    Navigator.push(
      context,
      MaterialPageRoute(
        builder: (_) => PdfStudioScreen(
          filePath: res.files.single.path!,
          fileName: res.files.single.name,
          onSaved: _refreshFiles,
        ),
      ),
    );
  }

  Future<void> _pickAndOpenWord() async {
    final res = await FilePicker.pickFiles(
      type: FileType.custom,
      allowedExtensions: ['docx'],
    );
    if (res == null || res.files.single.path == null || !mounted) return;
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
            onSaved: _refreshFiles,
          ),
        ),
      );
    } catch (e) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(content: Text('Could not open Word file: $e'), backgroundColor: Colors.red),
        );
      }
    }
  }

  Future<void> _loadSamplePdf() async {
    final file = await StorageService.generateSamplePdf();
    await _refreshFiles();
    if (!mounted) return;
    Navigator.push(
      context,
      MaterialPageRoute(
        builder: (_) => PdfStudioScreen(
          filePath: file.path,
          fileName: 'Sample_Exam_Paper.pdf',
          onSaved: _refreshFiles,
        ),
      ),
    );
  }

  Future<void> _loadSampleWord() async {
    final file = await StorageService.generateSampleDocx();
    await _refreshFiles();
    final bytes = await file.readAsBytes();
    final ops = DocxService.docxToDelta(bytes);
    if (!mounted) return;
    Navigator.push(
      context,
      MaterialPageRoute(
        builder: (_) => WordStudioScreen(
          initialTitle: 'Sample_Exam_Paper',
          initialDelta: ops,
          onSaved: _refreshFiles,
        ),
      ),
    );
  }

  Future<void> _openDocItem(DocFileItem item) async {
    if (item.type == DocType.pdf) {
      Navigator.push(
        context,
        MaterialPageRoute(
          builder: (_) => PdfStudioScreen(
            filePath: item.path,
            fileName: item.name,
            onSaved: _refreshFiles,
          ),
        ),
      );
    } else if (item.type == DocType.docx) {
      final bytes = await File(item.path).readAsBytes();
      final ops = DocxService.docxToDelta(bytes);
      final base = item.name.replaceAll(RegExp(r'\.docx$', caseSensitive: false), '');
      if (!mounted) return;
      Navigator.push(
        context,
        MaterialPageRoute(
          builder: (_) => WordStudioScreen(
            initialTitle: base,
            initialDelta: ops,
            onSaved: _refreshFiles,
          ),
        ),
      );
    } else {
      await StorageService.shareFile(item.path);
    }
  }

  @override
  Widget build(BuildContext context) {
    final filtered = _files
        .where((f) => f.name.toLowerCase().contains(_search.toLowerCase()))
        .toList();

    return Scaffold(
      appBar: AppBar(
        titleSpacing: 16,
        title: Row(
          children: [
            ClipRRect(
              borderRadius: BorderRadius.circular(10),
              child: Image.asset(
                'assets/icon/fileup_icon.png',
                width: 34,
                height: 34,
                fit: BoxFit.cover,
              ),
            ),
            const SizedBox(width: 10),
            const Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text('FileUp', style: TextStyle(fontSize: 20, fontWeight: FontWeight.w800)),
                Text(
                  'PDF • Word • Smart Scanner',
                  style: TextStyle(fontSize: 11, fontWeight: FontWeight.w500, color: Colors.grey),
                ),
              ],
            ),
          ],
        ),
        actions: [
          IconButton(
            tooltip: 'Toggle Theme',
            icon: Icon(widget.isDark ? Icons.light_mode_rounded : Icons.dark_mode_rounded),
            onPressed: widget.onToggleTheme,
          ),
        ],
      ),
      body: RefreshIndicator(
        onRefresh: _refreshFiles,
        child: ListView(
          padding: const EdgeInsets.fromLTRB(16, 8, 16, 96),
          children: [
            // Hero Banner
            Container(
              padding: const EdgeInsets.all(18),
              decoration: BoxDecoration(
                gradient: const LinearGradient(
                  colors: [AppTheme.primaryIndigo, AppTheme.accentCyan],
                  begin: Alignment.topLeft,
                  end: Alignment.bottomRight,
                ),
                borderRadius: BorderRadius.circular(20),
              ),
              child: Row(
                children: [
                  Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        const Text(
                          'Create Papers & Docs Like MS Word',
                          style: TextStyle(
                            color: Colors.white,
                            fontSize: 17,
                            fontWeight: FontWeight.w800,
                          ),
                        ),
                        const SizedBox(height: 6),
                        Text(
                          'Format exam papers, edit PDFs & Word files, scan pages, and convert PDF ↔ Word offline.',
                          style: TextStyle(
                            color: Colors.white.withValues(alpha: 0.9),
                            fontSize: 12.5,
                          ),
                        ),
                        const SizedBox(height: 12),
                        ElevatedButton.icon(
                          style: ElevatedButton.styleFrom(
                            backgroundColor: Colors.white,
                            foregroundColor: AppTheme.primaryIndigo,
                            padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 10),
                          ),
                          onPressed: _openNewPaperOrDoc,
                          icon: const Icon(Icons.add_rounded, size: 18),
                          label: const Text('New Paper / Word',
                              style: TextStyle(fontWeight: FontWeight.w700)),
                        ),
                      ],
                    ),
                  ),
                ],
              ),
            ),
            const SizedBox(height: 18),

            // Quick Actions Grid
            GridView.count(
              crossAxisCount: 2,
              shrinkWrap: true,
              physics: const NeverScrollableScrollPhysics(),
              mainAxisSpacing: 12,
              crossAxisSpacing: 12,
              childAspectRatio: 1.55,
              children: [
                _ActionTile(
                  icon: Icons.document_scanner_rounded,
                  color: AppTheme.scanEmerald,
                  title: 'Smart Scanner',
                  subtitle: 'CamScanner PDF',
                  onTap: () => Navigator.push(
                    context,
                    MaterialPageRoute(
                      builder: (_) => ScannerScreen(onSaved: _refreshFiles),
                    ),
                  ),
                ),
                _ActionTile(
                  icon: Icons.picture_as_pdf_rounded,
                  color: AppTheme.pdfRed,
                  title: 'Edit / Sign PDF',
                  subtitle: 'Open PDF file',
                  onTap: _pickAndOpenPdf,
                ),
                _ActionTile(
                  icon: Icons.description_rounded,
                  color: AppTheme.wordBlue,
                  title: 'Edit Word (.docx)',
                  subtitle: 'Open Word file',
                  onTap: _pickAndOpenWord,
                ),
                _ActionTile(
                  icon: Icons.swap_horiz_rounded,
                  color: AppTheme.toolAmber,
                  title: 'Convert & Tools',
                  subtitle: 'PDF↔Word, Merge',
                  onTap: () => Navigator.push(
                    context,
                    MaterialPageRoute(
                      builder: (_) => ConverterToolsScreen(onSaved: _refreshFiles),
                    ),
                  ),
                ),
              ],
            ),
            const SizedBox(height: 16),

            // Sample Loaders
            Row(
              children: [
                Expanded(
                  child: OutlinedButton.icon(
                    onPressed: _loadSamplePdf,
                    icon: const Icon(Icons.picture_as_pdf_outlined, color: AppTheme.pdfRed),
                    label: const Text('Load Sample PDF'),
                  ),
                ),
                const SizedBox(width: 10),
                Expanded(
                  child: OutlinedButton.icon(
                    onPressed: _loadSampleWord,
                    icon: const Icon(Icons.article_outlined, color: AppTheme.wordBlue),
                    label: const Text('Load Sample Word'),
                  ),
                ),
              ],
            ),
            const SizedBox(height: 20),

            // Recent Files Header + Search
            Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                const Text(
                  'Recent Documents',
                  style: TextStyle(fontSize: 17, fontWeight: FontWeight.w800),
                ),
                Text(
                  '${_files.length} files',
                  style: TextStyle(color: Colors.grey.shade600, fontSize: 13),
                ),
              ],
            ),
            const SizedBox(height: 10),
            TextField(
              onChanged: (v) => setState(() => _search = v),
              decoration: const InputDecoration(
                hintText: 'Search your PDFs & Word files...',
                prefixIcon: Icon(Icons.search_rounded),
                isDense: true,
              ),
            ),
            const SizedBox(height: 12),

            if (_loading)
              const Padding(
                padding: EdgeInsets.all(24),
                child: Center(child: CircularProgressIndicator()),
              )
            else if (filtered.isEmpty)
              Container(
                padding: const EdgeInsets.all(28),
                decoration: BoxDecoration(
                  color: Theme.of(context).cardColor,
                  borderRadius: BorderRadius.circular(16),
                ),
                child: Column(
                  children: [
                    Icon(Icons.folder_open_rounded, size: 46, color: Colors.grey.shade400),
                    const SizedBox(height: 10),
                    const Text(
                      'No documents yet',
                      style: TextStyle(fontWeight: FontWeight.w700, fontSize: 15),
                    ),
                    const SizedBox(height: 4),
                    Text(
                      'Tap "New Paper / Word", "Smart Scanner", or load a Sample file above.',
                      textAlign: TextAlign.center,
                      style: TextStyle(color: Colors.grey.shade600, fontSize: 12.5),
                    ),
                  ],
                ),
              )
            else
              ...filtered.map((item) => _FileRow(
                    item: item,
                    onTap: () => _openDocItem(item),
                    onShare: () => StorageService.shareFile(item.path),
                    onDelete: () async {
                      await StorageService.deleteFile(item.path);
                      await _refreshFiles();
                    },
                    onConvert: () async {
                      final messenger = ScaffoldMessenger.of(context);
                      final bytes = await File(item.path).readAsBytes();
                      if (item.type == DocType.pdf) {
                        final base = item.name.replaceAll(RegExp(r'\.pdf$', caseSensitive: false), '');
                        final out = PdfService.pdfToDocx(bytes, title: base);
                        await StorageService.downloadFile('$base.docx', out);
                      } else if (item.type == DocType.docx) {
                        final base = item.name.replaceAll(RegExp(r'\.docx$', caseSensitive: false), '');
                        final out = await PdfService.docxToPdf(bytes, title: base);
                        await StorageService.downloadFile('$base.pdf', out);
                      }
                      await _refreshFiles();
                      if (mounted) {
                        messenger.showSnackBar(
                          const SnackBar(content: Text('Converted & saved!')),
                        );
                      }
                    },
                  )),
          ],
        ),
      ),
      floatingActionButton: FloatingActionButton.extended(
        onPressed: _openNewPaperOrDoc,
        backgroundColor: AppTheme.primaryIndigo,
        foregroundColor: Colors.white,
        icon: const Icon(Icons.edit_document),
        label: const Text('Create'),
      ),
    );
  }
}

class _ActionTile extends StatelessWidget {
  final IconData icon;
  final Color color;
  final String title;
  final String subtitle;
  final VoidCallback onTap;

  const _ActionTile({
    required this.icon,
    required this.color,
    required this.title,
    required this.subtitle,
    required this.onTap,
  });

  @override
  Widget build(BuildContext context) {
    return InkWell(
      onTap: onTap,
      borderRadius: BorderRadius.circular(18),
      child: Ink(
        padding: const EdgeInsets.all(14),
        decoration: BoxDecoration(
          color: Theme.of(context).cardColor,
          borderRadius: BorderRadius.circular(18),
          border: Border.all(color: Colors.grey.withValues(alpha: 0.15)),
        ),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          mainAxisAlignment: MainAxisAlignment.spaceBetween,
          children: [
            Container(
              padding: const EdgeInsets.all(8),
              decoration: BoxDecoration(
                color: color.withValues(alpha: 0.12),
                borderRadius: BorderRadius.circular(12),
              ),
              child: Icon(icon, color: color, size: 22),
            ),
            Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(title, style: const TextStyle(fontWeight: FontWeight.w700, fontSize: 14)),
                Text(subtitle, style: TextStyle(fontSize: 11.5, color: Colors.grey.shade600)),
              ],
            ),
          ],
        ),
      ),
    );
  }
}

class _FileRow extends StatelessWidget {
  final DocFileItem item;
  final VoidCallback onTap;
  final VoidCallback onShare;
  final VoidCallback onDelete;
  final VoidCallback onConvert;

  const _FileRow({
    required this.item,
    required this.onTap,
    required this.onShare,
    required this.onDelete,
    required this.onConvert,
  });

  @override
  Widget build(BuildContext context) {
    final isPdf = item.type == DocType.pdf;
    final color = isPdf ? AppTheme.pdfRed : AppTheme.wordBlue;
    final icon = isPdf ? Icons.picture_as_pdf_rounded : Icons.description_rounded;
    final dateStr = DateFormat('dd MMM, hh:mm a').format(item.modifiedAt);

    return Card(
      margin: const EdgeInsets.only(bottom: 10),
      child: ListTile(
        leading: Container(
          padding: const EdgeInsets.all(10),
          decoration: BoxDecoration(
            color: color.withValues(alpha: 0.12),
            borderRadius: BorderRadius.circular(12),
          ),
          child: Icon(icon, color: color),
        ),
        title: Text(item.name, maxLines: 1, overflow: TextOverflow.ellipsis,
            style: const TextStyle(fontWeight: FontWeight.w600)),
        subtitle: Text('${item.formattedSize} • $dateStr', style: const TextStyle(fontSize: 12)),
        onTap: onTap,
        trailing: PopupMenuButton<String>(
          onSelected: (v) {
            if (v == 'share') onShare();
            if (v == 'convert') onConvert();
            if (v == 'delete') onDelete();
          },
          itemBuilder: (_) => [
            PopupMenuItem(
              value: 'convert',
              child: Text(isPdf ? 'Convert to Word (.docx)' : 'Convert to PDF'),
            ),
            const PopupMenuItem(value: 'share', child: Text('Share')),
            const PopupMenuItem(
              value: 'delete',
              child: Text('Delete', style: TextStyle(color: Colors.red)),
            ),
          ],
        ),
      ),
    );
  }
}
