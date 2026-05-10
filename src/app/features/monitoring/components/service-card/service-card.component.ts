import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MonitoredService } from '../../models/service-status.model';
import { ServiceStatusBadgeComponent } from '../service-status-badge/service-status-badge.component';

@Component({
  selector: 'app-service-card',
  standalone: true,
  imports: [RouterLink, DatePipe, ServiceStatusBadgeComponent],
  templateUrl: './service-card.component.html',
  styleUrl: './service-card.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ServiceCardComponent {
  @Input({ required: true }) service!: MonitoredService;
}
