export type RoomStatus = 'good' | 'needs_attention' | 'urgent' | 'na' | 'pending';

export interface Photo {
  id: string;
  url: string;
  filename: string;
  uploadedAt: string;
}

export interface RoomInspection {
  id: string;
  label: string;
  customLabel?: string;
  status: RoomStatus;
  notes: string;
  photos: Photo[];
}

export interface Walkthrough {
  id: string;
  address: string;
  inspectorName: string;
  date: string;
  rooms: RoomInspection[];
  status: 'draft' | 'submitted';
  createdAt: string;
  submittedAt?: string;
}
