import { Component, inject, OnInit, signal } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import {
  IonBackButton, IonButtons, IonContent, IonHeader, IonTitle, IonToolbar,
} from '@ionic/angular';
import { CustomFilm, CustomFilmsService } from '../../services/custom-films.service';

/** Détails (lecture seule) d'un film ajouté par l'administration. */
@Component({
  selector: 'app-custom-movie',
  templateUrl: './custom-movie.page.html',
  styleUrls: ['./custom-movie.page.scss'],
  standalone: true,
  imports: [IonHeader, IonToolbar, IonTitle, IonContent, IonButtons, IonBackButton],
})
export class CustomMoviePage implements OnInit {
  private route = inject(ActivatedRoute);
  private films = inject(CustomFilmsService);

  film = signal<CustomFilm | null>(null);
  loading = signal(true);
  errorMsg = signal('');

  async ngOnInit() {
    const id = this.route.snapshot.paramMap.get('id') ?? '';
    try {
      const film = await this.films.get(id);
      if (film) this.film.set(film);
      else this.errorMsg.set('Ce film n\'existe plus.');
    } catch (e) {
      console.error(e);
      this.errorMsg.set('Impossible de charger ce film.');
    } finally {
      this.loading.set(false);
    }
  }
}
