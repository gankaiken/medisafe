import 'package:flutter/material.dart';

import '../models/app_models.dart';

class VitalsHistoryPage extends StatelessWidget {
  const VitalsHistoryPage({
    super.key,
    required this.loading,
    required this.error,
    required this.readings,
    required this.onRefresh,
  });

  final bool loading;
  final String? error;
  final List<VitalReading> readings;
  final Future<void> Function() onRefresh;

  @override
  Widget build(BuildContext context) {
    return RefreshIndicator(
      onRefresh: onRefresh,
      child: ListView(
        padding: const EdgeInsets.all(16),
        children: [
          Text('Vitals History', style: Theme.of(context).textTheme.headlineSmall),
          const SizedBox(height: 16),
          if (loading) const Center(child: CircularProgressIndicator()),
          if (error != null) Text(error!, style: const TextStyle(color: Colors.red)),
          if (!loading && readings.isEmpty)
            const Card(
              child: ListTile(
                title: Text('No reading history'),
                subtitle: Text('Readings will appear here after the bedside device sends them.'),
              ),
            ),
          ...readings.map(
            (reading) => Card(
              child: ListTile(
                title: Text(_formatDate(reading.timestamp)),
                subtitle: Text(
                  'BP ${reading.systolic}/${reading.diastolic} | '
                  'SpO2 ${reading.spo2}% | HR ${reading.heartRate} | Temp ${reading.temperature}',
                ),
              ),
            ),
          ),
        ],
      ),
    );
  }
}

String _formatDate(String value) {
  return DateTime.tryParse(value)?.toLocal().toString() ?? value;
}
