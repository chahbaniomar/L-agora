import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap } from '@angular/router';
import { vi } from 'vitest';
import { CustomFilm, CustomFilmsService } from '../../services/custom-films.service';
import { CustomMoviePage } from './custom-movie.page';

const film: CustomFilm = {
  id: 'f1', titre: 'Inception', resume: 'Un voleur infiltre les rêves.', annee: 2010,
  genres: ['Action', 'Science-fiction'], acteurs: ['Leonardo DiCaprio'], affiche: '',
};

describe('CustomMoviePage', () => {
  const get = vi.fn();

  const setup = async () => {
    TestBed.configureTestingModule({
      providers: [
        { provide: CustomFilmsService, useValue: { get } },
        { provide: ActivatedRoute, useValue: { snapshot: { paramMap: convertToParamMap({ id: 'f1' }) } } },
      ],
    });
    const fixture = TestBed.createComponent(CustomMoviePage);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
    return fixture;
  };

  beforeEach(() => {
    get.mockReset();
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
  });

  it('affiche les informations du film', async () => {
    get.mockResolvedValue(film);
    const fixture = await setup();
    const text = (fixture.nativeElement as HTMLElement).textContent ?? '';
    expect(get).toHaveBeenCalledWith('f1');
    expect(text).toContain('Inception');
    expect(text).toContain('Science-fiction');
    expect(text).toContain('Leonardo DiCaprio');
  });

  it('signale un film introuvable', async () => {
    get.mockResolvedValue(null);
    const fixture = await setup();
    expect(fixture.componentInstance.errorMsg()).toContain('n\'existe plus');
  });

  it('signale une erreur de chargement', async () => {
    get.mockRejectedValue(new Error('offline'));
    const fixture = await setup();
    expect(fixture.componentInstance.errorMsg()).toContain('Impossible');
  });
});
