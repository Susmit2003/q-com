import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-root',
  standalone: true, // <--- MUST BE TRUE
  imports: [
    CommonModule, 
    RouterModule // <--- Enables <router-outlet>
  ], 
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss']
})
export class AppComponent {
  title = 'science-rush';
}