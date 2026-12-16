package com.fileup.app

import android.graphics.BitmapFactory
import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.BackHandler
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import com.fileup.app.engine.DocxEngine
import com.fileup.app.engine.PdfEngine
import com.fileup.app.engine.StorageEngine
import com.fileup.app.model.DocFileItem
import com.fileup.app.model.DocType
import com.fileup.app.model.RichDocument
import com.fileup.app.ui.screens.*
import com.fileup.app.ui.theme.FileUpTheme
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext
import java.io.File

private sealed interface ScreenRoute {
    data object Home : ScreenRoute
    data class WordStudio(val doc: RichDocument) : ScreenRoute
    data class PdfStudio(val file: File) : ScreenRoute
    data object Scanner : ScreenRoute
    data object Tools : ScreenRoute
}

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        enableEdgeToEdge()
        setContent {
            var isDark by remember { mutableStateOf(false) }
            FileUpTheme(darkTheme = isDark) {
                FileUpRoot(
                    isDark = isDark,
                    onToggleTheme = { isDark = !isDark }
                )
            }
        }
    }
}

@Composable
private fun FileUpRoot(
    isDark: Boolean,
    onToggleTheme: () -> Unit
) {
    val context = LocalContext.current
    val scope = rememberCoroutineScope()
    val snackbar = remember { SnackbarHostState() }

    var route by remember { mutableStateOf<ScreenRoute>(ScreenRoute.Home) }
    var files by remember { mutableStateOf<List<DocFileItem>>(emptyList()) }
    var busy by remember { mutableStateOf(false) }

    var splitCandidate by remember { mutableStateOf<Pair<File, Int>?>(null) }
    var splitRangeInput by remember { mutableStateOf("1") }

    fun refreshFiles() {
        scope.launch {
            files = withContext(Dispatchers.IO) { StorageEngine.listFiles(context) }
        }
    }

    LaunchedEffect(Unit) { refreshFiles() }

    BackHandler(enabled = route !is ScreenRoute.Home) {
        route = ScreenRoute.Home
    }

    val pdfOpenLauncher = rememberLauncherForActivityResult(
        ActivityResultContracts.OpenDocument()
    ) { uri ->
        if (uri == null) return@rememberLauncherForActivityResult
        scope.launch {
            busy = true
            val temp = withContext(Dispatchers.IO) {
                StorageEngine.copyUriToTempFile(context, uri, "Document.pdf")
            }
            busy = false
            route = ScreenRoute.PdfStudio(temp)
        }
    }

    val wordOpenLauncher = rememberLauncherForActivityResult(
        ActivityResultContracts.OpenDocument()
    ) { uri ->
        if (uri == null) return@rememberLauncherForActivityResult
        scope.launch {
            busy = true
            val doc = withContext(Dispatchers.IO) {
                val temp = StorageEngine.copyUriToTempFile(context, uri, "Document.docx")
                DocxEngine.readDocx(temp)
            }
            busy = false
            route = ScreenRoute.WordStudio(doc)
        }
    }

    val pdfToWordLauncher = rememberLauncherForActivityResult(
        ActivityResultContracts.OpenDocument()
    ) { uri ->
        if (uri == null) return@rememberLauncherForActivityResult
        scope.launch {
            busy = true
            val out = withContext(Dispatchers.IO) {
                val temp = StorageEngine.copyUriToTempFile(context, uri, "Input.pdf")
                val dst = StorageEngine.createWorkspaceFile(context, "${temp.nameWithoutExtension}.docx")
                PdfEngine.pdfToDocx(temp, dst)
                StorageEngine.copyToPublicDownloads(context, dst)
                dst
            }
            busy = false
            refreshFiles()
            snackbar.showSnackbar("Converted to ${out.name}")
        }
    }

    val wordToPdfLauncher = rememberLauncherForActivityResult(
        ActivityResultContracts.OpenDocument()
    ) { uri ->
        if (uri == null) return@rememberLauncherForActivityResult
        scope.launch {
            busy = true
            val out = withContext(Dispatchers.IO) {
                val temp = StorageEngine.copyUriToTempFile(context, uri, "Input.docx")
                val dst = StorageEngine.createWorkspaceFile(context, "${temp.nameWithoutExtension}.pdf")
                PdfEngine.docxToPdf(temp, dst)
                StorageEngine.copyToPublicDownloads(context, dst)
                dst
            }
            busy = false
            refreshFiles()
            route = ScreenRoute.PdfStudio(out)
        }
    }

    val mergePdfsLauncher = rememberLauncherForActivityResult(
        ActivityResultContracts.OpenMultipleDocuments()
    ) { uris ->
        if (uris.size < 2) {
            scope.launch { snackbar.showSnackbar("Select at least 2 PDF files to merge") }
            return@rememberLauncherForActivityResult
        }
        scope.launch {
            busy = true
            val out = withContext(Dispatchers.IO) {
                val tempFiles = uris.mapIndexed { i, u ->
                    StorageEngine.copyUriToTempFile(context, u, "Merge_$i.pdf")
                }
                val dst = StorageEngine.createWorkspaceFile(context, "Merged_${System.currentTimeMillis() / 1000}.pdf")
                PdfEngine.mergePdfs(tempFiles, dst)
                StorageEngine.copyToPublicDownloads(context, dst)
                dst
            }
            busy = false
            refreshFiles()
            route = ScreenRoute.PdfStudio(out)
        }
    }

    val splitPdfLauncher = rememberLauncherForActivityResult(
        ActivityResultContracts.OpenDocument()
    ) { uri ->
        if (uri == null) return@rememberLauncherForActivityResult
        scope.launch {
            busy = true
            val pair = withContext(Dispatchers.IO) {
                val temp = StorageEngine.copyUriToTempFile(context, uri, "Split.pdf")
                temp to PdfEngine.getPageCount(temp)
            }
            busy = false
            splitRangeInput = "1"
            splitCandidate = pair
        }
    }

    Scaffold(
        snackbarHost = { SnackbarHost(snackbar) }
    ) { innerPadding ->
        Box(
            modifier = Modifier
                .fillMaxSize()
                .padding(innerPadding)
        ) {
            when (val r = route) {
                is ScreenRoute.Home -> HomeScreen(
                    files = files,
                    isDark = isDark,
                    onToggleTheme = onToggleTheme,
                    onNewFromTemplate = { t ->
                        route = ScreenRoute.WordStudio(
                            RichDocument(t.title.replace(" ", "_"), t.blocks)
                        )
                    },
                    onOpenScanner = { route = ScreenRoute.Scanner },
                    onPickPdf = { pdfOpenLauncher.launch(arrayOf("application/pdf")) },
                    onPickWord = {
                        wordOpenLauncher.launch(
                            arrayOf(
                                "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
                                "application/msword"
                            )
                        )
                    },
                    onOpenTools = { route = ScreenRoute.Tools },
                    onLoadSamplePdf = {
                        scope.launch {
                            busy = true
                            val f = withContext(Dispatchers.IO) { StorageEngine.generateSamplePdf(context) }
                            busy = false
                            refreshFiles()
                            route = ScreenRoute.PdfStudio(f)
                        }
                    },
                    onLoadSampleWord = {
                        scope.launch {
                            busy = true
                            val doc = withContext(Dispatchers.IO) {
                                val f = StorageEngine.generateSampleDocx(context)
                                DocxEngine.readDocx(f)
                            }
                            busy = false
                            refreshFiles()
                            route = ScreenRoute.WordStudio(doc)
                        }
                    },
                    onOpenFile = { item ->
                        if (item.type == DocType.PDF) {
                            route = ScreenRoute.PdfStudio(item.file)
                        } else if (item.type == DocType.DOCX) {
                            scope.launch {
                                busy = true
                                val doc = withContext(Dispatchers.IO) { DocxEngine.readDocx(item.file) }
                                busy = false
                                route = ScreenRoute.WordStudio(doc)
                            }
                        } else {
                            StorageEngine.shareFile(context, item.file)
                        }
                    },
                    onConvertFile = { item ->
                        scope.launch {
                            busy = true
                            val outName = withContext(Dispatchers.IO) {
                                if (item.type == DocType.PDF) {
                                    val dst = StorageEngine.createWorkspaceFile(context, "${item.file.nameWithoutExtension}.docx")
                                    PdfEngine.pdfToDocx(item.file, dst)
                                    dst.name
                                } else {
                                    val dst = StorageEngine.createWorkspaceFile(context, "${item.file.nameWithoutExtension}.pdf")
                                    PdfEngine.docxToPdf(item.file, dst)
                                    dst.name
                                }
                            }
                            busy = false
                            refreshFiles()
                            snackbar.showSnackbar("Converted to $outName")
                        }
                    },
                    onDownloadFile = { item ->
                        scope.launch {
                            val loc = withContext(Dispatchers.IO) {
                                StorageEngine.copyToPublicDownloads(context, item.file)
                            }
                            snackbar.showSnackbar("Saved to $loc")
                        }
                    },
                    onShareFile = { item -> StorageEngine.shareFile(context, item.file) },
                    onDeleteFile = { item ->
                        scope.launch {
                            withContext(Dispatchers.IO) { item.file.delete() }
                            refreshFiles()
                        }
                    }
                )

                is ScreenRoute.WordStudio -> WordStudioScreen(
                    initialDoc = r.doc,
                    onBack = { route = ScreenRoute.Home },
                    onSaveDocx = { doc, shareAfter ->
                        scope.launch {
                            busy = true
                            val out = withContext(Dispatchers.IO) {
                                val file = StorageEngine.createWorkspaceFile(context, "${doc.title}.docx")
                                DocxEngine.writeDocx(doc, file)
                                StorageEngine.copyToPublicDownloads(context, file)
                                file
                            }
                            busy = false
                            refreshFiles()
                            if (shareAfter) StorageEngine.shareFile(context, out)
                            else snackbar.showSnackbar("Saved ${out.name}")
                        }
                    },
                    onSavePdf = { doc, shareAfter ->
                        scope.launch {
                            busy = true
                            val out = withContext(Dispatchers.IO) {
                                val file = StorageEngine.createWorkspaceFile(context, "${doc.title}.pdf")
                                PdfEngine.richDocToPdf(doc, file)
                                StorageEngine.copyToPublicDownloads(context, file)
                                file
                            }
                            busy = false
                            refreshFiles()
                            if (shareAfter) StorageEngine.shareFile(context, out)
                            else route = ScreenRoute.PdfStudio(out)
                        }
                    }
                )

                is ScreenRoute.PdfStudio -> PdfStudioScreen(
                    pdfFile = r.file,
                    onBack = { route = ScreenRoute.Home },
                    onEditInWordStudio = { file ->
                        scope.launch {
                            busy = true
                            val doc = withContext(Dispatchers.IO) { PdfEngine.pdfToRichDoc(file) }
                            busy = false
                            route = ScreenRoute.WordStudio(doc)
                        }
                    },
                    onConvertToWord = { file ->
                        scope.launch {
                            busy = true
                            val out = withContext(Dispatchers.IO) {
                                val dst = StorageEngine.createWorkspaceFile(context, "${file.nameWithoutExtension}.docx")
                                PdfEngine.pdfToDocx(file, dst)
                                StorageEngine.copyToPublicDownloads(context, dst)
                                dst
                            }
                            busy = false
                            refreshFiles()
                            snackbar.showSnackbar("Saved ${out.name}")
                        }
                    },
                    onShare = { file -> StorageEngine.shareFile(context, file) },
                    onApplyAnnotation = { file, pageIdx, note, watermark, sigBmp ->
                        scope.launch {
                            busy = true
                            val out = withContext(Dispatchers.IO) {
                                val dst = StorageEngine.createWorkspaceFile(
                                    context,
                                    "${file.nameWithoutExtension}_signed.pdf"
                                )
                                PdfEngine.annotatePdf(file, pageIdx, note, watermark, sigBmp, dst)
                                StorageEngine.copyToPublicDownloads(context, dst)
                                dst
                            }
                            busy = false
                            refreshFiles()
                            route = ScreenRoute.PdfStudio(out)
                            snackbar.showSnackbar("Saved annotated PDF: ${out.name}")
                        }
                    }
                )

                is ScreenRoute.Scanner -> ScannerScreen(
                    onBack = { route = ScreenRoute.Home },
                    onScannedPdfReady = { tempPdf ->
                        scope.launch {
                            busy = true
                            val out = withContext(Dispatchers.IO) {
                                val dst = StorageEngine.createWorkspaceFile(context, tempPdf.name)
                                tempPdf.copyTo(dst, overwrite = true)
                                StorageEngine.copyToPublicDownloads(context, dst)
                                dst
                            }
                            busy = false
                            refreshFiles()
                            route = ScreenRoute.PdfStudio(out)
                        }
                    },
                    onImagesPickedForPdf = { uris ->
                        scope.launch {
                            busy = true
                            val out = withContext(Dispatchers.IO) {
                                val bitmaps = uris.mapNotNull { u ->
                                    context.contentResolver.openInputStream(u)?.use {
                                        BitmapFactory.decodeStream(it)
                                    }
                                }
                                val dst = StorageEngine.createWorkspaceFile(
                                    context,
                                    "Scan_${System.currentTimeMillis() / 1000}.pdf"
                                )
                                PdfEngine.imagesToPdf(bitmaps, dst)
                                StorageEngine.copyToPublicDownloads(context, dst)
                                dst
                            }
                            busy = false
                            refreshFiles()
                            route = ScreenRoute.PdfStudio(out)
                        }
                    },
                    onError = { msg ->
                        scope.launch { snackbar.showSnackbar(msg) }
                    }
                )

                is ScreenRoute.Tools -> ToolsScreen(
                    onBack = { route = ScreenRoute.Home },
                    onPdfToWord = { pdfToWordLauncher.launch(arrayOf("application/pdf")) },
                    onWordToPdf = {
                        wordToPdfLauncher.launch(
                            arrayOf("application/vnd.openxmlformats-officedocument.wordprocessingml.document")
                        )
                    },
                    onEditWord = {
                        wordOpenLauncher.launch(
                            arrayOf("application/vnd.openxmlformats-officedocument.wordprocessingml.document")
                        )
                    },
                    onMergePdfs = { mergePdfsLauncher.launch(arrayOf("application/pdf")) },
                    onSplitPdf = { splitPdfLauncher.launch(arrayOf("application/pdf")) }
                )
            }

            if (busy) {
                LinearProgressIndicator(
                    modifier = Modifier
                        .fillMaxWidth()
                        .align(Alignment.TopCenter)
                )
            }
        }
    }

    splitCandidate?.let { (file, total) ->
        AlertDialog(
            onDismissRequest = { splitCandidate = null },
            title = { Text("Split PDF ($total pages)") },
            text = {
                OutlinedTextField(
                    value = splitRangeInput,
                    onValueChange = { splitRangeInput = it },
                    label = { Text("Pages (e.g. 1, 2-4)") },
                    singleLine = true
                )
            },
            confirmButton = {
                Button(onClick = {
                    val pages = parsePageRanges(splitRangeInput, total)
                    splitCandidate = null
                    if (pages.isNotEmpty()) {
                        scope.launch {
                            busy = true
                            val out = withContext(Dispatchers.IO) {
                                val dst = StorageEngine.createWorkspaceFile(
                                    context,
                                    "${file.nameWithoutExtension}_pages.pdf"
                                )
                                PdfEngine.splitPdf(file, pages, dst)
                                StorageEngine.copyToPublicDownloads(context, dst)
                                dst
                            }
                            busy = false
                            refreshFiles()
                            route = ScreenRoute.PdfStudio(out)
                        }
                    }
                }) {
                    Text("Extract")
                }
            },
            dismissButton = {
                TextButton(onClick = { splitCandidate = null }) { Text("Cancel") }
            }
        )
    }
}

private fun parsePageRanges(input: String, maxPage: Int): List<Int> {
    val result = mutableListOf<Int>()
    for (part in input.split(",")) {
        val t = part.trim()
        if ("-" in t) {
            val bounds = t.split("-")
            if (bounds.size == 2) {
                val start = bounds[0].trim().toIntOrNull()
                val end = bounds[1].trim().toIntOrNull()
                if (start != null && end != null) {
                    for (p in start..end) {
                        if (p in 1..maxPage && p !in result) result.add(p)
                    }
                }
            }
        } else {
            val single = t.toIntOrNull()
            if (single != null && single in 1..maxPage && single !in result) {
                result.add(single)
            }
        }
    }
    return result
}
