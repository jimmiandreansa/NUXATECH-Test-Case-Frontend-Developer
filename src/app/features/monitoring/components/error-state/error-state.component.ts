import { ChangeDetectionStrategy, Component, EventEmitter, Input, Output } from '@angular/core';
import { ApiErrorView } from '../../models/service-status.model';

@Component({
  selector: 'app-error-state',
  standalone: true,
  templateUrl: './error-state.component.html',
  styleUrl: './error-state.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ErrorStateComponent {
  @Input({ required: true }) error!: ApiErrorView;
  @Input() title = 'Something went wrong';
  @Output() retry = new EventEmitter<void>();

  headline(): string {
    if (this.error.status === 404) return 'Not found';
    if (this.error.status === 500) return 'Server error';
    if (this.error.status === 0) return 'Network or client error';
    return `Error ${this.error.status}`;
  }
}
