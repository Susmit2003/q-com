import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { Observable, of } from 'rxjs'; // ✅ Added 'of'
import { catchError } from 'rxjs/operators'; // ✅ Added 'catchError'

import { GameplayService } from '@core/services/gameplay.service'; 
import { AuthService } from '@core/services/auth.service';
import { Subject } from '@core/models/game-data.model';
import { SubjectCardComponent } from '../../components/subject-card/subject-card.component';
import { ButtonComponent } from '@shared/components/button/button.component';

// ✅ Interface for the Data
export interface StudentInsight {
  status: { completion_avg: number; recent_accuracy: number; streak: number; activity_status: string };
  analysis: { weak_topic: string; decay_risk: string; strongest_subject: string };
  recommendation: { type: string; label: string; context: string };
}

@Component({
  selector: 'app-dashboard-home',
  standalone: true,
  imports: [CommonModule, SubjectCardComponent, ButtonComponent],
  templateUrl: './dashboard-home.component.html',
  styleUrls: ['./dashboard-home.component.scss']
})
export class DashboardHomeComponent implements OnInit {
  subjects$!: Observable<Subject[]>;
  insights$!: Observable<StudentInsight | null>; // ✅ Defined here
  userName: string = 'Student';

  constructor(
    private gameplayService: GameplayService,
    private router: Router,
    private auth: AuthService
  ) {}

  ngOnInit(): void {
    // 1. Fetch Subjects
    this.subjects$ = this.gameplayService.getSubjects().pipe(
      catchError(err => {
        console.error('Subjects failed:', err);
        return of([]);
      })
    );

    // 2. Fetch Insights (The new part)
    this.insights$ = this.gameplayService.getInsights().pipe(
      catchError(err => {
        console.warn('Insights failed:', err);
        return of(null); // Hide section on error
      })
    );

    // 3. User Info
    const user = this.auth.getUser();
    if (user) this.userName = user.name || user.email.split('@')[0];
  }

  onSelectSubject(subjectId: string | null): void {
    if (!subjectId) return; // Handle Action Button click if needed
    this.router.navigate(['/path', subjectId]);
  }

  onLogout() {
    this.auth.logout();
  }
}