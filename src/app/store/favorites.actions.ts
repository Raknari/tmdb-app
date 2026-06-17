import { createAction, props } from '@ngrx/store';
import { Movie } from '../core/models/movie.model';

export const addFavorite = createAction(
  '[Favorites] Add',
  props<{ movie: Movie }>()
);

export const removeFavorite = createAction(
  '[Favorites] Remove',
  props<{ id: number }>()
);
