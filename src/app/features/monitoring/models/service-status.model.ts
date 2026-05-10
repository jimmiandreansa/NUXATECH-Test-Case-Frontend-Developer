export type ServiceStatus = 'UP' | 'DOWN' | 'WARNING';

export interface MonitoredService {
  id: string;
  name: string;
  version: string;
  status: ServiceStatus;
  lastHeartbeat: string;
}

export interface LogEntry {
  timestamp: string;
  message: string;
}

export interface ServiceDetail extends MonitoredService {
  logs: LogEntry[];
}

export interface ApiErrorView {
  status: number;
  message: string;
}
