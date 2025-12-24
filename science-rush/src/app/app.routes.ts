import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard'; // Ensure you have this, or remove canActivate if not

export const routes: Routes = [
  // 1. Default Route: Redirect to Dashboard
  { 
    path: '', 
    redirectTo: 'dashboard', 
    pathMatch: 'full' 
  },

  // 2. Auth Routes
  { 
    path: 'auth/login', 
    loadComponent: () => import('./features/auth/pages/login/login.component').then(m => m.LoginComponent) 
  },
  { 
    path: 'auth/signup', 
    loadComponent: () => import('./features/auth/pages/signup/signup.component').then(m => m.SignupComponent) 
  },

  // 3. Dashboard
  { 
    path: 'dashboard', 
    loadComponent: () => import('./features/dashboard/pages/dashboard-home/dashboard-home.component').then(m => m.DashboardHomeComponent),
    canActivate: [authGuard] // Protects this route
  },

  // --- 🔴 CRITICAL FIX: SPECIFIC ROUTE FIRST ---
  // This handles /path/chapter/123 (Topic View)
  { 
    path: 'path/chapter/:chapterId', 
    loadComponent: () => import('./features/subject-path/pages/topic-path-view/topic-path-view.component').then(m => m.TopicPathViewComponent),
    canActivate: [authGuard]
  },

  // --- 🟢 GENERIC ROUTE SECOND ---
  // This handles /path/Physics (Subject View)
  // If you put this first, it eats the route above!
  { 
    path: 'path/:id', 
    loadComponent: () => import('./features/subject-path/pages/path-view/path-view.component').then(m => m.PathViewComponent),
    canActivate: [authGuard]
  },

 // 4. Game Arena (Corrected Path)
  { 
    path: 'game/:id', 
    // ✅ CHANGED 'game' to 'gameplay'
    loadComponent: () => import('./features/gameplay/pages/game-arena/game-arena.component').then(m => m.GameArenaComponent),
    canActivate: [authGuard]
  },

  { 
    path: '**', 
    redirectTo: 'dashboard' 
  }
];