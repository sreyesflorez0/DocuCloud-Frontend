import { Component, Input, Output, EventEmitter, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { IconComponent } from '../../atoms/icon/icon.component';
import { SearchBarComponent } from '../../molecules/search-bar/search-bar.component';
import { UsuarioService } from '../../../core/services/usuario.service';
import { Usuario } from '../../../core/models/usuario.model';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [CommonModule, IconComponent, SearchBarComponent],
  templateUrl: './header.component.html',
  styleUrl: './header.component.scss'
})
export class HeaderComponent {
  private router = inject(Router);
  private usuarioService = inject(UsuarioService);

  @Input() pageTitle: string = 'Dashboard';
  @Input() sidebarCollapsed: boolean = false;
  @Output() toggleSidebar = new EventEmitter<void>();

  currentUser: Usuario | null = null;
  notificationsCount: number = 3;

  ngOnInit(): void {
    this.currentUser = this.usuarioService.getCurrentUser();
    this.usuarioService.currentUser$.subscribe(user => {
      this.currentUser = user;
    });
  }

  onToggle(): void {
    this.toggleSidebar.emit();
  }

  onSearch(query: string): void {
    console.log('Buscando documentos:', query);
    // Future search logic can go here
  }

  logout(): void {
    this.usuarioService.logout();
    this.router.navigate(['/login']);
  }
}
