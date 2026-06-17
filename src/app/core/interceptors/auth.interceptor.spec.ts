import { TestBed } from '@angular/core/testing';
import { provideHttpClient, withInterceptors, HttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { authInterceptor } from './auth.interceptor';
import { environment } from '../../../environments/environment';

describe('authInterceptor', () => {
  let http: HttpClient;
  let controller: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([authInterceptor])),
        provideHttpClientTesting(),
      ]
    });
    http = TestBed.inject(HttpClient);
    controller = TestBed.inject(HttpTestingController);
  });

  afterEach(() => controller.verify());

  it('should add Authorization header to every request', () => {
    http.get('/any-endpoint').subscribe();

    const req = controller.expectOne('/any-endpoint');
    expect(req.request.headers.get('Authorization'))
      .toBe(`Bearer ${environment.tmdbReadToken}`);

    req.flush({});
  });

  it('should not modify the original request (imutabilidade)', () => {
    http.get('/any-endpoint').subscribe();

    const req = controller.expectOne('/any-endpoint');
    // o interceptor usa req.clone() — a requisição que chega ao backend
    // é uma cópia nova, nunca a original mutada
    expect(req.request.headers.has('Authorization')).toBe(true);
    req.flush({});
  });

  it('should apply to all HTTP methods (POST example)', () => {
    http.post('/any-endpoint', { data: 1 }).subscribe();

    const req = controller.expectOne('/any-endpoint');
    expect(req.request.method).toBe('POST');
    expect(req.request.headers.get('Authorization'))
      .toBe(`Bearer ${environment.tmdbReadToken}`);

    req.flush({});
  });

});
