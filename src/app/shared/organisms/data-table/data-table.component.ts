import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IconComponent } from '../../atoms/icon/icon.component';
import { ButtonComponent } from '../../atoms/button/button.component';
import { BadgeComponent } from '../../atoms/badge/badge.component';

export interface TableColumn {
  key: string;
  title: string;
  type?: 'text' | 'boolean' | 'date' | 'badge';
  badgeVariants?: { [key: string]: 'primary' | 'success' | 'danger' | 'warning' | 'info' };
}

@Component({
  selector: 'app-data-table',
  standalone: true,
  imports: [CommonModule, IconComponent, ButtonComponent, BadgeComponent],
  templateUrl: './data-table.component.html',
  styleUrl: './data-table.component.scss'
})
export class DataTableComponent {
  @Input() columns: TableColumn[] = [];
  @Input() data: any[] = [];
  @Input() loading: boolean = false;
  @Input() emptyMessage: string = 'No se encontraron registros.';
  @Input() showActions: boolean = true;
  @Input() actionsTitle: string = 'Acciones';

  @Output() view = new EventEmitter<any>();
  @Output() edit = new EventEmitter<any>();
  @Output() delete = new EventEmitter<any>();

  onView(row: any): void {
    this.view.emit(row);
  }

  onEdit(row: any): void {
    this.edit.emit(row);
  }

  onDelete(row: any): void {
    this.delete.emit(row);
  }

  getNestedValue(obj: any, path: string): any {
    return path.split('.').reduce((acc, part) => acc && acc[part], obj);
  }
}
