import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { GameplayService } from '../../../../core/services/gameplay.service'; // Check this path matches your structure
import { PathNodeComponent } from '../../components/path-node/path-node.component'; // Check this path

@Component({
  selector: 'app-topic-path-view',
  standalone: true,
  imports: [CommonModule, PathNodeComponent],
  templateUrl: './topic-path-view.component.html',
  styleUrls: ['./topic-path-view.component.scss']
})
export class TopicPathViewComponent implements OnInit {
  
  // ✅ 1. Define the missing properties here
  topics: any[] = [];
  chapterId: string = '';
  chapterName: string = 'Topic'; // Fixes "Property chapterName does not exist"

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private gameplay: GameplayService
  ) {}

  ngOnInit(): void {
    this.chapterId = this.route.snapshot.paramMap.get('chapterId') || '';
    
    // Optional: Get name from URL query params (e.g., ?name=Electrostatics)
    this.chapterName = this.route.snapshot.queryParamMap.get('name') || 'Chapter';

    this.loadTopics();
  }

  loadTopics() {
    this.gameplay.getTopics(this.chapterId).subscribe(data => {
      // Sort by order_index to ensure zig-zag flow is correct
      this.topics = data.sort((a, b) => a.orderIndex - b.orderIndex);
    });
  }

  onTopicClick(topicId: string) {
    this.router.navigate(['/game', topicId]);
  }

  // ✅ 2. Define the missing function here
  goBack() {
    // Navigate back to the Dashboard (or the previous Subject Path)
    this.router.navigate(['/dashboard']); 
  }

  // Logic to determine Left/Center/Right alignment
  getAlignment(index: number): string {
    const mod = index % 4;
    if (mod === 1 || mod === 3) return 'center';
    if (mod === 2) return 'left';
    return 'right'; 
  }
}