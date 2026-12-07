import { TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot, Router, RouterStateSnapshot, UrlTree, provideRouter } from '@angular/router';
import { vi } from 'vitest';
import { AccessService, CurrentAccess } from '../services/access.service';
import { adminGuard } from './admin.guard';
import { authGuard } from './auth.guard';

const route = {} as ActivatedRouteSnapshot;
const routerState = {} as RouterStateSnapshot;

describe('Guards (rôles et comptes désactivés)', () => {
  const accessMock = {
    getAccess: vi.fn<() => Promise<CurrentAccess>>(),
    blockDisabledAccount: vi.fn<() => Promise<void>>(),
  };

  beforeEach(() => {
    accessMock.getAccess.mockReset();
    accessMock.blockDisabledAccount.mockReset();
    accessMock.blockDisabledAccount.mockResolvedValue();
    TestBed.configureTestingModule({
      providers: [provideRouter([]), { provide: AccessService, useValue: accessMock }],
    });
  });

  const run = (guard: typeof authGuard) =>
    TestBed.runInInjectionContext(() => guard(route, routerState)) as Promise<boolean | UrlTree>;

  const urlOf = (result: boolean | UrlTree) =>
    TestBed.inject(Router).serializeUrl(result as UrlTree);

  describe('authGuard', () => {
    it('redirige un visiteur non connecté vers /login', async () => {
      accessMock.getAccess.mockResolvedValue({ loggedIn: false, role: 'user', active: false });
      expect(urlOf(await run(authGuard))).toBe('/login');
    });

    it('autorise un utilisateur actif', async () => {
      accessMock.getAccess.mockResolvedValue({ loggedIn: true, role: 'user', active: true });
      expect(await run(authGuard)).toBe(true);
    });

    it('déconnecte et redirige un compte désactivé', async () => {
      accessMock.getAccess.mockResolvedValue({ loggedIn: true, role: 'user', active: false });
      expect(urlOf(await run(authGuard))).toBe('/login');
      expect(accessMock.blockDisabledAccount).toHaveBeenCalledTimes(1);
    });

    it('laisse passer si le statut est illisible (réseau)', async () => {
      vi.spyOn(console, 'error').mockImplementation(() => undefined);
      accessMock.getAccess.mockRejectedValue(new Error('offline'));
      expect(await run(authGuard)).toBe(true);
    });
  });

  describe('adminGuard', () => {
    it('redirige un visiteur non connecté vers /login', async () => {
      accessMock.getAccess.mockResolvedValue({ loggedIn: false, role: 'user', active: false });
      expect(urlOf(await run(adminGuard))).toBe('/login');
    });

    it('refuse un utilisateur standard (retour /home)', async () => {
      accessMock.getAccess.mockResolvedValue({ loggedIn: true, role: 'user', active: true });
      expect(urlOf(await run(adminGuard))).toBe('/home');
    });

    it('autorise un administrateur actif', async () => {
      accessMock.getAccess.mockResolvedValue({ loggedIn: true, role: 'admin', active: true });
      expect(await run(adminGuard)).toBe(true);
    });

    it('refuse et déconnecte un administrateur désactivé', async () => {
      accessMock.getAccess.mockResolvedValue({ loggedIn: true, role: 'admin', active: false });
      expect(urlOf(await run(adminGuard))).toBe('/login');
      expect(accessMock.blockDisabledAccount).toHaveBeenCalledTimes(1);
    });

    it('refuse l’accès si le statut est illisible', async () => {
      vi.spyOn(console, 'error').mockImplementation(() => undefined);
      accessMock.getAccess.mockRejectedValue(new Error('offline'));
      expect(urlOf(await run(adminGuard))).toBe('/home');
    });
  });
});
