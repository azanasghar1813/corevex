package com.fileup.app.model

import java.io.File
import java.util.UUID

enum class DocType { PDF, DOCX, IMAGE, OTHER }

data class DocFileItem(
    val file: File,
    val name: String,
    val type: DocType,
    val sizeBytes: Long,
    val modifiedAt: Long
) {
    val formattedSize: String
        get() = when {
            sizeBytes < 1024 -> "$sizeBytes B"
            sizeBytes < 1024 * 1024 -> String.format("%.1f KB", sizeBytes / 1024.0)
            else -> String.format("%.2f MB", sizeBytes / (1024.0 * 1024.0))
        }

    companion object {
        fun detectType(name: String): DocType {
            val lower = name.lowercase()
            return when {
                lower.endsWith(".pdf") -> DocType.PDF
                lower.endsWith(".docx") || lower.endsWith(".doc") -> DocType.DOCX
                lower.endsWith(".png") || lower.endsWith(".jpg") || lower.endsWith(".jpeg") -> DocType.IMAGE
                else -> DocType.OTHER
            }
        }
    }
}

enum class BlockType(val label: String) {
    HEADING_1("H1"),
    HEADING_2("H2"),
    HEADING_3("H3"),
    PARAGRAPH("Body"),
    BULLET("Bullet"),
    NUMBERED("1. List"),
    DIVIDER("Line")
}

enum class TextAlignType(val label: String) {
    LEFT("Left"),
    CENTER("Center"),
    RIGHT("Right")
}

data class DocBlock(
    val id: String = UUID.randomUUID().toString(),
    val text: String = "",
    val type: BlockType = BlockType.PARAGRAPH,
    val bold: Boolean = false,
    val italic: Boolean = false,
    val underline: Boolean = false,
    val align: TextAlignType = TextAlignType.LEFT,
    val fontSizePt: Float? = null,
    val textColorHex: String? = null
)

data class RichDocument(
    val title: String,
    val blocks: List<DocBlock>,
    val sourceDocxPath: String? = null
)

data class DocTemplate(
    val id: String,
    val title: String,
    val subtitle: String,
    val category: String,
    val blocks: List<DocBlock>
)
