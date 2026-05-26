import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { forkJoin, of } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { FlujoService } from '../../core/services/flujo.service';
import { OrganizacionService } from '../../core/services/organizacion.service';
import { Flujo } from '../../core/models/flujo.model';
import { Organizacion } from '../../core/models/organizacion.model';
import { CardComponent } from '../../shared/atoms/card/card.component';
import { ButtonComponent } from '../../shared/atoms/button/button.component';
import { InputComponent } from '../../shared/atoms/input/input.component';
import { DataTableComponent, TableColumn } from '../../shared/organisms/data-table/data-table.component';
import { FormFieldComponent } from '../../shared/molecules/form-field/form-field.component';
import { IconComponent } from '../../shared/atoms/icon/icon.component';

@Component({
  selector: 'app-flujos',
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
  templateUrl: './flujos.component.html',
  styleUrl: './flujos.component.scss'
})
export class FlujosComponent implements OnInit {
  private fb = inject(FormBuilder);
  private flujoService = inject(FlujoService);
  private organizacionService = inject(OrganizacionService);

  flujos: Flujo[] = [];
  organizaciones: Organizacion[] = [];
  
  loading: boolean = true;
  showModal: boolean = false;
  editingFlujo: Flujo | null = null;
  flujoForm: FormGroup;
  errorMessage?: string;
  submitLoading: boolean = false;

  columns: TableColumn[] = [
    { key: 'nombre', title: 'Nombre' },
    { key: 'descripcion', title: 'Descripción' },
    { key: 'organizacionNombre', title: 'Organización' }
  ];

  constructor() {
    this.flujoForm = this.fb.group({
      nombre: ['', [Validators.required, Validators.maxLength(100)]],
      descripcion: ['', [Validators.maxLength(255)]],
      organizacionId: ['', [Validators.required]]
    });
  }

  ngOnInit(): void {
    this.loadData();
  }

  loadData(): void {
    this.loading = true;
    
    forkJoin({
      flujos: this.flujoService.getFlujos().pipe(catchError(() => of([]))),
      organizaciones: this.organizacionService.getOrganizaciones().pipe(catchError(() => of([])))
    }).subscribe({
      next: (res) => {
        this.flujos = res.flujos;
        this.organizaciones = res.organizaciones;
        this.loading = false;
      },
      error: (err) => {
        console.error('Error al cargar datos de flujos:', err);
        this.errorMessage = 'No se pudieron cargar los datos de los flujos.';
        this.loading = false;
      }
    });
  }

  openCreateModal(): void {
    this.editingFlujo = null;
    this.flujoForm.reset({ nombre: '', descripcion: '', organizacionId: '' });
    this.flujoForm.get('organizacionId')?.enable();
    this.errorMessage = undefined;
    this.showModal = true;
  }

  openEditModal(flujo: Flujo): void {
    this.editingFlujo = flujo;
    this.flujoForm.patchValue({
      nombre: flujo.nombre,
      descripcion: flujo.descripcion,
      organizacionId: flujo.organizacionId
    });
    this.flujoForm.get('organizacionId')?.disable(); // Depende del DTO, si permite cambiar de org. Por seguridad lo deshabilitamos.
    this.errorMessage = undefined;
    this.showModal = true;
  }

  closeModal(): void {
    this.showModal = false;
  }

  onSubmit(): void {
    if (this.flujoForm.invalid) {
      this.flujoForm.markAllAsTouched();
      return;
    }

    this.submitLoading = true;
    this.errorMessage = undefined;
    const formRawVal = this.flujoForm.getRawValue();

    if (this.editingFlujo) {
      const updateData = {
        nombre: formRawVal.nombre,
        descripcion: formRawVal.descripcion
      };

      this.flujoService.updateFlujo(this.editingFlujo.idFlujo, updateData).subscribe({
        next: () => {
          this.submitLoading = false;
          this.closeModal();
          this.loadData();
        },
        error: (err) => {
          this.submitLoading = false;
          this.errorMessage = 'Ocurrió un error al actualizar el flujo.';
          console.error(err);
        }
      });
    } else {
      const createData = {
        nombre: formRawVal.nombre,
        descripcion: formRawVal.descripcion,
        organizacionId: Number(formRawVal.organizacionId)
      };

      this.flujoService.createFlujo(createData).subscribe({
        next: () => {
          this.submitLoading = false;
          this.closeModal();
          this.loadData();
        },
        error: (err) => {
          this.submitLoading = false;
          this.errorMessage = 'Ocurrió un error al crear el flujo. Verifique si el nombre ya existe.';
          console.error(err);
        }
      });
    }
  }

  onDelete(flujo: Flujo): void {
    if (confirm(`¿Está seguro de eliminar el flujo "${flujo.nombre}"?`)) {
      this.flujoService.deleteFlujo(flujo.idFlujo).subscribe({
        next: () => this.loadData(),
        error: (err) => {
          alert('No se pudo eliminar el flujo. Es posible que esté en uso.');
          console.error(err);
        }
      });
    }
  }

  onView(flujo: Flujo): void {
    alert(`Flujo:\n\nNombre: ${flujo.nombre}\nDescripción: ${flujo.descripcion}\nOrganización: ${flujo.organizacionNombre}`);
  }
}
