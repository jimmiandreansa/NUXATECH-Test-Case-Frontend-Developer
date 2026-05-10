import { HttpErrorResponse, HttpInterceptorFn, HttpResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { of, throwError } from 'rxjs';
import { MONITORING_API_PREFIX } from '../../shared/constants/monitoring.constants';
import { MockMonitoringBackendService } from '../services/mock-monitoring-backend.service';

function parseSimulateError(url: string): number | null {
  try {
    const u = new URL(url, 'http://local.mock');
    const v = u.searchParams.get('_simulate');
    if (v === '404' || v === '500') return Number(v);
  } catch {
    /* ignore */
  }
  return null;
}

export const mockApiInterceptor: HttpInterceptorFn = (req, next) => {
  if (!req.url.startsWith(MONITORING_API_PREFIX)) {
    return next(req);
  }

  const backend = inject(MockMonitoringBackendService);
  const fullUrl = req.urlWithParams ?? req.url;
  const simulate = parseSimulateError(fullUrl);

  if (simulate === 404) {
    return throwError(
      () =>
        new HttpErrorResponse({
          status: 404,
          statusText: 'Not Found',
          url: req.url,
          error: { message: 'Monitoring resource was not found.' },
        }),
    );
  }
  if (simulate === 500) {
    return throwError(
      () =>
        new HttpErrorResponse({
          status: 500,
          statusText: 'Internal Server Error',
          url: req.url,
          error: { message: 'Upstream monitoring service failed.' },
        }),
    );
  }

  const escapedPrefix = MONITORING_API_PREFIX.replace(/\//g, '\\/');
  const listMatch = req.url.match(new RegExp(`^${escapedPrefix}/services/?(?:\\?.*)?$`));
  if (req.method === 'GET' && listMatch) {
    const body = backend.getServicesSnapshot();
    return of(new HttpResponse({ status: 200, body }));
  }

  const detailMatch = req.url.match(new RegExp(`^${escapedPrefix}/services/([^/?#]+)`));
  if (req.method === 'GET' && detailMatch) {
    const id = decodeURIComponent(detailMatch[1]!);
    const detail = backend.getServiceDetail(id);
    if (!detail) {
      return throwError(
        () =>
          new HttpErrorResponse({
            status: 404,
            statusText: 'Not Found',
            url: req.url,
            error: { message: `Service "${id}" does not exist.` },
          }),
      );
    }
    return of(new HttpResponse({ status: 200, body: detail }));
  }

  return throwError(
    () =>
      new HttpErrorResponse({
        status: 404,
        statusText: 'Not Found',
        url: req.url,
        error: { message: 'Unknown mock monitoring route.' },
      }),
  );
};
