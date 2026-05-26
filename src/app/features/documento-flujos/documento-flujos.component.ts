import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { forkJoin, of } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { DocumentoFlujoService } from '../../core/services/documento-flujo.service';
import { DocumentoService } from '../../core/services/documento.service';
import { FlujoService } from '../../core/services/flujo.service';
import { FlujoPasoService } from '../../core/services/flujo-paso.service';
import { DocumentoFlujo } from '../../core/models/documento-flujo.model';
import { Documento } from '../../core/models/documento.model';
import { Flujo } from '../../core/models/flujo.model';
import { FlujoPaso } from '../../core/models/flujo-paso.model';
import { CardComponent } from '../../shared/atoms/card/card.component';
import { ButtonComponent } from '../../shared/atoms/button/button.component';
import { InputComponent } from '../../shared/atoms/input/input.component';
import { DataTableComponent, TableColumn } from '../../shared/organisms/data-table/data-table.component';
import { FormFieldComponent } from '../../shared/molecules/form-field/form-field.component';
import { IconComponent } from '../../shared/atoms/icon/icon.component';

@Component({
  selector: 'app-documento-flujos',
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
  templateUrl: './documento-flujos.component.html',
  styleUrl: './documento-flujos.component.scss'
})
export class DocumentoFlujosComponent implements OnInit {
  private fb = inject(FormBuilder);
  private docFlujoService = inject(DocumentoFlujoService);
  private docService = inject(DocumentoService);
  private flujoService = inject(FlujoService);
  private pasoService = inject(FlujoPasoService);

  docFlujos: DocumentoFlujo[] = [];
  documentos: Documento[] = [];
  flujos: Flujo[] = [];
  pasos: FlujoPaso[] = [];
  
  loading: boolean = true;
  showModal: boolean = false;
  editingDocFlujo: DocumentoFlujo | null = null;
  docFlujoForm: FormGroup;
  errorMessage?: string;
  submitLoading: boolean = false;

  columns: TableColumn[] = [
    { key: 'documentoTitulo', title: 'Documento' },
    { key: 'flujoNombre', title: 'Flujo' },
    { key: 'flujoPasoNombre', title: 'Paso Actual' },
    { key: 'estado', title: 'Estado (Activo)', type: 'boolean' },
    { key: 'fechaInicio', title: 'Fecha Inicio', type: 'date' },
    { key: 'fechaFin', title: 'Fecha Fin', type: 'date' }
  ];

  constructor() {
    this.docFlujoForm = this.fb.group({
      estado: [true],
      documentoId: ['', [Validators.required]],
      flujoId: ['', [Validators.required]],
      flujoPasoId: ['', [Validators.required]]
    });
  }

  ngOnInit(): void {
    this.loadData();
  }

  loadData(): void {
    this.loading = true;
    
    forkJoin({
      docFlujos: this.docFlujoService.getDocumentoFlujos().pipe(catchError(() => of([]))),
      documentos: this.docService.getDocumentos().pipe(catchError(() => of([]))),
      flujos: this.flujoService.getFlujos().pipe(catchError(() => of([]))),
      pasos: this.pasoService.getFlujoPasos().pipe(catchError(() => of([])))
    }).subscribe({
      next: (res) => {
        this.docFlujos = res.docFlujos;
        this.documentos = res.documentos;
        this.flujos = res.flujos;
        this.pasos = res.pasos;
        this.loading = false;
      },
      error: (err) => {
        console.error('Error al cargar datos:', err);
        this.errorMessage = 'No se pudieron cargar los datos.';
        this.loading = false;
      }
    });
  }

  openCreateModal(): void {
    this.editingDocFlujo = null;
    this.docFlujoForm.reset({ 
      estado: true,
      documentoId: '',
      flujoId: '',
      flujoPasoId: ''
    });
    this.docFlujoForm.get('documentoId')?.enable();
    this.docFlujoForm.get('flujoId')?.enable();
    this.errorMessage = undefined;
    this.showModal = true;
  }

  openEditModal(docFlujo: DocumentoFlujo): void {
    this.editingDocFlujo = docFlujo;
    this.docFlujoForm.patchValue({
      estado: docFlujo.estado,
      documentoId: docFlujo.documentoId,
      flujoId: docFlujo.flujoId,
      flujoPasoId: docFlujo.flujoPasoId
    });
    this.docFlujoForm.get('documentoId')?.disable();
    this.docFlujoForm.get('flujoId')?.disable();
    this.errorMessage = undefined;
    this.showModal = true;
  }

  closeModal(): void {
    this.showModal = false;
  }

  onSubmit(): void {
    if (this.docFlujoForm.invalid) {
      this.docFlujoForm.markAllAsTouched();
      return;
    }

    this.submitLoading = true;
    this.errorMessage = undefined;
    const formRawVal = this.docFlujoForm.getRawValue();

    if (this.editingDocFlujo) {
      const updateData = {
        estado: formRawVal.estado,
        flujoPasoId: Number(formRawVal.flujoPasoId)
      };

      this.docFlujoService.updateDocumentoFlujo(this.editingDocFlujo.idDocumentoFlujo, updateData).subscribe({
        next: () => {
          this.submitLoading = false;
          this.closeModal();
          this.loadData();
        },
        error: (err) => {
          this.submitLoading = false;
          this.errorMessage = 'Ocurrió un error al actualizar el documento en flujo.';
          console.error(err);
        }
      });
    } else {
      const createData = {
        estado: formRawVal.estado,
        documentoId: Number(formRawVal.documentoId),
        flujoId: Number(formRawVal.flujoId),
        flujoPasoId: Number(formRawVal.flujoPasoId)
      };

      this.docFlujoService.createDocumentoFlujo(createData).subscribe({
        next: () => {
          this.submitLoading = false;
          this.closeModal();
          this.loadData();
        },
        error: (err) => {
          this.submitLoading = false;
          this.errorMessage = 'Ocurrió un error al iniciar el flujo para el documento.';
          console.error(err);
        }
      });
    }
  }

  onDelete(docFlujo: DocumentoFlujo): void {
    if (confirm(`¿Está seguro de eliminar el registro del documento "${docFlujo.documentoTitulo}" en flujo?`)) {
      this.docFlujoService.deleteDocumentoFlujo(docFlujo.idDocumentoFlujo).subscribe({
        next: () => this.loadData(),
        error: (err) => {
          alert('No se pudo eliminar el registro.');
          console.error(err);
        }
      });
    }
  }

  onView(docFlujo: DocumentoFlujo): void {
    alert(`Documento en Flujo:\n\nDocumento: ${docFlujo.documentoTitulo}\nFlujo: ${docFlujo.flujoNombre}\nPaso: ${docFlujo.flujoPasoNombre}\nEstado: ${docFlujo.estado ? 'Activo' : 'Completado'}`);
  }
}
