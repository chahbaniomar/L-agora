import { ChangeDetectorRef, Component, inject, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import {
  IonHeader, IonToolbar, IonTitle, IonContent, IonButtons, IonBackButton,
} from '@ionic/angular';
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
  private cdr = inject(ChangeDetectorRef);

  movie: MovieDetails | null = null;
  loading = true;
  errorMsg = '';

  async ngOnInit() {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    try {
      this.movie = await this.tmdb.getDetails(id);
    } catch (e) {
      console.error(e);
      this.errorMsg = 'Impossible de charger ce film.';
    } finally {
      this.loading = false;
      this.cdr.markForCheck();
    }
  }
}