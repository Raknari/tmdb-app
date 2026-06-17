import { Component, OnInit, OnDestroy, signal, inject, ChangeDetectionStrategy } from '@angular/core';
import { Subject, switchMap, debounceTime, distinctUntilChanged } from 'rxjs';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { TmdbService, Genre } from '../../../core/services/tmdb.service';
import { MovieCardComponent } from '../movie-card/movie-card.component';
import { MovieSearchComponent } from '../movie-search/movie-search.component';
import { Movie } from '../../../core/models/movie.model';

@Component({
  selector: 'app-movie-list',
  standalone: true,
  templateUrl: './movie-list.component.html',
  styleUrl: './movie-list.component.scss',
  imports: [MovieCardComponent, MovieSearchComponent, ReactiveFormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MovieListComponent implements OnInit, OnDestroy {
  private tmdb = inject(TmdbService);

  private search$ = new Subject<string>();

  movies = signal<Movie[]>([]);
  loading = signal(true);
  genres = signal<Genre[]>([]);

  filterForm = new FormGroup({
    genre: new FormControl<number | null>(null)
  });

  ngOnInit() {
    this.tmdb.getGenres().subscribe(res => this.genres.set(res.genres));

    this.search$
      .pipe(
        debounceTime(300),
        distinctUntilChanged(),
        switchMap(query =>
          query.trim()
            ? this.tmdb.searchMovies(query)
            : this.tmdb.getPopularMovies()
        )
      )
      .subscribe(response => {
        this.movies.set(response.results);
        this.loading.set(false);
      });

    this.filterForm.get('genre')!.valueChanges.subscribe(genreId => {
      this.loading.set(true);
      if (genreId) {
        this.tmdb.discoverByGenre(genreId).subscribe(res => {
          this.movies.set(res.results);
          this.loading.set(false);
        });
      } else {
        this.search$.next('');
      }
    });

    this.search$.next('');
  }

  onSearch(query: string) {
    this.filterForm.get('genre')!.setValue(null, { emitEvent: false });
    this.loading.set(true);
    this.search$.next(query);
  }

  ngOnDestroy() {
    this.search$.complete();
  }
}
