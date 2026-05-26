import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { forkJoin, of } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { TareaFlujoService } from '../../core/services/tarea-flujo.service';
import { DocumentoFlujoService } from '../../core/services/documento-flujo.service';
import { FlujoPasoService } from '../../core/services/flujo-paso.service';
import { UsuarioService } from '../../core/services/usuario.service';
import { TareaFlujo } from '../../core/models/tarea-flujo.model';
import { DocumentoFlujo } from '../../core/models/documento-flujo.model';
import { FlujoPaso } from '../../core/models/flujo-paso.model';
import { Usuario } from '../../core/models/usuario.model';
import { CardComponent } from '../../shared/atoms/card/card.component';
import { ButtonComponent } from '../../shared/atoms/button/button.component';
import { InputComponent } from '../../shared/atoms/input/input.component';
import { DataTableComponent, TableColumn } from '../../shared/organisms/data-table/data-table.component';
import { FormFieldComponent } from '../../shared/molecules/form-field/form-field.component';
import { IconComponent } from '../../shared/atoms/icon/icon.component';

@Component({
  selector: 'app-tarea-flujos',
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
  templateUrl: './tarea-flujos.component.html',
  styleUrl: './tarea-flujos.component.scss'
})
export class TareaFlujosComponent implements OnInit {
  private fb = inject(FormBuilder);
  private tareaService = inject(TareaFlujoService);
  private docFlujoService = inject(DocumentoFlujoService);
  private pasoService = inject(FlujoPasoService);
  private usuarioService = inject(UsuarioService);

  tareas: TareaFlujo[] = [];
  docFlujos: DocumentoFlujo[] = [];
  pasos: FlujoPaso[] = [];
  usuarios: Usuario[] = [];
  
  loading: boolean = true;
  showModal: boolean = false;
  editingTarea: TareaFlujo | null = null;
  tareaForm: FormGroup;
  errorMessage?: string;
  submitLoading: boolean = false;

  columns: TableColumn[] = [
    { key: 'usuarioNombreCompleto', title: 'Usuario Asignado' },
    { key: 'flujoPasoNombre', title: 'Paso' },
    { key: 'comentario', title: 'Comentario' },
    { key: 'estadoTarea', title: 'Completada', type: 'boolean' },
    { key: 'fechaAsignacion', title: 'Asignación', type: 'date' },
    { key: 'fechaResolucion', title: 'Resolución', type: 'date' }
  ];

  constructor() {
    this.tareaForm = this.fb.group({
      estadoTarea: [false],
      comentario: ['', [Validators.maxLength(500)]],
      documentoFlujoId: ['', [Validators.required]],
      flujoPasoId: ['', [Validators.required]],
      usuarioId: ['', [Validators.required]]
    });
  }

  ngOnInit(): void {
    this.loadData();
  }

  loadData(): void {
    this.loading = true;
    
    forkJoin({
      tareas: this.tareaService.getTareaFlujos().pipe(catchError(() => of([]))),
      docFlujos: this.docFlujoService.getDocumentoFlujos().pipe(catchError(() => of([]))),
      pasos: this.pasoService.getFlujoPasos().pipe(catchError(() => of([]))),
      usuarios: this.usuarioService.getUsuarios().pipe(catchError(() => of([])))
    }).subscribe({
      next: (res) => {
        this.tareas = res.tareas;
        this.docFlujos = res.docFlujos;
        this.pasos = res.pasos;
        this.usuarios = res.usuarios;
        this.loading = false;
      },
      error: (err) => {
        console.error('Error al cargar datos:', err);
        this.errorMessage = 'No se pudieron cargar los datos de tareas.';
        this.loading = false;
      }
    });
  }

  openCreateModal(): void {
    this.editingTarea = null;
    this.tareaForm.reset({ 
      estadoTarea: false,
      comentario: '',
      documentoFlujoId: '',
      flujoPasoId: '',
      usuarioId: ''
    });
    this.tareaForm.get('documentoFlujoId')?.enable();
    this.errorMessage = undefined;
    this.showModal = true;
  }

  openEditModal(tarea: TareaFlujo): void {
    this.editingTarea = tarea;
    this.tareaForm.patchValue({
      estadoTarea: tarea.estadoTarea,
      comentario: tarea.comentario,
      documentoFlujoId: tarea.documentoFlujoId,
      flujoPasoId: tarea.flujoPasoId,
      usuarioId: tarea.usuarioId
    });
    this.tareaForm.get('documentoFlujoId')?.disable();
    this.errorMessage = undefined;
    this.showModal = true;
  }

  closeModal(): void {
    this.showModal = false;
  }

  onSubmit(): void {
    if (this.tareaForm.invalid) {
      this.tareaForm.markAllAsTouched();
      return;
    }

    this.submitLoading = true;
    this.errorMessage = undefined;
    const formRawVal = this.tareaForm.getRawValue();

    if (this.editingTarea) {
      const updateData = {
        estadoTarea: formRawVal.estadoTarea,
        comentario: formRawVal.comentario,
        flujoPasoId: Number(formRawVal.flujoPasoId),
        usuarioId: Number(formRawVal.usuarioId)
      };

      this.tareaService.updateTareaFlujo(this.editingTarea.idTareaFlujo, updateData).subscribe({
        next: () => {
          this.submitLoading = false;
          this.closeModal();
          this.loadData();
        },
        error: (err) => {
          this.submitLoading = false;
          this.errorMessage = 'Ocurrió un error al actualizar la tarea.';
          console.error(err);
        }
      });
    } else {
      const createData = {
        estadoTarea: formRawVal.estadoTarea,
        comentario: formRawVal.comentario,
        documentoFlujoId: Number(formRawVal.documentoFlujoId),
        flujoPasoId: Number(formRawVal.flujoPasoId),
        usuarioId: Number(formRawVal.usuarioId)
      };

      this.tareaService.createTareaFlujo(createData).subscribe({
        next: () => {
          this.submitLoading = false;
          this.closeModal();
          this.loadData();
        },
        error: (err) => {
          this.submitLoading = false;
          this.errorMessage = 'Ocurrió un error al asignar la tarea.';
          console.error(err);
        }
      });
    }
  }

  onDelete(tarea: TareaFlujo): void {
    if (confirm(`¿Está seguro de eliminar la tarea asignada a "${tarea.usuarioNombreCompleto}"?`)) {
      this.tareaService.deleteTareaFlujo(tarea.idTareaFlujo).subscribe({
        next: () => this.loadData(),
        error: (err) => {
          alert('No se pudo eliminar la tarea.');
          console.error(err);
        }
      });
    }
  }

  onView(tarea: TareaFlujo): void {
    alert(`Tarea de Flujo:\n\nUsuario: ${tarea.usuarioNombreCompleto}\nPaso: ${tarea.flujoPasoNombre}\nComentario: ${tarea.comentario || 'N/A'}\nCompletada: ${tarea.estadoTarea ? 'Sí' : 'No'}\nAsignada: ${tarea.fechaAsignacion}`);
  }
}
