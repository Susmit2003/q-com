import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class AdminService {
  private apiUrl = `${environment.apiUrl}/admin`;

  constructor(private http: HttpClient) {}

  publishChapter(payload: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/ingest/chapter`, payload, {
      withCredentials: true 
    });
  }
}