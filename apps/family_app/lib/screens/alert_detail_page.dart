import 'package:flutter/material.dart';

import '../models/app_models.dart';

class AlertDetailPage extends StatelessWidget {
  const AlertDetailPage({
    super.key,
    required this.alert,
  });

  final AlertItem alert;

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Alert Detail')),
      body: ListView(
        padding: const EdgeInsets.all(16),
        children: [
          Card(
            child: Padding(
              padding: const EdgeInsets.all(16),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    alert.message, 
                    style: Theme.of(context).textTheme.titleLarge?.copyWith(
                      color: (alert.severity == 'RED' || alert.severity == 'URGENT') ? Colors.red.shade900 : Colors.black87,
                      fontWeight: FontWeight.bold,
                    )
                  ),
                  const SizedBox(height: 12),
                  _InfoRow(
                    label: 'Severity', 
                    value: (alert.severity == 'RED' || alert.severity == 'URGENT') ? '🚨 Critical' : (alert.severity == 'AMBER' || alert.severity == 'WATCH') ? 'Warning' : alert.severity,
                    valueColor: (alert.severity == 'RED' || alert.severity == 'URGENT') ? Colors.red : (alert.severity == 'AMBER' || alert.severity == 'WATCH') ? Colors.orange.shade800 : null,
                  ),
                  _InfoRow(label: 'Status', value: alert.status),
                  _InfoRow(label: 'Rule', value: alert.ruleCode),
                  _InfoRow(label: 'Created', value: _formatDate(alert.createdAt)),
                  _InfoRow(
                    label: 'Resolved',
                    value: alert.resolvedAt == null ? 'Not resolved' : _formatDate(alert.resolvedAt!),
                  ),
                  _InfoRow(
                    label: 'Resolution note',
                    value: alert.resolutionNote ?? 'No note',
                  ),
                ],
              ),
            ),
          ),
        ],
      ),
    );
  }
}

class _InfoRow extends StatelessWidget {
  const _InfoRow({required this.label, required this.value, this.valueColor});

  final String label;
  final String value;
  final Color? valueColor;

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.only(bottom: 10),
      child: Row(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          SizedBox(
            width: 120,
            child: Text(label, style: const TextStyle(fontWeight: FontWeight.w600)),
          ),
          Expanded(child: Text(value, style: valueColor != null ? TextStyle(color: valueColor, fontWeight: FontWeight.bold) : null)),
        ],
      ),
    );
  }
}

String _formatDate(String value) {
  return DateTime.tryParse(value)?.toLocal().toString() ?? value;
}
