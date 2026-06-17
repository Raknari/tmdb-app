import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import { Movie } from '../models/movie.model';

export interface Genre {
  id: number;
  name: string;
}

const BASE_URL = 'https://api.themoviedb.org/3';

@Injectable({ providedIn: 'root' })
export class TmdbService {
  private http = inject(HttpClient);

  getPopularMovies(): Observable<{ results: Movie[] }> {
    return this.http.get<{ results: Movie[] }>(`${BASE_URL}/movie/popular`);
  }

  searchMovies(query: string): Observable<{ results: Movie[] }> {
    return this.http.get<{ results: Movie[] }>(`${BASE_URL}/search/movie`, {
      params: { query }
    });
  }

  getMovieDetail(id: number): Observable<Movie> {
    return this.http.get<Movie>(`${BASE_URL}/movie/${id}`);
  }

  getGenres(): Observable<{ genres: Genre[] }> {
    return this.http.get<{ genres: Genre[] }>(`${BASE_URL}/genre/movie/list`);
  }

  discoverByGenre(genreId: number): Observable<{ results: Movie[] }> {
    return this.http.get<{ results: Movie[] }>(`${BASE_URL}/discover/movie`, {
      params: { with_genres: genreId }
    });
  }

}
