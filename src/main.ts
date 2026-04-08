import { bootstrapApplication } from '@angular/platform-browser';
import { Component, Injectable } from '@angular/core';
import { provideRouter, RouterLink, RouterOutlet, ActivatedRoute, Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Injectable({ providedIn: 'root' })
class DataService {
  categories = [
    { id: "length", name: "Length", icon: "📏", desc: "mm, cm, m, km, inch, foot, yard, mile" },
    { id: "mass", name: "Mass / Weight", icon: "⚖️", desc: "mg, g, kg, tonne, ounce, pound" },
    { id: "temperature", name: "Temperature", icon: "🌡️", desc: "Celsius, Fahrenheit, Kelvin" },
    { id: "volume", name: "Volume", icon: "🧪", desc: "mL, L, m³, gallon, pint" }
  ];

  units: any = {
    length: [["mm", "Millimeter (mm)"], ["cm", "Centimeter (cm)"], ["m", "Meter (m)"], ["km", "Kilometer (km)"], ["in", "Inch (in)"], ["ft", "Foot (ft)"], ["yd", "Yard (yd)"], ["mi", "Mile (mi)"]],
    mass: [["mg", "Milligram (mg)"], ["g", "Gram (g)"], ["kg", "Kilogram (kg)"], ["t", "Tonne (t)"], ["oz", "Ounce (oz)"], ["lb", "Pound (lb)"]],
    temperature: [["C", "Celsius (°C)"], ["F", "Fahrenheit (°F)"], ["K", "Kelvin (K)"]],
    volume: [["ml", "Milliliter (mL)"], ["l", "Liter (L)"], ["m3", "Cubic Meter (m³)"], ["gal", "Gallon (gal)"], ["pt", "Pint (pt)"]],
  };

  factors: any = {
    length: { mm: 0.001, cm: 0.01, m: 1, km: 1000, in: 0.0254, ft: 0.3048, yd: 0.9144, mi: 1609.344 },
    mass: { mg: 0.000001, g: 0.001, kg: 1, t: 1000, oz: 0.0283495, lb: 0.453592 },
    volume: { ml: 0.001, l: 1, m3: 1000, gal: 3.78541, pt: 0.473176 }
  };

  getUnits(c: string) { return this.units[c] || []; }

  label(c: string, id: string) {
    return (this.getUnits(c).find((u: any) => u[0] === id) || ['', id])[1];
  }

  convertTemp(v: number, f: string, t: string) {
    let c = v;
    if (f === 'F') c = (v - 32) * 5 / 9;
    else if (f === 'K') c = v - 273.15;

    if (t === 'C') return c;
    if (t === 'F') return c * 9 / 5 + 32;
    return c + 273.15;
  }

  convert(c: string, v: number, f: string, t: string) {
    if (c === 'temperature') return this.convertTemp(v, f, t);
    return (v * this.factors[c][f]) / this.factors[c][t];
  }

  fmt(v: number) {
    if (Math.abs(v) < 0.0001 || Math.abs(v) > 1e10) return v.toExponential(6);
    return parseFloat(v.toFixed(8)).toString();
  }
}

@Injectable({ providedIn: 'root' })
class AuthService {
  usersKey = 'qma_users';
  sessionKey = 'qma_session';

  users() {
    return JSON.parse(localStorage.getItem(this.usersKey) || '[]');
  }

  saveUsers(u: any[]) {
    localStorage.setItem(this.usersKey, JSON.stringify(u));
  }

  session() {
    return JSON.parse(localStorage.getItem(this.sessionKey) || 'null');
  }

  isLoggedIn() {
    return !!this.session();
  }

  signup(name: string, email: string, password: string) {
    const users = this.users();
    if (users.find((u: any) => u.email === email)) return 'Email already registered.';
    users.push({ name, email, password });
    this.saveUsers(users);
    return '';
  }

  login(email: string, password: string) {
    const u = this.users().find((x: any) => x.email === email && x.password === password);
    if (!u) return false;
    localStorage.setItem(this.sessionKey, JSON.stringify({ name: u.name, email: u.email }));
    return true;
  }

  logout() {
    localStorage.removeItem(this.sessionKey);
  }
}

@Injectable({ providedIn: 'root' })
class HistoryService {
  constructor(private auth: AuthService) { }

  key() {
    const s = this.auth.session();
    return s ? 'qma_history_' + s.email.replace(/[^a-zA-Z0-9]/g, '_') : null;
  }

  get() {
    const k = this.key();
    return k ? JSON.parse(localStorage.getItem(k) || '[]') : [];
  }

  save(item: any) {
    const k = this.key();
    if (!k) return false;
    const h = this.get();
    h.unshift({ id: Date.now(), ...item });
    localStorage.setItem(k, JSON.stringify(h));
    return true;
  }

  delete(id: number) {
    const k = this.key();
    if (!k) return;
    localStorage.setItem(k, JSON.stringify(this.get().filter((x: any) => x.id !== id)));
  }

  clear() {
    const k = this.key();
    if (k) localStorage.removeItem(k);
  }
}

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [RouterLink, CommonModule],
  template: `
<nav class="navbar">
  <a routerLink="/" class="nav-logo">QMA<span class="logo-dot"></span></a>

  <ul class="nav-menu" [class.open]="open">
    <li><a routerLink="/">Home</a></li>
    <li><a routerLink="/history">History</a></li>

    <li *ngIf="!auth.isLoggedIn()">
      <a routerLink="/login" class="nav-login-btn">Login</a>
    </li>

    <li *ngIf="auth.isLoggedIn()">
      <button class="nav-logout-btn" (click)="logout()">Logout</button>
    </li>

    <li *ngIf="auth.isLoggedIn()">
      <span style="font-size:0.85rem;color:var(--text2);padding:7px 8px;">
        {{auth.session()?.name}}
      </span>
    </li>
  </ul>

  <button class="hamburger" (click)="open=!open" aria-label="Menu">
    <span></span><span></span><span></span>
  </button>
</nav>`
})
class NavbarComponent {
  open = false;
  constructor(public auth: AuthService, private router: Router) { }

  logout() {
    this.auth.logout();
    this.router.navigateByUrl('/');
  }
}

@Component({
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule],
  template: `
<main class="page-content">
  <section class="hero">
    <div class="hero-bg"></div>
    <div class="hero-orb1"></div>
    <div class="hero-orb2"></div>
    <div class="hero-orb3"></div>
    <div class="hero-grid"></div>

    <div class="hero-content">
      <span class="hero-badge">Smart • Fast • Accurate</span>
      <h1 class="hero-title">Quantity Measurement Application</h1>
      <p class="hero-subtitle">
        Convert, compare, and calculate across units with a clean and simple interface.
      </p>

      <div class="hero-actions">
        <button class="btn btn-primary" (click)="scroll()">Explore Categories</button>
        <a routerLink="/history" class="btn btn-secondary">View History</a>
      </div>

      <div class="stats-row">
        <div class="stat-item"><div class="stat-num">4</div><div class="stat-label">Categories</div></div>
        <div class="stat-item"><div class="stat-num">6</div><div class="stat-label">Operations</div></div>
        <div class="stat-item"><div class="stat-num">100%</div><div class="stat-label">Free</div></div>
      </div>
    </div>
  </section>

  <section class="section categories-section" id="categories-section">
    <div class="section-header">
      <span class="section-label">Browse All</span>
      <h2 class="section-title">Measurement Categories</h2>
      <p class="section-subtitle">Pick a category to start working with units.</p>
    </div>

    <div class="search-wrapper">
      <span class="search-icon">🔍</span>
      <input type="text" class="search-input" [(ngModel)]="q" placeholder="Search categories..." />
    </div>

    <div class="categories-grid">
      <div class="category-card" *ngFor="let cat of filtered()" [routerLink]="['/operations',cat.id]">
        <div class="card-blob"></div>
        <div class="card-blob2"></div>
        <span class="card-icon">{{cat.icon}}</span>
        <h3 class="card-title">{{cat.name}}</h3>
        <p class="card-desc">{{cat.desc}}</p>
        <div class="card-arrow">→</div>
      </div>
    </div>
  </section>
</main>`
})
class HomeComponent {
  q = '';
  constructor(public ds: DataService) { }

  filtered() {
    return this.ds.categories.filter(c =>
      (c.name + c.desc).toLowerCase().includes(this.q.toLowerCase())
    );
  }

  scroll() {
    document.getElementById('categories-section')?.scrollIntoView({ behavior: 'smooth' });
  }
}

@Component({
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
<main class="page-content">
  <div class="op-hero">
    <button class="op-back-btn" routerLink="/">← Back to Categories</button>
    <div class="op-category-header">
      <div class="op-category-icon">{{cat?.icon}}</div>
      <div>
        <h1>{{cat?.name}}</h1>
        <p>{{cat?.desc}}</p>
      </div>
    </div>
  </div>

  <div class="op-wrapper">
    <div class="op-tabs">
      <button class="op-tab" *ngFor="let t of tabs" [class.active]="active===t.key" (click)="active=t.key">
        {{t.label}}
      </button>
    </div>

    <div class="op-panel active">
      <div class="op-card">
        <h3>{{tabsMap[active]}}</h3>

        <div class="form-row-equal">
          <div class="form-group">
            <label class="form-label">Value 1</label>
            <input type="number" class="form-input" [(ngModel)]="v1" />
          </div>

          <div class="form-group">
            <label class="form-label">Unit 1</label>
            <select class="form-select" [(ngModel)]="u1">
              <option *ngFor="let u of units" [value]="u[0]">{{u[1]}}</option>
            </select>
          </div>
        </div>

        <div class="form-row-equal" *ngIf="active!=='mul' && active!=='div' && active!=='conv'">
          <div class="form-group">
            <label class="form-label">Value 2</label>
            <input type="number" class="form-input" [(ngModel)]="v2" />
          </div>

          <div class="form-group">
            <label class="form-label">Unit 2</label>
            <select class="form-select" [(ngModel)]="u2">
              <option *ngFor="let u of units" [value]="u[0]">{{u[1]}}</option>
            </select>
          </div>
        </div>

        <div class="form-row-equal" *ngIf="active==='conv'">
          <div class="form-group">
            <label class="form-label">Convert To</label>
            <select class="form-select" [(ngModel)]="u2">
              <option *ngFor="let u of units" [value]="u[0]">{{u[1]}}</option>
            </select>
          </div>
        </div>

        <div class="form-row-equal" *ngIf="active==='add' || active==='sub'">
          <div class="form-group">
            <label class="form-label">Output Unit</label>
            <select class="form-select" [(ngModel)]="out">
              <option *ngFor="let u of units" [value]="u[0]">{{u[1]}}</option>
            </select>
          </div>
        </div>

        <div class="form-row-equal" *ngIf="active==='mul' || active==='div'">
          <div class="form-group">
            <label class="form-label">{{active==='mul' ? 'Multiply By' : 'Divide By'}}</label>
            <input type="number" class="form-input" [(ngModel)]="factor" />
          </div>

          <div class="form-group">
            <label class="form-label">Output Unit</label>
            <select class="form-select" [(ngModel)]="out">
              <option *ngFor="let u of units" [value]="u[0]">{{u[1]}}</option>
            </select>
          </div>
        </div>

        <button class="btn btn-primary" (click)="calc()">{{tabsMap[active]}}</button>

        <div class="result-container" [innerHTML]="result"></div>

        <div style="margin-top:16px;" *ngIf="result">
          <button class="btn btn-secondary" (click)="saveToHistory()">💾 Save to History</button>
        </div>
      </div>
    </div>
  </div>
</main>`
})
class OperationsComponent {
  cat: any;
  units: any[] = [];
  active = 'conv';
  result = '';

  lastHistoryData: any = null;

  tabs = [
    { key: 'conv', label: 'Convert' },
    { key: 'cmp', label: 'Compare' },
    { key: 'add', label: 'Add' },
    { key: 'sub', label: 'Subtract' },
    { key: 'mul', label: 'Multiply' },
    { key: 'div', label: 'Divide' }
  ];

  tabsMap: any = {
    conv: 'Convert',
    cmp: 'Compare',
    add: 'Add',
    sub: 'Subtract',
    mul: 'Multiply',
    div: 'Divide'
  };

  v1: any = 1;
  v2: any = 2;
  factor: any = 2;
  u1 = '';
  u2 = '';
  out = '';

  constructor(
    route: ActivatedRoute,
    public ds: DataService,
    private hs: HistoryService,
    private auth: AuthService,
    private router: Router
  ) {
    const id = route.snapshot.paramMap.get('category') || 'length';
    this.cat = this.ds.categories.find(c => c.id === id);
    this.units = this.ds.getUnits(id);
    this.u1 = this.units[0]?.[0] || '';
    this.u2 = this.units[1]?.[0] || this.u1;
    this.out = this.u1;
  }

  calc() {
    const c = this.cat.id;
    let res = '';
    let input = '';
    let output = '';
    let operation = '';

    if (this.active === 'conv') {
      const r = this.ds.convert(c, +this.v1, this.u1, this.u2);
      res = `${this.v1} ${this.ds.label(c, this.u1)} = <strong>${this.ds.fmt(r)} ${this.ds.label(c, this.u2)}</strong>`;
      input = `${this.v1} ${this.ds.label(c, this.u1)} → ${this.ds.label(c, this.u2)}`;
      output = `${this.ds.fmt(r)} ${this.ds.label(c, this.u2)}`;
      operation = 'Conversion';
    }

    if (this.active === 'cmp') {
      const a = this.ds.convert(c, +this.v1, this.u1, this.u1);
      const b = this.ds.convert(c, +this.v2, this.u2, this.u1);
      const text = a === b ? 'Both values are equal' : a > b ? 'First value is greater' : 'Second value is greater';
      res = `<strong>${text}</strong>`;
      input = `${this.v1} ${this.ds.label(c, this.u1)} vs ${this.v2} ${this.ds.label(c, this.u2)}`;
      output = text;
      operation = 'Compare';
    }

    if (this.active === 'add') {
      const r = this.ds.convert(c, +this.v1, this.u1, this.out) + this.ds.convert(c, +this.v2, this.u2, this.out);
      res = `<strong>${this.ds.fmt(r)} ${this.ds.label(c, this.out)}</strong>`;
      input = `${this.v1} ${this.ds.label(c, this.u1)} + ${this.v2} ${this.ds.label(c, this.u2)}`;
      output = `${this.ds.fmt(r)} ${this.ds.label(c, this.out)}`;
      operation = 'Addition';
    }

    if (this.active === 'sub') {
      const r = this.ds.convert(c, +this.v1, this.u1, this.out) - this.ds.convert(c, +this.v2, this.u2, this.out);
      res = `<strong>${this.ds.fmt(r)} ${this.ds.label(c, this.out)}</strong>`;
      input = `${this.v1} ${this.ds.label(c, this.u1)} - ${this.v2} ${this.ds.label(c, this.u2)}`;
      output = `${this.ds.fmt(r)} ${this.ds.label(c, this.out)}`;
      operation = 'Subtraction';
    }

    if (this.active === 'mul') {
      const r = this.ds.convert(c, +this.v1, this.u1, this.out) * (+this.factor);
      res = `<strong>${this.ds.fmt(r)} ${this.ds.label(c, this.out)}</strong>`;
      input = `${this.v1} ${this.ds.label(c, this.u1)} × ${this.factor}`;
      output = `${this.ds.fmt(r)} ${this.ds.label(c, this.out)}`;
      operation = 'Multiply';
    }

    if (this.active === 'div') {
      const r = (+this.factor === 0)
        ? 'Cannot divide by zero'
        : `${this.ds.fmt(this.ds.convert(c, +this.v1, this.u1, this.out) / (+this.factor))} ${this.ds.label(c, this.out)}`;

      res = `<strong>${r}</strong>`;
      input = `${this.v1} ${this.ds.label(c, this.u1)} ÷ ${this.factor}`;
      output = r;
      operation = 'Divide';
    }

    this.result = res;

    this.lastHistoryData = {
      category: this.cat.name,
      operation,
      input,
      result: output,
      timestamp: new Date().toLocaleString()
    };
  }

  saveToHistory() {
    if (!this.lastHistoryData) return;

    if (!this.auth.isLoggedIn()) {
      alert('Please login or signup to save history.');
      this.router.navigateByUrl('/login');
      return;
    }

    this.hs.save(this.lastHistoryData);
    alert('Saved to history successfully!');
  }
}

@Component({
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
<div class="auth-bg"></div>
<div class="auth-page">
  <div class="auth-card">
    <div class="auth-logo">QMA<span class="logo-dot"></span></div>
    <h1 class="auth-title">Welcome back</h1>
    <p class="auth-subtitle">Log in to access your operation history and saved results.</p>

    <form class="auth-form" (ngSubmit)="submit()">
      <div>
        <div class="auth-input-wrap">
          <input type="email" class="auth-input" [(ngModel)]="email" name="email" placeholder="Email address" />
        </div>
        <div class="field-error" [style.display]="err?'block':'none'">{{err}}</div>
      </div>

      <div>
        <div class="auth-input-wrap">
          <input [type]="show?'text':'password'" class="auth-input" [(ngModel)]="password" name="password" placeholder="Password" />
          <button type="button" class="pw-toggle" (click)="show=!show">👁️</button>
        </div>
      </div>

      <button type="submit" class="auth-btn">Login →</button>
    </form>

    <p class="auth-link" style="margin-top:20px;">
      Don't have an account? <a routerLink="/signup">Sign Up</a>
    </p>
  </div>
</div>`
})
class LoginComponent {
  email = '';
  password = '';
  err = '';
  show = false;

  constructor(private auth: AuthService, private router: Router) { }

  submit() {
    this.err = this.auth.login(this.email, this.password) ? '' : 'Invalid email or password.';
    if (!this.err) this.router.navigateByUrl('/history');
  }
}

@Component({
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
<div class="auth-bg"></div>
<div class="auth-page">
  <div class="auth-card">
    <div class="auth-logo">QMA<span class="logo-dot"></span></div>
    <h1 class="auth-title">Create account</h1>
    <p class="auth-subtitle">Sign up to save your operation history and results.</p>

    <form class="auth-form" (ngSubmit)="submit()">
      <div>
        <div class="auth-input-wrap">
          <input type="text" class="auth-input" [(ngModel)]="name" name="name" placeholder="Full name" />
        </div>
      </div>

      <div>
        <div class="auth-input-wrap">
          <input type="email" class="auth-input" [(ngModel)]="email" name="email" placeholder="Email address" />
        </div>
        <div class="field-error" [style.display]="err?'block':'none'">{{err}}</div>
      </div>

      <div>
        <div class="auth-input-wrap">
          <input [type]="show1?'text':'password'" class="auth-input" [(ngModel)]="password" name="password" placeholder="Password" />
          <button type="button" class="pw-toggle" (click)="show1=!show1">👁️</button>
        </div>
      </div>

      <div>
        <div class="auth-input-wrap">
          <input [type]="show2?'text':'password'" class="auth-input" [(ngModel)]="confirm" name="confirm" placeholder="Confirm password" />
          <button type="button" class="pw-toggle" (click)="show2=!show2">👁️</button>
        </div>
      </div>

      <button type="submit" class="auth-btn">Create Account →</button>
    </form>

    <p class="auth-link" style="margin-top:20px;">
      Already have an account? <a routerLink="/login">Log In</a>
    </p>
  </div>
</div>`
})
class SignupComponent {
  name = '';
  email = '';
  password = '';
  confirm = '';
  err = '';
  show1 = false;
  show2 = false;

  constructor(private auth: AuthService, private router: Router) { }

  submit() {
    if (this.password !== this.confirm) {
      this.err = 'Passwords do not match.';
      return;
    }

    this.err = this.auth.signup(this.name, this.email, this.password);
    if (!this.err) this.router.navigateByUrl('/login');
  }
}

@Component({
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
<main class="page-content">
  <div class="history-hero">
    <div class="history-hero-inner">
      <div>
        <h1 class="history-title">Operation History</h1>
        <p class="history-subtitle">Welcome, {{auth.session()?.name || 'Guest'}}!</p>
      </div>
      <a routerLink="/" class="btn btn-secondary">← Back to Home</a>
    </div>
  </div>

  <div class="history-controls">
    <div style="position:relative;flex:1;min-width:200px;max-width:320px;">
      <span class="search-icon">🔍</span>
      <input type="text" class="search-input" [(ngModel)]="search" placeholder="Search history..." />
    </div>

    <select class="history-select" [(ngModel)]="filter">
      <option value="all">All Operations</option>
      <option *ngFor="let f of ops" [value]="f">{{f}}</option>
    </select>

    <span class="history-count">{{filtered().length}} records</span>
  </div>

  <div class="history-actions-bar">
    <button class="btn btn-danger btn-sm" (click)="clear()">🗑️ Clear All History</button>
  </div>

  <div class="history-list">
    <div *ngIf="!auth.isLoggedIn() || filtered().length===0" class="empty-state">
      <div class="empty-icon">📭</div>
      <h3>No history yet</h3>
      <p>Login and save operations to see them here.</p>
      <a routerLink="/" class="btn btn-primary">Start Using QMA</a>
    </div>

    <div class="history-card animate-in" *ngFor="let item of filtered()">
      <div class="history-card-header">
        <span class="history-op-badge">{{item.operation}}</span>
        <span class="history-category">{{item.category}}</span>
        <button class="history-delete-btn" (click)="del(item.id)">✕</button>
      </div>

      <div class="history-card-body">
        <div class="history-input"><span class="label">Input:</span> {{item.input}}</div>
        <div class="history-result"><span class="label">Result:</span> <strong>{{item.result}}</strong></div>
      </div>

      <div class="history-card-footer">
        <span class="history-time">🕒 {{item.timestamp}}</span>
      </div>
    </div>
  </div>
</main>`
})
class HistoryComponent {
  search = '';
  filter = 'all';
  ops = ['Conversion', 'Compare', 'Addition', 'Subtraction', 'Multiply', 'Divide'];

  constructor(public hs: HistoryService, public auth: AuthService) { }

  filtered() {
    let h = this.hs.get();

    if (this.filter !== 'all') {
      h = h.filter((x: any) => x.operation === this.filter);
    }

    const q = this.search.toLowerCase();
    if (q) {
      h = h.filter((x: any) =>
        (x.category + x.operation + x.input + x.result).toLowerCase().includes(q)
      );
    }

    return h;
  }

  del(id: number) {
    this.hs.delete(id);
  }

  clear() {
    this.hs.clear();
  }
}

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, NavbarComponent],
  template: `<app-navbar></app-navbar><router-outlet></router-outlet>`
})
class AppComponent { }

bootstrapApplication(AppComponent, {
  providers: [provideRouter([
    { path: '', component: HomeComponent },
    { path: 'operations/:category', component: OperationsComponent },
    { path: 'login', component: LoginComponent },
    { path: 'signup', component: SignupComponent },
    { path: 'history', component: HistoryComponent }
  ])]
});