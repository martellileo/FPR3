import { CanActivateFn, Router } from '@angular/router';
import { LoginService } from '../services/login-service';
import { inject } from '@angular/core';

export const adminGuard: CanActivateFn = (route, state) => {
  const loginService = inject(LoginService);
  const router = inject(Router);
  const usuarioLogado = loginService.getPayload() as { role?: string } | null;

  if (usuarioLogado && usuarioLogado.role === 'admin') {
    return true;
  }

  router.navigate([usuarioLogado ? '/tasks' : '/login']);
  return false;
};
