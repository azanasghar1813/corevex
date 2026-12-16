import 'package:flutter_test/flutter_test.dart';
import 'package:fileup/main.dart';

void main() {
  testWidgets('FileUp app boots cleanly', (WidgetTester tester) async {
    await tester.pumpWidget(const FileUpApp());
    expect(find.text('FileUp'), findsOneWidget);
  });
}
