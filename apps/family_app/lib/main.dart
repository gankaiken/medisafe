import 'package:flutter/material.dart';
import 'screens/app_shell.dart';

void main() {
  runApp(const SilverGuardApp());
}

class SilverGuardApp extends StatelessWidget {
  const SilverGuardApp({super.key});

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: 'MediSafe Family',
      debugShowCheckedModeBanner: false,
      theme: ThemeData(
        colorScheme: ColorScheme.fromSeed(seedColor: const Color(0xFF0E7C66)),
        scaffoldBackgroundColor: const Color(0xFFF4F8F7),
        useMaterial3: true,
      ),
      home: const AppShell(),
    );
  }
}
