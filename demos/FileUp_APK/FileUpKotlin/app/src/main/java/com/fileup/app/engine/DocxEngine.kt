package com.fileup.app.engine

import android.util.Xml
import com.fileup.app.model.BlockType
import com.fileup.app.model.DocBlock
import com.fileup.app.model.RichDocument
import com.fileup.app.model.TextAlignType
import org.xmlpull.v1.XmlPullParser
import java.io.ByteArrayInputStream
import java.io.ByteArrayOutputStream
import java.io.File
import java.util.zip.ZipEntry
import java.util.zip.ZipInputStream
import java.util.zip.ZipOutputStream

object DocxEngine {

    fun writeDocx(doc: RichDocument, outFile: File) {
        val documentXml = buildDocumentXml(doc)
        val sourceFile = doc.sourceDocxPath?.let { File(it) }?.takeIf { it.exists() }

        outFile.parentFile?.mkdirs()

        if (sourceFile != null) {
            // Preserve all original DOCX parts (styles.xml, theme, media/images, headers, footers, numbering)
            val originalBytes = sourceFile.readBytes()
            val tempOut = ByteArrayOutputStream()
            ZipOutputStream(tempOut).use { zipOut ->
                var wroteDocXml = false
                ZipInputStream(ByteArrayInputStream(originalBytes)).use { zipIn ->
                    var entry: ZipEntry? = zipIn.nextEntry
                    while (entry != null) {
                        val name = entry.name
                        if (!entry.isDirectory) {
                            zipOut.putNextEntry(ZipEntry(name))
                            if (name.equals("word/document.xml", ignoreCase = true)) {
                                zipOut.write(documentXml.toByteArray(Charsets.UTF_8))
                                wroteDocXml = true
                            } else {
                                zipIn.copyTo(zipOut)
                            }
                            zipOut.closeEntry()
                        }
                        entry = zipIn.nextEntry
                    }
                }
                if (!wroteDocXml) {
                    addZipEntry(zipOut, "word/document.xml", documentXml)
                }
            }
            outFile.writeBytes(tempOut.toByteArray())
            return
        }

        val contentTypesXml = """<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>
  <Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/>
</Types>"""

        val relsXml = """<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>
</Relationships>"""

        val wordRelsXml = """<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>
</Relationships>"""

        val stylesXml = """<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:style w:type="paragraph" w:default="1" w:styleId="Normal">
    <w:name w:val="Normal"/>
    <w:rPr><w:rFonts w:ascii="Calibri" w:hAnsi="Calibri"/><w:sz w:val="22"/></w:rPr>
  </w:style>
  <w:style w:type="paragraph" w:styleId="Heading1">
    <w:name w:val="heading 1"/><w:basedOn w:val="Normal"/>
    <w:rPr><w:b/><w:sz w:val="36"/><w:color w:val="1E293B"/></w:rPr>
  </w:style>
  <w:style w:type="paragraph" w:styleId="Heading2">
    <w:name w:val="heading 2"/><w:basedOn w:val="Normal"/>
    <w:rPr><w:b/><w:sz w:val="30"/><w:color w:val="1E293B"/></w:rPr>
  </w:style>
  <w:style w:type="paragraph" w:styleId="Heading3">
    <w:name w:val="heading 3"/><w:basedOn w:val="Normal"/>
    <w:rPr><w:b/><w:sz w:val="26"/><w:color w:val="334155"/></w:rPr>
  </w:style>
</w:styles>"""

        ZipOutputStream(outFile.outputStream().buffered()).use { zip ->
            addZipEntry(zip, "[Content_Types].xml", contentTypesXml)
            addZipEntry(zip, "_rels/.rels", relsXml)
            addZipEntry(zip, "word/_rels/document.xml.rels", wordRelsXml)
            addZipEntry(zip, "word/styles.xml", stylesXml)
            addZipEntry(zip, "word/document.xml", documentXml)
        }
    }

    private fun buildDocumentXml(doc: RichDocument): String {
        val body = StringBuilder()
        var numCounter = 0

        for (block in doc.blocks) {
            if (block.type == BlockType.DIVIDER) {
                body.append(
                    """<w:p><w:pPr><w:jc w:val="center"/><w:spacing w:after="120"/></w:pPr>""" +
                        """<w:r><w:t>____________________________________________________</w:t></w:r></w:p>"""
                )
                numCounter = 0
                continue
            }

            body.append("<w:p><w:pPr>")
            when (block.type) {
                BlockType.HEADING_1 -> body.append("""<w:pStyle w:val="Heading1"/>""")
                BlockType.HEADING_2 -> body.append("""<w:pStyle w:val="Heading2"/>""")
                BlockType.HEADING_3 -> body.append("""<w:pStyle w:val="Heading3"/>""")
                BlockType.BULLET, BlockType.NUMBERED -> body.append("""<w:ind w:left="540" w:hanging="260"/>""")
                else -> Unit
            }

            when (block.align) {
                TextAlignType.CENTER -> body.append("""<w:jc w:val="center"/>""")
                TextAlignType.RIGHT -> body.append("""<w:jc w:val="right"/>""")
                TextAlignType.LEFT -> Unit
            }

            body.append("""<w:spacing w:after="120" w:line="276" w:lineRule="auto"/>""")
            body.append("</w:pPr>")

            val prefix = when (block.type) {
                BlockType.BULLET -> {
                    numCounter = 0
                    "•  "
                }
                BlockType.NUMBERED -> {
                    numCounter++
                    "$numCounter.  "
                }
                else -> {
                    numCounter = 0
                    ""
                }
            }

            val sizeVal = block.fontSizePt?.let { (it * 2f).toInt().coerceIn(14, 72) } ?: when (block.type) {
                BlockType.HEADING_1 -> 36
                BlockType.HEADING_2 -> 30
                BlockType.HEADING_3 -> 26
                else -> 22
            }

            if (prefix.isNotEmpty()) {
                body.append(
                    buildRun(
                        prefix,
                        bold = true,
                        italic = false,
                        underline = false,
                        sz = sizeVal,
                        colorHex = block.textColorHex
                    )
                )
            }

            val lines = block.text.split("\n")
            lines.forEachIndexed { idx, lineText ->
                body.append(
                    buildRun(
                        lineText,
                        bold = block.bold || block.type == BlockType.HEADING_1 || block.type == BlockType.HEADING_2 || block.type == BlockType.HEADING_3,
                        italic = block.italic,
                        underline = block.underline,
                        sz = sizeVal,
                        colorHex = block.textColorHex
                    )
                )
                if (idx < lines.lastIndex) {
                    body.append("<w:r><w:br/></w:r>")
                }
            }

            body.append("</w:p>")
        }

        return """<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"
            xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
  <w:body>
    $body
    <w:sectPr>
      <w:pgSz w:w="11906" w:h="16838"/>
      <w:pgMar w:top="1440" w:right="1440" w:bottom="1440" w:left="1440"/>
    </w:sectPr>
  </w:body>
</w:document>"""
    }

    fun readDocx(file: File): RichDocument {
        val bytes = file.readBytes()
        var docXmlBytes: ByteArray? = null

        ZipInputStream(ByteArrayInputStream(bytes)).use { zis ->
            var entry: ZipEntry? = zis.nextEntry
            while (entry != null) {
                if (entry.name.equals("word/document.xml", ignoreCase = true)) {
                    val baos = ByteArrayOutputStream()
                    zis.copyTo(baos)
                    docXmlBytes = baos.toByteArray()
                    break
                }
                entry = zis.nextEntry
            }
        }

        val xmlBytes = docXmlBytes ?: return RichDocument(
            title = file.nameWithoutExtension,
            blocks = listOf(DocBlock(text = "Could not read word/document.xml")),
            sourceDocxPath = file.absolutePath
        )

        val blocks = parseDocumentXml(xmlBytes)
        return RichDocument(
            title = file.nameWithoutExtension,
            blocks = blocks.ifEmpty { listOf(DocBlock(text = "")) },
            sourceDocxPath = file.absolutePath
        )
    }

    fun plainTextToDocx(text: String, title: String, outFile: File) {
        val blocks = text.replace("\r\n", "\n")
            .split("\n")
            .map { DocBlock(text = it, type = BlockType.PARAGRAPH) }
        writeDocx(RichDocument(title = title, blocks = blocks), outFile)
    }

    private fun parseDocumentXml(xmlBytes: ByteArray): List<DocBlock> {
        val parser = Xml.newPullParser()
        parser.setFeature(XmlPullParser.FEATURE_PROCESS_NAMESPACES, false)
        parser.setInput(ByteArrayInputStream(xmlBytes), "UTF-8")

        val blocks = mutableListOf<DocBlock>()
        var inParagraph = false
        var inRun = false
        var pText = StringBuilder()
        var blockType = BlockType.PARAGRAPH
        var align = TextAlignType.LEFT
        var bold = false
        var italic = false
        var underline = false
        var fontSizePt: Float? = null
        var colorHex: String? = null

        var event = parser.eventType
        while (event != XmlPullParser.END_DOCUMENT) {
            when (event) {
                XmlPullParser.START_TAG -> {
                    when (parser.name) {
                        "w:p" -> {
                            inParagraph = true
                            pText = StringBuilder()
                            blockType = BlockType.PARAGRAPH
                            align = TextAlignType.LEFT
                            bold = false
                            italic = false
                            underline = false
                            fontSizePt = null
                            colorHex = null
                        }
                        "w:pStyle" -> if (inParagraph) {
                            val v = parser.getAttributeValue(null, "w:val")?.lowercase() ?: ""
                            blockType = when {
                                v.contains("heading1") || v == "title" -> BlockType.HEADING_1
                                v.contains("heading2") || v == "subtitle" -> BlockType.HEADING_2
                                v.contains("heading3") -> BlockType.HEADING_3
                                else -> blockType
                            }
                        }
                        "w:jc" -> if (inParagraph) {
                            align = when (parser.getAttributeValue(null, "w:val")?.lowercase()) {
                                "center" -> TextAlignType.CENTER
                                "right" -> TextAlignType.RIGHT
                                else -> TextAlignType.LEFT
                            }
                        }
                        "w:numPr" -> if (inParagraph) {
                            blockType = BlockType.BULLET
                        }
                        "w:r" -> inRun = true
                        "w:b" -> if (inRun && parser.getAttributeValue(null, "w:val") != "0") bold = true
                        "w:i" -> if (inRun && parser.getAttributeValue(null, "w:val") != "0") italic = true
                        "w:u" -> if (inRun && parser.getAttributeValue(null, "w:val") != "none") underline = true
                        "w:sz" -> if (inRun) {
                            val halfPts = parser.getAttributeValue(null, "w:val")?.toFloatOrNull()
                            if (halfPts != null && halfPts > 0f) {
                                fontSizePt = halfPts / 2f
                            }
                        }
                        "w:color" -> if (inRun) {
                            val hex = parser.getAttributeValue(null, "w:val")
                            if (hex != null && hex.length == 6 && !hex.equals("auto", true)) {
                                colorHex = hex
                            }
                        }
                        "w:br" -> if (inRun) pText.append("\n")
                        "w:tab" -> if (inRun) pText.append("    ")
                        "w:t" -> if (inRun) {
                            pText.append(parser.nextText())
                        }
                    }
                }
                XmlPullParser.END_TAG -> {
                    when (parser.name) {
                        "w:r" -> inRun = false
                        "w:p" -> {
                            if (inParagraph) {
                                val txt = pText.toString()
                                if (txt.startsWith("______")) {
                                    blocks.add(DocBlock(type = BlockType.DIVIDER))
                                } else {
                                    // Infer heading if large font size was used without pStyle
                                    val inferredType = if (blockType == BlockType.PARAGRAPH && fontSizePt != null) {
                                        when {
                                            fontSizePt!! >= 17f -> BlockType.HEADING_1
                                            fontSizePt!! >= 14.5f -> BlockType.HEADING_2
                                            fontSizePt!! >= 12.5f && bold -> BlockType.HEADING_3
                                            else -> BlockType.PARAGRAPH
                                        }
                                    } else {
                                        blockType
                                    }
                                    blocks.add(
                                        DocBlock(
                                            text = txt,
                                            type = inferredType,
                                            bold = bold,
                                            italic = italic,
                                            underline = underline,
                                            align = align,
                                            fontSizePt = fontSizePt,
                                            textColorHex = colorHex
                                        )
                                    )
                                }
                                inParagraph = false
                            }
                        }
                    }
                }
            }
            event = parser.next()
        }
        return blocks
    }

    private fun buildRun(
        text: String,
        bold: Boolean,
        italic: Boolean,
        underline: Boolean,
        sz: Int,
        colorHex: String?
    ): String {
        val rPr = StringBuilder()
        if (bold) rPr.append("<w:b/>")
        if (italic) rPr.append("<w:i/>")
        if (underline) rPr.append("""<w:u w:val="single"/>""")
        rPr.append("""<w:sz w:val="$sz"/>""")
        if (!colorHex.isNullOrBlank()) {
            rPr.append("""<w:color w:val="$colorHex"/>""")
        }
        val escaped = text
            .replace("&", "&amp;")
            .replace("<", "&lt;")
            .replace(">", "&gt;")
            .replace("\"", "&quot;")
            .replace("'", "&apos;")
        return """<w:r><w:rPr>$rPr</w:rPr><w:t xml:space="preserve">$escaped</w:t></w:r>"""
    }

    private fun addZipEntry(zip: ZipOutputStream, name: String, content: String) {
        zip.putNextEntry(ZipEntry(name))
        zip.write(content.toByteArray(Charsets.UTF_8))
        zip.closeEntry()
    }
}
