import { CommonModule } from '@angular/common';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { environment } from '../../../../environments/enviroment';

@Component({
  selector: 'app-reset-password',
  imports: [CommonModule, FormsModule],
  templateUrl: './reset-password.component.html',
  styleUrl: './reset-password.component.css',
})
export class ResetPasswordComponent {
  token: string = '';
  newPassword: string = '';
  error: string = '';
  success: boolean = false;
  mostrarPassword = false;

  constructor(
    private route: ActivatedRoute,
    private http: HttpClient,
    private router: Router
  ) {}

  private apiUrl = environment.apiUrl;

  ngOnInit() {
    this.route.queryParams.subscribe((params) => {
      this.token = params['token'];
      if (!this.token) {
        this.error = 'Token inválido';
      }
    });
  }

  togglePassword() {
    this.mostrarPassword = !this.mostrarPassword;
  }

  submitNewPassword() {
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
    });

    this.http
      .post<any>(
        `${this.apiUrl}/API/v1/auth/reset-password`,
        {
          token: this.token,
          newPassword: this.newPassword,
        },
        { headers }
      )
      .subscribe({
        next: () => {
          (this.success = true),
            setTimeout(() => {
              this.router.navigate(['/']);
            }, 2000);
        },
        error: (err) => {
          console.error('Error detallado:', err);
          this.error = err.error?.mensaje || 'Error desconocido';
        },
      });
  }
}
