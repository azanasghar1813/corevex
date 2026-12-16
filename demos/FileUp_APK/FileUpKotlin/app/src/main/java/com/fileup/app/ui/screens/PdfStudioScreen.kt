package com.fileup.app.ui.screens

import android.graphics.Bitmap
import android.graphics.Canvas as AndroidCanvas
import android.graphics.Paint as AndroidPaint
import android.graphics.Path as AndroidPath
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.gestures.detectDragGestures
import androidx.compose.foundation.gestures.rememberTransformableState
import androidx.compose.foundation.gestures.transformable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.pager.HorizontalPager
import androidx.compose.foundation.pager.rememberPagerState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.rounded.ArrowBack
import androidx.compose.material.icons.rounded.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.asImageBitmap
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.layout.onSizeChanged
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.IntSize
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.fileup.app.engine.PdfEngine
import com.fileup.app.ui.theme.FileUpColors
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import java.io.File

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun PdfStudioScreen(
    pdfFile: File,
    onBack: () -> Unit,
    onEditInWordStudio: (File) -> Unit,
    onConvertToWord: (File) -> Unit,
    onShare: (File) -> Unit,
    onApplyAnnotation: (File, Int, String?, String?, Bitmap?) -> Unit
) {
    var pageCount by remember(pdfFile) { mutableIntStateOf(0) }
    var refreshKey by remember { mutableIntStateOf(0) }
    var showAnnotateSheet by remember { mutableStateOf(false) }

    LaunchedEffect(pdfFile, refreshKey) {
        pageCount = withContext(Dispatchers.IO) {
            runCatching { PdfEngine.getPageCount(pdfFile) }.getOrDefault(0)
        }
    }

    val pagerState = rememberPagerState(pageCount = { pageCount.coerceAtLeast(1) })

    Scaffold(
        topBar = {
            TopAppBar(
                navigationIcon = {
                    IconButton(onClick = onBack) {
                        Icon(Icons.AutoMirrored.Rounded.ArrowBack, contentDescription = "Back")
                    }
                },
                title = {
                    Text(pdfFile.name, maxLines = 1, overflow = TextOverflow.Ellipsis, fontWeight = FontWeight.Bold)
                },
                actions = {
                    IconButton(onClick = { onEditInWordStudio(pdfFile) }) {
                        Icon(Icons.Rounded.EditNote, contentDescription = "Edit in Word Studio")
                    }
                    IconButton(onClick = { onShare(pdfFile) }) {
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
                        .padding(horizontal = 12.dp, vertical = 10.dp),
                    horizontalArrangement = Arrangement.spacedBy(10.dp)
                ) {
                    OutlinedButton(
                        onClick = { showAnnotateSheet = true },
                        modifier = Modifier.weight(1f),
                        shape = RoundedCornerShape(12.dp)
                    ) {
                        Icon(Icons.Rounded.Draw, contentDescription = null)
                        Spacer(Modifier.width(6.dp))
                        Text("Sign / Edit")
                    }
                    Button(
                        onClick = { onConvertToWord(pdfFile) },
                        modifier = Modifier.weight(1f),
                        shape = RoundedCornerShape(12.dp),
                        colors = ButtonDefaults.buttonColors(containerColor = FileUpColors.PrimaryIndigo)
                    ) {
                        Icon(Icons.Rounded.Description, contentDescription = null)
                        Spacer(Modifier.width(6.dp))
                        Text("PDF → Word")
                    }
                }
            }
        }
    ) { padding ->
        if (pageCount == 0) {
            Box(
                modifier = Modifier
                    .fillMaxSize()
                    .padding(padding),
                contentAlignment = Alignment.Center
            ) {
                CircularProgressIndicator()
            }
        } else {
            Column(
                modifier = Modifier
                    .fillMaxSize()
                    .padding(padding)
            ) {
                HorizontalPager(
                    state = pagerState,
                    modifier = Modifier.weight(1f)
                ) { pageIndex ->
                    LazyPdfPage(pdfFile = pdfFile, pageIndex = pageIndex, refreshKey = refreshKey)
                }
                Text(
                    text = "Page ${pagerState.currentPage + 1} of $pageCount",
                    fontWeight = FontWeight.SemiBold,
                    modifier = Modifier
                        .align(Alignment.CenterHorizontally)
                        .padding(vertical = 8.dp)
                )
            }
        }
    }

    if (showAnnotateSheet) {
        AnnotateSheet(
            pageNumber = pagerState.currentPage + 1,
            onDismiss = { showAnnotateSheet = false },
            onApply = { note, watermark, sigBmp ->
                showAnnotateSheet = false
                onApplyAnnotation(pdfFile, pagerState.currentPage, note, watermark, sigBmp)
                refreshKey++
            }
        )
    }
}

@Composable
private fun LazyPdfPage(pdfFile: File, pageIndex: Int, refreshKey: Int) {
    var bitmap by remember(pdfFile, pageIndex, refreshKey) { mutableStateOf<Bitmap?>(null) }
    var scale by remember { mutableFloatStateOf(1f) }
    var offset by remember { mutableStateOf(Offset.Zero) }
    val transformState = rememberTransformableState { zoomChange, panChange, _ ->
        scale = (scale * zoomChange).coerceIn(1f, 4f)
        offset = if (scale > 1f) offset + panChange else Offset.Zero
    }

    LaunchedEffect(pdfFile, pageIndex, refreshKey) {
        bitmap = withContext(Dispatchers.IO) {
            PdfEngine.renderPage(pdfFile, pageIndex, targetWidth = 1080)
        }
    }

    Box(
        modifier = Modifier
            .fillMaxSize()
            .padding(12.dp)
            .transformable(state = transformState),
        contentAlignment = Alignment.Center
    ) {
        val bmp = bitmap
        if (bmp == null) {
            CircularProgressIndicator()
        } else {
            Surface(
                shape = RoundedCornerShape(10.dp),
                shadowElevation = 4.dp,
                color = Color.White,
                modifier = Modifier.graphicsLayer(
                    scaleX = scale,
                    scaleY = scale,
                    translationX = offset.x,
                    translationY = offset.y
                )
            ) {
                Image(
                    bitmap = bmp.asImageBitmap(),
                    contentDescription = "PDF Page ${pageIndex + 1}",
                    contentScale = ContentScale.Fit,
                    modifier = Modifier.fillMaxSize()
                )
            }
        }
    }
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
private fun AnnotateSheet(
    pageNumber: Int,
    onDismiss: () -> Unit,
    onApply: (String?, String?, Bitmap?) -> Unit
) {
    var note by remember { mutableStateOf("") }
    var watermark by remember { mutableStateOf("") }
    val strokes = remember { mutableStateListOf<List<Offset>>() }
    var currentStroke by remember { mutableStateOf<List<Offset>>(emptyList()) }
    var padSize by remember { mutableStateOf(IntSize(600, 300)) }

    ModalBottomSheet(onDismissRequest = onDismiss) {
        Column(
            modifier = Modifier
                .fillMaxWidth()
                .padding(horizontal = 18.dp)
                .padding(bottom = 24.dp),
            verticalArrangement = Arrangement.spacedBy(12.dp)
        ) {
            Text("Sign & Annotate Page $pageNumber", fontWeight = FontWeight.ExtraBold, fontSize = 18.sp)
            OutlinedTextField(
                value = note,
                onValueChange = { note = it },
                label = { Text("Text Note (optional)") },
                placeholder = { Text("e.g. Approved by Principal") },
                singleLine = true,
                modifier = Modifier.fillMaxWidth()
            )
            OutlinedTextField(
                value = watermark,
                onValueChange = { watermark = it },
                label = { Text("Watermark (optional)") },
                placeholder = { Text("e.g. CONFIDENTIAL") },
                singleLine = true,
                modifier = Modifier.fillMaxWidth()
            )
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Text("Draw Signature (optional)", fontWeight = FontWeight.SemiBold)
                TextButton(onClick = { strokes.clear() }) { Text("Clear") }
            }
            Box(
                modifier = Modifier
                    .fillMaxWidth()
                    .height(130.dp)
                    .clip(RoundedCornerShape(12.dp))
                    .background(Color(0xFFF1F5F9))
                    .border(1.dp, Color(0xFFCBD5E1), RoundedCornerShape(12.dp))
                    .onSizeChanged { padSize = it }
                    .pointerInput(Unit) {
                        detectDragGestures(
                            onDragStart = { start -> currentStroke = listOf(start) },
                            onDrag = { change, _ ->
                                change.consume()
                                currentStroke = currentStroke + change.position
                            },
                            onDragEnd = {
                                if (currentStroke.isNotEmpty()) strokes.add(currentStroke)
                                currentStroke = emptyList()
                            }
                        )
                    }
            ) {
                Canvas(modifier = Modifier.fillMaxSize()) {
                    val all = strokes + listOf(currentStroke)
                    all.forEach { pts ->
                        if (pts.size >= 2) {
                            val p = Path().apply {
                                moveTo(pts.first().x, pts.first().y)
                                for (i in 1 until pts.size) lineTo(pts[i].x, pts[i].y)
                            }
                            drawPath(p, color = Color(0xFF0F172A), style = Stroke(width = 5f, cap = StrokeCap.Round))
                        }
                    }
                }
            }
            Button(
                onClick = {
                    val sigBitmap = if (strokes.isEmpty()) null else renderStrokesToBitmap(strokes, padSize)
                    onApply(note.takeIf { it.isNotBlank() }, watermark.takeIf { it.isNotBlank() }, sigBitmap)
                },
                modifier = Modifier.fillMaxWidth(),
                shape = RoundedCornerShape(12.dp),
                colors = ButtonDefaults.buttonColors(containerColor = FileUpColors.PrimaryIndigo)
            ) {
                Icon(Icons.Rounded.Check, contentDescription = null)
                Spacer(Modifier.width(6.dp))
                Text("Apply & Save New PDF")
            }
        }
    }
}

private fun renderStrokesToBitmap(strokes: List<List<Offset>>, size: IntSize): Bitmap {
    val w = size.width.coerceAtLeast(200)
    val h = size.height.coerceAtLeast(100)
    val bmp = Bitmap.createBitmap(w, h, Bitmap.Config.ARGB_8888)
    val canvas = AndroidCanvas(bmp)
    val paint = AndroidPaint(AndroidPaint.ANTI_ALIAS_FLAG).apply {
        color = android.graphics.Color.rgb(15, 23, 42)
        strokeWidth = 5f
        style = AndroidPaint.Style.STROKE
        strokeCap = AndroidPaint.Cap.ROUND
    }
    strokes.forEach { pts ->
        if (pts.size >= 2) {
            val path = AndroidPath().apply {
                moveTo(pts.first().x, pts.first().y)
                for (i in 1 until pts.size) lineTo(pts[i].x, pts[i].y)
            }
            canvas.drawPath(path, paint)
        }
    }
    return bmp
}
