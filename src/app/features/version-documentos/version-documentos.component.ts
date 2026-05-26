import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { forkJoin, of } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { VersionDocumentoService } from '../../core/services/version-documento.service';
import { DocumentoService } from '../../core/services/documento.service';
import { VersionDocumento } from '../../core/models/version-documento.model';
import { Documento } from '../../core/models/documento.model';
import { CardComponent } from '../../shared/atoms/card/card.component';
import { ButtonComponent } from '../../shared/atoms/button/button.component';
import { InputComponent } from '../../shared/atoms/input/input.component';
import { DataTableComponent, TableColumn } from '../../shared/organisms/data-table/data-table.component';
import { FormFieldComponent } from '../../shared/molecules/form-field/form-field.component';
import { IconComponent } from '../../shared/atoms/icon/icon.component';

@Component({
  selector: 'app-version-documentos',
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
  templateUrl: './version-documentos.component.html',
  styleUrl: './version-documentos.component.scss'
})
export class VersionDocumentosComponent implements OnInit {
  private fb = inject(FormBuilder);
  private versionService = inject(VersionDocumentoService);
  private docService = inject(DocumentoService);

  versiones: VersionDocumento[] = [];
  documentos: Documento[] = [];
  
  loading: boolean = true;
  showModal: boolean = false;
  editingVersion: VersionDocumento | null = null;
  versionForm: FormGroup;
  errorMessage?: string;
  submitLoading: boolean = false;

  columns: TableColumn[] = [
    { key: 'documentoTitulo', title: 'Documento' },
    { key: 'numeroVersion', title: 'Versión' },
    { key: 'nombreArchivo', title: 'Archivo' },
    { key: 'comentarioCambio', title: 'Comentario' },
    { key: 'esActual', title: 'Es Actual', type: 'boolean' },
    { key: 'fechaSubida', title: 'Fecha Subida', type: 'date' }
  ];

  constructor() {
    this.versionForm = this.fb.group({
      numeroVersion: ['', [Validators.required, Validators.min(1)]],
      nombreArchivo: ['', [Validators.required, Validators.maxLength(50)]],
      rutaArchivo: ['', [Validators.required, Validators.maxLength(50)]],
      comentarioCambio: ['', [Validators.maxLength(50)]],
      esActual: [true],
      documentoId: ['', [Validators.required]]
    });
  }

  ngOnInit(): void {
    this.loadData();
  }

  loadData(): void {
    this.loading = true;
    
    forkJoin({
      versiones: this.versionService.getVersionDocumentos().pipe(catchError(() => of([]))),
      documentos: this.docService.getDocumentos().pipe(catchError(() => of([])))
    }).subscribe({
      next: (res) => {
        this.versiones = res.versiones;
        this.documentos = res.documentos;
        this.loading = false;
      },
      error: (err) => {
        console.error('Error al cargar datos:', err);
        this.errorMessage = 'No se pudieron cargar los datos de versiones.';
        this.loading = false;
      }
    });
  }

  openCreateModal(): void {
    this.editingVersion = null;
    this.versionForm.reset({ 
      numeroVersion: '',
      nombreArchivo: '',
      rutaArchivo: '',
      comentarioCambio: '',
      esActual: true,
      documentoId: ''
    });
    this.versionForm.get('documentoId')?.enable();
    this.errorMessage = undefined;
    this.showModal = true;
  }

  openEditModal(version: VersionDocumento): void {
    this.editingVersion = version;
    this.versionForm.patchValue({
      numeroVersion: version.numeroVersion,
      nombreArchivo: version.nombreArchivo,
      rutaArchivo: version.rutaArchivo,
      comentarioCambio: version.comentarioCambio,
      esActual: version.esActual,
      documentoId: version.documentoId
    });
    this.versionForm.get('documentoId')?.disable();
    this.errorMessage = undefined;
    this.showModal = true;
  }

  closeModal(): void {
    this.showModal = false;
  }

  onSubmit(): void {
    if (this.versionForm.invalid) {
      this.versionForm.markAllAsTouched();
      return;
    }

    this.submitLoading = true;
    this.errorMessage = undefined;
    const formRawVal = this.versionForm.getRawValue();

    if (this.editingVersion) {
      // Para actualización
      const updateData = {
        numeroVersion: Number(formRawVal.numeroVersion),
        nombreArchivo: formRawVal.nombreArchivo,
        rutaArchivo: formRawVal.rutaArchivo,
        comentarioCambio: formRawVal.comentarioCambio,
        esActual: formRawVal.esActual
      };

      this.versionService.updateVersionDocumento(this.editingVersion.idVersionDocumento, updateData).subscribe({
        next: () => {
          this.submitLoading = false;
          this.closeModal();
          this.loadData();
        },
        error: (err) => {
          this.submitLoading = false;
          this.errorMessage = 'Ocurrió un error al actualizar la versión.';
          console.error(err);
        }
      });
    } else {
      const createData = {
        numeroVersion: Number(formRawVal.numeroVersion),
        nombreArchivo: formRawVal.nombreArchivo,
        rutaArchivo: formRawVal.rutaArchivo,
        comentarioCambio: formRawVal.comentarioCambio,
        esActual: formRawVal.esActual,
        documentoId: Number(formRawVal.documentoId)
      };

      this.versionService.createVersionDocumento(createData).subscribe({
        next: () => {
          this.submitLoading = false;
          this.closeModal();
          this.loadData();
        },
        error: (err) => {
          this.submitLoading = false;
          this.errorMessage = 'Ocurrió un error al crear la versión.';
          console.error(err);
        }
      });
    }
  }

  onDelete(version: VersionDocumento): void {
    if (confirm(`¿Está seguro de eliminar la versión ${version.numeroVersion} del documento "${version.documentoTitulo}"?`)) {
      this.versionService.deleteVersionDocumento(version.idVersionDocumento).subscribe({
        next: () => this.loadData(),
        error: (err) => {
          alert('No se pudo eliminar la versión.');
          console.error(err);
        }
      });
    }
  }

  onView(version: VersionDocumento): void {
    alert(`Versión de Documento:\n\nDocumento: ${version.documentoTitulo}\nVersión: ${version.numeroVersion}\nArchivo: ${version.nombreArchivo}\nActual: ${version.esActual ? 'Sí' : 'No'}\nComentario: ${version.comentarioCambio || 'Ninguno'}`);
  }
}
