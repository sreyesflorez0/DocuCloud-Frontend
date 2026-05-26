import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute } from '@angular/router';
import { CardComponent } from '../shared/atoms/card/card.component';
import { IconComponent } from '../shared/atoms/icon/icon.component';

@Component({
  selector: 'app-feature-placeholder',
  standalone: true,
  imports: [CommonModule, CardComponent, IconComponent],
  template: `
    <div class="placeholder-container fade-in">
      <app-card [border]="true" shadow="sm">
        <div class="placeholder-content">
          <div class="placeholder-icon-wrapper">
            <app-icon [name]="icon" [size]="48" class="placeholder-icon"></app-icon>
          </div>
          <h2 class="placeholder-title">Módulo de {{ title }}</h2>
          <p class="placeholder-desc">
            Este módulo se encuentra en construcción para la siguiente fase de desarrollo de DocuCloud.
          </p>
        </div>
      </app-card>
    </div>
  `,
  styles: [`
    .placeholder-container {
      display: flex;
      justify-content: center;
      align-items: center;
      padding: var(--space-xl);
      min-height: 400px;
    }
    .placeholder-content {
      display: flex;
      flex-direction: column;
      align-items: center;
      text-align: center;
      padding: var(--space-xl) 0;
      max-width: 480px;
    }
    .placeholder-icon-wrapper {
      display: flex;
      align-items: center;
      justify-content: center;
      width: 5rem;
      height: 5rem;
      border-radius: 50%;
      background-color: var(--color-primary-50);
      color: var(--color-primary);
      margin-bottom: var(--space-lg);
    }
    .placeholder-title {
      font-size: 1.5rem;
      font-weight: 700;
      color: var(--color-text);
      margin-bottom: var(--space-sm);
    }
    .placeholder-desc {
      font-size: 0.875rem;
      color: var(--color-text-secondary);
      line-height: 1.6;
    }
  `]
})
export class FeaturePlaceholderComponent {
  private route = inject(ActivatedRoute);

  title: string = '';
  icon: string = 'document';

  ngOnInit(): void {
    this.route.data.subscribe(data => {
      this.title = data['title'] || 'Módulo';
      this.icon = data['icon'] || 'document';
    });
  }
}
