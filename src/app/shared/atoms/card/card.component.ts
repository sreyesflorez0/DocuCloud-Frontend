import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-card',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './card.component.html',
  styleUrl: './card.component.scss'
})
export class CardComponent {
  @Input() shadow: 'sm' | 'md' | 'lg' = 'md';
  @Input() hoverable: boolean = false;
  @Input() border: boolean = true;
  @Input() class: string = '';
}
