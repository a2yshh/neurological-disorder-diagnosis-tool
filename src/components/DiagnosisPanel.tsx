import { AlertTriangle, CheckCircle, Info, AlertCircle } from 'lucide-react';
import type { ConditionPattern } from '@/types/eeg';
import { cn } from '@/lib/utils';

interface DiagnosisPanelProps {
  patterns: ConditionPattern[];
}

function PatternCard({ pattern, index }: { pattern: ConditionPattern; index: number }) {
  const severityConfig = {
    low: {
      icon: CheckCircle,
      bg: 'bg-success/10',
      border: 'border-success/30',
      text: 'text-success',
      label: 'Low Concern'
    },
    moderate: {
      icon: AlertCircle,
      bg: 'bg-spike-medium/10',
      border: 'border-spike-medium/30',
      text: 'text-spike-medium',
      label: 'Moderate Concern'
    },
    high: {
      icon: AlertTriangle,
      bg: 'bg-spike-high/10',
      border: 'border-spike-high/30',
      text: 'text-spike-high',
      label: 'Requires Attention'
    }
  };

  const config = severityConfig[pattern.severity];
  const Icon = config.icon;

  return (
    <div 
      className={cn(
        "border rounded-lg p-5 transition-all duration-300 animate-fade-in",
        config.bg,
        config.border
      )}
      style={{ animationDelay: `${index * 100}ms` }}
    >
      <div className="flex items-start justify-between gap-4 mb-4">
        <div className="flex items-center gap-3">
          <div className={cn("p-2 rounded-lg", config.bg)}>
            <Icon className={cn("w-5 h-5", config.text)} />
          </div>
          <div>
            <h4 className="font-display font-semibold text-foreground text-lg">
              {pattern.condition}
            </h4>
            <span className={cn("text-xs font-medium", config.text)}>
              {config.label}
            </span>
          </div>
        </div>
        
        <div className="text-right">
          <div className="text-2xl font-display font-bold text-foreground">
            {pattern.confidence}%
          </div>
          <div className="text-xs text-muted-foreground">Confidence</div>
        </div>
      </div>
      
      <p className="text-sm text-muted-foreground mb-4 leading-relaxed">
        {pattern.description}
      </p>
      
      <div className="space-y-2">
        <h5 className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
          Key Indicators
        </h5>
        <ul className="grid grid-cols-1 md:grid-cols-2 gap-2">
          {pattern.indicators.map((indicator, i) => (
            <li 
              key={i}
              className="flex items-start gap-2 text-sm text-foreground"
            >
              <div className={cn("w-1.5 h-1.5 rounded-full mt-1.5", config.text.replace('text-', 'bg-'))} />
              {indicator}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

export default function DiagnosisPanel({ patterns }: DiagnosisPanelProps) {
  if (patterns.length === 0) {
    return (
      <div className="bg-card border border-border rounded-lg p-8 text-center">
        <Info className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
        <h3 className="text-lg font-display font-semibold text-foreground mb-2">
          No Analysis Available
        </h3>
        <p className="text-sm text-muted-foreground">
          Upload an EEG file to begin pattern analysis.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-xl font-display font-bold text-foreground">
          Pattern Analysis Results
        </h3>
        <span className="text-sm text-muted-foreground">
          {patterns.length} pattern{patterns.length !== 1 ? 's' : ''} detected
        </span>
      </div>
      
      <div className="bg-secondary/50 border border-border rounded-lg p-4 mb-4">
        <div className="flex items-start gap-3">
          <Info className="w-5 h-5 text-primary mt-0.5" />
          <div>
            <p className="text-sm text-foreground font-medium">
              Educational Information Only
            </p>
            <p className="text-xs text-muted-foreground mt-1">
              This analysis is for awareness and educational purposes. It does not constitute a medical diagnosis. 
              Please consult a qualified healthcare professional for proper evaluation.
            </p>
          </div>
        </div>
      </div>
      
      <div className="space-y-4">
        {patterns.map((pattern, index) => (
          <PatternCard key={index} pattern={pattern} index={index} />
        ))}
      </div>
    </div>
  );
}
