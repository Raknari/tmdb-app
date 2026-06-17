import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { provideStore, Store } from '@ngrx/store';
import { ActivatedRoute } from '@angular/router';
import { MovieDetailComponent } from './movie-detail.component';
import { favoritesReducer } from '../../../store/favorites.reducer';
import { addFavorite } from '../../../store/favorites.actions';
import { Movie } from '../../../core/models/movie.model';

const mockMovie: Movie = { id: 42, title: 'Inception', overview: 'A dream within a dream.', poster_path: '/img.jpg', vote_average: 8.8, release_date: '2010-07-16' };

// Helper: cria e inicializa o componente, flushando a chamada HTTP de detalhe.
function setup() {
  const fixture = TestBed.createComponent(MovieDetailComponent);
  fixture.detectChanges(); // dispara ngOnInit → HTTP GET /movie/42

  const http = TestBed.inject(HttpTestingController);
  http.expectOne('https://api.themoviedb.org/3/movie/42').flush(mockMovie);

  fixture.detectChanges(); // componente reage ao signal movie()
  return { fixture, http };
}

describe('MovieDetailComponent', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [MovieDetailComponent],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        provideRouter([]),
        provideStore({ favorites: favoritesReducer }),
        {
          provide: ActivatedRoute,
          useValue: { snapshot: { paramMap: { get: () => '42' } } }
        },
      ]
    });
  });

  afterEach(() => TestBed.inject(HttpTestingController).verify());

  it('should show loading before data arrives', () => {
    const fixture = TestBed.createComponent(MovieDetailComponent);
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('Carregando');

    // limpa a requisição pendente para o afterEach não reclamar
    TestBed.inject(HttpTestingController).expectOne('https://api.themoviedb.org/3/movie/42').flush(mockMovie);
  });

  it('should display movie title and overview after load', () => {
    const { fixture } = setup();
    const el = fixture.nativeElement as HTMLElement;
    expect(el.textContent).toContain('Inception');
    expect(el.textContent).toContain('A dream within a dream.');
  });

  it('isFavorite() should be false initially', () => {
    const { fixture } = setup();
    expect(fixture.componentInstance.isFavorite()).toBe(false);
  });

  it('isFavorite() should be true after dispatching addFavorite', () => {
    const { fixture } = setup();
    const store = TestBed.inject(Store);

    store.dispatch(addFavorite({ movie: mockMovie }));
    fixture.detectChanges();

    expect(fixture.componentInstance.isFavorite()).toBe(true);
  });

  it('button text should reflect favorite state', () => {
    const { fixture } = setup();
    const store = TestBed.inject(Store);
    const button = () => (fixture.nativeElement as HTMLElement).querySelector('button')!;

    expect(button().textContent).toContain('Favoritar');

    store.dispatch(addFavorite({ movie: mockMovie }));
    fixture.detectChanges();

    expect(button().textContent).toContain('Remover dos favoritos');
  });

});
