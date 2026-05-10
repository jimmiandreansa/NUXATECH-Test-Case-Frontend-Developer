import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { ServiceStatus } from '../../models/service-status.model';

@Component({
  selector: 'app-service-status-badge',
  standalone: true,
  templateUrl: './service-status-badge.component.html',
  styleUrl: './service-status-badge.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ServiceStatusBadgeComponent {
  @Input({ required: true }) status!: ServiceStatus;

  label(): string {
    return this.status;
  }
}
