import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { MONITORING_API_PREFIX } from '../../../shared/constants/monitoring.constants';
import { MonitoredService, ServiceDetail } from '../models/service-status.model';

export type SimulatedHttpError = 404 | 500;

@Injectable({ providedIn: 'root' })
export class MonitoringApiService {
  private readonly http = inject(HttpClient);
  private readonly base = MONITORING_API_PREFIX;

  getServices(simulateError?: SimulatedHttpError): Observable<MonitoredService[]> {
    const params = this.simulateParams(simulateError);
    return this.http.get<MonitoredService[]>(`${this.base}/services`, params ? { params } : {});
  }

  getServiceById(id: string, simulateError?: SimulatedHttpError): Observable<ServiceDetail> {
    const params = this.simulateParams(simulateError);
    return this.http.get<ServiceDetail>(`${this.base}/services/${encodeURIComponent(id)}`, params ? { params } : {});
  }

  private simulateParams(simulateError?: SimulatedHttpError): HttpParams | undefined {
    if (!simulateError) return undefined;
    return new HttpParams().set('_simulate', String(simulateError));
  }
}
