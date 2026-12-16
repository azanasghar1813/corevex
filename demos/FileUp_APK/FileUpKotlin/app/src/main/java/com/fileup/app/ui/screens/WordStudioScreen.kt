package com.fileup.app.ui.screens

import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.itemsIndexed
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.BasicTextField
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.rounded.ArrowBack
import androidx.compose.material.icons.automirrored.rounded.FormatAlignLeft
import androidx.compose.material.icons.automirrored.rounded.FormatAlignRight
import androidx.compose.material.icons.automirrored.rounded.FormatListBulleted
import androidx.compose.material.icons.rounded.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.focus.onFocusChanged
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.SolidColor
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontStyle
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.style.TextDecoration
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.fileup.app.data.Templates
import com.fileup.app.model.BlockType
import com.fileup.app.model.DocBlock
import com.fileup.app.model.DocTemplate
import com.fileup.app.model.RichDocument
import com.fileup.app.model.TextAlignType
import com.fileup.app.ui.theme.FileUpColors

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun WordStudioScreen(
    initialDoc: RichDocument,
    onBack: () -> Unit,
    onSaveDocx: (RichDocument, Boolean) -> Unit,
    onSavePdf: (RichDocument, Boolean) -> Unit
) {
    var title by remember(initialDoc) { mutableStateOf(initialDoc.title) }
    var blocks by remember(initialDoc) {
        mutableStateOf(initialDoc.blocks.ifEmpty { listOf(DocBlock()) })
    }
    var selectedIdx by remember { mutableIntStateOf(0) }
    var showTemplates by remember { mutableStateOf(false) }

    val activeBlock = blocks.getOrNull(selectedIdx)

    fun updateActive(transform: (DocBlock) -> DocBlock) {
        if (selectedIdx !in blocks.indices) return
        blocks = blocks.toMutableList().also { list ->
            list[selectedIdx] = transform(list[selectedIdx])
        }
    }

    fun insertBlocksAfterSelected(newBlocks: List<DocBlock>) {
        val insertAt = (selectedIdx + 1).coerceIn(0, blocks.size)
        blocks = blocks.toMutableList().apply { addAll(insertAt, newBlocks) }
        selectedIdx = insertAt
    }

    Scaffold(
        topBar = {
            TopAppBar(
                navigationIcon = {
                    IconButton(onClick = onBack) {
                        Icon(Icons.AutoMirrored.Rounded.ArrowBack, contentDescription = "Back")
                    }
                },
                title = {
                    BasicTextField(
                        value = title,
                        onValueChange = { title = it },
                        singleLine = true,
                        textStyle = TextStyle(
                            fontSize = 17.sp,
                            fontWeight = FontWeight.Bold,
                            color = MaterialTheme.colorScheme.onSurface
                        ),
                        cursorBrush = SolidColor(FileUpColors.PrimaryIndigo),
                        modifier = Modifier.fillMaxWidth()
                    )
                },
                actions = {
                    IconButton(onClick = { showTemplates = true }) {
                        Icon(Icons.Rounded.AutoAwesomeMosaic, contentDescription = "Templates")
                    }
                    IconButton(onClick = {
                        onSavePdf(
                            RichDocument(title.ifBlank { "FileUp_Doc" }, blocks, initialDoc.sourceDocxPath),
                            true
                        )
                    }) {
                        Icon(Icons.Rounded.Share, contentDescription = "Share PDF")
                    }
                }
            )
        },
        bottomBar = {
            Surface(tonalElevation = 3.dp) {
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .navigationBarsPadding()
                        .padding(horizontal = 14.dp, vertical = 10.dp),
                    horizontalArrangement = Arrangement.spacedBy(10.dp)
                ) {
                    OutlinedButton(
                        onClick = {
                            onSaveDocx(
                                RichDocument(title.ifBlank { "FileUp_Doc" }, blocks, initialDoc.sourceDocxPath),
                                false
                            )
                        },
                        modifier = Modifier.weight(1f),
                        shape = RoundedCornerShape(12.dp)
                    ) {
                        Icon(Icons.Rounded.Description, contentDescription = null, tint = FileUpColors.WordBlue)
                        Spacer(Modifier.width(6.dp))
                        Text("Save Word")
                    }
                    Button(
                        onClick = {
                            onSavePdf(
                                RichDocument(title.ifBlank { "FileUp_Doc" }, blocks, initialDoc.sourceDocxPath),
                                false
                            )
                        },
                        modifier = Modifier.weight(1f),
                        shape = RoundedCornerShape(12.dp),
                        colors = ButtonDefaults.buttonColors(containerColor = FileUpColors.PrimaryIndigo)
                    ) {
                        Icon(Icons.Rounded.PictureAsPdf, contentDescription = null)
                        Spacer(Modifier.width(6.dp))
                        Text("Save PDF")
                    }
                }
            }
        }
    ) { padding ->
        Column(
            modifier = Modifier
                .fillMaxSize()
                .padding(padding)
        ) {
            // Quick Paper Block Strip
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .horizontalScroll(rememberScrollState())
                    .padding(horizontal = 10.dp, vertical = 4.dp),
                horizontalArrangement = Arrangement.spacedBy(6.dp)
            ) {
                AssistChip(
                    onClick = {
                        insertBlocksAfterSelected(
                            listOf(
                                DocBlock(text = "INSTITUTION NAME", type = BlockType.HEADING_1, bold = true, align = TextAlignType.CENTER),
                                DocBlock(text = "Subject — Exam Paper | Time: 2 Hrs | Marks: 50", type = BlockType.PARAGRAPH, bold = true, align = TextAlignType.CENTER),
                                DocBlock(type = BlockType.DIVIDER)
                            )
                        )
                    },
                    label = { Text("+ Exam Header") }
                )
                AssistChip(
                    onClick = {
                        insertBlocksAfterSelected(
                            listOf(DocBlock(text = "SECTION — [Title] (20 Marks)", type = BlockType.HEADING_3, bold = true))
                        )
                    },
                    label = { Text("+ Section") }
                )
                AssistChip(
                    onClick = {
                        insertBlocksAfterSelected(
                            listOf(DocBlock(text = "Q. [Question text]\n    (a) Option A   (b) Option B   (c) Option C   (d) Option D"))
                        )
                    },
                    label = { Text("+ MCQ") }
                )
                AssistChip(
                    onClick = { insertBlocksAfterSelected(listOf(DocBlock(type = BlockType.DIVIDER))) },
                    label = { Text("+ Line") }
                )
                AssistChip(
                    onClick = { insertBlocksAfterSelected(listOf(DocBlock())) },
                    label = { Text("+ Paragraph") }
                )
                AssistChip(
                    onClick = {
                        if (blocks.size > 1) {
                            blocks = blocks.toMutableList().apply { removeAt(selectedIdx) }
                            selectedIdx = selectedIdx.coerceAtMost(blocks.lastIndex)
                        } else {
                            blocks = listOf(DocBlock())
                        }
                    },
                    label = { Text("- Remove", color = FileUpColors.PdfRed) }
                )
            }

            // MS Word Formatting Toolbar
            Surface(tonalElevation = 2.dp, modifier = Modifier.fillMaxWidth()) {
                Row(
                    modifier = Modifier
                        .horizontalScroll(rememberScrollState())
                        .padding(horizontal = 8.dp, vertical = 4.dp),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(4.dp)
                ) {
                    listOf(
                        BlockType.HEADING_1 to "H1",
                        BlockType.HEADING_2 to "H2",
                        BlockType.HEADING_3 to "H3",
                        BlockType.PARAGRAPH to "Body",
                        BlockType.BULLET to "• List",
                        BlockType.NUMBERED to "1. List"
                    ).forEach { (type, label) ->
                        val isSel = activeBlock?.type == type
                        FilterChip(
                            selected = isSel,
                            onClick = { updateActive { it.copy(type = type) } },
                            label = { Text(label, fontSize = 12.sp) }
                        )
                    }
                    IconButton(onClick = { updateActive { it.copy(bold = !it.bold) } }) {
                        Icon(
                            Icons.Rounded.FormatBold,
                            contentDescription = "Bold",
                            tint = if (activeBlock?.bold == true) FileUpColors.PrimaryIndigo else MaterialTheme.colorScheme.onSurface
                        )
                    }
                    IconButton(onClick = { updateActive { it.copy(italic = !it.italic) } }) {
                        Icon(
                            Icons.Rounded.FormatItalic,
                            contentDescription = "Italic",
                            tint = if (activeBlock?.italic == true) FileUpColors.PrimaryIndigo else MaterialTheme.colorScheme.onSurface
                        )
                    }
                    IconButton(onClick = { updateActive { it.copy(underline = !it.underline) } }) {
                        Icon(
                            Icons.Rounded.FormatUnderlined,
                            contentDescription = "Underline",
                            tint = if (activeBlock?.underline == true) FileUpColors.PrimaryIndigo else MaterialTheme.colorScheme.onSurface
                        )
                    }
                    IconButton(onClick = { updateActive { it.copy(align = TextAlignType.LEFT) } }) {
                        Icon(Icons.AutoMirrored.Rounded.FormatAlignLeft, contentDescription = "Align Left")
                    }
                    IconButton(onClick = { updateActive { it.copy(align = TextAlignType.CENTER) } }) {
                        Icon(Icons.Rounded.FormatAlignCenter, contentDescription = "Align Center")
                    }
                    IconButton(onClick = { updateActive { it.copy(align = TextAlignType.RIGHT) } }) {
                        Icon(Icons.AutoMirrored.Rounded.FormatAlignRight, contentDescription = "Align Right")
                    }
                    IconButton(onClick = { updateActive { it.copy(type = BlockType.BULLET) } }) {
                        Icon(Icons.AutoMirrored.Rounded.FormatListBulleted, contentDescription = "Bullets")
                    }
                    if (blocks.size > 1) {
                        IconButton(onClick = {
                            blocks = blocks.toMutableList().apply { removeAt(selectedIdx) }
                            selectedIdx = selectedIdx.coerceAtMost(blocks.lastIndex)
                        }) {
                            Icon(Icons.Rounded.DeleteOutline, contentDescription = "Delete Block", tint = FileUpColors.PdfRed)
                        }
                    }
                }
            }

            // A4 Paper Canvas
            Box(
                modifier = Modifier
                    .weight(1f)
                    .fillMaxWidth()
                    .background(MaterialTheme.colorScheme.surfaceVariant.copy(alpha = 0.55f))
                    .padding(12.dp)
            ) {
                Surface(
                    shape = RoundedCornerShape(14.dp),
                    color = Color.White,
                    shadowElevation = 4.dp,
                    modifier = Modifier.fillMaxSize()
                ) {
                    var numCount = 0
                    LazyColumn(
                        modifier = Modifier.fillMaxSize(),
                        contentPadding = PaddingValues(18.dp),
                        verticalArrangement = Arrangement.spacedBy(8.dp)
                    ) {
                        itemsIndexed(blocks, key = { _, b -> b.id }) { idx, block ->
                            if (block.type == BlockType.NUMBERED) numCount++ else numCount = 0
                            val displayNumber = numCount

                            if (block.type == BlockType.DIVIDER) {
                                Row(
                                    modifier = Modifier
                                        .fillMaxWidth()
                                        .clip(RoundedCornerShape(6.dp))
                                        .background(
                                            if (idx == selectedIdx) FileUpColors.PrimaryIndigo.copy(alpha = 0.08f)
                                            else Color.Transparent
                                        )
                                        .clickable { selectedIdx = idx }
                                        .padding(vertical = 8.dp, horizontal = 4.dp),
                                    verticalAlignment = Alignment.CenterVertically
                                ) {
                                    HorizontalDivider(
                                        modifier = Modifier.weight(1f),
                                        thickness = 1.5.dp,
                                        color = Color(0xFF94A3B8)
                                    )
                                    if (idx == selectedIdx) {
                                        IconButton(
                                            onClick = {
                                                if (blocks.size > 1) {
                                                    blocks = blocks.toMutableList().apply { removeAt(idx) }
                                                    selectedIdx = selectedIdx.coerceAtMost(blocks.lastIndex)
                                                } else {
                                                    blocks = listOf(DocBlock())
                                                }
                                            },
                                            modifier = Modifier.size(26.dp)
                                        ) {
                                            Icon(
                                                Icons.Rounded.Close,
                                                contentDescription = "Remove line",
                                                tint = FileUpColors.PdfRed,
                                                modifier = Modifier.size(16.dp)
                                            )
                                        }
                                    }
                                }
                            } else {
                                val fontSize = block.fontSizePt?.coerceIn(10f, 28f)?.sp ?: when (block.type) {
                                    BlockType.HEADING_1 -> 20.sp
                                    BlockType.HEADING_2 -> 17.sp
                                    BlockType.HEADING_3 -> 15.sp
                                    else -> 14.sp
                                }
                                val isBold = block.bold ||
                                    block.type == BlockType.HEADING_1 ||
                                    block.type == BlockType.HEADING_2 ||
                                    block.type == BlockType.HEADING_3
                                val textAlign = when (block.align) {
                                    TextAlignType.CENTER -> TextAlign.Center
                                    TextAlignType.RIGHT -> TextAlign.End
                                    TextAlignType.LEFT -> TextAlign.Start
                                }
                                val blockColor = block.textColorHex?.let { hex ->
                                    runCatching { Color(android.graphics.Color.parseColor("#$hex")) }.getOrNull()
                                } ?: Color(0xFF0F172A)

                                Row(
                                    modifier = Modifier
                                        .fillMaxWidth()
                                        .clip(RoundedCornerShape(8.dp))
                                        .background(
                                            if (idx == selectedIdx) FileUpColors.PrimaryIndigo.copy(alpha = 0.06f)
                                            else Color.Transparent
                                        )
                                        .padding(horizontal = 6.dp, vertical = 4.dp),
                                    verticalAlignment = Alignment.Top
                                ) {
                                    if (block.type == BlockType.BULLET) {
                                        Text("•  ", fontWeight = FontWeight.Bold, color = Color(0xFF0F172A), fontSize = fontSize)
                                    } else if (block.type == BlockType.NUMBERED) {
                                        Text("$displayNumber.  ", fontWeight = FontWeight.Bold, color = Color(0xFF0F172A), fontSize = fontSize)
                                    }

                                    BasicTextField(
                                        value = block.text,
                                        onValueChange = { newText ->
                                            blocks = blocks.toMutableList().also {
                                                it[idx] = block.copy(text = newText)
                                            }
                                        },
                                        textStyle = TextStyle(
                                            fontSize = fontSize,
                                            fontWeight = if (isBold) FontWeight.Bold else FontWeight.Normal,
                                            fontStyle = if (block.italic) FontStyle.Italic else FontStyle.Normal,
                                            textDecoration = if (block.underline) TextDecoration.Underline else TextDecoration.None,
                                            textAlign = textAlign,
                                            color = blockColor
                                        ),
                                        cursorBrush = SolidColor(FileUpColors.PrimaryIndigo),
                                        modifier = Modifier
                                            .weight(1f)
                                            .onFocusChanged { if (it.isFocused) selectedIdx = idx },
                                        decorationBox = { inner ->
                                            if (block.text.isEmpty()) {
                                                Text(
                                                    "Tap to write...",
                                                    color = Color(0xFF94A3B8),
                                                    fontSize = fontSize
                                                )
                                            }
                                            inner()
                                        }
                                    )
                                    if (idx == selectedIdx && (blocks.size > 1 || block.text.isNotEmpty())) {
                                        IconButton(
                                            onClick = {
                                                if (blocks.size > 1) {
                                                    blocks = blocks.toMutableList().apply { removeAt(idx) }
                                                    selectedIdx = selectedIdx.coerceAtMost(blocks.lastIndex)
                                                } else {
                                                    blocks = listOf(DocBlock())
                                                }
                                            },
                                            modifier = Modifier.size(26.dp)
                                        ) {
                                            Icon(
                                                Icons.Rounded.Close,
                                                contentDescription = "Remove block",
                                                tint = FileUpColors.PdfRed,
                                                modifier = Modifier.size(16.dp)
                                            )
                                        }
                                    }
                                }
                            }
                        }
                    }
                }
            }
        }
    }

    if (showTemplates) {
        ModalBottomSheet(onDismissRequest = { showTemplates = false }) {
            Column(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = 16.dp)
                    .padding(bottom = 24.dp),
                verticalArrangement = Arrangement.spacedBy(10.dp)
            ) {
                Text("Load Format Template", fontWeight = FontWeight.ExtraBold, fontSize = 18.sp)
                Templates.all.forEach { t: DocTemplate ->
                    Surface(
                        shape = RoundedCornerShape(14.dp),
                        tonalElevation = 2.dp,
                        modifier = Modifier
                            .fillMaxWidth()
                            .clickable {
                                showTemplates = false
                                title = t.title.replace(" ", "_")
                                blocks = t.blocks
                                selectedIdx = 0
                            }
                    ) {
                        Column(modifier = Modifier.padding(14.dp)) {
                            Text(t.title, fontWeight = FontWeight.Bold)
                            Text(t.subtitle, fontSize = 12.sp, color = MaterialTheme.colorScheme.onSurface.copy(alpha = 0.65f))
                        }
                    }
                }
            }
        }
    }
}
