import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { RolService } from '../../core/services/rol.service';
import { Rol } from '../../core/models/rol.model';
import { CardComponent } from '../../shared/atoms/card/card.component';
import { ButtonComponent } from '../../shared/atoms/button/button.component';
import { InputComponent } from '../../shared/atoms/input/input.component';
import { DataTableComponent, TableColumn } from '../../shared/organisms/data-table/data-table.component';
import { FormFieldComponent } from '../../shared/molecules/form-field/form-field.component';
import { IconComponent } from '../../shared/atoms/icon/icon.component';

@Component({
  selector: 'app-roles',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    CardComponent,
    ButtonComponent,
    InputComponent,
    DataTableComponent,
    FormFieldComponent,
    IconComponent
  ],
  templateUrl: './roles.component.html',
  styleUrl: './roles.component.scss'
})
export class RolesComponent implements OnInit {
  private fb = inject(FormBuilder);
  private rolService = inject(RolService);

  roles: Rol[] = [];
  
  loading: boolean = true;
  showModal: boolean = false;
  editingRol: Rol | null = null;
  rolForm: FormGroup;
  errorMessage?: string;
  submitLoading: boolean = false;

  columns: TableColumn[] = [
    { key: 'nombre', title: 'Nombre' },
    { key: 'descripcion', title: 'Descripción' }
  ];

  constructor() {
    this.rolForm = this.fb.group({
      nombre: ['', [Validators.required, Validators.maxLength(50)]],
      descripcion: ['', [Validators.maxLength(255)]]
    });
  }

  ngOnInit(): void {
    this.loadData();
  }

  loadData(): void {
    this.loading = true;
    
    this.rolService.getRoles().subscribe({
      next: (res) => {
        this.roles = res;
        this.loading = false;
      },
      error: (err) => {
        console.error('Error al cargar datos de roles:', err);
        this.errorMessage = 'No se pudieron cargar los datos de los roles.';
        this.loading = false;
      }
    });
  }

  openCreateModal(): void {
    this.editingRol = null;
    this.rolForm.reset({ nombre: '', descripcion: '' });
    this.errorMessage = undefined;
    this.showModal = true;
  }

  openEditModal(rol: Rol): void {
    this.editingRol = rol;
    this.rolForm.patchValue({
      nombre: rol.nombre,
      descripcion: rol.descripcion
    });
    this.errorMessage = undefined;
    this.showModal = true;
  }

  closeModal(): void {
    this.showModal = false;
  }

  onSubmit(): void {
    if (this.rolForm.invalid) {
      this.rolForm.markAllAsTouched();
      return;
    }

    this.submitLoading = true;
    this.errorMessage = undefined;
    const formRawVal = this.rolForm.getRawValue();

    if (this.editingRol) {
      this.rolService.updateRol(this.editingRol.idRol, formRawVal).subscribe({
        next: () => {
          this.submitLoading = false;
          this.closeModal();
          this.loadData();
        },
        error: (err) => {
          this.submitLoading = false;
          this.errorMessage = 'Ocurrió un error al actualizar el rol.';
          console.error(err);
        }
      });
    } else {
      this.rolService.createRol(formRawVal).subscribe({
        next: () => {
          this.submitLoading = false;
          this.closeModal();
          this.loadData();
        },
        error: (err) => {
          this.submitLoading = false;
          this.errorMessage = 'Ocurrió un error al crear el rol. Verifique si el nombre ya existe.';
          console.error(err);
        }
      });
    }
  }

  onDelete(rol: Rol): void {
    if (confirm(`¿Está seguro de eliminar el rol "${rol.nombre}"?`)) {
      this.rolService.deleteRol(rol.idRol).subscribe({
        next: () => this.loadData(),
        error: (err) => {
          alert('No se pudo eliminar el rol. Es posible que esté en uso.');
          console.error(err);
        }
      });
    }
  }

  onView(rol: Rol): void {
    alert(`Rol:\n\nNombre: ${rol.nombre}\nDescripción: ${rol.descripcion}`);
  }
}
