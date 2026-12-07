import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import {
  AlertController, IonBackButton, IonButton, IonButtons, IonContent, IonHeader,
  IonInput, IonTitle, IonToolbar, ToastController,
} from '@ionic/angular';
import { AdminService, AppUser, filterUsers, getToggleBlockReason, StatusFilter } from '../../services/admin.service';
import { AuthService } from '../../services/auth.service';
import { CustomFilm, CustomFilmsService } from '../../services/custom-films.service';
import { FilmErrors, validateFilm } from '../../services/film-validation';

@Component({
  selector: 'app-admin',
  templateUrl: './admin.page.html',
  styleUrls: ['./admin.page.scss'],
  standalone: true,
  imports: [
    IonContent, IonHeader, IonToolbar, IonTitle, IonButtons,
    IonBackButton, IonInput, IonButton, FormsModule,
  ],
})
export class AdminPage implements OnInit {
  private authService = inject(AuthService);
  private admin = inject(AdminService);
  private customFilms = inject(CustomFilmsService);
  private toast = inject(ToastController);
  private alerts = inject(AlertController);

  tab = signal<'users' | 'films'>('users');
  myUid = signal('');

  // ---------- Utilisateurs ----------
  users = signal<AppUser[]>([]);
  usersLoading = signal(true);
  usersError = signal('');
  busyUserId = signal<string | null>(null);
  search = signal('');
  statusFilter = signal<StatusFilter>('all');
  filteredUsers = computed(() => filterUsers(this.users(), this.search(), this.statusFilter()));
  disabledCount = computed(() => this.users().filter((u) => !u.active).length);

  // ---------- Films ----------
  films = signal<CustomFilm[]>([]);
  filmsLoading = signal(true);
  filmsError = signal('');
  saving = signal(false);

  titre = signal('');
  resume = signal('');
  annee = signal<number | string | null>(null);
  genres = signal('');
  acteurs = signal('');
  affiche = signal('');
  errors = signal<FilmErrors>({});

  async ngOnInit() {
    const user = await this.authService.getCurrentUser();
    this.myUid.set(user?.uid ?? '');
    await Promise.all([this.loadUsers(), this.loadFilms()]);
  }

  // ---------- Utilisateurs ----------

  async loadUsers() {
    this.usersLoading.set(true);
    this.usersError.set('');
    try {
      this.users.set(await this.admin.listUsers());
    } catch (e) {
      console.error(e);
      this.usersError.set('Impossible de charger les utilisateurs.');
    } finally {
      this.usersLoading.set(false);
    }
  }

  async toggleActive(u: AppUser) {
    const reason = getToggleBlockReason(u, this.myUid());
    if (reason) return this.show(reason, 'warning');

    const newState = !u.active;
    if (!newState) {
      const ok = await this.confirm(
        'Désactiver ce compte ?',
        `${u.prenom} ${u.nom} ne pourra plus se connecter. Son compte et ses données sont conservés.`,
        'Désactiver',
      );
      if (!ok) return;
    }

    this.busyUserId.set(u.id);
    try {
      await this.admin.setActive(u.id, newState);
      this.users.update((list) => list.map((x) => (x.id === u.id ? { ...x, active: newState } : x)));
      this.show(newState ? 'Compte activé' : 'Compte désactivé', 'success');
    } catch (e) {
      console.error(e);
      this.show('Erreur lors de la modification', 'danger');
    } finally {
      this.busyUserId.set(null);
    }
  }

  setStatusFilter(status: StatusFilter) {
    this.statusFilter.set(status);
  }

  // ---------- Films ----------

  async loadFilms() {
    this.filmsLoading.set(true);
    this.filmsError.set('');
    try {
      this.films.set(await this.customFilms.list());
    } catch (e) {
      console.error(e);
      this.filmsError.set('Impossible de charger les films.');
    } finally {
      this.filmsLoading.set(false);
    }
  }

  async addFilm() {
    if (this.saving()) return;

    const result = validateFilm(
      {
        titre: this.titre(),
        resume: this.resume(),
        annee: this.annee(),
        genres: this.genres(),
        acteurs: this.acteurs(),
        affiche: this.affiche(),
      },
      this.films(),
    );
    this.errors.set(result.errors);
    if (!result.valid || !result.data) {
      return this.show('Corrige les champs indiqués', 'warning');
    }

    this.saving.set(true);
    try {
      await this.customFilms.add(result.data);
      this.resetForm();
      this.show('Film ajouté', 'success');
      await this.loadFilms();
    } catch (e) {
      console.error(e);
      this.show('Erreur lors de l\'ajout du film', 'danger');
    } finally {
      this.saving.set(false);
    }
  }

  async deleteFilm(f: CustomFilm) {
    const ok = await this.confirm('Supprimer ce film ?', `« ${f.titre} » sera retiré du catalogue.`, 'Supprimer');
    if (!ok) return;
    try {
      await this.customFilms.remove(f.id);
      this.films.update((list) => list.filter((x) => x.id !== f.id));
      this.show('Film supprimé', 'success');
    } catch (e) {
      console.error(e);
      this.show('Erreur lors de la suppression', 'danger');
    }
  }

  private resetForm() {
    this.titre.set('');
    this.resume.set('');
    this.annee.set(null);
    this.genres.set('');
    this.acteurs.set('');
    this.affiche.set('');
    this.errors.set({});
  }

  // ---------- Utilitaires ----------

  private async confirm(header: string, message: string, confirmText: string): Promise<boolean> {
    const alert = await this.alerts.create({
      header,
      message,
      buttons: [
        { text: 'Annuler', role: 'cancel' },
        { text: confirmText, role: 'confirm' },
      ],
    });
    await alert.present();
    const { role } = await alert.onDidDismiss();
    return role === 'confirm';
  }

  private async show(message: string, color: string) {
    const t = await this.toast.create({ message, duration: 2000, color });
    t.present();
  }
}
