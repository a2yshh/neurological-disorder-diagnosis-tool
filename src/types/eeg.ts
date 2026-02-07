export interface EEGDataPoint {
  time: number;
  value: number;
  channel: string;
}

export interface SpikeEvent {
  time: number;
  amplitude: number;
  region: BrainRegion;
  type: 'normal' | 'abnormal' | 'seizure';
}

export type BrainRegion = 
  | 'frontal_left' 
  | 'frontal_right' 
  | 'temporal_left' 
  | 'temporal_right' 
  | 'parietal_left' 
  | 'parietal_right' 
  | 'occipital_left' 
  | 'occipital_right'
  | 'central';

export interface NeuralMetrics {
  firingRate: number; // spikes per second
  synchrony: number; // 0-1 scale
  rhythmPower: {
    delta: number;
    theta: number;
    alpha: number;
    beta: number;
    gamma: number;
  };
  abnormalityScore: number; // 0-100
}

export interface ConditionPattern {
  condition: string;
  confidence: number;
  description: string;
  indicators: string[];
  severity: 'low' | 'moderate' | 'high';
}

export interface AnalysisResult {
  metrics: NeuralMetrics;
  spikes: SpikeEvent[];
  patterns: ConditionPattern[];
  aiExplanation: string;
  timestamp: Date;
}
