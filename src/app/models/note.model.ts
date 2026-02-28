export interface Note {
  id: number;
  title: string;
  content: string;
  createdAt?: string;
}

export interface NoteDetail extends Note {
  createdAt: string;
}

export interface BaseResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

export interface CreateNoteRequest {
  title: string;
  content: string;
}