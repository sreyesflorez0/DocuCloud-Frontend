import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { TipoDocumentoService } from '../../core/services/tipo-documento.service';
import { OrganizacionService } from '../../core/services/organizacion.service';
import { FlujoService } from '../../core/services/flujo.service';
import { TipoDocumento } from '../../core/models/tipo-documento.model';
import { Organizacion } from '../../core/models/organizacion.model';
import { Flujo } from '../../core/models/flujo.model';
import { CardComponent } from '../../shared/atoms/card/card.component';
import { ButtonComponent } from '../../shared/atoms/button/button.component';
import { InputComponent } from '../../shared/atoms/input/input.component';
import { DataTableComponent, TableColumn } from '../../shared/organisms/data-table/data-table.component';
import { FormFieldComponent } from '../../shared/molecules/form-field/form-field.component';
import { IconComponent } from '../../shared/atoms/icon/icon.component';
import { forkJoin, of } from 'rxjs';
import { catchError } from 'rxjs/operators';

@Component({
  selector: 'app-tipos-documento',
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
  templateUrl: './tipos-documento.component.html',
  styleUrl: './tipos-documento.component.scss'
})
export class TiposDocumentoComponent implements OnInit {
  private fb = inject(FormBuilder);
  private tipoDocService = inject(TipoDocumentoService);
  private orgService = inject(OrganizacionService);
  private flujoService = inject(FlujoService);

  tiposDocumento: TipoDocumento[] = [];
  organizaciones: Organizacion[] = [];
  flujos: Flujo[] = [];

  loading: boolean = true;
  showModal: boolean = false;
  editingTipo: TipoDocumento | null = null;
  tipoForm: FormGroup;
  errorMessage?: string;
  submitLoading: boolean = false;

  columns: TableColumn[] = [
    { key: 'nombre', title: 'Nombre' },
    { key: 'descripcion', title: 'Descripción' },
    { key: 'organizacionNombre', title: 'Organización' },
    { key: 'flujoNombre', title: 'Flujo de Trabajo' },
    { key: 'activo', title: 'Activo', type: 'boolean' },
    { key: 'requiereAprobacion', title: 'Requiere Aprobación', type: 'boolean' }
  ];

  constructor() {
    this.tipoForm = this.fb.group({
      nombre: ['', [Validators.required, Validators.maxLength(50)]],
      descripcion: ['', [Validators.maxLength(150)]],
      activo: [true],
      requiereAprobacion: [false],
      organizacionId: ['', [Validators.required]],
      flujoId: ['']
    });
  }

  ngOnInit(): void {
    this.loadData();
  }

  loadData(): void {
    this.loading = true;
    this.errorMessage = undefined;

    forkJoin({
      types: this.tipoDocService.getTiposDocumento().pipe(catchError(() => of([]))),
      orgs: this.orgService.getOrganizaciones().pipe(catchError(() => of([]))),
      flows: this.flujoService.getFlujos().pipe(catchError(() => of([])))
    }).subscribe({
      next: (res) => {
        this.tiposDocumento = res.types;
        this.organizaciones = res.orgs.filter(o => o.estado);
        this.flujos = res.flows;
        this.loading = false;
      },
      error: (err) => {
        console.error('Error al cargar datos:', err);
        this.errorMessage = 'No se pudieron cargar los datos de los tipos de documento.';
        this.loading = false;
      }
    });
  }

  openCreateModal(): void {
    this.editingTipo = null;
    this.tipoForm.reset({ activo: true, requiereAprobacion: false, organizacionId: '', flujoId: '' });
    this.tipoForm.get('organizacionId')?.enable();
    this.errorMessage = undefined;
    this.showModal = true;
  }

  openEditModal(tipo: TipoDocumento): void {
    this.editingTipo = tipo;
    this.tipoForm.patchValue({
      nombre: tipo.nombre,
      descripcion: tipo.descripcion,
      activo: tipo.activo,
      requiereAprobacion: tipo.requiereAprobacion,
      organizacionId: tipo.organizacionId,
      flujoId: tipo.flujoId || ''
    });
    this.tipoForm.get('organizacionId')?.disable();
    this.errorMessage = undefined;
    this.showModal = true;
  }

  closeModal(): void {
    this.showModal = false;
  }

  onSubmit(): void {
    if (this.tipoForm.invalid) {
      this.tipoForm.markAllAsTouched();
      return;
    }

    this.submitLoading = true;
    this.errorMessage = undefined;
    const formRawVal = this.tipoForm.getRawValue();

    // Prepare DTO payload
    const flujoVal = formRawVal.flujoId === '' || formRawVal.flujoId === null || formRawVal.flujoId === undefined ? undefined : Number(formRawVal.flujoId);

    if (this.editingTipo) {
      const updateData: Partial<TipoDocumento> = {
        nombre: formRawVal.nombre,
        descripcion: formRawVal.descripcion,
        activo: formRawVal.activo,
        requiereAprobacion: formRawVal.requiereAprobacion,
        flujoId: flujoVal
      };

      this.tipoDocService.updateTipoDocumento(this.editingTipo.idTipoDocumento, updateData).subscribe({
        next: () => {
          this.submitLoading = false;
          this.closeModal();
          this.loadData();
        },
        error: (err) => {
          this.submitLoading = false;
          this.errorMessage = typeof err.error === 'string' ? err.error : 'Ocurrió un error al actualizar el tipo de documento.';
          console.error(err);
        }
      });
    } else {
      const createData: Partial<TipoDocumento> = {
        nombre: formRawVal.nombre,
        descripcion: formRawVal.descripcion,
        activo: formRawVal.activo,
        requiereAprobacion: formRawVal.requiereAprobacion,
        organizacionId: Number(formRawVal.organizacionId),
        flujoId: flujoVal
      };

      this.tipoDocService.createTipoDocumento(createData).subscribe({
        next: () => {
          this.submitLoading = false;
          this.closeModal();
          this.loadData();
        },
        error: (err) => {
          this.submitLoading = false;
          this.errorMessage = typeof err.error === 'string' ? err.error : 'Ocurrió un error al crear el tipo de documento.';
          console.error(err);
        }
      });
    }
  }

  onDelete(tipo: TipoDocumento): void {
    if (confirm(`¿Está seguro de eliminar el tipo de documento "${tipo.nombre}"?`)) {
      this.tipoDocService.deleteTipoDocumento(tipo.idTipoDocumento).subscribe({
        next: () => this.loadData(),
        error: (err) => {
          alert('No se pudo eliminar el tipo de documento porque está en uso.');
          console.error(err);
        }
      });
    }
  }

  onView(tipo: TipoDocumento): void {
    alert(`Tipo de Documento:\n\nNombre: ${tipo.nombre}\nDescripción: ${tipo.descripcion}\nOrganización: ${tipo.organizacionNombre}\nFlujo: ${tipo.flujoNombre || 'Ninguno'}\nActivo: ${tipo.activo ? 'Sí' : 'No'}\nRequiere Aprobación: ${tipo.requiereAprobacion ? 'Sí' : 'No'}`);
  }
}
