import { ChangeDetectionStrategy, Component, DestroyRef, inject, OnInit } from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute } from '@angular/router';
import { map } from 'rxjs/operators';
import { MonitoredService } from '../../models/service-status.model';
import { MonitoringStore } from '../../store/monitoring.store';
import { ErrorStateComponent } from '../../components/error-state/error-state.component';
import { ServiceCardComponent } from '../../components/service-card/service-card.component';
import { SimulatedHttpError } from '../../services/monitoring-api.service';

@Component({
  selector: 'app-dashboard-page',
  standalone: true,
  imports: [ServiceCardComponent, ErrorStateComponent],
  templateUrl: './dashboard-page.component.html',
  styleUrl: './dashboard-page.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DashboardPageComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly store = inject(MonitoringStore);
  private readonly destroyRef = inject(DestroyRef);

  readonly services = toSignal(this.store.services$, { initialValue: [] as MonitoredService[] });
  readonly listError = toSignal(this.store.listError$, { initialValue: null });

  ngOnInit(): void {
    this.route.queryParamMap
      .pipe(
        map((q) => q.get('simulateListError')),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe((raw) => {
        this.store.setListSimulateError(this.parseSimulate(raw));
      });
  }

  retryList(): void {
    this.store.refreshList();
  }

  private parseSimulate(raw: string | null): SimulatedHttpError | undefined {
    if (raw === '404' || raw === '500') return Number(raw) as SimulatedHttpError;
    return undefined;
  }
}
