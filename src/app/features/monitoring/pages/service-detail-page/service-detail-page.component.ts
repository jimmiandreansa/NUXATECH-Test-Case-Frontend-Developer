import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, DestroyRef, inject, OnInit } from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { map } from 'rxjs/operators';
import { MonitoringStore } from '../../store/monitoring.store';
import { ErrorStateComponent } from '../../components/error-state/error-state.component';
import { LogStreamComponent } from '../../components/log-stream/log-stream.component';
import { ServiceStatusBadgeComponent } from '../../components/service-status-badge/service-status-badge.component';
import { SimulatedHttpError } from '../../services/monitoring-api.service';

@Component({
  selector: 'app-service-detail-page',
  standalone: true,
  imports: [RouterLink, DatePipe, ServiceStatusBadgeComponent, LogStreamComponent, ErrorStateComponent],
  templateUrl: './service-detail-page.component.html',
  styleUrl: './service-detail-page.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ServiceDetailPageComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly store = inject(MonitoringStore);
  private readonly destroyRef = inject(DestroyRef);

  private readonly serviceId$ = this.route.paramMap.pipe(map((p) => p.get('serviceId')));

  readonly detail = toSignal(this.store.watchDetail(this.serviceId$), { initialValue: null });
  readonly detailError = toSignal(this.store.detailError$, { initialValue: null });

  ngOnInit(): void {
    this.route.queryParamMap
      .pipe(
        map((q) => q.get('simulateDetailError')),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe((raw) => {
        this.store.setDetailSimulateError(this.parseSimulate(raw));
      });
  }

  retryDetail(): void {
    this.store.refreshDetail();
  }

  private parseSimulate(raw: string | null): SimulatedHttpError | undefined {
    if (raw === '404' || raw === '500') return Number(raw) as SimulatedHttpError;
    return undefined;
  }
}
