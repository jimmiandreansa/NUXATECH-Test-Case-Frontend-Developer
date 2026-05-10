import { Injectable } from '@angular/core';
import {
  LogEntry,
  MonitoredService,
  ServiceDetail,
  ServiceStatus,
} from '../../features/monitoring/models/service-status.model';

const LOG_MESSAGES = [
  'Health check succeeded',
  'Heartbeat acknowledged',
  'CPU utilization spike detected',
  'Connection pool near capacity',
  'Retrying upstream dependency',
  'Circuit breaker half-open',
  'Deployment rollout complete',
  'TLS certificate renewed',
  'Queue depth returned to normal',
  'Garbage collection pause elevated',
];

function randomFrom<T>(arr: readonly T[]): T {
  return arr[Math.floor(Math.random() * arr.length)]!;
}

function jitterStatus(current: ServiceStatus): ServiceStatus {
  const r = Math.random();
  if (r < 0.06) return 'DOWN';
  if (r < 0.14) return 'WARNING';
  if (current !== 'UP' && r < 0.45) return 'UP';
  return current;
}

function buildLogs(serviceName: string, count: number): LogEntry[] {
  const now = Date.now();
  const logs: LogEntry[] = [];
  for (let i = 0; i < count; i++) {
    const ts = new Date(now - i * (4000 + Math.random() * 9000)).toISOString();
    logs.push({
      timestamp: ts,
      message: `[${serviceName}] ${randomFrom(LOG_MESSAGES)}`,
    });
  }
  return logs;
}

@Injectable({ providedIn: 'root' })
export class MockMonitoringBackendService {
  private services: MonitoredService[] = [
    { id: 'svc-auth', name: 'Auth Gateway', version: '2.4.1', status: 'UP', lastHeartbeat: new Date().toISOString() },
    { id: 'svc-billing', name: 'Billing API', version: '1.9.0', status: 'UP', lastHeartbeat: new Date().toISOString() },
    { id: 'svc-notify', name: 'Notification Hub', version: '3.1.2', status: 'WARNING', lastHeartbeat: new Date().toISOString() },
    { id: 'svc-search', name: 'Search Index', version: '4.0.3', status: 'UP', lastHeartbeat: new Date().toISOString() },
    { id: 'svc-orders', name: 'Order Service', version: '5.2.0', status: 'UP', lastHeartbeat: new Date().toISOString() },
    { id: 'svc-pay', name: 'Payments Worker', version: '1.3.8', status: 'DOWN', lastHeartbeat: new Date().toISOString() },
    { id: 'svc-geo', name: 'Geo Router', version: '0.8.4', status: 'UP', lastHeartbeat: new Date().toISOString() },
    { id: 'svc-audit', name: 'Audit Trail', version: '2.0.0', status: 'UP', lastHeartbeat: new Date().toISOString() },
    { id: 'svc-metrics', name: 'Metrics Collector', version: '6.1.1', status: 'WARNING', lastHeartbeat: new Date().toISOString() },
    { id: 'svc-admin', name: 'Admin Console BFF', version: '1.1.7', status: 'UP', lastHeartbeat: new Date().toISOString() },
  ];

  getServicesSnapshot(): MonitoredService[] {
    this.applyRandomDrift();
    return this.services.map((s) => ({ ...s }));
  }

  getServiceDetail(id: string): ServiceDetail | undefined {
    this.applyRandomDrift();
    const svc = this.services.find((s) => s.id === id);
    if (!svc) return undefined;
    const logCount = 5 + Math.floor(Math.random() * 6);
    return {
      ...svc,
      logs: buildLogs(svc.name, logCount),
    };
  }

  private applyRandomDrift(): void {
    const now = new Date().toISOString();
    for (const s of this.services) {
      s.lastHeartbeat = now;
      s.status = jitterStatus(s.status);
    }
  }
}
