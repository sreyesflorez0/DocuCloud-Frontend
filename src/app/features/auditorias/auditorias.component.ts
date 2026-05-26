import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AuditoriaService } from '../../core/services/auditoria.service';
import { Auditoria } from '../../core/models/auditoria.model';
import { CardComponent } from '../../shared/atoms/card/card.component';
import { ButtonComponent } from '../../shared/atoms/button/button.component';
import { DataTableComponent, TableColumn } from '../../shared/organisms/data-table/data-table.component';
import { IconComponent } from '../../shared/atoms/icon/icon.component';

@Component({
  selector: 'app-auditorias',
  standalone: true,
  imports: [
    CommonModule,
    CardComponent,
    ButtonComponent,
    DataTableComponent,
    IconComponent
  ],
  templateUrl: './auditorias.component.html',
  styleUrl: './auditorias.component.scss'
})
export class AuditoriasComponent implements OnInit {
  private auditoriaService = inject(AuditoriaService);

  auditorias: Auditoria[] = [];
  loading: boolean = true;
  errorMessage?: string;

  columns: TableColumn[] = [
    { key: 'fechaEvento', title: 'Fecha', type: 'date' },
    { key: 'accion', title: 'Acción' },
    { key: 'entidad', title: 'Entidad' },
    { key: 'usuarioNombreCompleto', title: 'Usuario' },
    { key: 'organizacionNombre', title: 'Organización' }
  ];

  ngOnInit(): void {
    this.loadData();
  }

  loadData(): void {
    this.loading = true;
    this.errorMessage = undefined;
    
    this.auditoriaService.getAuditorias().subscribe({
      next: (res) => {
        // Ordenar por fecha descendente (asumiendo que viene como string ISO)
        this.auditorias = res.sort((a, b) => new Date(b.fechaEvento).getTime() - new Date(a.fechaEvento).getTime());
        this.loading = false;
      },
      error: (err) => {
        console.error('Error al cargar auditorías:', err);
        this.errorMessage = 'No se pudo cargar el historial de auditoría.';
        this.loading = false;
      }
    });
  }

  onView(auditoria: Auditoria): void {
    alert(`Detalle de Auditoría:\n\nID Entidad Afectada: ${auditoria.idEntidad}\nAcción: ${auditoria.accion}\nEntidad: ${auditoria.entidad}\nDescripción: ${auditoria.descripcion}\nUsuario: ${auditoria.usuarioNombreCompleto}\nOrganización: ${auditoria.organizacionNombre}\nFecha: ${auditoria.fechaEvento}`);
  }
}
