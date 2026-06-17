import { Routes } from '@angular/router';
import { MovieListComponent } from './features/movies/movie-list/movie-list.component';

export const routes: Routes = [
    { path: '', component: MovieListComponent, pathMatch: 'full'},
    {
      path: 'movies/:id',
      loadComponent: () => import('./features/movies/movie-detail/movie-detail.component')
        .then(m => m.MovieDetailComponent)
    }
];
