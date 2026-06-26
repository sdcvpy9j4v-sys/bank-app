import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet],
  template: `
    <nav class="navbar">
      <div class="navbar-inner">
        <span class="navbar-brand">🏦 Bank App</span>
      </div>
    </nav>
    <router-outlet />
  `,
  styles: [`
    .navbar {
      background: #1a1a2e;
      padding: 0 24px;
      height: 52px;
      display: flex;
      align-items: center;
    }
    .navbar-inner { max-width: 960px; width: 100%; margin: 0 auto; }
    .navbar-brand { color: #fff; font-size: 18px; font-weight: 700; letter-spacing: 0.5px; }
  `]
})
export class AppComponent {}
