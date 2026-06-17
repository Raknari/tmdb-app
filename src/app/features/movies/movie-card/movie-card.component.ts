import { Component, input } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { Movie } from '../../../core/models/movie.model';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-movie-card',
  standalone: true,
  templateUrl: './movie-card.component.html',
  styleUrl: './movie-card.component.scss',
  imports: [DecimalPipe, RouterLink],
})
export class MovieCardComponent {
  movie = input.required<Movie>();

  posterUrl() {
    return `https://image.tmdb.org/t/p/w300${this.movie().poster_path}`;
  }
}
