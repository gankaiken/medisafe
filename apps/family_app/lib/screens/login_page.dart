import 'package:flutter/material.dart';

class LoginPage extends StatefulWidget {
  const LoginPage({
    super.key,
    required this.loading,
    required this.error,
    required this.onLogin,
    required this.onSwitchToRegister,
  });

  final bool loading;
  final String? error;
  final Future<void> Function(String email, String password) onLogin;
  final VoidCallback onSwitchToRegister;

  @override
  State<LoginPage> createState() => _LoginPageState();
}

class _LoginPageState extends State<LoginPage> {
  final _email = TextEditingController(text: 'family@silverguard.local');
  final _password = TextEditingController(text: 'SilverGuard123');

  @override
  void dispose() {
    _email.dispose();
    _password.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: Center(
        child: Card(
          margin: const EdgeInsets.all(24),
          child: Padding(
            padding: const EdgeInsets.all(20),
            child: ConstrainedBox(
              constraints: const BoxConstraints(maxWidth: 420),
              child: Column(
                mainAxisSize: MainAxisSize.min,
                children: [
                  const Text('🛡️ MediSafe', style: TextStyle(fontSize: 32, fontWeight: FontWeight.bold, color: Color(0xFF0E7C66))),
                  const SizedBox(height: 8),
                  Text('Family Sign In', style: Theme.of(context).textTheme.headlineSmall),
                  const SizedBox(height: 16),
                  TextField(
                    controller: _email,
                    decoration: const InputDecoration(labelText: 'Email'),
                  ),
                  const SizedBox(height: 12),
                  TextField(
                    controller: _password,
                    decoration: const InputDecoration(labelText: 'Password'),
                    obscureText: true,
                  ),
                  const SizedBox(height: 16),
                  SizedBox(
                    width: double.infinity,
                    child: FilledButton(
                      onPressed: widget.loading
                          ? null
                          : () => widget.onLogin(_email.text, _password.text),
                      child: Text(widget.loading ? 'Signing in...' : 'Login'),
                    ),
                  ),
                  if (widget.error != null) ...[
                    const SizedBox(height: 12),
                    Text(widget.error!, style: const TextStyle(color: Colors.red)),
                  ],
                  TextButton(
                    onPressed: widget.onSwitchToRegister,
                    child: const Text('Create account'),
                  ),
                ],
              ),
            ),
          ),
        ),
      ),
    );
  }
}
