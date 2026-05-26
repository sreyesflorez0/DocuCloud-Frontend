import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { OrganizacionService } from '../../core/services/organizacion.service';
import { Organizacion } from '../../core/models/organizacion.model';
import { CardComponent } from '../../shared/atoms/card/card.component';
import { ButtonComponent } from '../../shared/atoms/button/button.component';
import { InputComponent } from '../../shared/atoms/input/input.component';
import { DataTableComponent, TableColumn } from '../../shared/organisms/data-table/data-table.component';
import { IconComponent } from '../../shared/atoms/icon/icon.component';

@Component({
  selector: 'app-organizaciones',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    CardComponent,
    ButtonComponent,
    InputComponent,
    DataTableComponent,
    IconComponent
  ],
  templateUrl: './organizaciones.component.html',
  styleUrl: './organizaciones.component.scss'
})
export class OrganizacionesComponent implements OnInit {
  private fb = inject(FormBuilder);
  private orgService = inject(OrganizacionService);

  organizaciones: Organizacion[] = [];
  loading: boolean = true;
  showModal: boolean = false;
  editingOrg: Organizacion | null = null;
  orgForm: FormGroup;
  errorMessage?: string;
  submitLoading: boolean = false;

  columns: TableColumn[] = [
    { key: 'nombre', title: 'Nombre' },
    { key: 'direccion', title: 'Dirección' },
    { key: 'telefono', title: 'Teléfono' },
    { key: 'correo', title: 'Correo' },
    { key: 'estado', title: 'Estado', type: 'boolean' }
  ];

  constructor() {
    this.orgForm = this.fb.group({
      nombre: ['', [Validators.required, Validators.maxLength(150)]],
      direccion: ['', [Validators.required, Validators.maxLength(150)]],
      telefono: ['', [Validators.required, Validators.maxLength(15)]],
      correo: ['', [Validators.required, Validators.email, Validators.maxLength(100)]],
      estado: [true]
    });
  }

  ngOnInit(): void {
    this.loadOrganizaciones();
  }

  loadOrganizaciones(): void {
    this.loading = true;
    this.orgService.getOrganizaciones().subscribe({
      next: (data) => {
        this.organizaciones = data;
        this.loading = false;
      },
      error: (err) => {
        console.error('Error al cargar organizaciones:', err);
        this.errorMessage = 'No se pudo establecer conexión con el servidor.';
        this.loading = false;
      }
    });
  }

  openCreateModal(): void {
    this.editingOrg = null;
    this.orgForm.reset({ estado: true });
    this.errorMessage = undefined;
    this.showModal = true;
  }

  openEditModal(org: Organizacion): void {
    this.editingOrg = org;
    this.orgForm.patchValue({
      nombre: org.nombre,
      direccion: org.direccion,
      telefono: org.telefono,
      correo: org.correo,
      estado: org.estado
    });
    this.errorMessage = undefined;
    this.showModal = true;
  }

  closeModal(): void {
    this.showModal = false;
  }

  onSubmit(): void {
    if (this.orgForm.invalid) {
      this.orgForm.markAllAsTouched();
      return;
    }

    this.submitLoading = true;
    this.errorMessage = undefined;
    const formVal = this.orgForm.value;

    if (this.editingOrg) {
      this.orgService.updateOrganizacion(this.editingOrg.idOrganizacion, formVal).subscribe({
        next: () => {
          this.submitLoading = false;
          this.closeModal();
          this.loadOrganizaciones();
        },
        error: (err) => {
          this.submitLoading = false;
          this.errorMessage = typeof err.error === 'string' ? err.error : 'Ocurrió un error al actualizar la organización.';
          console.error(err);
        }
      });
    } else {
      this.orgService.createOrganizacion(formVal).subscribe({
        next: () => {
          this.submitLoading = false;
          this.closeModal();
          this.loadOrganizaciones();
        },
        error: (err) => {
          this.submitLoading = false;
          this.errorMessage = typeof err.error === 'string' ? err.error : 'Ocurrió un error al crear la organización.';
          console.error(err);
        }
      });
    }
  }

  onDelete(org: Organizacion): void {
    if (confirm(`¿Está seguro de eliminar la organización "${org.nombre}"?`)) {
      this.orgService.deleteOrganizacion(org.idOrganizacion).subscribe({
        next: () => this.loadOrganizaciones(),
        error: (err) => {
          alert('No se pudo eliminar la organización porque está siendo utilizada por otras entidades.');
          console.error(err);
        }
      });
    }
  }

  onView(org: Organizacion): void {
    alert(`Detalles:\n\nNombre: ${org.nombre}\nDirección: ${org.direccion}\nTeléfono: ${org.telefono}\nCorreo: ${org.correo}`);
  }
}
