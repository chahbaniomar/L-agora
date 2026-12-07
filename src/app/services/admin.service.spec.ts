import { AppUser, filterUsers, getToggleBlockReason, toAppUser } from './admin.service';

const user = (over: Partial<AppUser>): AppUser => ({
  id: 'u1', prenom: 'Ali', nom: 'Ben Salah', email: 'ali@mail.tn', role: 'user', active: true, ...over,
});

describe('toAppUser', () => {
  it('applique les valeurs par défaut (role user, actif)', () => {
    expect(toAppUser('x', {})).toEqual({
      id: 'x', prenom: '', nom: '', email: '', role: 'user', active: true,
    });
  });

  it('lit le rôle et le statut', () => {
    const u = toAppUser('x', { prenom: 'A', nom: 'B', email: 'a@b.c', role: 'admin', active: false });
    expect(u.role).toBe('admin');
    expect(u.active).toBe(false);
  });
});

describe('getToggleBlockReason', () => {
  it('interdit de désactiver son propre compte', () => {
    expect(getToggleBlockReason(user({ id: 'me' }), 'me')).not.toBeNull();
  });

  it('autorise le changement de statut d\'un autre compte', () => {
    expect(getToggleBlockReason(user({ id: 'other' }), 'me')).toBeNull();
  });
});

describe('filterUsers', () => {
  const list = [
    user({ id: '1', prenom: 'Ali', nom: 'Ben Salah', email: 'ali@mail.tn' }),
    user({ id: '2', prenom: 'Sarra', nom: 'Trabelsi', email: 'sarra@mail.tn', active: false }),
    user({ id: '3', prenom: 'Omar', nom: 'Chahbani', email: 'omar@mail.tn', role: 'admin' }),
  ];

  it('sans filtre, renvoie tout le monde', () => {
    expect(filterUsers(list, '', 'all')).toHaveLength(3);
  });

  it('filtre par statut', () => {
    expect(filterUsers(list, '', 'disabled').map((u) => u.id)).toEqual(['2']);
    expect(filterUsers(list, '', 'active').map((u) => u.id)).toEqual(['1', '3']);
  });

  it('recherche dans prénom, nom et email sans tenir compte de la casse', () => {
    expect(filterUsers(list, 'TRABELSI', 'all').map((u) => u.id)).toEqual(['2']);
    expect(filterUsers(list, 'omar@', 'all').map((u) => u.id)).toEqual(['3']);
  });

  it('combine texte et statut', () => {
    expect(filterUsers(list, 'ali', 'disabled')).toEqual([]);
  });
});
