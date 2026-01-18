// Shared TypeScript types between frontend and backend
// Copied from shared/types to avoid Docker build issues

export enum AgeGroup {
  TODDLER = '1-3',
  PRESCHOOL = '4-6',
  EARLY_SCHOOL = '7-9',
  PRETEEN = '10-12'
}

export enum PackageType {
  BASIC = 'BASIC',
  STANDARD = 'STANDARD',
  PREMIUM = 'PREMIUM'
}

export enum OrderStatus {
  PENDING = 'PENDING',
  PAID = 'PAID',
  PROCESSING = 'PROCESSING',
  COMPLETED = 'COMPLETED',
  CANCELLED = 'CANCELLED'
}

export enum FairytaleStatus {
  DRAFT = 'DRAFT',
  GENERATING_CONTENT = 'GENERATING_CONTENT',
  GENERATING_IMAGES = 'GENERATING_IMAGES',
  READY_FOR_REVIEW = 'READY_FOR_REVIEW',
  APPROVED = 'APPROVED',
  PDF_GENERATED = 'PDF_GENERATED'
}

export interface ChildInfo {
  name: string;
  age: number;
  ageGroup: AgeGroup;
  interests?: string[];
  favoriteAnimals?: string[];
  favoriteColors?: string[];
  favoriteCharacters?: string[];
}

export interface FairytaleContent {
  title: string;
  pages: FairytalePage[];
  totalPages: number;
}

export interface FairytalePage {
  pageNumber: number;
  text: string;
  imagePrompt: string;
  imageUrl?: string;
  imageHistory?: ImageVersion[];
}

export interface ImageVersion {
  url: string;
  prompt: string;
  timestamp: Date;
}

export interface Fairytale {
  _id: string;
  userId: string;
  childInfo: ChildInfo;
  photos: string[];
  content?: FairytaleContent;
  status: FairytaleStatus;
  pdfUrl?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface User {
  _id: string;
  email: string;
  firstName: string;
  lastName: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface Order {
  _id: string;
  userId: string;
  fairytaleId: string;
  packageType: PackageType;
  quantity: number;
  coverType: 'soft' | 'hard';
  shippingAddress: ShippingAddress;
  totalAmount: number;
  status: OrderStatus;
  stripePaymentId?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface ShippingAddress {
  fullName: string;
  street: string;
  city: string;
  postalCode: string;
  country: string;
  phone: string;
}

export interface PackageInfo {
  type: PackageType;
  name: string;
  price: number;
  features: string[];
  includes: {
    pdf: boolean;
    prints: number;
    hardcover: boolean;
  };
}

export const PACKAGES: PackageInfo[] = [
  {
    type: PackageType.BASIC,
    name: 'Basic',
    price: 49,
    features: [
      '1 spersonalizowana bajka',
      'PDF do pobrania',
      'Nielimitowane edycje',
      'Dostęp przez 1 rok'
    ],
    includes: {
      pdf: true,
      prints: 0,
      hardcover: false
    }
  },
  {
    type: PackageType.STANDARD,
    name: 'Standard',
    price: 99,
    features: [
      '1 spersonalizowana bajka',
      'PDF do pobrania',
      '3 wydruki w miękkiej oprawie',
      'Dostęp przez 2 lata',
      'Priorytetowa obsługa'
    ],
    includes: {
      pdf: true,
      prints: 3,
      hardcover: false
    }
  },
  {
    type: PackageType.PREMIUM,
    name: 'Premium',
    price: 149,
    features: [
      '1 spersonalizowana bajka',
      'PDF do pobrania',
      '5 wydruków w twardej oprawie',
      'Dostęp bezterminowy',
      'Priorytetowa obsługa',
      'Pudełko prezentowe'
    ],
    includes: {
      pdf: true,
      prints: 5,
      hardcover: true
    }
  }
];

export interface AgeGroupConfig {
  ageGroup: AgeGroup;
  pages: number;
  wordsPerSentence: string;
  characteristics: string[];
  narrativeStyle: string;
}

export const AGE_GROUP_CONFIGS: AgeGroupConfig[] = [
  {
    ageGroup: AgeGroup.TODDLER,
    pages: 4,
    wordsPerSentence: '5-7',
    characteristics: [
      'Proste zdania',
      'Powtórzenia',
      'Rymowanki',
      'Kolorowe opisy',
      'Pozytywne emocje'
    ],
    narrativeStyle: 'Bardzo prosta narracja z powtarzającymi się elementami i rymami'
  },
  {
    ageGroup: AgeGroup.PRESCHOOL,
    pages: 8,
    wordsPerSentence: '8-12',
    characteristics: [
      'Krótkie zdania',
      'Przygody',
      'Morał',
      'Interakcje z postaciami',
      'Podstawowe emocje'
    ],
    narrativeStyle: 'Prosta przygoda z wyraźnym początkiem, środkiem i końcem oraz prostym morałem'
  },
  {
    ageGroup: AgeGroup.EARLY_SCHOOL,
    pages: 12,
    wordsPerSentence: '12-15',
    characteristics: [
      'Rozbudowana fabuła',
      'Dialogi',
      'Lekcje życiowe',
      'Rozwój postaci',
      'Złożone emocje'
    ],
    narrativeStyle: 'Bardziej złożona historia z dialogami, rozwojem postaci i głębszym przekazem'
  },
  {
    ageGroup: AgeGroup.PRETEEN,
    pages: 20,
    wordsPerSentence: '15-20',
    characteristics: [
      'Złożona narracja',
      'Rozwój postaci',
      'Głęboki przekaz',
      'Wątki poboczne',
      'Moralne dylematy'
    ],
    narrativeStyle: 'Zaawansowana historia z wielowątkowością, rozwojem charakterów i głębokimi przesłaniami'
  }
];

// API Request/Response types
export interface RegisterRequest {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface AuthResponse {
  token: string;
  user: User;
}

export interface CreateFairytaleRequest {
  childInfo: ChildInfo;
  photos: File[];
}

export interface GenerateContentRequest {
  fairytaleId: string;
}

export interface GenerateImagesRequest {
  fairytaleId: string;
}

export interface UpdateImageRequest {
  fairytaleId: string;
  pageNumber: number;
  newPrompt: string;
}

export interface CreateOrderRequest {
  fairytaleId: string;
  packageType: PackageType;
  quantity: number;
  coverType: 'soft' | 'hard';
  shippingAddress: ShippingAddress;
}

export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
}

export interface PaginatedResponse<T> {
  success: boolean;
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  };
}
