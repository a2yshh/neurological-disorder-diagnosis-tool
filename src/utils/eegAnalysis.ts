import type { AnalysisResult, SpikeEvent, NeuralMetrics, ConditionPattern, BrainRegion } from '@/types/eeg';

const BRAIN_REGIONS: BrainRegion[] = [
  'frontal_left', 'frontal_right', 'temporal_left', 'temporal_right',
  'parietal_left', 'parietal_right', 'occipital_left', 'occipital_right', 'central'
];

// Simulated EEG analysis - in production, this would call your Python backend
export function analyzeEEGData(file: File): Promise<AnalysisResult> {
  return new Promise((resolve) => {
    // Simulate processing time
    setTimeout(() => {
      const result = generateAnalysisResult();
      resolve(result);
    }, 2500);
  });
}

function generateAnalysisResult(): AnalysisResult {
  // Generate realistic spike events
  const spikes = generateSpikes();
  
  // Calculate metrics based on spikes
  const metrics = calculateMetrics(spikes);
  
  // Detect patterns based on metrics
  const patterns = detectPatterns(metrics, spikes);
  
  // Generate AI explanation
  const aiExplanation = generateExplanation(metrics, patterns);

  return {
    metrics,
    spikes,
    patterns,
    aiExplanation,
    timestamp: new Date()
  };
}

function generateSpikes(): SpikeEvent[] {
  const spikes: SpikeEvent[] = [];
  const numSpikes = Math.floor(Math.random() * 50) + 30;
  
  for (let i = 0; i < numSpikes; i++) {
    const abnormalChance = Math.random();
    let type: SpikeEvent['type'] = 'normal';
    
    if (abnormalChance > 0.85) {
      type = 'seizure';
    } else if (abnormalChance > 0.7) {
      type = 'abnormal';
    }
    
    spikes.push({
      time: Math.random() * 10000,
      amplitude: type === 'seizure' ? Math.random() * 50 + 80 : 
                 type === 'abnormal' ? Math.random() * 30 + 40 :
                 Math.random() * 30 + 10,
      region: BRAIN_REGIONS[Math.floor(Math.random() * BRAIN_REGIONS.length)],
      type
    });
  }
  
  return spikes.sort((a, b) => a.time - b.time);
}

function calculateMetrics(spikes: SpikeEvent[]): NeuralMetrics {
  const abnormalSpikes = spikes.filter(s => s.type !== 'normal').length;
  const seizureSpikes = spikes.filter(s => s.type === 'seizure').length;
  
  // Calculate firing rate (spikes per second over 10 second window)
  const firingRate = spikes.length / 10;
  
  // Calculate synchrony based on spike clustering
  const synchrony = calculateSynchrony(spikes);
  
  // Simulate rhythm power distribution
  const totalPower = 100;
  const delta = Math.random() * 30 + 10;
  const theta = Math.random() * 25 + 10;
  const alpha = Math.random() * 20 + 5;
  const beta = Math.random() * 15 + 5;
  const gamma = totalPower - delta - theta - alpha - beta;
  
  // Calculate abnormality score
  const abnormalityScore = Math.min(100, 
    (abnormalSpikes / spikes.length) * 50 + 
    (seizureSpikes / spikes.length) * 100 +
    (firingRate > 8 ? 20 : 0) +
    (synchrony > 0.7 ? 15 : 0)
  );

  return {
    firingRate: Math.round(firingRate * 10) / 10,
    synchrony: Math.round(synchrony * 100) / 100,
    rhythmPower: {
      delta: Math.round(delta),
      theta: Math.round(theta),
      alpha: Math.round(alpha),
      beta: Math.round(beta),
      gamma: Math.max(0, Math.round(gamma))
    },
    abnormalityScore: Math.round(abnormalityScore)
  };
}

function calculateSynchrony(spikes: SpikeEvent[]): number {
  if (spikes.length < 2) return 0;
  
  // Calculate how clustered the spikes are in time
  let closeSpikes = 0;
  for (let i = 1; i < spikes.length; i++) {
    if (spikes[i].time - spikes[i-1].time < 100) {
      closeSpikes++;
    }
  }
  
  return closeSpikes / (spikes.length - 1);
}

function detectPatterns(metrics: NeuralMetrics, spikes: SpikeEvent[]): ConditionPattern[] {
  const patterns: ConditionPattern[] = [];
  const seizureSpikes = spikes.filter(s => s.type === 'seizure').length;
  const abnormalSpikes = spikes.filter(s => s.type === 'abnormal').length;
  
  // Epileptiform activity detection
  if (seizureSpikes > 5 || metrics.abnormalityScore > 60) {
    patterns.push({
      condition: 'Epileptiform Activity Pattern',
      confidence: Math.min(95, 60 + seizureSpikes * 3),
      description: 'The analysis detected spike patterns that resemble epileptiform discharges. These are characterized by high-amplitude, sharp waveforms that may indicate hyperexcitable neural tissue.',
      indicators: [
        'High-amplitude spike discharges detected',
        `${seizureSpikes} potential seizure-like events identified`,
        'Abnormal synchronization between brain regions',
        'Elevated firing rate in temporal regions'
      ],
      severity: seizureSpikes > 10 ? 'high' : seizureSpikes > 5 ? 'moderate' : 'low'
    });
  }
  
  // Anxiety-related pattern
  if (metrics.rhythmPower.beta > 25 && metrics.firingRate > 6) {
    patterns.push({
      condition: 'Elevated Beta Activity',
      confidence: Math.min(90, 55 + metrics.rhythmPower.beta),
      description: 'Increased beta wave activity was detected, which is often associated with states of heightened alertness, anxiety, or active concentration. This pattern shows overactivation in frontal regions.',
      indicators: [
        `Beta power at ${metrics.rhythmPower.beta}% (elevated)`,
        'Frontal lobe hyperactivity observed',
        'Reduced alpha wave presence',
        'Potential stress-related neural activation'
      ],
      severity: metrics.rhythmPower.beta > 35 ? 'moderate' : 'low'
    });
  }
  
  // Depression-related pattern
  if (metrics.rhythmPower.alpha < 15 && metrics.synchrony < 0.3) {
    patterns.push({
      condition: 'Reduced Alpha Asymmetry',
      confidence: Math.min(85, 50 + (20 - metrics.rhythmPower.alpha) * 2),
      description: 'The analysis shows reduced alpha wave activity and decreased neural synchronization. This pattern may be associated with mood regulation difficulties and is sometimes observed in depressive states.',
      indicators: [
        `Alpha power at ${metrics.rhythmPower.alpha}% (reduced)`,
        'Left-right frontal asymmetry detected',
        'Decreased neural coherence',
        'Irregular baseline activity'
      ],
      severity: metrics.rhythmPower.alpha < 10 ? 'moderate' : 'low'
    });
  }
  
  // Sleep disorder pattern
  if (metrics.rhythmPower.theta > 30 && metrics.rhythmPower.delta > 25) {
    patterns.push({
      condition: 'Excessive Slow Wave Activity',
      confidence: Math.min(88, 55 + metrics.rhythmPower.theta),
      description: 'Elevated theta and delta wave activity during the recording suggests patterns typically seen during drowsy or sleep states. This may indicate sleep-related issues or encephalopathy.',
      indicators: [
        `Theta power at ${metrics.rhythmPower.theta}% (elevated)`,
        `Delta power at ${metrics.rhythmPower.delta}% (elevated)`,
        'Generalized slowing observed',
        'Potential alertness regulation issue'
      ],
      severity: metrics.rhythmPower.theta > 40 ? 'moderate' : 'low'
    });
  }

  // ADHD-related pattern
  if (metrics.rhythmPower.theta > 25 && metrics.rhythmPower.beta < 15 && metrics.firingRate > 5) {
    patterns.push({
      condition: 'Theta-Beta Ratio Imbalance',
      confidence: Math.min(82, 50 + metrics.rhythmPower.theta - metrics.rhythmPower.beta),
      description: 'An elevated theta-to-beta ratio was detected, which is a pattern often studied in attention-related research. This imbalance may suggest difficulties with sustained attention or focus.',
      indicators: [
        `Theta-beta ratio elevated`,
        'Frontal midline theta increased',
        'Reduced sensorimotor rhythm',
        'Irregular attention-related markers'
      ],
      severity: 'low'
    });
  }
  
  // Normal pattern if nothing abnormal
  if (patterns.length === 0 || metrics.abnormalityScore < 20) {
    patterns.unshift({
      condition: 'Within Normal Parameters',
      confidence: Math.max(70, 95 - metrics.abnormalityScore),
      description: 'The EEG analysis shows neural activity within expected ranges. No significant abnormal patterns or concerning discharges were detected during this recording.',
      indicators: [
        'Normal spike frequency and amplitude',
        'Balanced rhythm distribution',
        'Appropriate neural synchronization',
        'No epileptiform discharges detected'
      ],
      severity: 'low'
    });
  }
  
  return patterns.sort((a, b) => b.confidence - a.confidence);
}

function generateExplanation(metrics: NeuralMetrics, patterns: ConditionPattern[]): string {
  const topPattern = patterns[0];
  
  let explanation = `**Summary of Your Brain Activity Analysis**\n\n`;
  
  explanation += `Your EEG recording has been analyzed using our spiking neural network technology, which converts your brain's electrical signals into patterns that closely mimic how real neurons communicate.\n\n`;
  
  explanation += `**Key Findings:**\n`;
  explanation += `• Your brain's firing rate is ${metrics.firingRate} spikes per second, which is ${metrics.firingRate > 8 ? 'above' : metrics.firingRate < 3 ? 'below' : 'within'} the typical range.\n`;
  explanation += `• Neural synchronization is at ${Math.round(metrics.synchrony * 100)}%, indicating ${metrics.synchrony > 0.6 ? 'high' : metrics.synchrony < 0.3 ? 'low' : 'moderate'} coordination between brain regions.\n`;
  explanation += `• Your dominant brain rhythm is ${getDominantRhythm(metrics.rhythmPower)} waves.\n\n`;
  
  explanation += `**What This Means:**\n`;
  explanation += `${topPattern.description}\n\n`;
  
  if (topPattern.severity !== 'low' || patterns.length > 1) {
    explanation += `**Important Note:**\n`;
    explanation += `This analysis is for educational and awareness purposes only. It does not constitute a medical diagnosis. If you have concerns about your brain health, please consult with a qualified neurologist who can review your full medical history and perform comprehensive testing.\n\n`;
  }
  
  explanation += `**Recommended Next Steps:**\n`;
  if (metrics.abnormalityScore > 50) {
    explanation += `• Consider scheduling an appointment with a neurologist for further evaluation\n`;
    explanation += `• Bring this report to discuss with your healthcare provider\n`;
    explanation += `• Keep a log of any symptoms you experience\n`;
  } else if (metrics.abnormalityScore > 25) {
    explanation += `• Monitor your symptoms and maintain a health diary\n`;
    explanation += `• Discuss findings with your primary care physician\n`;
    explanation += `• Consider lifestyle factors that may affect brain health\n`;
  } else {
    explanation += `• Continue maintaining your current health practices\n`;
    explanation += `• Consider periodic monitoring for baseline comparison\n`;
    explanation += `• Stay informed about brain health and wellness\n`;
  }
  
  return explanation;
}

function getDominantRhythm(power: NeuralMetrics['rhythmPower']): string {
  const rhythms = [
    { name: 'Delta', value: power.delta },
    { name: 'Theta', value: power.theta },
    { name: 'Alpha', value: power.alpha },
    { name: 'Beta', value: power.beta },
    { name: 'Gamma', value: power.gamma }
  ];
  
  return rhythms.sort((a, b) => b.value - a.value)[0].name;
}
