import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { CarpetaService } from '../../core/services/carpeta.service';
import { OrganizacionService } from '../../core/services/organizacion.service';
import { Carpeta } from '../../core/models/carpeta.model';
import { Organizacion } from '../../core/models/organizacion.model';
import { CardComponent } from '../../shared/atoms/card/card.component';
import { ButtonComponent } from '../../shared/atoms/button/button.component';
import { InputComponent } from '../../shared/atoms/input/input.component';
import { DataTableComponent, TableColumn } from '../../shared/organisms/data-table/data-table.component';
import { FormFieldComponent } from '../../shared/molecules/form-field/form-field.component';
import { IconComponent } from '../../shared/atoms/icon/icon.component';
import { forkJoin, of } from 'rxjs';
import { catchError } from 'rxjs/operators';

@Component({
  selector: 'app-carpetas',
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
  templateUrl: './carpetas.component.html',
  styleUrl: './carpetas.component.scss'
})
export class CarpetasComponent implements OnInit {
  private fb = inject(FormBuilder);
  private carpetaService = inject(CarpetaService);
  private orgService = inject(OrganizacionService);

  carpetas: Carpeta[] = [];
  organizaciones: Organizacion[] = [];
  
  loading: boolean = true;
  showModal: boolean = false;
  editingCarpeta: Carpeta | null = null;
  carpetaForm: FormGroup;
  errorMessage?: string;
  submitLoading: boolean = false;

  columns: TableColumn[] = [
    { key: 'nombre', title: 'Nombre de Carpeta' },
    { key: 'descripcion', title: 'Descripción' },
    { key: 'organizacionNombre', title: 'Organización' }
  ];

  constructor() {
    this.carpetaForm = this.fb.group({
      nombre: ['', [Validators.required, Validators.maxLength(50)]],
      descripcion: ['', [Validators.maxLength(100)]],
      organizacionId: ['', [Validators.required]]
    });
  }

  ngOnInit(): void {
    this.loadData();
  }

  loadData(): void {
    this.loading = true;
    
    forkJoin({
      carpetas: this.carpetaService.getCarpetas().pipe(catchError(() => of([]))),
      orgs: this.orgService.getOrganizaciones().pipe(catchError(() => of([])))
    }).subscribe({
      next: (res) => {
        this.carpetas = res.carpetas;
        this.organizaciones = res.orgs.filter(o => o.estado); // Only active organizations
        this.loading = false;
      },
      error: (err) => {
        console.error('Error al cargar datos de carpetas:', err);
        this.errorMessage = 'No se pudieron cargar los datos de las carpetas.';
        this.loading = false;
      }
    });
  }

  openCreateModal(): void {
    this.editingCarpeta = null;
    this.carpetaForm.reset({ organizacionId: '' });
    this.carpetaForm.get('organizacionId')?.enable();
    this.errorMessage = undefined;
    this.showModal = true;
  }

  openEditModal(carpeta: Carpeta): void {
    this.editingCarpeta = carpeta;
    this.carpetaForm.patchValue({
      nombre: carpeta.nombre,
      descripcion: carpeta.descripcion,
      organizacionId: carpeta.organizacionId
    });
    this.carpetaForm.get('organizacionId')?.disable(); // According to CarpetaUpdateDTO, organization is not updatable
    this.errorMessage = undefined;
    this.showModal = true;
  }

  closeModal(): void {
    this.showModal = false;
  }

  onSubmit(): void {
    if (this.carpetaForm.invalid) {
      this.carpetaForm.markAllAsTouched();
      return;
    }

    this.submitLoading = true;
    this.errorMessage = undefined;
    const formRawVal = this.carpetaForm.getRawValue();

    if (this.editingCarpeta) {
      const updateData = {
        nombre: formRawVal.nombre,
        descripcion: formRawVal.descripcion
      };

      this.carpetaService.updateCarpeta(this.editingCarpeta.idCarpeta, updateData).subscribe({
        next: () => {
          this.submitLoading = false;
          this.closeModal();
          this.loadData();
        },
        error: (err) => {
          this.submitLoading = false;
          this.errorMessage = typeof err.error === 'string' ? err.error : 'Ocurrió un error al actualizar la carpeta.';
          console.error(err);
        }
      });
    } else {
      const createData = {
        ...formRawVal,
        organizacionId: Number(formRawVal.organizacionId)
      };

      this.carpetaService.createCarpeta(createData).subscribe({
        next: () => {
          this.submitLoading = false;
          this.closeModal();
          this.loadData();
        },
        error: (err) => {
          this.submitLoading = false;
          this.errorMessage = typeof err.error === 'string' ? err.error : 'Ocurrió un error al crear la carpeta.';
          console.error(err);
        }
      });
    }
  }

  onDelete(carpeta: Carpeta): void {
    if (confirm(`¿Está seguro de eliminar la carpeta "${carpeta.nombre}"?`)) {
      this.carpetaService.deleteCarpeta(carpeta.idCarpeta).subscribe({
        next: () => this.loadData(),
        error: (err) => {
          alert('No se pudo eliminar la carpeta ya que contiene documentos.');
          console.error(err);
        }
      });
    }
  }

  onView(carpeta: Carpeta): void {
    alert(`Carpeta:\n\nNombre: ${carpeta.nombre}\nDescripción: ${carpeta.descripcion}\nOrganización: ${carpeta.organizacionNombre}`);
  }
}
