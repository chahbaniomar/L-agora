import { toAccessState } from './access.service';

describe('toAccessState', () => {
  it('un document absent donne un utilisateur actif', () => {
    expect(toAccessState(undefined)).toEqual({ role: 'user', active: true });
  });

  it('reconnaît un administrateur actif', () => {
    expect(toAccessState({ role: 'admin', active: true })).toEqual({ role: 'admin', active: true });
  });

  it('un compte avec active=false est désactivé', () => {
    expect(toAccessState({ role: 'user', active: false }).active).toBe(false);
  });

  it('un ancien compte sans champ active reste actif', () => {
    expect(toAccessState({ role: 'user' }).active).toBe(true);
  });

  it('un rôle inconnu est traité comme utilisateur', () => {
    expect(toAccessState({ role: 'superadmin' }).role).toBe('user');
  });
});
