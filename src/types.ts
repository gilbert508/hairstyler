export type Gender = 'Male' | 'Female' | 'Other';
export type Region = 'Korean' | 'European' | 'Arabian' | 'African' | 'Universal';

export interface PersonalizationContext {
  age?: number;
  gender: Gender;
  useAge: boolean;
  useGender: boolean;
}

export interface HairstyleDefinition {
  id: string;
  name: string;
  gender: Gender;
  region: Region;
  frontUrl: string;
  sideUrl: string;
  length: 'Short' | 'Medium' | 'Long';
  texture: string;
}

export interface HairstyleResult {
  id: string;
  style: string;
  imageUrl: string;
  loading: boolean;
  error?: string;
}
