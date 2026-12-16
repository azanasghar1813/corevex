import 'dart:io';
import 'dart:typed_data';
import 'package:path_provider/path_provider.dart';
import 'package:share_plus/share_plus.dart';
import '../data/templates.dart';
import '../models/doc_file.dart';
import 'docx_service.dart';
import 'pdf_service.dart';

class StorageService {
  static Future<Directory> getWorkspaceDir() async {
    final base = await getApplicationDocumentsDirectory();
    final dir = Directory('${base.path}/FileUp');
    if (!await dir.exists()) {
      await dir.create(recursive: true);
    }
    return dir;
  }

  static Future<List<DocFileItem>> listFiles() async {
    final dir = await getWorkspaceDir();
    final entities = await dir.list().toList();
    final items = <DocFileItem>[];
    for (final entity in entities) {
      if (entity is File) {
        final stat = await entity.stat();
        final name = entity.uri.pathSegments.last;
        items.add(
          DocFileItem(
            path: entity.path,
            name: name,
            type: DocFileItem.detectType(entity.path),
            sizeBytes: stat.size,
            modifiedAt: stat.modified,
          ),
        );
      }
    }
    items.sort((a, b) => b.modifiedAt.compareTo(a.modifiedAt));
    return items;
  }

  static Future<File> saveFile(String fileName, Uint8List bytes) async {
    final dir = await getWorkspaceDir();
    final sanitized = fileName.replaceAll(RegExp(r'[\\/:*?"<>|]'), '_');
    final file = File('${dir.path}/$sanitized');
    await file.writeAsBytes(bytes, flush: true);
    return file;
  }

  /// Saves to public Android Downloads/FileUp when permitted, and always keeps a copy in workspace.
  static Future<String> downloadFile(String fileName, Uint8List bytes) async {
    final workspaceFile = await saveFile(fileName, bytes);
    if (Platform.isAndroid) {
      try {
        final dlDir = Directory('/storage/emulated/0/Download/FileUp');
        if (!await dlDir.exists()) {
          await dlDir.create(recursive: true);
        }
        final sanitized = fileName.replaceAll(RegExp(r'[\\/:*?"<>|]'), '_');
        final dlFile = File('${dlDir.path}/$sanitized');
        await dlFile.writeAsBytes(bytes, flush: true);
        return dlFile.path;
      } catch (_) {
        return workspaceFile.path;
      }
    }
    return workspaceFile.path;
  }

  static Future<void> shareFile(String path, {String? text}) async {
    await SharePlus.instance.share(
      ShareParams(
        files: [XFile(path)],
        text: text ?? 'Shared via FileUp',
      ),
    );
  }

  static Future<void> deleteFile(String path) async {
    final file = File(path);
    if (await file.exists()) {
      await file.delete();
    }
  }

  static Future<File> generateSamplePdf() async {
    final template = DocTemplates.all.first; // Exam Paper
    final bytes = await PdfService.deltaToPdf(
      template.delta,
      title: 'Sample_Exam_Paper',
    );
    return saveFile('Sample_Exam_Paper.pdf', bytes);
  }

  static Future<File> generateSampleDocx() async {
    final template = DocTemplates.all.first; // Exam Paper
    final bytes = DocxService.deltaToDocx(
      template.delta,
      title: 'Sample_Exam_Paper',
    );
    return saveFile('Sample_Exam_Paper.docx', bytes);
  }
}
