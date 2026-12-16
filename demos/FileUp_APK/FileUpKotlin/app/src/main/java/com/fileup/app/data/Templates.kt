package com.fileup.app.data

import com.fileup.app.model.BlockType
import com.fileup.app.model.DocBlock
import com.fileup.app.model.DocTemplate
import com.fileup.app.model.TextAlignType

object Templates {
    val all: List<DocTemplate> = listOf(
        DocTemplate(
            id = "exam_paper",
            title = "Exam / Question Paper",
            subtitle = "College Header, Marks, Time, MCQs, Short & Long Questions",
            category = "Academic",
            blocks = listOf(
                DocBlock(
                    text = "BRIGHT FUTURE MODEL COLLEGE",
                    type = BlockType.HEADING_1,
                    bold = true,
                    align = TextAlignType.CENTER
                ),
                DocBlock(
                    text = "Annual Examination 2026 — Computer Science (Class 10)",
                    type = BlockType.HEADING_2,
                    bold = true,
                    align = TextAlignType.CENTER
                ),
                DocBlock(
                    text = "Time Allowed: 2 Hours 30 Minutes        Total Marks: 75",
                    type = BlockType.PARAGRAPH,
                    bold = true,
                    align = TextAlignType.CENTER
                ),
                DocBlock(type = BlockType.DIVIDER),
                DocBlock(
                    text = "SECTION A — Multiple Choice Questions (15 Marks)",
                    type = BlockType.HEADING_3,
                    bold = true
                ),
                DocBlock(
                    text = "Note: Attempt all questions. Each question carries 1 mark.",
                    type = BlockType.PARAGRAPH,
                    italic = true
                ),
                DocBlock(
                    text = "1. Which data structure follows LIFO (Last In, First Out) principle?\n    (a) Queue    (b) Stack    (c) Linked List    (d) Tree",
                    type = BlockType.PARAGRAPH
                ),
                DocBlock(
                    text = "2. What is the binary representation of decimal number 10?\n    (a) 1010     (b) 1100     (c) 1001           (d) 0110",
                    type = BlockType.PARAGRAPH
                ),
                DocBlock(
                    text = "3. Which protocol is used for secure web communication?\n    (a) HTTP     (b) FTP      (c) HTTPS          (d) SMTP",
                    type = BlockType.PARAGRAPH
                ),
                DocBlock(
                    text = "SECTION B — Short Questions (30 Marks)",
                    type = BlockType.HEADING_3,
                    bold = true
                ),
                DocBlock(
                    text = "Note: Attempt any SIX (6) questions. Each carries 5 marks.",
                    type = BlockType.PARAGRAPH,
                    italic = true
                ),
                DocBlock(
                    text = "Define an algorithm and list three characteristics of a good algorithm.",
                    type = BlockType.NUMBERED
                ),
                DocBlock(
                    text = "Differentiate between Compiler and Interpreter with examples.",
                    type = BlockType.NUMBERED
                ),
                DocBlock(
                    text = "What is a Primary Key in a relational database?",
                    type = BlockType.NUMBERED
                ),
                DocBlock(
                    text = "Write the truth table of an XOR logic gate.",
                    type = BlockType.NUMBERED
                ),
                DocBlock(
                    text = "SECTION C — Long / Descriptive Questions (30 Marks)",
                    type = BlockType.HEADING_3,
                    bold = true
                ),
                DocBlock(
                    text = "Q1. Explain the OSI Model with all seven layers and their functions.",
                    type = BlockType.PARAGRAPH
                ),
                DocBlock(
                    text = "Q2. What is Normalization? Explain 1NF, 2NF, and 3NF with examples.",
                    type = BlockType.PARAGRAPH
                )
            )
        ),
        DocTemplate(
            id = "formal_letter",
            title = "Formal Application / Letter",
            subtitle = "Clean official letter format ready to edit & export",
            category = "Office",
            blocks = listOf(
                DocBlock(text = "To,", type = BlockType.PARAGRAPH, bold = true),
                DocBlock(text = "The Principal / Manager,\nInstitution Name,\nCity.", type = BlockType.PARAGRAPH),
                DocBlock(
                    text = "Subject: Application for Official Leave / Request",
                    type = BlockType.HEADING_3,
                    bold = true,
                    underline = true
                ),
                DocBlock(text = "Respected Sir/Madam,", type = BlockType.PARAGRAPH),
                DocBlock(
                    text = "With due respect, I wish to state that I am unable to attend on the scheduled date due to an urgent personal matter. Kindly grant me permission for two days.",
                    type = BlockType.PARAGRAPH
                ),
                DocBlock(text = "I shall be grateful to you for this kindness.", type = BlockType.PARAGRAPH),
                DocBlock(text = "Yours obediently,\nYour Name\nDate: 05 December 2026", type = BlockType.PARAGRAPH, bold = true)
            )
        ),
        DocTemplate(
            id = "resume_cv",
            title = "Professional CV / Resume",
            subtitle = "Structured resume with sections & bullet points",
            category = "Career",
            blocks = listOf(
                DocBlock(text = "MUHAMMAD AZAN", type = BlockType.HEADING_1, bold = true, align = TextAlignType.CENTER),
                DocBlock(text = "Android & Software Developer  |  azan@example.com  |  +92 300 0000000", type = BlockType.PARAGRAPH, italic = true, align = TextAlignType.CENTER),
                DocBlock(type = BlockType.DIVIDER),
                DocBlock(text = "PROFESSIONAL SUMMARY", type = BlockType.HEADING_2, bold = true),
                DocBlock(text = "Results-driven mobile developer focused on high-performance Android applications, document processing, and clean Material 3 user interfaces.", type = BlockType.PARAGRAPH),
                DocBlock(text = "CORE SKILLS", type = BlockType.HEADING_2, bold = true),
                DocBlock(text = "Kotlin, Jetpack Compose, Material 3, Coroutines", type = BlockType.BULLET),
                DocBlock(text = "PDF & OpenXML (.docx) Processing, ML Kit Scanner", type = BlockType.BULLET),
                DocBlock(text = "Clean Architecture, Offline-First Storage", type = BlockType.BULLET)
            )
        ),
        DocTemplate(
            id = "blank",
            title = "Blank Document",
            subtitle = "Start fresh with full MS Word-style formatting",
            category = "General",
            blocks = listOf(
                DocBlock(text = "", type = BlockType.PARAGRAPH)
            )
        )
    )
}
