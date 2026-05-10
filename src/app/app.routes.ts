import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./features/monitoring/pages/dashboard-page/dashboard-page.component').then(
        (m) => m.DashboardPageComponent,
      ),
  },
  {
    path: 'services/:serviceId',
    loadComponent: () =>
      import('./features/monitoring/pages/service-detail-page/service-detail-page.component').then(
        (m) => m.ServiceDetailPageComponent,
      ),
  },
  { path: '**', redirectTo: '' },
];
