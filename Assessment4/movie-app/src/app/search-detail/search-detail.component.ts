import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';

@Component({
  selector: 'app-search-detail',
  standalone: true,
  imports: [CommonModule, MatCardModule],
  templateUrl: './search-detail.component.html',
  styleUrl: './search-detail.component.scss',
})
export class SearchDetailComponent {
  @Input() selectedGenre: string = 'All';
  @Input() movies: any[] = [];
}
