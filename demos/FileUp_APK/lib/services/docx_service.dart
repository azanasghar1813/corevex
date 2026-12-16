import 'dart:convert';
import 'dart:typed_data';
import 'package:archive/archive.dart';
import 'package:xml/xml.dart';

class DocxService {
  /// Converts Quill Delta JSON ops into a valid Microsoft Word (.docx) archive.
  static Uint8List deltaToDocx(List<dynamic> ops, {String title = 'Document'}) {
    final lines = _opsToStyledLines(ops);

    final bodyXml = StringBuffer();
    int numCounter = 0;

    for (final line in lines) {
      final attrs = line.blockAttrs;
      final header = attrs['header'];
      final align = attrs['align'];
      final listType = attrs['list'];

      bodyXml.write('<w:p>');
      bodyXml.write('<w:pPr>');

      if (header == 1) {
        bodyXml.write('<w:pStyle w:val="Heading1"/>');
      } else if (header == 2) {
        bodyXml.write('<w:pStyle w:val="Heading2"/>');
      } else if (header == 3) {
        bodyXml.write('<w:pStyle w:val="Heading3"/>');
      }

      if (align == 'center') {
        bodyXml.write('<w:jc w:val="center"/>');
      } else if (align == 'right') {
        bodyXml.write('<w:jc w:val="right"/>');
      } else if (align == 'justify') {
        bodyXml.write('<w:jc w:val="both"/>');
      }

      if (listType == 'bullet' || listType == 'checked' || listType == 'unchecked') {
        bodyXml.write('<w:ind w:left="540" w:hanging="260"/>');
      } else if (listType == 'ordered') {
        bodyXml.write('<w:ind w:left="540" w:hanging="260"/>');
      }

      bodyXml.write('<w:spacing w:after="120" w:line="276" w:lineRule="auto"/>');
      bodyXml.write('</w:pPr>');

      if (listType == 'bullet') {
        bodyXml.write(_buildRun('•  ', {'bold': true}));
      } else if (listType == 'checked') {
        bodyXml.write(_buildRun('[x]  ', {'bold': true}));
      } else if (listType == 'unchecked') {
        bodyXml.write(_buildRun('[ ]  ', {'bold': true}));
      } else if (listType == 'ordered') {
        numCounter++;
        bodyXml.write(_buildRun('$numCounter.  ', {'bold': true}));
      } else {
        numCounter = 0;
      }

      for (final seg in line.segments) {
        if (seg.text.isEmpty) continue;
        final runAttrs = Map<String, dynamic>.from(seg.attrs);
        if (header == 1) {
          runAttrs['bold'] = true;
          runAttrs['sz'] = 36; // 18pt
        } else if (header == 2) {
          runAttrs['bold'] = true;
          runAttrs['sz'] = 30; // 15pt
        } else if (header == 3) {
          runAttrs['bold'] = true;
          runAttrs['sz'] = 26; // 13pt
        }
        bodyXml.write(_buildRun(seg.text, runAttrs));
      }

      bodyXml.write('</w:p>');
    }

    final documentXml = '''<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"
            xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
  <w:body>
    ${bodyXml.toString()}
    <w:sectPr>
      <w:pgSz w:w="11906" w:h="16838"/>
      <w:pgMar w:top="1440" w:right="1440" w:bottom="1440" w:left="1440"/>
    </w:sectPr>
  </w:body>
</w:document>''';

    const contentTypesXml = '''<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>
  <Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/>
</Types>''';

    const relsXml = '''<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>
</Relationships>''';

    const wordRelsXml = '''<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>
</Relationships>''';

    const stylesXml = '''<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:style w:type="paragraph" w:default="1" w:styleId="Normal">
    <w:name w:val="Normal"/>
    <w:rPr>
      <w:rFonts w:ascii="Calibri" w:hAnsi="Calibri"/>
      <w:sz w:val="22"/>
    </w:rPr>
  </w:style>
  <w:style w:type="paragraph" w:styleId="Heading1">
    <w:name w:val="heading 1"/>
    <w:basedOn w:val="Normal"/>
    <w:rPr><w:b/><w:sz w:val="36"/><w:color w:val="1E293B"/></w:rPr>
  </w:style>
  <w:style w:type="paragraph" w:styleId="Heading2">
    <w:name w:val="heading 2"/>
    <w:basedOn w:val="Normal"/>
    <w:rPr><w:b/><w:sz w:val="30"/><w:color w:val="1E293B"/></w:rPr>
  </w:style>
  <w:style w:type="paragraph" w:styleId="Heading3">
    <w:name w:val="heading 3"/>
    <w:basedOn w:val="Normal"/>
    <w:rPr><w:b/><w:sz w:val="26"/><w:color w:val="334155"/></w:rPr>
  </w:style>
</w:styles>''';

    final archive = Archive();
    _addFile(archive, '[Content_Types].xml', contentTypesXml);
    _addFile(archive, '_rels/.rels', relsXml);
    _addFile(archive, 'word/_rels/document.xml.rels', wordRelsXml);
    _addFile(archive, 'word/styles.xml', stylesXml);
    _addFile(archive, 'word/document.xml', documentXml);

    final encoded = ZipEncoder().encode(archive);
    return Uint8List.fromList(encoded);
  }

  /// Parses a .docx file into Quill Delta JSON ops so it can be edited in Word Studio.
  static List<Map<String, dynamic>> docxToDelta(Uint8List docxBytes) {
    final archive = ZipDecoder().decodeBytes(docxBytes);
    final docFile = archive.files.firstWhere(
      (f) => f.name.toLowerCase() == 'word/document.xml',
      orElse: () => throw FormatException('Invalid DOCX: word/document.xml not found'),
    );

    final xmlString = utf8.decode(docFile.content as List<int>, allowMalformed: true);
    final document = XmlDocument.parse(xmlString);

    final ops = <Map<String, dynamic>>[];
    final paragraphs = document.findAllElements('w:p');

    for (final p in paragraphs) {
      final pPr = p.getElement('w:pPr');
      final blockAttrs = <String, dynamic>{};

      if (pPr != null) {
        final pStyle = pPr.getElement('w:pStyle')?.getAttribute('w:val')?.toLowerCase();
        if (pStyle != null) {
          if (pStyle.contains('heading1') || pStyle == 'title') {
            blockAttrs['header'] = 1;
          } else if (pStyle.contains('heading2') || pStyle == 'subtitle') {
            blockAttrs['header'] = 2;
          } else if (pStyle.contains('heading3')) {
            blockAttrs['header'] = 3;
          }
        }

        final jc = pPr.getElement('w:jc')?.getAttribute('w:val')?.toLowerCase();
        if (jc == 'center') {
          blockAttrs['align'] = 'center';
        } else if (jc == 'right') {
          blockAttrs['align'] = 'right';
        } else if (jc == 'both' || jc == 'distribute') {
          blockAttrs['align'] = 'justify';
        }

        if (pPr.getElement('w:numPr') != null) {
          blockAttrs['list'] = 'bullet';
        }
      }

      final runs = p.findAllElements('w:r');
      for (final r in runs) {
        final textBuffer = StringBuffer();
        for (final node in r.children) {
          if (node is XmlElement) {
            if (node.name.qualified == 'w:t') {
              textBuffer.write(node.innerText);
            } else if (node.name.qualified == 'w:tab') {
              textBuffer.write('    ');
            } else if (node.name.qualified == 'w:br') {
              textBuffer.write('\n');
            }
          }
        }

        final txt = textBuffer.toString();
        if (txt.isEmpty) continue;

        final rPr = r.getElement('w:rPr');
        final inlineAttrs = <String, dynamic>{};
        if (rPr != null) {
          if (rPr.getElement('w:b') != null) inlineAttrs['bold'] = true;
          if (rPr.getElement('w:i') != null) inlineAttrs['italic'] = true;
          final u = rPr.getElement('w:u');
          if (u != null && u.getAttribute('w:val') != 'none') {
            inlineAttrs['underline'] = true;
          }
          if (rPr.getElement('w:strike') != null) inlineAttrs['strike'] = true;
        }

        if (inlineAttrs.isEmpty) {
          ops.add({'insert': txt});
        } else {
          ops.add({'insert': txt, 'attributes': inlineAttrs});
        }
      }

      if (blockAttrs.isEmpty) {
        ops.add({'insert': '\n'});
      } else {
        ops.add({'insert': '\n', 'attributes': blockAttrs});
      }
    }

    if (ops.isEmpty) {
      ops.add({'insert': '\n'});
    }
    return ops;
  }

  /// Extracts plain text from a .docx file.
  static String docxToPlainText(Uint8List docxBytes) {
    final ops = docxToDelta(docxBytes);
    final sb = StringBuffer();
    for (final op in ops) {
      final ins = op['insert'];
      if (ins is String) sb.write(ins);
    }
    return sb.toString();
  }

  /// Converts plain text into a valid .docx file.
  static Uint8List plainTextToDocx(String text, {String title = 'Document'}) {
    final normalized = text.replaceAll('\r\n', '\n');
    final lines = normalized.split('\n');
    final ops = <Map<String, dynamic>>[];
    for (final line in lines) {
      if (line.isNotEmpty) {
        ops.add({'insert': line});
      }
      ops.add({'insert': '\n'});
    }
    return deltaToDocx(ops, title: title);
  }

  static void _addFile(Archive archive, String name, String content) {
    final bytes = utf8.encode(content);
    archive.addFile(ArchiveFile(name, bytes.length, bytes));
  }

  static String _buildRun(String text, Map<String, dynamic> attrs) {
    final escaped = _xmlEscape(text);
    final rPr = StringBuffer();
    if (attrs['bold'] == true) rPr.write('<w:b/>');
    if (attrs['italic'] == true) rPr.write('<w:i/>');
    if (attrs['underline'] == true) rPr.write('<w:u w:val="single"/>');
    if (attrs['strike'] == true) rPr.write('<w:strike/>');

    final sz = attrs['sz'];
    if (sz is int) {
      rPr.write('<w:sz w:val="$sz"/>');
    } else if (attrs['size'] == 'large') {
      rPr.write('<w:sz w:val="32"/>');
    } else if (attrs['size'] == 'huge') {
      rPr.write('<w:sz w:val="40"/>');
    } else if (attrs['size'] == 'small') {
      rPr.write('<w:sz w:val="18"/>');
    }

    final color = attrs['color'];
    if (color is String && color.startsWith('#') && color.length == 7) {
      rPr.write('<w:color w:val="${color.substring(1)}"/>');
    }

    final rPrXml = rPr.isEmpty ? '' : '<w:rPr>${rPr.toString()}</w:rPr>';
    return '<w:r>$rPrXml<w:t xml:space="preserve">$escaped</w:t></w:r>';
  }

  static String _xmlEscape(String input) {
    return input
        .replaceAll('&', '&amp;')
        .replaceAll('<', '&lt;')
        .replaceAll('>', '&gt;')
        .replaceAll('"', '&quot;')
        .replaceAll("'", '&apos;');
  }

  static List<_DocLine> _opsToStyledLines(List<dynamic> ops) {
    final lines = <_DocLine>[];
    var currentSegments = <_DocSegment>[];

    for (final raw in ops) {
      if (raw is! Map) continue;
      final insert = raw['insert'];
      if (insert is! String) continue;
      final attrs = raw['attributes'] is Map
          ? Map<String, dynamic>.from(raw['attributes'] as Map)
          : <String, dynamic>{};

      final parts = insert.split('\n');
      for (int i = 0; i < parts.length; i++) {
        final part = parts[i];
        if (part.isNotEmpty) {
          currentSegments.add(_DocSegment(part, attrs));
        }
        if (i < parts.length - 1) {
          lines.add(_DocLine(currentSegments, attrs));
          currentSegments = <_DocSegment>[];
        }
      }
    }

    if (currentSegments.isNotEmpty) {
      lines.add(_DocLine(currentSegments, const {}));
    }
    return lines;
  }
}

class _DocSegment {
  final String text;
  final Map<String, dynamic> attrs;
  const _DocSegment(this.text, this.attrs);
}

class _DocLine {
  final List<_DocSegment> segments;
  final Map<String, dynamic> blockAttrs;
  const _DocLine(this.segments, this.blockAttrs);
}
