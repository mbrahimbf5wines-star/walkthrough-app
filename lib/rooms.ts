import type { RoomInspection } from './types';

export const DEFAULT_ROOMS: Omit<RoomInspection, 'status' | 'notes' | 'photos'>[] = [
  { id: 'exterior', label: 'Exterior / Curb Appeal' },
  { id: 'front_entry', label: 'Front Entry' },
  { id: 'living_room', label: 'Living Room' },
  { id: 'kitchen', label: 'Kitchen' },
  { id: 'dining', label: 'Dining Area' },
  { id: 'master_bedroom', label: 'Master Bedroom' },
  { id: 'bedroom_2', label: 'Bedroom 2' },
  { id: 'bedroom_3', label: 'Bedroom 3' },
  { id: 'master_bath', label: 'Master Bathroom' },
  { id: 'bathroom_2', label: 'Bathroom 2' },
  { id: 'half_bath', label: 'Half Bath / Powder Room' },
  { id: 'laundry', label: 'Laundry Room' },
  { id: 'garage', label: 'Garage' },
  { id: 'backyard', label: 'Backyard / Patio' },
  { id: 'other', label: 'Other' },
];

export function buildDefaultRooms(): RoomInspection[] {
  return DEFAULT_ROOMS.map((r) => ({
    ...r,
    status: 'pending',
    notes: '',
    photos: [],
  }));
}
