package com.fileup.app.ui.theme

import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Typography
import androidx.compose.material3.darkColorScheme
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.sp

object FileUpColors {
    val PrimaryIndigo = Color(0xFF2D3FE8)
    val AccentCyan = Color(0xFF06B6D4)
    val DeepNavy = Color(0xFF0F172A)
    val SurfaceLight = Color(0xFFF8FAFC)
    val SurfaceDark = Color(0xFF0B1120)
    val CardDark = Color(0xFF1E293B)

    val PdfRed = Color(0xFFEF4444)
    val WordBlue = Color(0xFF2563EB)
    val ScanEmerald = Color(0xFF10B981)
    val ToolAmber = Color(0xFFF59E0B)
}

private val LightColors = lightColorScheme(
    primary = FileUpColors.PrimaryIndigo,
    secondary = FileUpColors.AccentCyan,
    background = FileUpColors.SurfaceLight,
    surface = Color.White,
    surfaceVariant = Color(0xFFE2E8F0),
    onPrimary = Color.White,
    onBackground = FileUpColors.DeepNavy,
    onSurface = FileUpColors.DeepNavy
)

private val DarkColors = darkColorScheme(
    primary = Color(0xFF6366F1),
    secondary = FileUpColors.AccentCyan,
    background = FileUpColors.SurfaceDark,
    surface = FileUpColors.CardDark,
    surfaceVariant = Color(0xFF334155),
    onPrimary = Color.White,
    onBackground = Color.White,
    onSurface = Color.White
)

private val AppTypography = Typography(
    titleLarge = TextStyle(fontWeight = FontWeight.Bold, fontSize = 20.sp),
    titleMedium = TextStyle(fontWeight = FontWeight.Bold, fontSize = 16.sp),
    bodyMedium = TextStyle(fontSize = 14.sp, lineHeight = 20.sp),
    labelMedium = TextStyle(fontWeight = FontWeight.SemiBold, fontSize = 12.sp)
)

@Composable
fun FileUpTheme(
    darkTheme: Boolean,
    content: @Composable () -> Unit
) {
    MaterialTheme(
        colorScheme = if (darkTheme) DarkColors else LightColors,
        typography = AppTypography,
        content = content
    )
}
