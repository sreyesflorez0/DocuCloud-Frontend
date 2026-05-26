import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { DocumentoService } from '../../core/services/documento.service';
import { CarpetaService } from '../../core/services/carpeta.service';
import { OrganizacionService } from '../../core/services/organizacion.service';
import { TipoDocumentoService } from '../../core/services/tipo-documento.service';
import { Documento } from '../../core/models/documento.model';
import { Carpeta } from '../../core/models/carpeta.model';
import { Organizacion } from '../../core/models/organizacion.model';
import { TipoDocumento } from '../../core/models/tipo-documento.model';
import { CardComponent } from '../../shared/atoms/card/card.component';
import { ButtonComponent } from '../../shared/atoms/button/button.component';
import { InputComponent } from '../../shared/atoms/input/input.component';
import { DataTableComponent, TableColumn } from '../../shared/organisms/data-table/data-table.component';
import { FormFieldComponent } from '../../shared/molecules/form-field/form-field.component';
import { IconComponent } from '../../shared/atoms/icon/icon.component';
import { forkJoin, of } from 'rxjs';
import { catchError } from 'rxjs/operators';

@Component({
  selector: 'app-documentos',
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
  templateUrl: './documentos.component.html',
  styleUrl: './documentos.component.scss'
})
export class DocumentosComponent implements OnInit {
  private fb = inject(FormBuilder);
  private docService = inject(DocumentoService);
  private carpetaService = inject(CarpetaService);
  private orgService = inject(OrganizacionService);
  private tipoDocService = inject(TipoDocumentoService);

  documentos: Documento[] = [];
  carpetas: Carpeta[] = [];
  organizaciones: Organizacion[] = [];
  tiposDocumento: TipoDocumento[] = [];

  loading: boolean = true;
  showModal: boolean = false;
  editingDocumento: Documento | null = null;
  documentoForm: FormGroup;
  errorMessage?: string;
  submitLoading: boolean = false;

  columns: TableColumn[] = [
    { key: 'titulo', title: 'Título' },
    { key: 'descripcion', title: 'Descripción' },
    { key: 'tipoDocumentoNombre', title: 'Tipo' },
    { key: 'carpetaNombre', title: 'Carpeta' },
    { key: 'organizacionNombre', title: 'Organización' },
    { key: 'estado', title: 'Estado', type: 'boolean' }
  ];

  constructor() {
    this.documentoForm = this.fb.group({
      titulo: ['', [Validators.required, Validators.maxLength(50)]],
      descripcion: ['', [Validators.maxLength(150)]],
      estado: [true],
      carpetaId: ['', [Validators.required]],
      organizacionId: ['', [Validators.required]],
      tipoDocumentoId: ['', [Validators.required]]
    });
  }

  ngOnInit(): void {
    this.loadData();
  }

  loadData(): void {
    this.loading = true;
    
    forkJoin({
      docs: this.docService.getDocumentos().pipe(catchError(() => of([]))),
      folders: this.carpetaService.getCarpetas().pipe(catchError(() => of([]))),
      orgs: this.orgService.getOrganizaciones().pipe(catchError(() => of([]))),
      types: this.tipoDocService.getTiposDocumento().pipe(catchError(() => of([])))
    }).subscribe({
      next: (res) => {
        this.documentos = res.docs;
        this.carpetas = res.folders;
        this.organizaciones = res.orgs.filter(o => o.estado);
        this.tiposDocumento = res.types;
        this.loading = false;
      },
      error: (err) => {
        console.error('Error al cargar datos de documentos:', err);
        this.errorMessage = 'No se pudieron cargar los datos de los documentos.';
        this.loading = false;
      }
    });
  }

  openCreateModal(): void {
    this.editingDocumento = null;
    this.documentoForm.reset({ estado: true, carpetaId: '', organizacionId: '', tipoDocumentoId: '' });
    this.documentoForm.get('organizacionId')?.enable();
    this.errorMessage = undefined;
    this.showModal = true;
  }

  openEditModal(doc: Documento): void {
    this.editingDocumento = doc;
    this.documentoForm.patchValue({
      titulo: doc.titulo,
      descripcion: doc.descripcion,
      estado: doc.estado,
      carpetaId: doc.carpetaId,
      organizacionId: doc.organizacionId,
      tipoDocumentoId: doc.tipoDocumentoId
    });
    this.documentoForm.get('organizacionId')?.disable(); // Organization is not editable in DocumentoUpdateDTO
    this.errorMessage = undefined;
    this.showModal = true;
  }

  closeModal(): void {
    this.showModal = false;
  }

  onSubmit(): void {
    if (this.documentoForm.invalid) {
      this.documentoForm.markAllAsTouched();
      return;
    }

    this.submitLoading = true;
    this.errorMessage = undefined;
    const formRawVal = this.documentoForm.getRawValue();

    if (this.editingDocumento) {
      const updateData = {
        titulo: formRawVal.titulo,
        descripcion: formRawVal.descripcion,
        estado: formRawVal.estado,
        carpetaId: Number(formRawVal.carpetaId),
        tipoDocumentoId: Number(formRawVal.tipoDocumentoId)
      };

      this.docService.updateDocumento(this.editingDocumento.idDocumento, updateData).subscribe({
        next: () => {
          this.submitLoading = false;
          this.closeModal();
          this.loadData();
        },
        error: (err) => {
          this.submitLoading = false;
          this.errorMessage = typeof err.error === 'string' ? err.error : 'Ocurrió un error al actualizar el documento.';
          console.error(err);
        }
      });
    } else {
      const createData = {
        ...formRawVal,
        carpetaId: Number(formRawVal.carpetaId),
        organizacionId: Number(formRawVal.organizacionId),
        tipoDocumentoId: Number(formRawVal.tipoDocumentoId)
      };

      this.docService.createDocumento(createData).subscribe({
        next: () => {
          this.submitLoading = false;
          this.closeModal();
          this.loadData();
        },
        error: (err) => {
          this.submitLoading = false;
          this.errorMessage = typeof err.error === 'string' ? err.error : 'Ocurrió un error al crear el documento.';
          console.error(err);
        }
      });
    }
  }

  onDelete(doc: Documento): void {
    if (confirm(`¿Está seguro de eliminar el documento "${doc.titulo}"?`)) {
      this.docService.deleteDocumento(doc.idDocumento).subscribe({
        next: () => this.loadData(),
        error: (err) => {
          alert('No se pudo eliminar el documento.');
          console.error(err);
        }
      });
    }
  }

  onView(doc: Documento): void {
    alert(`Documento:\n\nTítulo: ${doc.titulo}\nDescripción: ${doc.descripcion}\nTipo: ${doc.tipoDocumentoNombre}\nCarpeta: ${doc.carpetaNombre}\nOrganización: ${doc.organizacionNombre}`);
  }
}
