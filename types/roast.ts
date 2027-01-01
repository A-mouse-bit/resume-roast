export type RoastData = {
  comments: string;
  score: number;
  strengths: string[];
  weaknesses: string[];
  recommendations: string[];
};

export type SavedRoast = {
  id: string;
  createdAt: string;
  feedback: RoastData;
};
