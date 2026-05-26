import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { forkJoin, of } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { FlujoPasoService } from '../../core/services/flujo-paso.service';
import { FlujoService } from '../../core/services/flujo.service';
import { RolService } from '../../core/services/rol.service';
import { FlujoPaso } from '../../core/models/flujo-paso.model';
import { Flujo } from '../../core/models/flujo.model';
import { Rol } from '../../core/models/rol.model';
import { CardComponent } from '../../shared/atoms/card/card.component';
import { ButtonComponent } from '../../shared/atoms/button/button.component';
import { InputComponent } from '../../shared/atoms/input/input.component';
import { DataTableComponent, TableColumn } from '../../shared/organisms/data-table/data-table.component';
import { FormFieldComponent } from '../../shared/molecules/form-field/form-field.component';
import { IconComponent } from '../../shared/atoms/icon/icon.component';

@Component({
  selector: 'app-flujo-pasos',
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
  templateUrl: './flujo-pasos.component.html',
  styleUrl: './flujo-pasos.component.scss'
})
export class FlujoPasosComponent implements OnInit {
  private fb = inject(FormBuilder);
  private flujoPasoService = inject(FlujoPasoService);
  private flujoService = inject(FlujoService);
  private rolService = inject(RolService);

  flujoPasos: FlujoPaso[] = [];
  flujos: Flujo[] = [];
  roles: Rol[] = [];
  
  loading: boolean = true;
  showModal: boolean = false;
  editingPaso: FlujoPaso | null = null;
  pasoForm: FormGroup;
  errorMessage?: string;
  submitLoading: boolean = false;

  columns: TableColumn[] = [
    { key: 'nombre', title: 'Nombre del Paso' },
    { key: 'flujoNombre', title: 'Flujo' },
    { key: 'rolNombre', title: 'Rol Responsable' },
    { key: 'orden', title: 'Orden' },
    { key: 'obligatorio', title: 'Obligatorio', type: 'boolean' },
    { key: 'estadoResultante', title: 'Estado Resultante' }
  ];

  constructor() {
    this.pasoForm = this.fb.group({
      nombre: ['', [Validators.required, Validators.maxLength(100)]],
      orden: ['', [Validators.required, Validators.min(1)]],
      obligatorio: [true],
      estadoResultante: ['', [Validators.required, Validators.maxLength(50)]],
      flujoId: ['', [Validators.required]],
      rolId: ['', [Validators.required]]
    });
  }

  ngOnInit(): void {
    this.loadData();
  }

  loadData(): void {
    this.loading = true;
    
    forkJoin({
      pasos: this.flujoPasoService.getFlujoPasos().pipe(catchError(() => of([]))),
      flujos: this.flujoService.getFlujos().pipe(catchError(() => of([]))),
      roles: this.rolService.getRoles().pipe(catchError(() => of([])))
    }).subscribe({
      next: (res) => {
        this.flujoPasos = res.pasos;
        this.flujos = res.flujos;
        this.roles = res.roles;
        this.loading = false;
      },
      error: (err) => {
        console.error('Error al cargar datos de pasos:', err);
        this.errorMessage = 'No se pudieron cargar los datos de los pasos de flujo.';
        this.loading = false;
      }
    });
  }

  openCreateModal(): void {
    this.editingPaso = null;
    this.pasoForm.reset({ 
      nombre: '', 
      orden: '', 
      obligatorio: true, 
      estadoResultante: '',
      flujoId: '', 
      rolId: '' 
    });
    this.errorMessage = undefined;
    this.showModal = true;
  }

  openEditModal(paso: FlujoPaso): void {
    this.editingPaso = paso;
    this.pasoForm.patchValue({
      nombre: paso.nombre,
      orden: paso.orden,
      obligatorio: paso.obligatorio,
      estadoResultante: paso.estadoResultante,
      flujoId: paso.flujoId,
      rolId: paso.rolId
    });
    this.errorMessage = undefined;
    this.showModal = true;
  }

  closeModal(): void {
    this.showModal = false;
  }

  onSubmit(): void {
    if (this.pasoForm.invalid) {
      this.pasoForm.markAllAsTouched();
      return;
    }

    this.submitLoading = true;
    this.errorMessage = undefined;
    const formRawVal = this.pasoForm.getRawValue();
    const parsedData = {
      ...formRawVal,
      flujoId: Number(formRawVal.flujoId),
      rolId: Number(formRawVal.rolId)
    };

    if (this.editingPaso) {
      this.flujoPasoService.updateFlujoPaso(this.editingPaso.idFlujoPaso, parsedData).subscribe({
        next: () => {
          this.submitLoading = false;
          this.closeModal();
          this.loadData();
        },
        error: (err) => {
          this.submitLoading = false;
          this.errorMessage = 'Ocurrió un error al actualizar el paso de flujo.';
          console.error(err);
        }
      });
    } else {
      this.flujoPasoService.createFlujoPaso(parsedData).subscribe({
        next: () => {
          this.submitLoading = false;
          this.closeModal();
          this.loadData();
        },
        error: (err) => {
          this.submitLoading = false;
          this.errorMessage = 'Ocurrió un error al crear el paso de flujo.';
          console.error(err);
        }
      });
    }
  }

  onDelete(paso: FlujoPaso): void {
    if (confirm(`¿Está seguro de eliminar el paso "${paso.nombre}"?`)) {
      this.flujoPasoService.deleteFlujoPaso(paso.idFlujoPaso).subscribe({
        next: () => this.loadData(),
        error: (err) => {
          alert('No se pudo eliminar el paso de flujo.');
          console.error(err);
        }
      });
    }
  }

  onView(paso: FlujoPaso): void {
    alert(`Paso de Flujo:\n\nNombre: ${paso.nombre}\nFlujo: ${paso.flujoNombre}\nRol: ${paso.rolNombre}\nOrden: ${paso.orden}\nObligatorio: ${paso.obligatorio ? 'Sí' : 'No'}\nEstado Resultante: ${paso.estadoResultante}`);
  }
}
