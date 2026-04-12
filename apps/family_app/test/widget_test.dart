import 'package:flutter_test/flutter_test.dart';

import 'package:silverguard_family_app/main.dart';

void main() {
  testWidgets('renders the family login screen', (WidgetTester tester) async {
    await tester.pumpWidget(const SilverGuardApp());

    expect(find.text('Family Sign In'), findsOneWidget);
    expect(find.text('Login'), findsOneWidget);
    expect(find.text('Create account'), findsOneWidget);
  });
}
