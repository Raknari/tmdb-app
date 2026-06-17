import { ChangeDetectionStrategy, Component, computed, inject, OnInit, signal } from "@angular/core";
import { DecimalPipe, DatePipe } from "@angular/common";
import { TmdbService } from "../../../core/services/tmdb.service";
import { ActivatedRoute, RouterLink } from "@angular/router";
import { Movie } from "../../../core/models/movie.model";
import { Store } from "@ngrx/store";
import { addFavorite, removeFavorite } from "../../../store/favorites.actions";
import { selectFavorites } from "../../../store/favorites.selectors";
import { toSignal } from "@angular/core/rxjs-interop";
import { tap } from "rxjs";

@Component({
  selector: 'app-movie-detail',
  standalone: true,
  templateUrl: './movie-detail.component.html',
  styleUrl: './movie-detail.component.scss',
  imports: [DecimalPipe, DatePipe, RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class MovieDetailComponent implements OnInit {
  private tmdb = inject(TmdbService);
  private activeRoute = inject(ActivatedRoute);
  private store = inject(Store);

  movie = signal<Movie | null>(null);

  private favorites = toSignal(
    this.store.select(selectFavorites).pipe(
      tap(favs => console.log('[favoritos$ emitiu]', favs))
    ),
    { initialValue: [] }
  );

  isFavorite = computed(() => {
    const current = this.movie();
    const result = current ? this.favorites().some(f => f.id === current.id) : false;
    console.log('[computed isFavorito recalculou]', result);
    return result;
  });

  ngOnInit(): void {
    const id = Number(this.activeRoute.snapshot.paramMap.get('id'));
    this.tmdb.getMovieDetail(id).subscribe(movie => {
      console.log('[filme carregado da API]', movie.title);
      this.movie.set(movie);
    });
  }

  toggleFavorite(): void {
    const current = this.movie();
    if (!current) return;

    if (this.isFavorite()) {
      console.log('[ação despachada] remover favorito id', current.id);
      this.store.dispatch(removeFavorite({ id: current.id }));
    } else {
      console.log('[ação despachada] adicionar favorito', current.title);
      this.store.dispatch(addFavorite({ movie: current }));
    }
  }
}