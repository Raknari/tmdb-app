import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { provideStore } from '@ngrx/store';
import { MovieListComponent } from './movie-list.component';
import { favoritesReducer } from '../../../store/favorites.reducer';
import { Movie } from '../../../core/models/movie.model';

const GENRES_URL = 'https://api.themoviedb.org/3/genre/movie/list';
const POPULAR_URL = 'https://api.themoviedb.org/3/movie/popular';
const DEBOUNCE = 300;

const mockMovies: Movie[] = [
  { id: 1, title: 'Inception', overview: '', poster_path: '', vote_average: 8.8, release_date: '2010-07-16' },
];

describe('MovieListComponent', () => {
  let http: HttpTestingController;

  beforeEach(() => {
    // Vitest não usa Zone.js, então não há fakeAsync/tick.
    // vi.useFakeTimers() controla setTimeout/setInterval — o que o debounceTime usa internamente.
    vi.useFakeTimers();

    TestBed.configureTestingModule({
      imports: [MovieListComponent],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        provideRouter([]),
        provideStore({ favorites: favoritesReducer }),
      ]
    });
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    vi.useRealTimers();
    http.verify(); // falha se sobrou requisição não tratada
  });

  // Cria o componente e drena as requisições do ngOnInit (genres + popular)
  // para deixar o componente "em repouso" antes do cenário de cada teste.
  function init() {
    const fixture = TestBed.createComponent(MovieListComponent);
    fixture.detectChanges();
    http.expectOne(GENRES_URL).flush({ genres: [] });
    vi.advanceTimersByTime(DEBOUNCE);
    http.expectOne(POPULAR_URL).flush({ results: [] });
    fixture.detectChanges();
    return fixture;
  }

  it('should start in loading state before data arrives', () => {
    const fixture = TestBed.createComponent(MovieListComponent);
    fixture.detectChanges();
    expect(fixture.componentInstance.loading()).toBe(true);

    // cleanup para o afterEach não reclamar de requisições pendentes
    http.expectOne(GENRES_URL).flush({ genres: [] });
    vi.advanceTimersByTime(DEBOUNCE);
    http.expectOne(POPULAR_URL).flush({ results: [] });
  });

  it('should load popular movies on init and set loading to false', () => {
    const fixture = TestBed.createComponent(MovieListComponent);
    fixture.detectChanges();
    http.expectOne(GENRES_URL).flush({ genres: [] });
    vi.advanceTimersByTime(DEBOUNCE);
    http.expectOne(POPULAR_URL).flush({ results: mockMovies });
    fixture.detectChanges();

    expect(fixture.componentInstance.movies()).toEqual(mockMovies);
    expect(fixture.componentInstance.loading()).toBe(false);
  });

  it('should NOT call search API before debounce window (300ms)', () => {
    const fixture = init();

    fixture.componentInstance.onSearch('Batman');
    vi.advanceTimersByTime(200); // 200ms < 300ms de debounce

    http.expectNone(r => r.url.includes('/search/movie'));

    vi.advanceTimersByTime(100); // agora completou 300ms — cleanup
    http.expectOne(r => r.url.includes('/search/movie')).flush({ results: [] });
  });

  it('should call search API with correct query param after debounce', () => {
    const fixture = init();

    fixture.componentInstance.onSearch('Inception');
    vi.advanceTimersByTime(DEBOUNCE);

    const req = http.expectOne(r => r.url.includes('/search/movie'));
    expect(req.request.params.get('query')).toBe('Inception');
    req.flush({ results: mockMovies });
    fixture.detectChanges();

    expect(fixture.componentInstance.movies()).toEqual(mockMovies);
  });

  it('should NOT make a second HTTP call for the same query (distinctUntilChanged)', () => {
    const fixture = init();

    // primeira busca
    fixture.componentInstance.onSearch('Batman');
    vi.advanceTimersByTime(DEBOUNCE);
    http.expectOne(r => r.url.includes('/search/movie')).flush({ results: [] });

    // mesma query — distinctUntilChanged bloqueia a emissão
    fixture.componentInstance.onSearch('Batman');
    vi.advanceTimersByTime(DEBOUNCE);
    http.expectNone(r => r.url.includes('/search/movie'));
  });

  it('should return to popular movies when search query is cleared', () => {
    const fixture = init();

    fixture.componentInstance.onSearch('Batman');
    vi.advanceTimersByTime(DEBOUNCE);
    http.expectOne(r => r.url.includes('/search/movie')).flush({ results: [] });

    fixture.componentInstance.onSearch('');
    vi.advanceTimersByTime(DEBOUNCE);
    http.expectOne(POPULAR_URL).flush({ results: mockMovies });
    fixture.detectChanges();

    expect(fixture.componentInstance.movies()).toEqual(mockMovies);
  });

});
