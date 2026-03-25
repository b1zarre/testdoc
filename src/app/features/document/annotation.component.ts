import { Component, input, output, signal, HostListener } from '@angular/core';
import { Annotation } from '../../shared/models/annotation.model';

@Component({
  selector: 'app-annotation',
  standalone: true,
  template: `
    <div
      class="annotation"
      [style.left.px]="annotation().x"
      [style.top.px]="annotation().y"
      (mousedown)="startDrag($event)"
    >
      <textarea
        [value]="annotation().text"
        (input)="updateText($event)"
        (mousedown)="$event.stopPropagation()"
        placeholder="Enter annotation..."
      ></textarea>
      <button (click)="delete.emit(annotation().id)">X</button>
    </div>
  `,
  styles: [
    `
      .annotation {
        position: absolute;
        background: rgba(255, 255, 0, 0.8);
        border: 1px solid #000;
        padding: 5px;
        cursor: move;
        min-width: 150px;
        min-height: 50px;
        z-index: 10;
      }
      textarea {
        width: 100%;
        height: 100%;
        border: none;
        background: transparent;
        resize: none;
      }
      button {
        position: absolute;
        top: -10px;
        right: -10px;
        background: red;
        color: white;
        border: none;
        border-radius: 50%;
        width: 20px;
        height: 20px;
        cursor: pointer;
      }
    `,
  ],
})
export class AnnotationComponent {
  annotation = input.required<Annotation>();
  zoom = input.required<number>();
  update = output<Annotation>();
  delete = output<string>();

  private isDragging = signal(false);
  private startX = signal(0);
  private startY = signal(0);

  startDrag(event: MouseEvent) {
    this.isDragging.set(true);
    this.startX.set(event.clientX / this.zoom() - this.annotation().x);
    this.startY.set(event.clientY / this.zoom() - this.annotation().y);
    event.preventDefault();
  }

  @HostListener('document:mousemove', ['$event'])
  onMouseMove(event: MouseEvent) {
    if (this.isDragging()) {
      const newX = event.clientX / this.zoom() - this.startX();
      const newY = event.clientY / this.zoom() - this.startY();
      this.update.emit({ ...this.annotation(), x: newX, y: newY });
    }
  }

  @HostListener('document:mouseup')
  onMouseUp() {
    this.isDragging.set(false);
  }

  updateText(event: Event) {
    const target = event.target as HTMLTextAreaElement;
    this.update.emit({ ...this.annotation(), text: target.value });
  }
}
