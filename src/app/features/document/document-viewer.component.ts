import { Component, signal, inject, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { DocumentService, Document } from '../../core/services/document.service';
import { Annotation } from '../../shared/models/annotation.model';
import { AnnotationComponent } from './annotation.component';

@Component({
  selector: 'app-document-viewer',
  standalone: true,
  imports: [AnnotationComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="viewer-container">
      <div class="header">
        <button (click)="zoomIn()">+</button>
        <button (click)="zoomOut()">-</button>
        <button (click)="save()">Save</button>
      </div>
      <div class="content">
        <div class="document-container" [style.transform]="'scale(' + zoom() + ')'">
          @if (document()) {
            <div class="page" (click)="onPageClick($event)">
              <img [src]="document()!.pages[0].url" alt="Document Page" />
            </div>
          }
          @for (annotation of annotations(); track annotation.id) {
            <app-annotation
              [annotation]="annotation"
              [zoom]="zoom()"
              (update)="updateAnnotation($event)"
              (delete)="deleteAnnotation($event)"
            />
          }
        </div>
      </div>
    </div>
  `,
  styles: [
    `
      .viewer-container {
        height: 100vh;
        background: #f0f0f0;
        display: flex;
        flex-direction: column;
        overflow: auto;
      }
      .header {
        height: 50px;
        background: #007bff;
        display: flex;
        justify-content: center;
        align-items: center;
        padding: 0 20px;
        flex-shrink: 0;
      }
      .header button {
        background: white;
        border: 1px solid #ccc;
        padding: 5px 10px;
        margin-left: 5px;
        cursor: pointer;
        border-radius: 3px;
        flex-shrink: 0;
      }
      .header button:hover {
        background: #f0f0f0;
      }
      .content {
        flex: 1;
        display: flex;
        justify-content: center;
        align-items: flex-start;
        padding-top: 20px;
        overflow: auto;
      }
      .document-container {
        position: relative;
        transform-origin: top left;
      }
      .page {
        position: relative;
        display: inline-block;
      }
      img {
        display: block;
        min-width: 800px;
        min-height: 1000px;
      }
    `,
  ],
})
export class DocumentViewerComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private documentService = inject(DocumentService);

  document = signal<Document | null>(null);
  annotations = signal<Annotation[]>([]);
  zoom = signal(1);

  ngOnInit() {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.documentService.getDocument(id).subscribe((doc) => this.document.set(doc));
    }
  }

  zoomIn() {
    this.zoom.update((z) => Math.min(z + 0.1, 3));
  }

  zoomOut() {
    this.zoom.update((z) => Math.max(z - 0.1, 0.5));
  }

  onPageClick(event: MouseEvent) {
    const rect = (event.target as HTMLElement).getBoundingClientRect();
    const x = (event.clientX - rect.left) / this.zoom();
    const y = (event.clientY - rect.top) / this.zoom();
    const newAnnotation: Annotation = {
      id: Date.now().toString(),
      text: '',
      x,
      y,
    };
    this.annotations.update((annots) => [...annots, newAnnotation]);
  }

  updateAnnotation(updated: Annotation) {
    this.annotations.update((annots) =>
      annots.map((ann) => (ann.id === updated.id ? updated : ann)),
    );
  }

  deleteAnnotation(id: string) {
    this.annotations.update((annots) => annots.filter((ann) => ann.id !== id));
  }

  save() {
    const doc = this.document();
    if (doc) {
      console.log('Document with annotations:', {
        ...doc,
        annotations: this.annotations(),
      });
    }
  }
}
