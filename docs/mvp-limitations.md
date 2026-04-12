# SilverGuard MVP Limitations And Next Steps

## Current known gaps

### Demo storage choices

- The local demo now uses SQLite instead of PostgreSQL to make Windows setup lighter.
- Readings history is stored in SQLite for the demo instead of a dedicated InfluxDB time-series service.
- This keeps the MVP runnable on a single laptop, but it is not the intended long-term production architecture.

### Security and access control

- Auth and role handling are MVP-grade rather than production-grade.
- Authorization is enforced through lightweight bearer-token-aware logic, not a full policy/guard layer.
- Sensitive admin and clinician flows still assume a trusted local demo environment.

### Family linking

- Family linking is manual through a patient ID entry flow.
- There is no invitation, approval, QR, or assisted onboarding flow yet.

### Notifications

- Notification preferences are stored and editable.
- No real push, SMS, email, or WhatsApp delivery channel is connected yet.

### Realtime behavior

- MQTT ingestion is implemented for local development.
- The clinic dashboard currently uses refresh-based data updates instead of realtime subscriptions.

### Medical intelligence

- Alerting is threshold-based only.
- There is no anomaly detection, trend analysis, escalation routing, or clinical scoring.

### Consent and compliance

- Consent records store metadata only.
- There is no document upload, signature workflow, retention policy automation, or audit export flow.

### Community fund

- Community fund is implemented as a lightweight workflow and ledger for MVP demonstration.
- There is no donor portal, sponsor workflow, reimbursement workflow, or external accounting integration.

### Deployment and operations

- The system is local-demo oriented.
- There is no production deployment, managed secrets, observability stack, backup workflow, or HA setup.

## Recommended future work

### Storage hardening

- restore PostgreSQL as the transactional store for multi-user environments
- restore a dedicated time-series store for higher-volume vitals history
- add migrations for the SQLite demo path and the future production database path

### Short-term hardening

- add first-class auth guards and role-based decorators
- add route-level authorization tests
- add clinic-side realtime polling or websocket updates
- add backend integration tests against real local services

### Product completion

- add family onboarding and invite flows
- add actual notification delivery providers
- add clinician workflow refinements and triage views
- add richer consent and audit export flows

### Production readiness

- add deployment automation
- add observability and structured logs
- add secrets management
- add DB migrations and backup strategy
