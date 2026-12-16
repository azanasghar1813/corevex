package com.fileup.app.engine

import android.graphics.Bitmap
import android.graphics.Canvas
import android.graphics.Color
import android.graphics.Paint
import android.graphics.Typeface
import android.graphics.pdf.PdfDocument
import android.graphics.pdf.PdfRenderer
import android.os.ParcelFileDescriptor
import android.text.Layout
import android.text.StaticLayout
import android.text.TextPaint
import com.fileup.app.model.BlockType
import com.fileup.app.model.DocBlock
import com.fileup.app.model.RichDocument
import com.fileup.app.model.TextAlignType
import com.tom_roush.pdfbox.multipdf.PDFMergerUtility
import com.tom_roush.pdfbox.pdmodel.PDDocument
import com.tom_roush.pdfbox.pdmodel.PDPageContentStream
import com.tom_roush.pdfbox.pdmodel.font.PDType1Font
import com.tom_roush.pdfbox.pdmodel.graphics.image.LosslessFactory
import com.tom_roush.pdfbox.pdmodel.graphics.state.PDExtendedGraphicsState
import com.tom_roush.pdfbox.text.PDFTextStripper
import com.tom_roush.pdfbox.text.TextPosition
import com.tom_roush.pdfbox.util.Matrix
import java.io.File

object PdfEngine {

    private const val A4_WIDTH = 595
    private const val A4_HEIGHT = 842
    private const val MARGIN = 44f

    fun getPageCount(file: File): Int {
        ParcelFileDescriptor.open(file, ParcelFileDescriptor.MODE_READ_ONLY).use { pfd ->
            PdfRenderer(pfd).use { renderer ->
                return renderer.pageCount
            }
        }
    }

    /**
     * Lazy, low-RAM page renderer using Android's native PdfRenderer.
     */
    fun renderPage(file: File, pageIndex: Int, targetWidth: Int = 1080): Bitmap? {
        ParcelFileDescriptor.open(file, ParcelFileDescriptor.MODE_READ_ONLY).use { pfd ->
            PdfRenderer(pfd).use { renderer ->
                if (pageIndex !in 0 until renderer.pageCount) return null
                renderer.openPage(pageIndex).use { page ->
                    val scale = targetWidth.toFloat() / page.width.coerceAtLeast(1)
                    val w = (page.width * scale).toInt().coerceAtLeast(1)
                    val h = (page.height * scale).toInt().coerceAtLeast(1)
                    val bitmap = Bitmap.createBitmap(w, h, Bitmap.Config.ARGB_8888)
                    val canvas = Canvas(bitmap)
                    canvas.drawColor(Color.WHITE)
                    page.render(bitmap, null, null, PdfRenderer.Page.RENDER_MODE_FOR_DISPLAY)
                    return bitmap
                }
            }
        }
    }

    fun richDocToPdf(doc: RichDocument, outFile: File) {
        val pdf = PdfDocument()
        val contentWidth = (A4_WIDTH - MARGIN * 2).toInt()
        var pageNum = 1
        var pageInfo = PdfDocument.PageInfo.Builder(A4_WIDTH, A4_HEIGHT, pageNum).create()
        var page = pdf.startPage(pageInfo)
        var canvas = page.canvas
        var y = MARGIN

        val linePaint = Paint().apply {
            color = Color.rgb(148, 163, 184)
            strokeWidth = 1.2f
        }
        val footerPaint = Paint().apply {
            color = Color.GRAY
            textSize = 9.5f
            textAlign = Paint.Align.RIGHT
        }

        fun nextPage() {
            canvas.drawText("Page $pageNum", A4_WIDTH - MARGIN, A4_HEIGHT - 22f, footerPaint)
            pdf.finishPage(page)
            pageNum++
            pageInfo = PdfDocument.PageInfo.Builder(A4_WIDTH, A4_HEIGHT, pageNum).create()
            page = pdf.startPage(pageInfo)
            canvas = page.canvas
            y = MARGIN
        }

        var numCounter = 0

        for (block in doc.blocks) {
            if (block.type == BlockType.DIVIDER) {
                if (y + 16 > A4_HEIGHT - MARGIN) nextPage()
                y += 6f
                canvas.drawLine(MARGIN, y, A4_WIDTH - MARGIN, y, linePaint)
                y += 12f
                numCounter = 0
                continue
            }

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

            val fullText = prefix + block.text
            if (fullText.isBlank()) {
                y += 12f
                continue
            }

            val textSize = block.fontSizePt?.coerceIn(8f, 36f) ?: when (block.type) {
                BlockType.HEADING_1 -> 20f
                BlockType.HEADING_2 -> 16f
                BlockType.HEADING_3 -> 13.5f
                else -> 11.5f
            }

            val isBold = block.bold ||
                block.type == BlockType.HEADING_1 ||
                block.type == BlockType.HEADING_2 ||
                block.type == BlockType.HEADING_3

            val style = when {
                isBold && block.italic -> Typeface.BOLD_ITALIC
                isBold -> Typeface.BOLD
                block.italic -> Typeface.ITALIC
                else -> Typeface.NORMAL
            }

            val parsedColor = block.textColorHex?.let { hex ->
                runCatching { Color.parseColor("#$hex") }.getOrNull()
            } ?: Color.rgb(15, 23, 42)

            val tp = TextPaint(Paint.ANTI_ALIAS_FLAG).apply {
                color = parsedColor
                this.textSize = textSize
                typeface = Typeface.create(Typeface.SANS_SERIF, style)
                isUnderlineText = block.underline
            }

            val layoutAlign = when (block.align) {
                TextAlignType.CENTER -> Layout.Alignment.ALIGN_CENTER
                TextAlignType.RIGHT -> Layout.Alignment.ALIGN_OPPOSITE
                TextAlignType.LEFT -> Layout.Alignment.ALIGN_NORMAL
            }

            val indent = if (block.type == BlockType.BULLET || block.type == BlockType.NUMBERED) 14 else 0
            val layout = StaticLayout.Builder.obtain(
                fullText,
                0,
                fullText.length,
                tp,
                (contentWidth - indent).coerceAtLeast(100)
            )
                .setAlignment(layoutAlign)
                .setLineSpacing(3f, 1.15f)
                .build()

            if (y + layout.height > A4_HEIGHT - MARGIN) {
                nextPage()
            }

            canvas.save()
            canvas.translate(MARGIN + indent, y)
            layout.draw(canvas)
            canvas.restore()

            y += layout.height + when (block.type) {
                BlockType.HEADING_1 -> 10f
                BlockType.HEADING_2 -> 8f
                else -> 6f
            }
        }

        canvas.drawText("Page $pageNum", A4_WIDTH - MARGIN, A4_HEIGHT - 22f, footerPaint)
        pdf.finishPage(page)

        outFile.parentFile?.mkdirs()
        outFile.outputStream().use { pdf.writeTo(it) }
        pdf.close()
    }

    fun imagesToPdf(bitmaps: List<Bitmap>, outFile: File) {
        val pdf = PdfDocument()
        bitmaps.forEachIndexed { index, bmp ->
            val pageInfo = PdfDocument.PageInfo.Builder(A4_WIDTH, A4_HEIGHT, index + 1).create()
            val page = pdf.startPage(pageInfo)
            val canvas = page.canvas
            canvas.drawColor(Color.WHITE)

            val maxW = A4_WIDTH - 32f
            val maxH = A4_HEIGHT - 32f
            val scale = minOf(maxW / bmp.width, maxH / bmp.height)
            val drawW = bmp.width * scale
            val drawH = bmp.height * scale
            val left = (A4_WIDTH - drawW) / 2f
            val top = (A4_HEIGHT - drawH) / 2f

            val dest = android.graphics.RectF(left, top, left + drawW, top + drawH)
            canvas.drawBitmap(bmp, null, dest, Paint(Paint.FILTER_BITMAP_FLAG))
            pdf.finishPage(page)
        }
        outFile.parentFile?.mkdirs()
        outFile.outputStream().use { pdf.writeTo(it) }
        pdf.close()
    }

    fun extractText(file: File): String {
        PDDocument.load(file).use { doc ->
            val stripper = PDFTextStripper()
            return stripper.getText(doc).trim()
        }
    }

    fun pdfToDocx(pdfFile: File, outDocxFile: File) {
        val richDoc = pdfToRichDoc(pdfFile)
        DocxEngine.writeDocx(
            richDoc.copy(title = pdfFile.nameWithoutExtension),
            outDocxFile
        )
    }

    fun pdfToRichDoc(pdfFile: File): RichDocument {
        val blocks = PDDocument.load(pdfFile).use { doc ->
            val stripper = StyledPdfStripper()
            stripper.sortByPosition = true
            stripper.getText(doc)
            stripper.blocks
        }
        val finalBlocks = blocks.ifEmpty {
            listOf(DocBlock(text = "No extractable text found in this PDF (it may be a scanned image PDF)."))
        }
        return RichDocument(title = "${pdfFile.nameWithoutExtension}_Edited", blocks = finalBlocks)
    }

    fun docxToPdf(docxFile: File, outPdfFile: File) {
        val richDoc = DocxEngine.readDocx(docxFile)
        richDocToPdf(richDoc, outPdfFile)
    }

    fun mergePdfs(files: List<File>, outFile: File) {
        val merger = PDFMergerUtility()
        merger.destinationFileName = outFile.absolutePath
        files.forEach { merger.addSource(it) }
        outFile.parentFile?.mkdirs()
        merger.mergeDocuments(null)
    }

    fun splitPdf(file: File, oneBasedPages: List<Int>, outFile: File) {
        PDDocument.load(file).use { src ->
            PDDocument().use { dst ->
                for (pNum in oneBasedPages) {
                    val idx = pNum - 1
                    if (idx in 0 until src.numberOfPages) {
                        dst.addPage(src.getPage(idx))
                    }
                }
                outFile.parentFile?.mkdirs()
                dst.save(outFile)
            }
        }
    }

    fun annotatePdf(
        file: File,
        pageIndex: Int,
        textNote: String?,
        watermark: String?,
        signatureBitmap: Bitmap?,
        outFile: File
    ) {
        PDDocument.load(file).use { doc ->
            if (pageIndex !in 0 until doc.numberOfPages) return
            val page = doc.getPage(pageIndex)
            val mediaBox = page.mediaBox
            val width = mediaBox.width
            val height = mediaBox.height

            PDPageContentStream(
                doc,
                page,
                PDPageContentStream.AppendMode.APPEND,
                true,
                true
            ).use { cs ->
                if (!watermark.isNullOrBlank()) {
                    cs.saveGraphicsState()
                    val gs = PDExtendedGraphicsState()
                    gs.nonStrokingAlphaConstant = 0.22f
                    cs.setGraphicsStateParameters(gs)
                    cs.beginText()
                    cs.setFont(PDType1Font.HELVETICA_BOLD, 42f)
                    cs.setNonStrokingColor(45f / 255f, 63f / 255f, 232f / 255f)
                    cs.setTextMatrix(Matrix.getRotateInstance(Math.toRadians(35.0), width * 0.22f, height * 0.35f))
                    cs.showText(watermark.trim())
                    cs.endText()
                    cs.restoreGraphicsState()
                }

                if (!textNote.isNullOrBlank()) {
                    cs.beginText()
                    cs.setFont(PDType1Font.HELVETICA_BOLD, 13f)
                    cs.setNonStrokingColor(15f / 255f, 23f / 255f, 42f / 255f)
                    cs.newLineAtOffset(48f, height - 64f)
                    cs.showText(textNote.trim())
                    cs.endText()
                }

                if (signatureBitmap != null) {
                    val pdImg = LosslessFactory.createFromImage(doc, signatureBitmap)
                    cs.drawImage(pdImg, width - 180f, 44f, 130f, 65f)
                }
            }

            outFile.parentFile?.mkdirs()
            doc.save(outFile)
        }
    }

    private class StyledPdfStripper : PDFTextStripper() {
        val blocks = mutableListOf<DocBlock>()
        private val currentLineText = StringBuilder()
        private var currentMaxSize = 0f
        private var currentBold = false
        private var currentItalic = false
        private var lineMinX = Float.MAX_VALUE
        private var lineMaxX = 0f
        private var currentPageWidth = 595f

        override fun startPage(page: com.tom_roush.pdfbox.pdmodel.PDPage?) {
            super.startPage(page)
            currentPageWidth = page?.mediaBox?.width ?: 595f
        }

        override fun writeString(text: String?, textPositions: MutableList<TextPosition>?) {
            if (text.isNullOrEmpty()) return
            currentLineText.append(text)
            textPositions?.forEach { tp ->
                val sz = tp.fontSizeInPt
                if (sz > currentMaxSize) currentMaxSize = sz
                val fontName = tp.font?.name?.lowercase() ?: ""
                if (fontName.contains("bold") || fontName.contains("black") || fontName.contains("heavy") || fontName.contains("semibold")) {
                    currentBold = true
                }
                if (fontName.contains("italic") || fontName.contains("oblique")) {
                    currentItalic = true
                }
                if (tp.xDirAdj < lineMinX) lineMinX = tp.xDirAdj
                val endX = tp.xDirAdj + tp.widthDirAdj
                if (endX > lineMaxX) lineMaxX = endX
            }
        }

        override fun writeLineSeparator() {
            flushLine()
            super.writeLineSeparator()
        }

        override fun endDocument(document: PDDocument?) {
            flushLine()
            super.endDocument(document)
        }

        private fun flushLine() {
            val raw = currentLineText.toString().trim()
            val maxSize = currentMaxSize
            val isBold = currentBold
            val isItalic = currentItalic
            val minX = lineMinX
            val maxX = lineMaxX

            currentLineText.clear()
            currentMaxSize = 0f
            currentBold = false
            currentItalic = false
            lineMinX = Float.MAX_VALUE
            lineMaxX = 0f

            if (raw.isEmpty()) return

            // Skip auto-generated "Page X" footers
            if (Regex("^Page \\d+$", RegexOption.IGNORE_CASE).matches(raw)) return

            if (raw.all { it == '_' || it == '-' || it == '─' } && raw.length >= 6) {
                blocks.add(DocBlock(type = BlockType.DIVIDER))
                return
            }

            val lineCenter = if (minX < maxX) (minX + maxX) / 2f else 0f
            val pageCenter = currentPageWidth / 2f
            val align = when {
                minX > 90f && kotlin.math.abs(lineCenter - pageCenter) < 42f && (maxX - minX) < currentPageWidth * 0.78f ->
                    TextAlignType.CENTER
                minX > currentPageWidth * 0.55f ->
                    TextAlignType.RIGHT
                else -> TextAlignType.LEFT
            }

            var blockType = when {
                maxSize >= 17f -> BlockType.HEADING_1
                maxSize >= 14.5f -> BlockType.HEADING_2
                maxSize >= 12.5f && isBold -> BlockType.HEADING_3
                else -> BlockType.PARAGRAPH
            }

            var cleanText = raw
            if (raw.startsWith("• ") || raw.startsWith("● ") || raw.startsWith("- ")) {
                blockType = BlockType.BULLET
                cleanText = raw.drop(2).trimStart()
            } else {
                val numMatch = Regex("^(\\d+)\\.\\s+(.*)$").find(raw)
                if (numMatch != null && blockType == BlockType.PARAGRAPH) {
                    blockType = BlockType.NUMBERED
                    cleanText = numMatch.groupValues[2]
                }
            }

            blocks.add(
                DocBlock(
                    text = cleanText,
                    type = blockType,
                    bold = isBold,
                    italic = isItalic,
                    align = align,
                    fontSizePt = if (maxSize > 0f) maxSize else null
                )
            )
        }
    }
}
