import 'package:flutter/material.dart';

import '../models/app_models.dart';

class AlertsInboxPage extends StatelessWidget {
  const AlertsInboxPage({
    super.key,
    required this.loading,
    required this.error,
    required this.alerts,
    required this.onRefresh,
    required this.onOpenAlert,
  });

  final bool loading;
  final String? error;
  final List<AlertItem> alerts;
  final Future<void> Function() onRefresh;
  final Future<void> Function(AlertItem alert) onOpenAlert;

  @override
  Widget build(BuildContext context) {
    return RefreshIndicator(
      onRefresh: onRefresh,
      child: ListView(
        padding: const EdgeInsets.all(16),
        children: [
          Text('Alerts Inbox', style: Theme.of(context).textTheme.headlineSmall),
          const SizedBox(height: 16),
          if (loading) const Center(child: CircularProgressIndicator()),
          if (error != null) Text(error!, style: const TextStyle(color: Colors.red)),
          if (!loading && alerts.isEmpty)
            const Card(
              child: ListTile(
                title: Text('No alerts'),
                subtitle: Text('Open and resolved alerts will appear here.'),
              ),
            ),
          ...alerts.map(
            (alert) {
              final isRed = alert.severity == 'RED' || alert.severity == 'URGENT';
              final isAmber = alert.severity == 'AMBER' || alert.severity == 'WATCH';
              final displaySeverity = isRed ? 'Critical' : isAmber ? 'Warning' : alert.severity;
              
              return Card(
                color: isRed ? const Color(0xFFFFE5E5) : isAmber ? const Color(0xFFFFF3CD) : null,
                child: ListTile(
                  title: Text(alert.message, style: TextStyle(fontWeight: isRed ? FontWeight.bold : FontWeight.normal)),
                  subtitle: Text('$displaySeverity | ${alert.status}'),
                  trailing: const Icon(Icons.chevron_right),
                  onTap: () => onOpenAlert(alert),
                ),
              );
            },
          ),
        ],
      ),
    );
  }
}
