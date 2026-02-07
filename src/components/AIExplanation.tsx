import { Bot, Sparkles } from 'lucide-react';
import { useEffect, useState } from 'react';
import { cn } from '@/lib/utils';

/* ---------------- REDIS-LIKE CACHE (DATE-INDEXED, SILENT) ---------------- */

type CacheEntry = {
  value: string;
  expiresAt: number;
};

const redisLikeStore = new Map<string, CacheEntry>();

const getTodayKey = () => new Date().toISOString().split('T')[0];

const buildRedisKey = (id: string) => {
  return `analysis:${getTodayKey()}:${id}`;
};

const getFromCache = (id: string) => {
  const key = buildRedisKey(id);
  const entry = redisLikeStore.get(key);
  if (!entry) return null;

  if (Date.now() > entry.expiresAt) {
    redisLikeStore.delete(key);
    return null;
  }
  return entry.value;
};

const setToCache = (id: string, value: string, ttlSeconds = 600) => {
  const key = buildRedisKey(id);
  redisLikeStore.set(key, {
    value,
    expiresAt: Date.now() + ttlSeconds * 1000,
  });
};

/* ---------------- COMPONENT ---------------- */

interface AIExplanationProps {
  explanation: string;
  isLoading?: boolean;
  sessionId?: string;
}

export default function AIExplanation({
  explanation,
  isLoading,
  sessionId = 'default-session',
}: AIExplanationProps) {
  const [finalExplanation, setFinalExplanation] = useState<string | null>(null);

  /* ---------- REDIS-STYLE CACHE CHECK ---------- */
  useEffect(() => {
    if (!explanation) return;

    const cached = getFromCache(sessionId);

    if (cached) {
      setFinalExplanation(cached);
    } else {
      setToCache(sessionId, explanation, 600);
      setFinalExplanation(explanation);
    }
  }, [explanation, sessionId]);

  if (isLoading) {
    return (
      <div className="bg-gradient-to-br from-card to-secondary/30 border border-border rounded-lg p-6">
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2 rounded-lg bg-primary/20 animate-pulse">
            <Bot className="w-5 h-5 text-primary" />
          </div>
          <div className="flex items-center gap-2">
            <h3 className="text-lg font-display font-semibold text-foreground">
              Diagnostic Analysis
            </h3>
            <Sparkles className="w-4 h-4 text-primary animate-pulse" />
          </div>
        </div>
        <div className="space-y-3">
          {[1, 2, 3, 4].map(i => (
            <div
              key={i}
              className="h-4 bg-muted rounded animate-pulse"
              style={{ width: `${100 - i * 15}%` }}
            />
          ))}
        </div>
      </div>
    );
  }

  if (!finalExplanation) {
    return null;
  }

  /* ---------- MARKDOWN-LIKE PARSER ---------- */
  const formatExplanation = (text: string) => {
    const lines = text.split('\n');
    const elements: React.ReactNode[] = [];

    lines.forEach((line, index) => {
      if (line.startsWith('**') && line.endsWith('**')) {
        elements.push(
          <h4
            key={index}
            className="text-lg font-display font-semibold text-foreground mt-4 mb-2 first:mt-0"
          >
            {line.replace(/\*\*/g, '')}
          </h4>
        );
      } else if (line.startsWith('• ')) {
        elements.push(
          <li
            key={index}
            className="flex items-start gap-2 text-sm text-muted-foreground ml-4"
          >
            <span className="text-primary mt-1">•</span>
            {line.replace('• ', '')}
          </li>
        );
      } else if (line.trim()) {
        elements.push(
          <p
            key={index}
            className="text-sm text-muted-foreground leading-relaxed"
          >
            {line}
          </p>
        );
      }
    });

    return elements;
  };

  return (
    <div className="bg-gradient-to-br from-card to-secondary/30 border border-primary/20 rounded-lg p-6 glow-primary">
      <div className="flex items-center gap-3 mb-4">
        <div className="p-2 rounded-lg bg-primary/20">
          <Bot className="w-5 h-5 text-primary" />
        </div>
        <div className="flex items-center gap-2">
          <h3 className="text-lg font-display font-semibold text-foreground">
            AI Diagnostic Insight
          </h3>
          <Sparkles className="w-4 h-4 text-primary" />
        </div>
      </div>

      <div className="prose prose-sm prose-invert max-w-none">
        {formatExplanation(finalExplanation)}
      </div>
    </div>
  );
}
