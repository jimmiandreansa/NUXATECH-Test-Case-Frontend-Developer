import { HttpErrorResponse } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { BehaviorSubject, Observable, Subject, combineLatest, interval, merge, of } from 'rxjs';
import { catchError, map, startWith, switchMap, tap } from 'rxjs/operators';
import { ApiErrorView, MonitoredService, ServiceDetail } from '../models/service-status.model';
import { MonitoringApiService, SimulatedHttpError } from '../services/monitoring-api.service';
import { MONITORING_POLL_INTERVAL_MS } from '../../../shared/constants/monitoring.constants';

function toApiErrorView(err: unknown): ApiErrorView {
  if (err instanceof HttpErrorResponse) {
    const msg =
      typeof err.error === 'object' && err.error && 'message' in err.error
        ? String((err.error as { message: unknown }).message)
        : err.message;
    return { status: err.status, message: msg || 'Request failed' };
  }
  return { status: 0, message: 'Unexpected error' };
}

@Injectable({ providedIn: 'root' })
export class MonitoringStore {
  private readonly api = inject(MonitoringApiService);

  private readonly servicesSubject = new BehaviorSubject<MonitoredService[]>([]);
  readonly services$ = this.servicesSubject.asObservable();

  private readonly listErrorSubject = new BehaviorSubject<ApiErrorView | null>(null);
  readonly listError$ = this.listErrorSubject.asObservable();

  private readonly detailErrorSubject = new BehaviorSubject<ApiErrorView | null>(null);
  readonly detailError$ = this.detailErrorSubject.asObservable();

  private readonly detailManualRefresh$ = new Subject<void>();

  private listSimulate?: SimulatedHttpError;
  private detailSimulate?: SimulatedHttpError;

  constructor() {
    interval(MONITORING_POLL_INTERVAL_MS)
      .pipe(
        startWith(0),
        switchMap(() =>
          this.api.getServices(this.listSimulate).pipe(
            tap((data) => {
              this.servicesSubject.next(data);
              this.listErrorSubject.next(null);
            }),
            catchError((err) => {
              this.listErrorSubject.next(toApiErrorView(err));
              return of(null);
            }),
          ),
        ),
      )
      .subscribe();
  }

  setListSimulateError(code?: SimulatedHttpError): void {
    this.listSimulate = code;
  }

  setDetailSimulateError(code?: SimulatedHttpError): void {
    this.detailSimulate = code;
  }

  watchDetail(serviceId$: Observable<string | null>): Observable<ServiceDetail | null> {
    const poll$ = merge(interval(MONITORING_POLL_INTERVAL_MS).pipe(startWith(0)), this.detailManualRefresh$);
    return combineLatest([serviceId$, poll$]).pipe(
      switchMap(([id]) => {
        if (!id) {
          return of<ServiceDetail | null>(null);
        }
        return this.api.getServiceById(id, this.detailSimulate).pipe(
          tap(() => this.detailErrorSubject.next(null)),
          map((d) => d as ServiceDetail | null),
          catchError((err) => {
            this.detailErrorSubject.next(toApiErrorView(err));
            return of(null);
          }),
        );
      }),
    );
  }

  refreshList(): void {
    this.api
      .getServices(this.listSimulate)
      .pipe(
        tap((data) => {
          this.servicesSubject.next(data);
          this.listErrorSubject.next(null);
        }),
        catchError((err) => {
          this.listErrorSubject.next(toApiErrorView(err));
          return of(null);
        }),
      )
      .subscribe();
  }

  refreshDetail(): void {
    this.detailManualRefresh$.next();
  }
}
