import { ChangeDetectorRef, Component, inject, OnInit } from '@angular/core';
import {
  IonHeader, IonToolbar, IonTitle, IonContent, IonButtons, IonBackButton,
} from '@ionic/angular';
import { MATCH_THRESHOLD } from '../../services/matching';
import { MatchingService, UserMatch } from '../../services/matching.service';

@Component({
  selector: 'app-matching',
  templateUrl: './matching.page.html',
  styleUrls: ['./matching.page.scss'],
  standalone: true,
  imports: [IonHeader, IonToolbar, IonTitle, IonContent, IonButtons, IonBackButton],
})
export class MatchingPage implements OnInit {
  private matching = inject(MatchingService);
  private cdr = inject(ChangeDetectorRef);

  matches: UserMatch[] = [];
  myCount = 0;
  loading = true;
  errorMsg = '';
  onlyCompatible = false;
  threshold = MATCH_THRESHOLD;

  get visible(): UserMatch[] {
    return this.onlyCompatible ? this.matches.filter((m) => m.result.isMatch) : this.matches;
  }

  async ngOnInit() {
    try {
      const data = await this.matching.getMatches();
      this.myCount = data.myCount;
      this.matches = data.matches;
    } catch (e) {
      console.error(e);
      this.errorMsg = 'Impossible de calculer les correspondances.';
    } finally {
      this.loading = false;
      this.cdr.markForCheck();
    }
  }

  toggleFilter() {
    this.onlyCompatible = !this.onlyCompatible;
  }

  pct(value: number): number {
    return Math.round(value * 100);
  }

  initials(m: UserMatch): string {
    return ((m.prenom[0] ?? '') + (m.nom[0] ?? '')).toUpperCase() || '?';
  }
}