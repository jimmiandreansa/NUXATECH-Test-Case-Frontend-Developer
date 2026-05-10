import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { LogEntry } from '../../models/service-status.model';

@Component({
  selector: 'app-log-stream',
  standalone: true,
  imports: [DatePipe],
  templateUrl: './log-stream.component.html',
  styleUrl: './log-stream.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LogStreamComponent {
  @Input({ required: true }) logs!: LogEntry[];
}
