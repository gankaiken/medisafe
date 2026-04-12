import 'package:flutter/material.dart';

import '../models/app_models.dart';

class PatientLinkingPage extends StatefulWidget {
  const PatientLinkingPage({
    super.key,
    required this.loading,
    required this.error,
    required this.patients,
    required this.session,
    required this.onRefresh,
    required this.onLinkPatient,
  });

  final bool loading;
  final String? error;
  final List<PatientSummary> patients;
  final Session session;
  final Future<void> Function() onRefresh;
  final Future<void> Function(String patientId, {String? relationship}) onLinkPatient;

  @override
  State<PatientLinkingPage> createState() => _PatientLinkingPageState();
}

class _PatientLinkingPageState extends State<PatientLinkingPage> {
  final _patientIdController = TextEditingController();
  final _relationshipController = TextEditingController(text: 'Family caregiver');

  @override
  void dispose() {
    _patientIdController.dispose();
    _relationshipController.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Patient Linking'),
        actions: [
          IconButton(
            onPressed: widget.onRefresh,
            icon: const Icon(Icons.refresh),
          ),
        ],
      ),
      body: ListView(
        padding: const EdgeInsets.all(16),
        children: [
          Text(
            'Welcome, ${widget.session.name}',
            style: Theme.of(context).textTheme.headlineSmall,
          ),
          const SizedBox(height: 8),
          const Text('Link the patient you want to monitor in this app.'),
          if (widget.loading) ...[
            const SizedBox(height: 16),
            const Center(child: CircularProgressIndicator()),
          ],
          if (widget.error != null) ...[
            const SizedBox(height: 16),
            Text(widget.error!, style: const TextStyle(color: Colors.red)),
          ],
          const SizedBox(height: 16),
          Card(
            child: Padding(
              padding: const EdgeInsets.all(16),
              child: Column(
                children: [
                  TextField(
                    controller: _patientIdController,
                    decoration: const InputDecoration(
                      labelText: 'Patient ID',
                      hintText: 'Example: PT-00456',
                    ),
                  ),
                  const SizedBox(height: 12),
                  TextField(
                    controller: _relationshipController,
                    decoration: const InputDecoration(labelText: 'Relationship'),
                  ),
                  const SizedBox(height: 16),
                  SizedBox(
                    width: double.infinity,
                    child: FilledButton(
                      onPressed: widget.loading
                          ? null
                          : () => widget.onLinkPatient(
                                _patientIdController.text.trim(),
                                relationship: _relationshipController.text.trim(),
                              ),
                      child: Text(widget.loading ? 'Linking...' : 'Link patient'),
                    ),
                  ),
                ],
              ),
            ),
          ),
          if (!widget.loading && widget.patients.isEmpty) ...[
            const SizedBox(height: 16),
            const Card(
              child: ListTile(
                title: Text('No linked patients yet'),
                subtitle: Text('Enter a patient ID above to link this family account.'),
              ),
            ),
          ],
          if (widget.patients.isNotEmpty) ...[
            const SizedBox(height: 16),
            const Text('Already linked patients'),
            ...widget.patients.map(
              (patient) => Card(
                child: ListTile(
                  title: Text(patient.fullName),
                  subtitle: Text('${patient.city} | Device ${patient.deviceId}'),
                ),
              ),
            ),
          ],
        ],
      ),
    );
  }
}
