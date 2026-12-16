class DocTemplate {
  final String id;
  final String title;
  final String subtitle;
  final String category;
  final List<Map<String, dynamic>> delta;

  const DocTemplate({
    required this.id,
    required this.title,
    required this.subtitle,
    required this.category,
    required this.delta,
  });
}

class DocTemplates {
  static final List<DocTemplate> all = [
    DocTemplate(
      id: 'exam_paper',
      title: 'Exam / Question Paper',
      subtitle: 'Header, Marks, Time, MCQs, Short & Long Questions',
      category: 'Academic',
      delta: [
        {'insert': 'BRIGHT FUTURE MODEL COLLEGE\n', 'attributes': {'bold': true, 'size': 'large'}},
        {'insert': '\n', 'attributes': {'align': 'center', 'header': 1}},
        {'insert': 'Annual Examination 2026 — Computer Science (Class 10)\n', 'attributes': {'bold': true}},
        {'insert': '\n', 'attributes': {'align': 'center', 'header': 2}},
        {'insert': 'Time Allowed: 2 Hours 30 Minutes        Total Marks: 75\n'},
        {'insert': '\n', 'attributes': {'align': 'center'}},
        {'insert': '____________________________________________________\n'},
        {'insert': '\n', 'attributes': {'align': 'center'}},
        {'insert': 'SECTION A — Multiple Choice Questions (15 Marks)\n', 'attributes': {'bold': true}},
        {'insert': '\n', 'attributes': {'header': 3}},
        {'insert': 'Note: Attempt all questions. Each question carries 1 mark.\n', 'attributes': {'italic': true}},
        {'insert': '1. Which data structure follows LIFO (Last In, First Out) principle?\n'},
        {'insert': '    (a) Queue    (b) Stack    (c) Linked List    (d) Tree\n'},
        {'insert': '2. What is the binary representation of decimal number 10?\n'},
        {'insert': '    (a) 1010     (b) 1100     (c) 1001           (d) 0110\n'},
        {'insert': '3. Which protocol is used for secure web communication?\n'},
        {'insert': '    (a) HTTP     (b) FTP      (c) HTTPS          (d) SMTP\n\n'},
        {'insert': 'SECTION B — Short Questions (30 Marks)\n', 'attributes': {'bold': true}},
        {'insert': '\n', 'attributes': {'header': 3}},
        {'insert': 'Note: Attempt any SIX (6) questions. Each carries 5 marks.\n', 'attributes': {'italic': true}},
        {'insert': 'Define an algorithm and list three characteristics of a good algorithm.\n'},
        {'insert': '\n', 'attributes': {'list': 'ordered'}},
        {'insert': 'Differentiate between Compiler and Interpreter with examples.\n'},
        {'insert': '\n', 'attributes': {'list': 'ordered'}},
        {'insert': 'What is primary key in a relational database?\n'},
        {'insert': '\n', 'attributes': {'list': 'ordered'}},
        {'insert': 'Write the truth table of XOR gate.\n'},
        {'insert': '\n', 'attributes': {'list': 'ordered'}},
        {'insert': '\nSECTION C — Long / Descriptive Questions (30 Marks)\n', 'attributes': {'bold': true}},
        {'insert': '\n', 'attributes': {'header': 3}},
        {'insert': 'Note: Attempt any THREE (3) questions. Each carries 10 marks.\n', 'attributes': {'italic': true}},
        {'insert': 'Q1. Explain the OSI Model with all seven layers and their functions.\n'},
        {'insert': 'Q2. What is Normalization? Explain 1NF, 2NF, and 3NF with examples.\n'},
        {'insert': 'Q3. Write a program to find the factorial of a number using recursion.\n'},
      ],
    ),
    DocTemplate(
      id: 'formal_letter',
      title: 'Formal Application / Letter',
      subtitle: 'Clean official letter format ready to edit & export',
      category: 'Office',
      delta: [
        {'insert': 'To,\n', 'attributes': {'bold': true}},
        {'insert': 'The Principal / Manager,\n'},
        {'insert': 'Institution / Organization Name,\n'},
        {'insert': 'City.\n\n'},
        {'insert': 'Subject: Application for Leave / Official Request\n', 'attributes': {'bold': true, 'underline': true}},
        {'insert': '\nRespected Sir/Madam,\n\n'},
        {'insert': 'With due respect, I wish to state that I am unable to attend on the scheduled date due to an urgent personal matter. Kindly grant me permission for two days.\n\n'},
        {'insert': 'I shall be grateful to you for this kindness.\n\n'},
        {'insert': 'Yours obediently,\n', 'attributes': {'bold': true}},
        {'insert': 'Your Name\n'},
        {'insert': 'Date: 05 December 2026\n'},
      ],
    ),
    DocTemplate(
      id: 'resume_cv',
      title: 'Professional CV / Resume',
      subtitle: 'Modern structured resume with sections & bullet points',
      category: 'Career',
      delta: [
        {'insert': 'MUHAMMAD AZAN\n', 'attributes': {'bold': true}},
        {'insert': '\n', 'attributes': {'header': 1, 'align': 'center'}},
        {'insert': 'Mobile App Developer | Flutter & Dart Specialist\n', 'attributes': {'italic': true}},
        {'insert': '\n', 'attributes': {'align': 'center'}},
        {'insert': 'Email: azan@example.com  |  Phone: +92 300 0000000\n'},
        {'insert': '\n', 'attributes': {'align': 'center'}},
        {'insert': 'PROFESSIONAL SUMMARY\n', 'attributes': {'bold': true}},
        {'insert': '\n', 'attributes': {'header': 2}},
        {'insert': 'Results-driven software developer with experience building cross-platform mobile applications, document processing tools, and clean user interfaces.\n\n'},
        {'insert': 'CORE SKILLS\n', 'attributes': {'bold': true}},
        {'insert': '\n', 'attributes': {'header': 2}},
        {'insert': 'Flutter, Dart, Android Studio, REST APIs\n'},
        {'insert': '\n', 'attributes': {'list': 'bullet'}},
        {'insert': 'UI/UX Design, Material 3, State Management\n'},
        {'insert': '\n', 'attributes': {'list': 'bullet'}},
        {'insert': 'PDF & Document Generation, Local Storage\n'},
        {'insert': '\n', 'attributes': {'list': 'bullet'}},
        {'insert': '\nEXPERIENCE\n', 'attributes': {'bold': true}},
        {'insert': '\n', 'attributes': {'header': 2}},
        {'insert': 'Mobile Application Developer (2024 – Present)\n', 'attributes': {'bold': true}},
        {'insert': 'Built production Android apps with offline-first architecture and rich document editing.\n'},
      ],
    ),
    DocTemplate(
      id: 'blank',
      title: 'Blank Document',
      subtitle: 'Start fresh with full MS Word-style formatting',
      category: 'General',
      delta: [
        {'insert': '\n'},
      ],
    ),
  ];
}
