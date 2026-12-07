import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AlertController, ToastController } from '@ionic/angular';
import { vi } from 'vitest';
import { AdminService, AppUser } from '../../services/admin.service';
import { AuthService } from '../../services/auth.service';
import { CustomFilm, CustomFilmsService } from '../../services/custom-films.service';
import { AdminPage } from './admin.page';

const me: AppUser = { id: 'me', prenom: 'Eya', nom: 'Sellini', email: 'eya@mail.tn', role: 'admin', active: true };
const ali: AppUser = { id: 'u1', prenom: 'Ali', nom: 'Ben Salah', email: 'ali@mail.tn', role: 'user', active: true };
const sarra: AppUser = { id: 'u2', prenom: 'Sarra', nom: 'Trabelsi', email: 'sarra@mail.tn', role: 'user', active: false };
const inception: CustomFilm = {
  id: 'f1', titre: 'Inception', resume: 'Un voleur infiltre les rêves.', annee: 2010,
  genres: ['Action'], acteurs: [], affiche: '',
};

describe('AdminPage', () => {
  let fixture: ComponentFixture<AdminPage>;
  let page: AdminPage;
  let confirmRole: 'confirm' | 'cancel';

  const adminMock = { listUsers: vi.fn(), setActive: vi.fn() };
  const filmsMock = { list: vi.fn(), add: vi.fn(), remove: vi.fn() };
  const toastCreate = vi.fn();

  const setup = async () => {
    fixture = TestBed.createComponent(AdminPage);
    page = fixture.componentInstance;
    fixture.detectChanges();
    await fixture.whenStable();
  };

  const fillValidFilm = () => {
    page.titre.set('Interstellar');
    page.resume.set('Des explorateurs traversent un trou de ver.');
    page.annee.set(2014);
    page.genres.set('Science-fiction, Drame');
  };

  beforeEach(() => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    confirmRole = 'confirm';
    adminMock.listUsers.mockReset().mockResolvedValue([me, ali, sarra]);
    adminMock.setActive.mockReset().mockResolvedValue(undefined);
    filmsMock.list.mockReset().mockResolvedValue([inception]);
    filmsMock.add.mockReset().mockResolvedValue(undefined);
    filmsMock.remove.mockReset().mockResolvedValue(undefined);
    toastCreate.mockReset().mockResolvedValue({ present: vi.fn() });

    TestBed.configureTestingModule({
      providers: [
        { provide: AdminService, useValue: adminMock },
        { provide: CustomFilmsService, useValue: filmsMock },
        { provide: AuthService, useValue: { getCurrentUser: async () => ({ uid: 'me' }) } },
        { provide: ToastController, useValue: { create: toastCreate } },
        {
          provide: AlertController,
          useValue: {
            create: async () => ({
              present: async () => undefined,
              onDidDismiss: async () => ({ role: confirmRole }),
            }),
          },
        },
      ],
    });
  });

  it('charge les utilisateurs et les films à l\'ouverture', async () => {
    await setup();
    expect(page.users().map((u) => u.id)).toEqual(['me', 'u1', 'u2']);
    expect(page.films()).toEqual([inception]);
    expect(page.myUid()).toBe('me');
    expect(page.usersLoading()).toBe(false);
  });

  it('affiche une ligne par utilisateur et bloque le bouton de son propre compte', async () => {
    await setup();
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;
    const rows = el.querySelectorAll('.row');
    expect(rows).toHaveLength(3);
    expect(rows[0].textContent).toContain('(toi)');
    expect(rows[0].querySelector('ion-button')?.disabled).toBe(true);
    expect(rows[1].querySelector('ion-button')?.disabled).toBe(false);
    expect(rows[2].textContent).toContain('Désactivé');
  });

  it('affiche un message d\'erreur si le chargement échoue', async () => {
    adminMock.listUsers.mockRejectedValue(new Error('network'));
    await setup();
    expect(page.usersError()).toContain('Impossible');
    expect(page.users()).toEqual([]);
  });

  it('compte et filtre les comptes désactivés', async () => {
    await setup();
    expect(page.disabledCount()).toBe(1);
    page.setStatusFilter('disabled');
    expect(page.filteredUsers().map((u) => u.id)).toEqual(['u2']);
    page.setStatusFilter('all');
    page.search.set('ali');
    expect(page.filteredUsers().map((u) => u.id)).toEqual(['u1']);
  });

  describe('désactivation des comptes', () => {
    it('refuse de désactiver son propre compte', async () => {
      await setup();
      await page.toggleActive(me);
      expect(adminMock.setActive).not.toHaveBeenCalled();
      expect(toastCreate.mock.calls[0][0].color).toBe('warning');
    });

    it('désactive un compte après confirmation, sans le supprimer', async () => {
      await setup();
      await page.toggleActive(ali);
      expect(adminMock.setActive).toHaveBeenCalledWith('u1', false);
      expect(page.users().find((u) => u.id === 'u1')?.active).toBe(false);
      expect(page.users()).toHaveLength(3);
    });

    it('ne fait rien si la confirmation est annulée', async () => {
      confirmRole = 'cancel';
      await setup();
      await page.toggleActive(ali);
      expect(adminMock.setActive).not.toHaveBeenCalled();
      expect(page.users().find((u) => u.id === 'u1')?.active).toBe(true);
    });

    it('réactive un compte sans demander de confirmation', async () => {
      confirmRole = 'cancel';
      await setup();
      await page.toggleActive(sarra);
      expect(adminMock.setActive).toHaveBeenCalledWith('u2', true);
      expect(page.users().find((u) => u.id === 'u2')?.active).toBe(true);
    });

    it('conserve l\'état affiché si Firestore refuse la modification', async () => {
      adminMock.setActive.mockRejectedValue(new Error('permission-denied'));
      await setup();
      await page.toggleActive(ali);
      expect(page.users().find((u) => u.id === 'u1')?.active).toBe(true);
      expect(toastCreate.mock.calls.at(-1)?.[0].color).toBe('danger');
      expect(page.busyUserId()).toBeNull();
    });
  });

  describe('ajout de films', () => {
    it('n\'enregistre rien si le formulaire est invalide', async () => {
      await setup();
      await page.addFilm();
      expect(filmsMock.add).not.toHaveBeenCalled();
      expect(Object.keys(page.errors()).sort()).toEqual(['annee', 'resume', 'titre']);
    });

    it('enregistre un film valide puis vide le formulaire', async () => {
      await setup();
      fillValidFilm();
      await page.addFilm();
      expect(filmsMock.add).toHaveBeenCalledTimes(1);
      expect(filmsMock.add.mock.calls[0][0]).toMatchObject({
        titre: 'Interstellar', annee: 2014, genres: ['Science-fiction', 'Drame'],
      });
      expect(page.titre()).toBe('');
      expect(page.errors()).toEqual({});
      expect(filmsMock.list).toHaveBeenCalledTimes(2);
    });

    it('refuse un doublon', async () => {
      await setup();
      page.titre.set('inception');
      page.resume.set('Un voleur infiltre les rêves.');
      page.annee.set(2010);
      await page.addFilm();
      expect(filmsMock.add).not.toHaveBeenCalled();
      expect(page.errors().titre).toContain('existe déjà');
    });

    it('garde la saisie si l\'enregistrement échoue', async () => {
      filmsMock.add.mockRejectedValue(new Error('permission-denied'));
      await setup();
      fillValidFilm();
      await page.addFilm();
      expect(page.titre()).toBe('Interstellar');
      expect(page.saving()).toBe(false);
    });

    it('supprime un film après confirmation', async () => {
      await setup();
      await page.deleteFilm(inception);
      expect(filmsMock.remove).toHaveBeenCalledWith('f1');
      expect(page.films()).toEqual([]);
    });

    it('ne supprime pas si la confirmation est annulée', async () => {
      confirmRole = 'cancel';
      await setup();
      await page.deleteFilm(inception);
      expect(filmsMock.remove).not.toHaveBeenCalled();
      expect(page.films()).toHaveLength(1);
    });
  });
});
