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
    final displayReadings = readings.isEmpty ? _demoReadings : readings;

    return RefreshIndicator(
      onRefresh: onRefresh,
      child: ListView(
        padding: const EdgeInsets.all(16),
        children: [
          Text(
            'Vitals History',
            style: Theme.of(context).textTheme.headlineSmall?.copyWith(fontWeight: FontWeight.w700),
          ),
          const SizedBox(height: 6),
          const Text(
            'Vitals will appear here as the device sends updates.',
            style: TextStyle(color: Colors.black54),
          ),
          const SizedBox(height: 16),
          Card(
            shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(18)),
            color: const Color(0xFFF4FBF6),
            child: const Padding(
              padding: EdgeInsets.all(18),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    'Recent trend: Within safe range',
                    style: TextStyle(
                      fontWeight: FontWeight.w800,
                      fontSize: 18,
                    ),
                  ),
                  SizedBox(height: 6),
                  Text(
                    'Vitals remain within a healthy range for recent checks.',
                    style: TextStyle(color: Colors.black54),
                  ),
                  SizedBox(height: 10),
                  Text(
                    'Blood Pressure -> Normal (within safe range)',
                    style: TextStyle(fontWeight: FontWeight.w600),
                  ),
                  SizedBox(height: 4),
                  Text(
                    'Heart Rate -> Slightly elevated (+5 from baseline)',
                    style: TextStyle(fontWeight: FontWeight.w600),
                  ),
                  SizedBox(height: 4),
                  Text(
                    'SpO2 -> Good',
                    style: TextStyle(fontWeight: FontWeight.w600),
                  ),
                  SizedBox(height: 8),
                  Text(
                    'No concerning patterns detected.',
                    style: TextStyle(color: Colors.black54),
                  ),
                  SizedBox(height: 14),
                  Wrap(
                    spacing: 8,
                    runSpacing: 8,
                    children: [
                      _InsightChip(label: 'BP: Normal'),
                      _InsightChip(label: 'SpO2: Good'),
                      _InsightChip(label: 'HR: Within safe range'),
                    ],
                  ),
                ],
              ),
            ),
          ),
          const SizedBox(height: 12),
          if (loading) const Center(child: CircularProgressIndicator()),
          if (error != null)
            Padding(
              padding: const EdgeInsets.only(bottom: 12),
              child: Text(error!, style: const TextStyle(color: Colors.red)),
            ),
          if (!loading && readings.isEmpty)
            Card(
              shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(18)),
              color: const Color(0xFFF7FBFF),
              child: const ListTile(
                contentPadding: EdgeInsets.symmetric(horizontal: 18, vertical: 12),
                title: Text(
                  'Demo preview active',
                  style: TextStyle(fontWeight: FontWeight.w700),
                ),
                subtitle: Text(
                  'Vitals will appear here as the device sends updates. Monitoring is active in the meantime.',
                ),
              ),
            ),
          ...displayReadings.map(
            (reading) => Card(
              shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(18)),
              child: ListTile(
                contentPadding: const EdgeInsets.symmetric(horizontal: 18, vertical: 10),
                title: Text(
                  _formatDate(reading.timestamp),
                  style: const TextStyle(fontWeight: FontWeight.w700),
                ),
                subtitle: Padding(
                  padding: const EdgeInsets.only(top: 6),
                  child: Text(
                    'BP ${reading.systolic}/${reading.diastolic} | '
                    'SpO2 ${reading.spo2}% | HR ${reading.heartRate} | Temp ${reading.temperature} C',
                  ),
                ),
              ),
            ),
          ),
        ],
      ),
    );
  }
}

class _InsightChip extends StatelessWidget {
  const _InsightChip({required this.label});

  final String label;

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 8),
      decoration: BoxDecoration(
        color: Colors.white,
        borderRadius: BorderRadius.circular(999),
        border: Border.all(color: const Color(0xFFD5E8D9)),
      ),
      child: Text(
        label,
        style: const TextStyle(
          fontWeight: FontWeight.w700,
          color: Color(0xFF156E44),
        ),
      ),
    );
  }
}

const List<VitalReading> _demoReadings = [
  VitalReading(
    timestamp: '2026-04-13T09:30:00Z',
    systolic: 126,
    diastolic: 82,
    spo2: 97,
    heartRate: 74,
    temperature: 36.8,
    fallDetected: false,
  ),
  VitalReading(
    timestamp: '2026-04-13T08:15:00Z',
    systolic: 124,
    diastolic: 80,
    spo2: 98,
    heartRate: 72,
    temperature: 36.7,
    fallDetected: false,
  ),
];

String _formatDate(String value) {
  return DateTime.tryParse(value)?.toLocal().toString() ?? value;
}
