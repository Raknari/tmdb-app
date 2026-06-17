import { createReducer, on } from '@ngrx/store';
import { Movie } from '../core/models/movie.model';
import { addFavorite, removeFavorite } from './favorites.actions';

export interface FavoritesState {
  movies: Movie[];
}

const initialState: FavoritesState = {
  movies: []
};

export const favoritesReducer = createReducer(
  initialState,
  on(addFavorite, (state, { movie }) => ({
    ...state,
    movies: [...state.movies, movie]
  })),
  on(removeFavorite, (state, { id }) => ({
    ...state,
    movies: state.movies.filter(m => m.id !== id)
  }))
);
