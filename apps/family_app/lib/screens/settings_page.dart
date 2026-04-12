import 'package:flutter/material.dart';

import '../models/app_models.dart';

class SettingsPage extends StatelessWidget {
  const SettingsPage({
    super.key,
    required this.session,
    required this.linkedPatient,
    required this.notificationSettings,
    required this.loading,
    required this.error,
    required this.onRefresh,
    required this.onSaveNotificationSettings,
    required this.onRelink,
  });

  final Session session;
  final PatientSummary? linkedPatient;
  final NotificationSettings? notificationSettings;
  final bool loading;
  final String? error;
  final Future<void> Function() onRefresh;
  final Future<void> Function(NotificationSettings settings) onSaveNotificationSettings;
  final VoidCallback onRelink;

  @override
  Widget build(BuildContext context) {
    return RefreshIndicator(
      onRefresh: onRefresh,
      child: ListView(
        padding: const EdgeInsets.all(16),
        children: [
          Text('Settings', style: Theme.of(context).textTheme.headlineSmall),
          const SizedBox(height: 16),
          Card(
            child: ListTile(
              title: Text(session.name),
              subtitle: Text('${session.email}\nRole: ${session.role}'),
              isThreeLine: true,
            ),
          ),
          Card(
            child: ListTile(
              title: const Text('Linked patient'),
              subtitle: Text(
                linkedPatient == null
                    ? 'No patient selected'
                    : '${linkedPatient!.fullName} | ${linkedPatient!.deviceId}',
              ),
              trailing: TextButton(
                onPressed: onRelink,
                child: const Text('Change'),
              ),
            ),
          ),
          Card(
            child: _NotificationPreferencesCard(
              settings: notificationSettings,
              onSave: onSaveNotificationSettings,
            ),
          ),
          if (loading)
            const Padding(
              padding: EdgeInsets.only(top: 16),
              child: Center(child: CircularProgressIndicator()),
            ),
          if (error != null) ...[
            const SizedBox(height: 16),
            Text(error!, style: const TextStyle(color: Colors.red)),
          ],
        ],
      ),
    );
  }
}

class _NotificationPreferencesCard extends StatefulWidget {
  const _NotificationPreferencesCard({
    required this.settings,
    required this.onSave,
  });

  final NotificationSettings? settings;
  final Future<void> Function(NotificationSettings settings) onSave;

  @override
  State<_NotificationPreferencesCard> createState() => _NotificationPreferencesCardState();
}

class _NotificationPreferencesCardState extends State<_NotificationPreferencesCard> {
  late bool _pushEnabled;
  late bool _smsEnabled;
  late bool _emailEnabled;

  @override
  void initState() {
    super.initState();
    _syncFromSettings();
  }

  @override
  void didUpdateWidget(covariant _NotificationPreferencesCard oldWidget) {
    super.didUpdateWidget(oldWidget);
    if (oldWidget.settings != widget.settings) {
      _syncFromSettings();
    }
  }

  void _syncFromSettings() {
    _pushEnabled = widget.settings?.pushEnabled ?? true;
    _smsEnabled = widget.settings?.smsEnabled ?? false;
    _emailEnabled = widget.settings?.emailEnabled ?? true;
  }

  @override
  Widget build(BuildContext context) {
    return Column(
      children: [
        SwitchListTile(
          value: _pushEnabled,
          onChanged: (value) => setState(() => _pushEnabled = value),
          title: const Text('Push notifications'),
          subtitle: const Text('MVP placeholder setting'),
        ),
        const Divider(height: 1),
        SwitchListTile(
          value: _smsEnabled,
          onChanged: (value) => setState(() => _smsEnabled = value),
          title: const Text('SMS notifications'),
          subtitle: const Text('MVP placeholder setting'),
        ),
        const Divider(height: 1),
        SwitchListTile(
          value: _emailEnabled,
          onChanged: (value) => setState(() => _emailEnabled = value),
          title: const Text('Email notifications'),
          subtitle: const Text('MVP placeholder setting'),
        ),
        Padding(
          padding: const EdgeInsets.fromLTRB(16, 0, 16, 16),
          child: SizedBox(
            width: double.infinity,
            child: FilledButton(
              onPressed: () => widget.onSave(
                NotificationSettings(
                  pushEnabled: _pushEnabled,
                  smsEnabled: _smsEnabled,
                  emailEnabled: _emailEnabled,
                ),
              ),
              child: const Text('Save notification preferences'),
            ),
          ),
        ),
      ],
    );
  }
}
