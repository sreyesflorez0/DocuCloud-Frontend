import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { UsuarioService } from '../../core/services/usuario.service';
import { RolService } from '../../core/services/rol.service';
import { OrganizacionService } from '../../core/services/organizacion.service';
import { Usuario } from '../../core/models/usuario.model';
import { Rol } from '../../core/models/rol.model';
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
  selector: 'app-usuarios',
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
  templateUrl: './usuarios.component.html',
  styleUrl: './usuarios.component.scss'
})
export class UsuariosComponent implements OnInit {
  private fb = inject(FormBuilder);
  private usuarioService = inject(UsuarioService);
  private rolService = inject(RolService);
  private orgService = inject(OrganizacionService);

  usuarios: Usuario[] = [];
  roles: Rol[] = [];
  organizaciones: Organizacion[] = [];
  
  loading: boolean = true;
  showModal: boolean = false;
  editingUsuario: Usuario | null = null;
  usuarioForm: FormGroup;
  errorMessage?: string;
  submitLoading: boolean = false;

  columns: TableColumn[] = [
    { key: 'nombre', title: 'Nombre' },
    { key: 'apellido', title: 'Apellido' },
    { key: 'correo', title: 'Correo' },
    { key: 'rolNombre', title: 'Rol' },
    { key: 'organizacionNombre', title: 'Organización' },
    { key: 'estado', title: 'Estado', type: 'boolean' }
  ];

  constructor() {
    this.usuarioForm = this.fb.group({
      nombre: ['', [Validators.required, Validators.maxLength(50)]],
      apellido: ['', [Validators.required, Validators.maxLength(50)]],
      correo: ['', [Validators.required, Validators.email, Validators.maxLength(100)]],
      contrasena: ['', [Validators.maxLength(100)]],
      estado: [true],
      rolId: ['', [Validators.required]],
      organizacionId: ['', [Validators.required]]
    });
  }

  ngOnInit(): void {
    this.loadData();
  }

  loadData(): void {
    this.loading = true;
    
    // Fetch users, roles, and organizations concurrently
    forkJoin({
      users: this.usuarioService.getUsuarios().pipe(catchError(() => of([]))),
      roles: this.rolService.getRoles().pipe(catchError(() => of([]))),
      orgs: this.orgService.getOrganizaciones().pipe(catchError(() => of([])))
    }).subscribe({
      next: (res) => {
        this.usuarios = res.users;
        this.roles = res.roles;
        this.organizaciones = res.orgs;
        this.loading = false;
      },
      error: (err) => {
        console.error('Error al cargar datos de usuarios:', err);
        this.errorMessage = 'No se pudieron cargar los datos de los usuarios.';
        this.loading = false;
      }
    });
  }

  openCreateModal(): void {
    this.editingUsuario = null;
    this.usuarioForm.reset({ estado: true, rolId: '', organizacionId: '' });
    this.usuarioForm.get('contrasena')?.setValidators([Validators.required, Validators.minLength(6)]);
    this.usuarioForm.get('contrasena')?.updateValueAndValidity();
    this.usuarioForm.get('organizacionId')?.enable(); // Enable changing org on create
    this.errorMessage = undefined;
    this.showModal = true;
  }

  openEditModal(user: Usuario): void {
    this.editingUsuario = user;
    this.usuarioForm.patchValue({
      nombre: user.nombre,
      apellido: user.apellido,
      correo: user.correo,
      contrasena: '',
      estado: user.estado,
      rolId: user.rolId,
      organizacionId: user.organizacionId
    });
    // Password is not required on edit
    this.usuarioForm.get('contrasena')?.setValidators([Validators.minLength(6)]);
    this.usuarioForm.get('contrasena')?.updateValueAndValidity();
    this.usuarioForm.get('organizacionId')?.disable(); // Disable changing org on edit as per DTO
    this.errorMessage = undefined;
    this.showModal = true;
  }

  closeModal(): void {
    this.showModal = false;
  }

  onSubmit(): void {
    if (this.usuarioForm.invalid) {
      this.usuarioForm.markAllAsTouched();
      return;
    }

    this.submitLoading = true;
    this.errorMessage = undefined;
    const formRawVal = this.usuarioForm.getRawValue();

    if (this.editingUsuario) {
      // According to UsuarioUpdateDTO, only nombre, apellido, estado, rolId are allowed
      const updateData = {
        nombre: formRawVal.nombre,
        apellido: formRawVal.apellido,
        estado: formRawVal.estado,
        rolId: Number(formRawVal.rolId)
      };

      this.usuarioService.updateUsuario(this.editingUsuario.idUsuario, updateData).subscribe({
        next: () => {
          this.submitLoading = false;
          this.closeModal();
          this.loadData();
        },
        error: (err) => {
          this.submitLoading = false;
          this.errorMessage = 'Ocurrió un error al actualizar el usuario.';
          console.error(err);
        }
      });
    } else {
      const createData = {
        ...formRawVal,
        rolId: Number(formRawVal.rolId),
        organizacionId: Number(formRawVal.organizacionId)
      };

      this.usuarioService.createUsuario(createData).subscribe({
        next: () => {
          this.submitLoading = false;
          this.closeModal();
          this.loadData();
        },
        error: (err) => {
          this.submitLoading = false;
          this.errorMessage = 'Ocurrió un error al crear el usuario. Verifique si el correo ya existe.';
          console.error(err);
        }
      });
    }
  }

  onDelete(user: Usuario): void {
    if (confirm(`¿Está seguro de eliminar al usuario "${user.nombre} ${user.apellido}"?`)) {
      this.usuarioService.deleteUsuario(user.idUsuario).subscribe({
        next: () => this.loadData(),
        error: (err) => {
          alert('No se pudo eliminar el usuario.');
          console.error(err);
        }
      });
    }
  }

  onView(user: Usuario): void {
    alert(`Usuario:\n\nNombre Completo: ${user.nombre} ${user.apellido}\nCorreo: ${user.correo}\nRol: ${user.rolNombre}\nOrganización: ${user.organizacionNombre}`);
  }
}
