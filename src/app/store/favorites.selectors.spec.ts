import { selectFavorites } from './favorites.selectors';
import { Movie } from '../core/models/movie.model';

const movieA: Movie = { id: 1, title: 'Inception', overview: '', poster_path: '', vote_average: 8.8, release_date: '2010-07-16' };

// Selectors puros são testados via .projector() —
// passamos só o slice de estado que o selector usa, sem precisar de uma Store real.
describe('selectFavorites', () => {

  it('should return the movies array from state', () => {
    const result = selectFavorites.projector({ movies: [movieA] });
    expect(result).toEqual([movieA]);
  });

  it('should return empty array when favorites list is empty', () => {
    const result = selectFavorites.projector({ movies: [] });
    expect(result).toEqual([]);
  });

});
