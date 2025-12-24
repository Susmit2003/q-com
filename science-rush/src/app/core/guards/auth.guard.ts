import { inject } from '@angular/core';
import { Router, CanActivateFn } from '@angular/router';
import { AuthService } from '../services/auth.service';

// ✅ Export as a const function (Functional Guard)
export const authGuard: CanActivateFn = (route, state) => {
  const authService = inject(AuthService);
  const router = inject(Router);

  if (authService.isAuthenticated()) {
    return true; // Allow access
  } else {
    // Redirect to login if not authenticated
    router.navigate(['/auth/login']);
    return false;
  }
};