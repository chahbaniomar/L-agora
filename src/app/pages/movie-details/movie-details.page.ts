import { ChangeDetectorRef, Component, inject, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import {
  IonHeader, IonToolbar, IonTitle, IonContent, IonButtons, IonBackButton,
} from '@ionic/angular';
import { FavoritesService } from '../../services/favorites.service';
import { MovieDetails, TmdbService } from '../../services/tmdb.service';

@Component({
  selector: 'app-movie-details',
  templateUrl: './movie-details.page.html',
  styleUrls: ['./movie-details.page.scss'],
  standalone: true,
  imports: [IonHeader, IonToolbar, IonTitle, IonContent, IonButtons, IonBackButton],
})
export class MovieDetailsPage implements OnInit {
  private route = inject(ActivatedRoute);
  private tmdb = inject(TmdbService);
  private favorites = inject(FavoritesService);
  private cdr = inject(ChangeDetectorRef);

  movie: MovieDetails | null = null;
  loading = true;
  errorMsg = '';
  isFavorite = false;
  favBusy = false;
    get releaseDateLabel(): string {
    const d = this.movie?.releaseDate;
    return d
      ? new Date(d).toLocaleDateString('fr-FR', {
          day: 'numeric',
          month: 'long',
          year: 'numeric',
          timeZone: 'UTC',
        })
      : '—';
  }

  async ngOnInit() {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    try {
      this.movie = await this.tmdb.getDetails(id);
      this.isFavorite = await this.favorites.isFavorite(id);
    } catch (e) {
      console.error(e);
      this.errorMsg = 'Impossible de charger ce film.';
    } finally {
      this.loading = false;
      this.cdr.markForCheck();
    }
  }

  async toggleFavorite() {
    if (!this.movie || this.favBusy) return;
    this.favBusy = true;
    try {
      if (this.isFavorite) {
        await this.favorites.remove(this.movie.id);
        this.isFavorite = false;
      } else {
        await this.favorites.add(this.movie);
        this.isFavorite = true;
      }
    } catch (e) {
      console.error(e);
      this.errorMsg = 'Impossible de modifier les favoris.';
    } finally {
      this.favBusy = false;
      this.cdr.markForCheck();
    }
  }
}