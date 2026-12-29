import { Schema, model, models, type Model } from "mongoose";

export interface IScore {
  id: string; // random, made by the visitor's browser; the only link between a visit and a row
  name: string; // made up, never typed by the visitor
  animals: number;
  depth: number;
  quiz: number;
  updatedAt: Date;
}

const ScoreSchema = new Schema<IScore>({
  id: { type: String, required: true, unique: true, maxlength: 40 },
  name: { type: String, required: true, maxlength: 40 },
  animals: { type: Number, required: true, min: 0, max: 200 },
  depth: { type: Number, required: true, min: 0, max: 11000 },
  quiz: { type: Number, required: true, min: 0, max: 10 },
  updatedAt: { type: Date, default: Date.now },
});
// the board reads in this order
ScoreSchema.index({ animals: -1, depth: -1, quiz: -1, updatedAt: 1 });

export const Score: Model<IScore> = (models.Score as Model<IScore>) || model<IScore>("Score", ScoreSchema);
