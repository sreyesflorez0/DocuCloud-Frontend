import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IconComponent } from '../../atoms/icon/icon.component';
import { CardComponent } from '../../atoms/card/card.component';

@Component({
  selector: 'app-stat-card',
  standalone: true,
  imports: [CommonModule, IconComponent, CardComponent],
  templateUrl: './stat-card.component.html',
  styleUrl: './stat-card.component.scss'
})
export class StatCardComponent {
  @Input() title: string = '';
  @Input() value: string | number = '0';
  @Input() icon: string = 'dashboard';
  @Input() variant: 'primary' | 'secondary' | 'accent' | 'warning' | 'success' | 'danger' = 'primary';
  @Input() description?: string;
  @Input() trend?: string;
  @Input() trendPositive: boolean = true;
}
