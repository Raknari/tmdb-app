import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TmdbService } from './tmdb.service';
import { Movie } from '../models/movie.model';

const BASE = 'https://api.themoviedb.org/3';

const mockMovie: Movie = { id: 1, title: 'Inception', overview: '', poster_path: '', vote_average: 8.8, release_date: '2010-07-16' };

describe('TmdbService', () => {
  let service: TmdbService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        TmdbService,
        provideHttpClient(),
        provideHttpClientTesting(),
      ]
    });
    service = TestBed.inject(TmdbService);
    http = TestBed.inject(HttpTestingController);
  });

  // verify() garante que nenhuma requisição ficou pendente sem ser tratada no teste
  afterEach(() => http.verify());

  describe('getPopularMovies', () => {
    it('should GET /movie/popular and return results', () => {
      service.getPopularMovies().subscribe(res => {
        expect(res.results).toEqual([mockMovie]);
      });

      const req = http.expectOne(`${BASE}/movie/popular`);
      expect(req.request.method).toBe('GET');
      req.flush({ results: [mockMovie] });
    });
  });

  describe('searchMovies', () => {
    it('should GET /search/movie with query param', () => {
      service.searchMovies('Inception').subscribe(res => {
        expect(res.results).toEqual([mockMovie]);
      });

      const req = http.expectOne(r => r.url.includes('/search/movie'));
      expect(req.request.params.get('query')).toBe('Inception');
      req.flush({ results: [mockMovie] });
    });
  });

  describe('getMovieDetail', () => {
    it('should GET /movie/:id and return the movie', () => {
      const mockDetail: Movie = { ...mockMovie, id: 42, title: 'Interstellar' };

      service.getMovieDetail(42).subscribe(movie => {
        expect(movie.id).toBe(42);
        expect(movie.title).toBe('Interstellar');
      });

      const req = http.expectOne(`${BASE}/movie/42`);
      expect(req.request.method).toBe('GET');
      req.flush(mockDetail);
    });
  });

  describe('getGenres', () => {
    it('should GET /genre/movie/list', () => {
      service.getGenres().subscribe(res => {
        expect(res.genres).toEqual([{ id: 28, name: 'Action' }]);
      });

      const req = http.expectOne(`${BASE}/genre/movie/list`);
      req.flush({ genres: [{ id: 28, name: 'Action' }] });
    });
  });

  describe('discoverByGenre', () => {
    it('should GET /discover/movie with with_genres param', () => {
      service.discoverByGenre(28).subscribe(res => {
        expect(res.results).toEqual([mockMovie]);
      });

      const req = http.expectOne(r => r.url.includes('/discover/movie'));
      expect(req.request.params.get('with_genres')).toBe('28');
      req.flush({ results: [mockMovie] });
    });
  });

});
