package com.fileup.app.engine

import android.content.ContentValues
import android.content.Context
import android.content.Intent
import android.net.Uri
import android.os.Build
import android.os.Environment
import android.provider.MediaStore
import androidx.core.content.FileProvider
import com.fileup.app.data.Templates
import com.fileup.app.model.DocFileItem
import com.fileup.app.model.RichDocument
import java.io.File

object StorageEngine {

    fun getWorkspaceDir(context: Context): File {
        val dir = File(context.filesDir, "FileUp")
        if (!dir.exists()) dir.mkdirs()
        return dir
    }

    fun listFiles(context: Context): List<DocFileItem> {
        val dir = getWorkspaceDir(context)
        return dir.listFiles()
            ?.filter { it.isFile }
            ?.map {
                DocFileItem(
                    file = it,
                    name = it.name,
                    type = DocFileItem.detectType(it.name),
                    sizeBytes = it.length(),
                    modifiedAt = it.lastModified()
                )
            }
            ?.sortedByDescending { it.modifiedAt }
            ?: emptyList()
    }

    fun createWorkspaceFile(context: Context, fileName: String): File {
        val sanitized = fileName.replace(Regex("[\\\\/:*?\"<>|]"), "_")
        return File(getWorkspaceDir(context), sanitized)
    }

    fun copyToPublicDownloads(context: Context, sourceFile: File): String {
        val mime = when {
            sourceFile.name.endsWith(".pdf", true) -> "application/pdf"
            sourceFile.name.endsWith(".docx", true) ->
                "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
            else -> "application/octet-stream"
        }

        return try {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
                val values = ContentValues().apply {
                    put(MediaStore.Downloads.DISPLAY_NAME, sourceFile.name)
                    put(MediaStore.Downloads.MIME_TYPE, mime)
                    put(MediaStore.Downloads.RELATIVE_PATH, "${Environment.DIRECTORY_DOWNLOADS}/FileUp")
                }
                val resolver = context.contentResolver
                val uri = resolver.insert(MediaStore.Downloads.EXTERNAL_CONTENT_URI, values)
                if (uri != null) {
                    resolver.openOutputStream(uri)?.use { out ->
                        sourceFile.inputStream().use { it.copyTo(out) }
                    }
                    return "Downloads/FileUp/${sourceFile.name}"
                }
            }
            val dlDir = File(
                Environment.getExternalStoragePublicDirectory(Environment.DIRECTORY_DOWNLOADS),
                "FileUp"
            )
            if (!dlDir.exists()) dlDir.mkdirs()
            val dst = File(dlDir, sourceFile.name)
            sourceFile.copyTo(dst, overwrite = true)
            dst.absolutePath
        } catch (_: Exception) {
            sourceFile.absolutePath
        }
    }

    fun shareFile(context: Context, file: File) {
        val uri = FileProvider.getUriForFile(
            context,
            "${context.packageName}.fileprovider",
            file
        )
        val mime = when {
            file.name.endsWith(".pdf", true) -> "application/pdf"
            file.name.endsWith(".docx", true) ->
                "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
            else -> "*/*"
        }
        val intent = Intent(Intent.ACTION_SEND).apply {
            type = mime
            putExtra(Intent.EXTRA_STREAM, uri)
            putExtra(Intent.EXTRA_TEXT, "Shared via FileUp")
            addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION)
        }
        context.startActivity(Intent.createChooser(intent, "Share ${file.name}"))
    }

    fun copyUriToTempFile(context: Context, uri: Uri, fallbackName: String): File {
        val name = queryFileName(context, uri) ?: fallbackName
        val temp = File(context.cacheDir, name)
        context.contentResolver.openInputStream(uri)?.use { input ->
            temp.outputStream().use { output -> input.copyTo(output) }
        }
        return temp
    }

    private fun queryFileName(context: Context, uri: Uri): String? {
        context.contentResolver.query(uri, null, null, null, null)?.use { cursor ->
            val idx = cursor.getColumnIndex(android.provider.OpenableColumns.DISPLAY_NAME)
            if (idx >= 0 && cursor.moveToFirst()) {
                return cursor.getString(idx)
            }
        }
        return null
    }

    fun generateSamplePdf(context: Context): File {
        val sample = Templates.all.first()
        val file = createWorkspaceFile(context, "Sample_Exam_Paper.pdf")
        PdfEngine.richDocToPdf(RichDocument(sample.title, sample.blocks), file)
        return file
    }

    fun generateSampleDocx(context: Context): File {
        val sample = Templates.all.first()
        val file = createWorkspaceFile(context, "Sample_Exam_Paper.docx")
        DocxEngine.writeDocx(RichDocument(sample.title, sample.blocks), file)
        return file
    }
}
