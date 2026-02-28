import { inject, Injectable } from "@angular/core";
import { HttpClient } from "@angular/common/http";
import { CreateNoteRequest, Note, NoteDetail } from "../models/note.model";
import { BaseResponse } from "../models/note.model";
import { Observable } from "rxjs";


@Injectable({ providedIn: 'root' })
export class NoteService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = 'http://localhost:8082/api/notes';

  getAllNotes() {
    return this.http.get<BaseResponse<Note[]>>(this.apiUrl);
  }

  getNoteById(id: number): Observable<BaseResponse<NoteDetail>> {
    return this.http.get<BaseResponse<NoteDetail>>(this.apiUrl + `/${id}`);
  }

  createNote(payload: CreateNoteRequest): Observable<BaseResponse<Note>> {
    return this.http.post<BaseResponse<Note>>(this.apiUrl, payload);
  }

  deleteNote(id: number): Observable<BaseResponse<null> | null> {
    return this.http.delete<BaseResponse<null> | null>(this.apiUrl + `/delete/${id}`);
  }
}