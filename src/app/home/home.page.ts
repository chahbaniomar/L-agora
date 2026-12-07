import { ChangeDetectorRef, Component, inject, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { IonHeader, IonToolbar, IonTitle, IonContent, IonButtons, IonButton } from '@ionic/angular';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '../firebase';
import { AuthService } from '../services/auth.service';
import { CustomFilm, CustomFilmsService } from '../services/custom-films.service';
import { MovieSummary, TmdbService } from '../services/tmdb.service';

@Component({
  selector: 'app-home',
  templateUrl: 'home.page.html',
  styleUrls: ['home.page.scss'],
  imports: [IonHeader, IonToolbar, IonTitle, IonContent, IonButtons, IonButton],
})
export class HomePage implements OnInit {
  private auth = inject(AuthService);
  private router = inject(Router);
  private tmdb = inject(TmdbService);
  private customFilmsService = inject(CustomFilmsService);
  private cdr = inject(ChangeDetectorRef);

  isAdmin = false;
  movies: MovieSummary[] = [];
  customFilms: CustomFilm[] = [];
  loading = false;
  errorMsg = '';
  searchTerm = '';
  private searchTimer: ReturnType<typeof setTimeout> | undefined;

  async ngOnInit() {
    void this.loadCustomFilms();
    await this.loadMovies();

    const user = await this.auth.getCurrentUser();
    if (!user) return;
    const snap = await getDoc(doc(db, 'users', user.uid));
    this.isAdmin = snap.exists() && snap.data()['role'] === 'admin';
    this.cdr.markForCheck();
  }

  async loadMovies() {
    this.loading = true;
    this.errorMsg = '';
    try {
      const term = this.searchTerm.trim();
      this.movies = term ? await this.tmdb.search(term) : await this.tmdb.getPopular();
    } catch (e) {
      console.error(e);
      this.errorMsg = 'Impossible de charger les films. Vérifie ta connexion.';
      this.movies = [];
    } finally {
      this.loading = false;
      this.cdr.markForCheck();
    }
  }

  /** Films ajoutés par l'administration (base de départ), en plus du catalogue TMDB. */
  async loadCustomFilms() {
    try {
      this.customFilms = await this.customFilmsService.list();
    } catch (e) {
      console.error(e);
      this.customFilms = [];
    }
    this.cdr.markForCheck();
  }

  get visibleCustomFilms(): CustomFilm[] {
    const term = this.searchTerm.trim().toLowerCase();
    return term ? this.customFilms.filter((f) => f.titre.toLowerCase().includes(term)) : this.customFilms;
  }

  openCustomFilm(id: string) {
    this.router.navigate(['/film', id]);
  }

  onSearch(event: Event) {
    this.searchTerm = (event.target as HTMLInputElement).value;
    clearTimeout(this.searchTimer);
    this.searchTimer = setTimeout(() => this.loadMovies(), 400);
    this.cdr.markForCheck();
  }

  goProfile() {
    this.router.navigateByUrl('/profile');
  }

    goFavorites() {
    this.router.navigateByUrl('/favorites');
  }

    goMatching() {
    this.router.navigateByUrl('/matching');
  }

    openMovie(id: number) {
    this.router.navigate(['/movie', id]);
  }

  goAdmin() {
    this.router.navigateByUrl('/admin');
  }

  async logout() {
    await this.auth.logout();
    this.router.navigateByUrl('/login');
  }
}