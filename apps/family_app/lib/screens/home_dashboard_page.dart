import 'package:flutter/material.dart';

import '../models/app_models.dart';

class HomeDashboardPage extends StatelessWidget {
  const HomeDashboardPage({
    super.key,
    required this.loading,
    required this.error,
    required this.patient,
    required this.detail,
    required this.alerts,
    required this.onRefresh,
    required this.onOpenAlerts,
  });

  final bool loading;
  final String? error;
  final PatientSummary? patient;
  final PatientDetail? detail;
  final List<AlertItem> alerts;
  final Future<void> Function() onRefresh;
  final VoidCallback onOpenAlerts;

  @override
  Widget build(BuildContext context) {
    final openAlerts = alerts.where((item) => item.status == 'OPEN').toList();

    return RefreshIndicator(
      onRefresh: onRefresh,
      child: ListView(
        padding: const EdgeInsets.all(16),
        children: [
          Text(
            patient?.fullName ?? 'Linked Patient',
            style: Theme.of(context).textTheme.headlineSmall,
          ),
          Text(patient == null ? '' : '${patient!.city} | ${patient!.age} years'),
          const SizedBox(height: 16),
          if (loading) const Center(child: CircularProgressIndicator()),
          if (error != null) Text(error!, style: const TextStyle(color: Colors.red)),
          
          if (!loading) ...(() {
            final hasCritical = openAlerts.any((a) => a.severity == 'RED' || a.severity == 'URGENT');
            final hasWarning = openAlerts.any((a) => a.severity == 'AMBER' || a.severity == 'WATCH');
            
            final isCritical = hasCritical;
            final isWarning = !hasCritical && hasWarning;
            final isStable = !isCritical && !isWarning;
            
            final color = isCritical ? Colors.red : isWarning ? Colors.orange : Colors.green;
            final text = isCritical ? 'Critical' : isWarning ? 'Warning' : 'Stable';
            final icon = isCritical ? Icons.error_outline : isWarning ? Icons.warning_amber_outlined : Icons.check_circle_outline;
            
            return [
              Card(
                color: isCritical ? const Color(0xFFFFE5E5) : isWarning ? const Color(0xFFFFF3CD) : const Color(0xFFE3F5EB),
                shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
                child: Padding(
                  padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 20),
                  child: Row(
                    children: [
                      Icon(icon, color: color.shade800, size: 48),
                      const SizedBox(width: 16),
                      Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text('Overall Status', style: TextStyle(fontSize: 16, color: color.shade900)),
                          Text(text, style: TextStyle(color: color.shade900, fontSize: 28, fontWeight: FontWeight.bold)),
                        ],
                      ),
                    ],
                  ),
                ),
              ),
              const SizedBox(height: 16),
            ];
          })(),
          if (!loading && openAlerts.isNotEmpty)
            ...(() {
              final activeAlert = openAlerts.first;
              final isRed = activeAlert.severity == 'RED' || activeAlert.severity == 'URGENT';
              return [
                Card(
                  color: isRed ? const Color(0xFFFFE5E5) : const Color(0xFFFFF3CD),
                  shape: RoundedRectangleBorder(
                    side: BorderSide(color: isRed ? Colors.red : Colors.orange, width: 2),
                    borderRadius: BorderRadius.circular(12),
                  ),
                  child: ListTile(
                    leading: isRed ? const Text('🚨', style: TextStyle(fontSize: 24)) : const Icon(Icons.warning_amber_rounded, color: Colors.orange, size: 32),
                    title: Text(isRed ? 'Critical Alert' : 'Warning Alert', style: TextStyle(fontWeight: FontWeight.bold, color: isRed ? Colors.red.shade900 : Colors.orange.shade900)),
                    subtitle: Text(activeAlert.message),
                    trailing: FilledButton(
                      style: FilledButton.styleFrom(backgroundColor: isRed ? Colors.red : Colors.orange),
                      onPressed: onOpenAlerts,
                      child: const Text('View'),
                    ),
                  ),
                ),
                const SizedBox(height: 16),
              ];
            })(),
          Card(
            child: ListTile(
              title: const Text('Latest reading snapshot'),
              subtitle: detail?.latestReading == null
                  ? const Text('No latest reading available')
                  : Text(
                      'BP ${detail!.latestReading!.bpSystolic}/${detail!.latestReading!.bpDiastolic} | '
                      'SpO2 ${detail!.latestReading!.spo2}% | '
                      'HR ${detail!.latestReading!.heartRate} | '
                      'Temp ${detail!.latestReading!.temperature}',
                    ),
            ),
          ),
          Card(
            child: ListTile(
              title: const Text('Device status'),
              subtitle: detail?.device == null
                  ? const Text('No linked device information')
                  : Text(
                      detail!.device!.status == 'ONLINE' ? 'Connection active' : 'Device disconnected',
                    ),
            ),
          ),
          if (detail?.latestReading != null)
            Card(
              child: ListTile(
                title: const Text('Latest reading time'),
                subtitle: Text(_formatDate(detail!.latestReading!.timestamp)),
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
