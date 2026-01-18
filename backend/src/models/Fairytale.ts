import mongoose, { Document, Schema } from 'mongoose';
import { AgeGroup, FairytaleStatus } from '../../shared/types';

export interface IFairytalePage {
  pageNumber: number;
  text: string;
  imagePrompt: string;
  imageUrl?: string;
  imageHistory?: Array<{
    url: string;
    prompt: string;
    timestamp: Date;
  }>;
}

export interface IFairytaleContent {
  title: string;
  pages: IFairytalePage[];
  totalPages: number;
}

export interface IChildInfo {
  name: string;
  age: number;
  ageGroup: AgeGroup;
  interests?: string[];
  favoriteAnimals?: string[];
  favoriteColors?: string[];
  favoriteCharacters?: string[];
}

export interface IFairytale extends Document {
  userId: mongoose.Types.ObjectId;
  childInfo: IChildInfo;
  photos: string[];
  content?: IFairytaleContent;
  status: FairytaleStatus;
  pdfUrl?: string;
  createdAt: Date;
  updatedAt: Date;
}

const imageVersionSchema = new Schema({
  url: { type: String, required: true },
  prompt: { type: String, required: true },
  timestamp: { type: Date, default: Date.now }
}, { _id: false });

const fairytalePageSchema = new Schema({
  pageNumber: { type: Number, required: true },
  text: { type: String, required: true },
  imagePrompt: { type: String, required: true },
  imageUrl: { type: String },
  imageHistory: [imageVersionSchema]
}, { _id: false });

const fairytaleContentSchema = new Schema({
  title: { type: String, required: true },
  pages: [fairytalePageSchema],
  totalPages: { type: Number, required: true }
}, { _id: false });

const childInfoSchema = new Schema({
  name: { type: String, required: true },
  age: { type: Number, required: true, min: 1, max: 12 },
  ageGroup: { 
    type: String, 
    enum: Object.values(AgeGroup),
    required: true 
  },
  interests: [{ type: String }],
  favoriteAnimals: [{ type: String }],
  favoriteColors: [{ type: String }],
  favoriteCharacters: [{ type: String }]
}, { _id: false });

const fairytaleSchema = new Schema<IFairytale>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true
    },
    childInfo: {
      type: childInfoSchema,
      required: true
    },
    photos: {
      type: [String],
      required: true,
      validate: {
        validator: function(v: string[]) {
          return v.length >= 2 && v.length <= 5;
        },
        message: 'Wymagane są 2-5 zdjęć'
      }
    },
    content: {
      type: fairytaleContentSchema
    },
    status: {
      type: String,
      enum: Object.values(FairytaleStatus),
      default: FairytaleStatus.DRAFT
    },
    pdfUrl: {
      type: String
    }
  },
  {
    timestamps: true
  }
);

// Indexes for better query performance
fairytaleSchema.index({ userId: 1, createdAt: -1 });
fairytaleSchema.index({ status: 1 });

export default mongoose.model<IFairytale>('Fairytale', fairytaleSchema);
