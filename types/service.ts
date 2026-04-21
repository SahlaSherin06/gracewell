// types/services.ts
export interface Department {
  id: string;
  imageUrl: string;
  name: string;
  description: string;
  color: string;
}

export interface DiagnosticService {
  id: string;
  name: string;
  icon: React.ReactNode;
  description: string;
  bgColor: string;
  iconColor: string;
}

export interface Treatment {
  id: string;
  name: string;
  imageUrl: string;
  description: string;
  bgColor: string;
}

export interface InsuranceProvider {
  id: string;
  name: string;
  imageUrl: string;
}