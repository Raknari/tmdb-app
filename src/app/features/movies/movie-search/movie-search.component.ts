import { Component, output, ChangeDetectionStrategy } from '@angular/core';

@Component({
  selector: 'app-movie-search',
  standalone: true,
  templateUrl: './movie-search.component.html',
  styleUrl: './movie-search.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MovieSearchComponent {
  search = output<string>();

  onInput(event: Event) {
    const value = (event.target as HTMLInputElement).value;
    this.search.emit(value);
  }
}
