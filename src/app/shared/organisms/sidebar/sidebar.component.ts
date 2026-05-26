import { Component, Input, Output, EventEmitter, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { IconComponent } from '../../atoms/icon/icon.component';
import { UsuarioService } from '../../../core/services/usuario.service';
import { Usuario } from '../../../core/models/usuario.model';

interface MenuItem {
  label: string;
  icon: string;
  route: string;
  roles?: string[];
}

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive, IconComponent],
  templateUrl: './sidebar.component.html',
  styleUrl: './sidebar.component.scss'
})
export class SidebarComponent {
  private router = inject(Router);
  private usuarioService = inject(UsuarioService);

  @Input() collapsed: boolean = false;
  @Output() toggleCollapse = new EventEmitter<void>();

  currentUser: Usuario | null = null;

  menuItems: MenuItem[] = [
    { label: 'Dashboard', icon: 'dashboard', route: '/dashboard' },
    { label: 'Documentos', icon: 'document', route: '/documentos' },
    { label: 'Versiones', icon: 'document', route: '/version-documentos' },
    { label: 'Carpetas', icon: 'folder', route: '/carpetas' },
    { label: 'Tipos de Doc.', icon: 'lock', route: '/tipos-documento' },
    { label: 'Flujos de Trabajo', icon: 'workflow', route: '/flujos' },
    { label: 'Pasos de Flujo', icon: 'workflow', route: '/flujo-pasos' },
    { label: 'Docs en Flujo', icon: 'document', route: '/documento-flujos' },
    { label: 'Tareas de Flujo', icon: 'check', route: '/tarea-flujos' },
    { label: 'Historial / Auditoría', icon: 'history', route: '/auditorias' },
    { label: 'Organizaciones', icon: 'building', route: '/organizaciones' },
    { label: 'Usuarios', icon: 'user', route: '/usuarios' },
    { label: 'Roles', icon: 'user', route: '/roles' }
  ];

  ngOnInit(): void {
    this.currentUser = this.usuarioService.getCurrentUser();
    this.usuarioService.currentUser$.subscribe(user => {
      this.currentUser = user;
    });
  }

  onToggle(): void {
    this.toggleCollapse.emit();
  }

  logout(): void {
    this.usuarioService.logout();
    this.router.navigate(['/login']);
  }
}
