import { favoritesReducer, FavoritesState } from './favorites.reducer';
import { addFavorite, removeFavorite } from './favorites.actions';
import { Movie } from '../core/models/movie.model';

const movieA: Movie = { id: 1, title: 'Inception', overview: '', poster_path: '', vote_average: 8.8, release_date: '2010-07-16' };
const movieB: Movie = { id: 2, title: 'Interstellar', overview: '', poster_path: '', vote_average: 8.6, release_date: '2014-11-05' };

describe('favoritesReducer', () => {

  it('should return the initial state when action is unknown', () => {
    const state = favoritesReducer(undefined, { type: '@@INIT' });
    expect(state.movies).toEqual([]);
  });

  describe('addFavorite', () => {
    it('should add a movie to an empty list', () => {
      const state = favoritesReducer({ movies: [] }, addFavorite({ movie: movieA }));
      expect(state.movies).toEqual([movieA]);
    });

    it('should append movie to existing list', () => {
      const state = favoritesReducer({ movies: [movieA] }, addFavorite({ movie: movieB }));
      expect(state.movies).toEqual([movieA, movieB]);
    });

    it('should NOT mutate the previous state (imutabilidade)', () => {
      const initial: FavoritesState = { movies: [movieA] };
      const next = favoritesReducer(initial, addFavorite({ movie: movieB }));

      expect(initial.movies.length).toBe(1);  // original intacto
      expect(next.movies.length).toBe(2);      // novo estado com os dois
      expect(next).not.toBe(initial);          // objetos diferentes na memória
    });
  });

  describe('removeFavorite', () => {
    it('should remove the movie with matching id', () => {
      const state = favoritesReducer({ movies: [movieA, movieB] }, removeFavorite({ id: movieA.id }));
      expect(state.movies).toEqual([movieB]);
    });

    it('should not change state when id does not exist', () => {
      const initial: FavoritesState = { movies: [movieA] };
      const next = favoritesReducer(initial, removeFavorite({ id: 999 }));
      expect(next.movies).toEqual([movieA]);
    });

    it('should return empty list when last movie is removed', () => {
      const state = favoritesReducer({ movies: [movieA] }, removeFavorite({ id: movieA.id }));
      expect(state.movies).toEqual([]);
    });
  });

});
