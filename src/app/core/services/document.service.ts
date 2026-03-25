import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of } from 'rxjs';

export interface Page {
  url: string;
}

export interface Document {
  id: string;
  pages: Page[];
}

@Injectable({
  providedIn: 'root',
})
export class DocumentService {
  getDocument(id: string): Observable<Document> {
    const mockDocument: Document = {
      id,
      pages: [{ url: `/assets/pages/${id}.png` }],
    };
    return of(mockDocument);
  }
}
