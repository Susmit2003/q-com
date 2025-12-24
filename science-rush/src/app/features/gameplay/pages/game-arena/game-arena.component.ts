import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { GameplayService } from '../../../../core/services/gameplay.service';
import { trigger, transition, style, animate } from '@angular/animations';

@Component({
  selector: 'app-game-arena',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './game-arena.component.html',
  styleUrls: ['./game-arena.component.scss'],
  animations: [
    trigger('fadeSlide', [
      transition(':enter', [
        style({ opacity: 0, transform: 'translateY(20px)' }),
        animate('300ms cubic-bezier(0.175, 0.885, 0.32, 1.275)', style({ opacity: 1, transform: 'translateY(0)' }))
      ]),
      transition(':leave', [
        animate('200ms ease-in', style({ opacity: 0, transform: 'translateY(-20px)' }))
      ])
    ])
  ]
})
export class GameArenaComponent implements OnInit, OnDestroy {
  // --- Data ---
  topicId: string = '';
  questions: any[] = [];
  currentQ: any = null; // Matches template 'currentQ'
  
  // --- State ---
  // Matches template 'status' checks: 'LOADING' | 'PLAYING' | 'FEEDBACK' | 'SUMMARY'
  status: 'LOADING' | 'PLAYING' | 'FEEDBACK' | 'SUMMARY' = 'LOADING';
  
  mascotState: 'neutral' | 'thinking' | 'happy' | 'sad' | 'excited' = 'neutral';
  
  // --- Metrics ---
  currentIndex: number = 0;
  sessionScore: number = 0; // Matches template 'sessionScore'
  streak: number = 0;
  
  // --- Selection ---
  selectedOptionId: string | null = null;
  isProcessing: boolean = false;
  isCorrect: boolean = false;
  correctOptionId: string = '';

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private gameplay: GameplayService
  ) {}

  ngOnInit(): void {
    this.topicId = this.route.snapshot.paramMap.get('id') || '';
    if (this.topicId) this.loadSession();
  }

  ngOnDestroy() {
    // Cleanup if needed
  }

  // --- 1. Load Data ---
  loadSession() {
    this.status = 'LOADING';
    // Explicitly type response to handle 'any'
    this.gameplay.getQuestions(this.topicId).subscribe({
      next: (data: any[]) => {
        this.questions = Array.isArray(data) ? data : [];
        if (this.questions.length > 0) {
          this.startLevel();
        } else {
          // Handle empty state or error
          this.status = 'SUMMARY'; 
        }
      },
      error: (err: any) => {
        console.error(err);
        this.status = 'SUMMARY';
      }
    });
  }

  startLevel() {
    this.currentIndex = 0;
    this.sessionScore = 0;
    this.streak = 0;
    this.loadQuestion(0);
    this.status = 'PLAYING';
  }

  loadQuestion(index: number) {
    this.currentQ = this.questions[index]; // Set 'currentQ'
    this.selectedOptionId = null;
    this.isProcessing = false;
    this.mascotState = 'thinking';
  }

  // --- 2. Interaction (Matches Template) ---
  selectOption(optId: string) {
    if (this.status !== 'PLAYING' || this.isProcessing) return;
    
    this.selectedOptionId = optId;
    this.isProcessing = true;
    
    // Check Correctness
    const correctOpt = this.currentQ.options.find((o: any) => o.isCorrect);
    this.correctOptionId = correctOpt.id;
    this.isCorrect = (optId === correctOpt.id);

    // Update Logic
    if (this.isCorrect) {
      this.mascotState = 'happy';
      this.streak++;
      this.sessionScore += 10 + (this.streak > 1 ? 5 : 0);
      if (this.streak >= 5) this.triggerCelebration();
    } else {
      this.mascotState = 'sad';
      this.streak = 0;
    }

    // Call Backend (Real-time update)
    this.gameplay.submitProgress(this.currentQ._id, this.isCorrect, 5).subscribe();

    // Show Feedback Panel
    this.status = 'FEEDBACK';
  }

  triggerCelebration() {
    this.mascotState = 'excited';
  }

  // --- 3. Navigation (Matches Template) ---
  continue() {
    if (this.currentIndex < this.questions.length - 1) {
      this.currentIndex++;
      this.loadQuestion(this.currentIndex);
      this.status = 'PLAYING';
    } else {
      this.finishSession();
    }
  }

  finishSession() {
    this.status = 'SUMMARY';
    this.mascotState = 'excited';
  }

  exit() {
    this.router.navigate(['/dashboard']);
  }

  // --- 4. Getters (Matches Template) ---
  get progressPercent(): number {
    if (!this.questions.length) return 0;
    return ((this.currentIndex) / this.questions.length) * 100;
  }
}