import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';
import { AuthLayoutComponent } from './shared/templates/auth-layout/auth-layout.component';
import { AdminLayoutComponent } from './shared/templates/admin-layout/admin-layout.component';
import { LoginComponent } from './features/auth/login/login.component';
import { DashboardComponent } from './features/dashboard/dashboard.component';
import { FeaturePlaceholderComponent } from './features/placeholder.component';
import { OrganizacionesComponent } from './features/organizaciones/organizaciones.component';
import { UsuariosComponent } from './features/usuarios/usuarios.component';
import { CarpetasComponent } from './features/carpetas/carpetas.component';
import { DocumentosComponent } from './features/documentos/documentos.component';
import { TiposDocumentoComponent } from './features/tipos-documento/tipos-documento.component';

// Nuevos componentes
import { RolesComponent } from './features/roles/roles.component';
import { FlujosComponent } from './features/flujos/flujos.component';
import { FlujoPasosComponent } from './features/flujo-pasos/flujo-pasos.component';
import { DocumentoFlujosComponent } from './features/documento-flujos/documento-flujos.component';
import { TareaFlujosComponent } from './features/tarea-flujos/tarea-flujos.component';
import { VersionDocumentosComponent } from './features/version-documentos/version-documentos.component';
import { AuditoriasComponent } from './features/auditorias/auditorias.component';

export const routes: Routes = [
  // Auth Routes
  {
    path: '',
    component: AuthLayoutComponent,
    children: [
      { path: '', redirectTo: 'login', pathMatch: 'full' },
      { path: 'login', component: LoginComponent, data: { title: 'Iniciar Sesión' } }
    ]
  },
  
  // Administrative Layout Routes
  {
    path: '',
    component: AdminLayoutComponent,
    canActivate: [authGuard],
    children: [
      { path: 'dashboard', component: DashboardComponent, data: { title: 'Dashboard', icon: 'dashboard' } },
      { path: 'documentos', component: DocumentosComponent, data: { title: 'Documentos', icon: 'document' } },
      { path: 'carpetas', component: CarpetasComponent, data: { title: 'Carpetas', icon: 'folder' } },
      { path: 'organizaciones', component: OrganizacionesComponent, data: { title: 'Organizaciones', icon: 'building' } },
      { path: 'usuarios', component: UsuariosComponent, data: { title: 'Usuarios', icon: 'user' } },
      { path: 'tipos-documento', component: TiposDocumentoComponent, data: { title: 'Tipos de Documento', icon: 'lock' } },
      { path: 'roles', component: RolesComponent, data: { title: 'Roles', icon: 'user' } },
      
      { path: 'flujos', component: FlujosComponent, data: { title: 'Flujos de Trabajo', icon: 'workflow' } },
      { path: 'flujo-pasos', component: FlujoPasosComponent, data: { title: 'Pasos de Flujo', icon: 'workflow' } },
      { path: 'documento-flujos', component: DocumentoFlujosComponent, data: { title: 'Documentos en Flujo', icon: 'document' } },
      { path: 'tarea-flujos', component: TareaFlujosComponent, data: { title: 'Tareas de Flujo', icon: 'check' } },
      { path: 'version-documentos', component: VersionDocumentosComponent, data: { title: 'Versiones de Documento', icon: 'document' } },
      
      { path: 'auditorias', component: AuditoriasComponent, data: { title: 'Historial de Auditoría', icon: 'history' } }
    ]
  },

  // Fallbacks
  { path: '**', redirectTo: 'login' }
];
