package com.fileup.app.ui.screens

import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.rounded.ArrowBack
import androidx.compose.material.icons.rounded.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.fileup.app.ui.theme.FileUpColors

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun ToolsScreen(
    onBack: () -> Unit,
    onPdfToWord: () -> Unit,
    onWordToPdf: () -> Unit,
    onEditWord: () -> Unit,
    onMergePdfs: () -> Unit,
    onSplitPdf: () -> Unit
) {
    Scaffold(
        topBar = {
            TopAppBar(
                navigationIcon = {
                    IconButton(onClick = onBack) {
                        Icon(Icons.AutoMirrored.Rounded.ArrowBack, contentDescription = "Back")
                    }
                },
                title = { Text("Convert & PDF Tools", fontWeight = FontWeight.Bold) }
            )
        }
    ) { padding ->
        LazyColumn(
            modifier = Modifier
                .fillMaxSize()
                .padding(padding),
            contentPadding = PaddingValues(16.dp),
            verticalArrangement = Arrangement.spacedBy(12.dp)
        ) {
            item {
                ToolCard(
                    icon = Icons.Rounded.Transform,
                    color = FileUpColors.PdfRed,
                    title = "PDF → Word (.docx)",
                    subtitle = "Extract text from any PDF into an editable Microsoft Word document.",
                    onClick = onPdfToWord
                )
            }
            item {
                ToolCard(
                    icon = Icons.Rounded.PictureAsPdf,
                    color = FileUpColors.WordBlue,
                    title = "Word (.docx) → PDF",
                    subtitle = "Convert Word documents into clean, share-ready A4 PDFs.",
                    onClick = onWordToPdf
                )
            }
            item {
                ToolCard(
                    icon = Icons.Rounded.EditNote,
                    color = FileUpColors.PrimaryIndigo,
                    title = "Open & Edit Word (.docx)",
                    subtitle = "Load any .docx file into Word Studio, edit formatting, and export.",
                    onClick = onEditWord
                )
            }
            item {
                ToolCard(
                    icon = Icons.Rounded.CallMerge,
                    color = FileUpColors.ScanEmerald,
                    title = "Merge Multiple PDFs",
                    subtitle = "Combine 2 or more PDF files into a single document.",
                    onClick = onMergePdfs
                )
            }
            item {
                ToolCard(
                    icon = Icons.Rounded.ContentCut,
                    color = FileUpColors.ToolAmber,
                    title = "Split / Extract PDF Pages",
                    subtitle = "Pick specific page numbers or ranges to create a new PDF.",
                    onClick = onSplitPdf
                )
            }
        }
    }
}

@Composable
private fun ToolCard(
    icon: ImageVector,
    color: Color,
    title: String,
    subtitle: String,
    onClick: () -> Unit
) {
    Surface(
        shape = RoundedCornerShape(18.dp),
        tonalElevation = 2.dp,
        modifier = Modifier
            .fillMaxWidth()
            .clip(RoundedCornerShape(18.dp))
            .clickable(onClick = onClick)
    ) {
        Row(
            modifier = Modifier.padding(16.dp),
            verticalAlignment = Alignment.CenterVertically
        ) {
            Box(
                modifier = Modifier
                    .size(50.dp)
                    .clip(RoundedCornerShape(14.dp))
                    .background(color.copy(alpha = 0.14f)),
                contentAlignment = Alignment.Center
            ) {
                Icon(icon, contentDescription = null, tint = color, modifier = Modifier.size(26.dp))
            }
            Spacer(Modifier.width(14.dp))
            Column(modifier = Modifier.weight(1f)) {
                Text(title, fontWeight = FontWeight.Bold, fontSize = 15.5.sp)
                Spacer(Modifier.height(2.dp))
                Text(
                    subtitle,
                    fontSize = 12.5.sp,
                    color = MaterialTheme.colorScheme.onSurface.copy(alpha = 0.68f)
                )
            }
            Icon(Icons.Rounded.ChevronRight, contentDescription = null)
        }
    }
}
