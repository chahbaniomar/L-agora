import { ChangeDetectorRef, Component, inject, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import {
  IonHeader, IonToolbar, IonTitle, IonContent, IonButtons, IonBackButton,
} from '@ionic/angular';
import { FavoriteMovie, FavoritesService } from '../../services/favorites.service';

@Component({
  selector: 'app-favorites',
  templateUrl: './favorites.page.html',
  styleUrls: ['./favorites.page.scss'],
  standalone: true,
  imports: [IonHeader, IonToolbar, IonTitle, IonContent, IonButtons, IonBackButton],
})
export class FavoritesPage implements OnInit {
  private favorites = inject(FavoritesService);
  private router = inject(Router);
  private cdr = inject(ChangeDetectorRef);

  movies: FavoriteMovie[] = [];
  loading = true;
  errorMsg = '';

  async ngOnInit() {
    try {
      this.movies = await this.favorites.getAll();
    } catch (e) {
      console.error(e);
      this.errorMsg = 'Impossible de charger tes favoris.';
    } finally {
      this.loading = false;
      this.cdr.markForCheck();
    }
  }

  openMovie(id: number) {
    this.router.navigate(['/movie', id]);
  }

  async remove(event: Event, id: number) {
    event.stopPropagation();
    try {
      await this.favorites.remove(id);
      this.movies = this.movies.filter((m) => m.id !== id);
    } catch (e) {
      console.error(e);
      this.errorMsg = 'Impossible de retirer ce film.';
    }
    this.cdr.markForCheck();
  }
}