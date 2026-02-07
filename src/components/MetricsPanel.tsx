import { useMemo } from 'react';
import * as d3 from 'd3';
import { useEffect, useRef } from 'react';
import type { NeuralMetrics } from '@/types/eeg';
import { Activity, Zap, Brain, TrendingUp } from 'lucide-react';

interface MetricsPanelProps {
  metrics: NeuralMetrics | null;
}

function MetricCard({ 
  icon: Icon, 
  label, 
  value, 
  unit, 
  status 
}: { 
  icon: React.ElementType;
  label: string; 
  value: string | number; 
  unit?: string;
  status?: 'normal' | 'warning' | 'critical';
}) {
  const statusColors = {
    normal: 'text-success',
    warning: 'text-spike-medium',
    critical: 'text-spike-high'
  };

  return (
    <div className="bg-card border border-border rounded-lg p-4 flex items-center gap-4">
      <div className={`p-3 rounded-lg bg-secondary ${status ? statusColors[status] : 'text-primary'}`}>
        <Icon className="w-5 h-5" />
      </div>
      <div>
        <p className="text-sm text-muted-foreground">{label}</p>
        <p className="text-2xl font-display font-bold text-foreground">
          {value}
          {unit && <span className="text-sm font-normal text-muted-foreground ml-1">{unit}</span>}
        </p>
      </div>
    </div>
  );
}

function RhythmChart({ rhythmPower }: { rhythmPower: NeuralMetrics['rhythmPower'] }) {
  const svgRef = useRef<SVGSVGElement>(null);

  const data = useMemo(() => [
    { name: 'Delta', value: rhythmPower.delta, color: '#8b5cf6' },
    { name: 'Theta', value: rhythmPower.theta, color: '#06b6d4' },
    { name: 'Alpha', value: rhythmPower.alpha, color: '#22c55e' },
    { name: 'Beta', value: rhythmPower.beta, color: '#f59e0b' },
    { name: 'Gamma', value: rhythmPower.gamma, color: '#ef4444' }
  ], [rhythmPower]);

  useEffect(() => {
    if (!svgRef.current) return;

    const width = 280;
    const height = 150;
    const margin = { top: 20, right: 20, bottom: 40, left: 40 };
    const innerWidth = width - margin.left - margin.right;
    const innerHeight = height - margin.top - margin.bottom;

    d3.select(svgRef.current).selectAll('*').remove();

    const svg = d3.select(svgRef.current)
      .attr('width', width)
      .attr('height', height);

    const g = svg.append('g')
      .attr('transform', `translate(${margin.left},${margin.top})`);

    const xScale = d3.scaleBand()
      .domain(data.map(d => d.name))
      .range([0, innerWidth])
      .padding(0.3);

    const yScale = d3.scaleLinear()
      .domain([0, Math.max(...data.map(d => d.value)) * 1.2])
      .range([innerHeight, 0]);

    // Bars
    g.selectAll('.bar')
      .data(data)
      .enter()
      .append('rect')
      .attr('class', 'bar')
      .attr('x', d => xScale(d.name)!)
      .attr('y', d => yScale(d.value))
      .attr('width', xScale.bandwidth())
      .attr('height', d => innerHeight - yScale(d.value))
      .attr('fill', d => d.color)
      .attr('rx', 4);

    // X-axis
    g.append('g')
      .attr('transform', `translate(0,${innerHeight})`)
      .call(d3.axisBottom(xScale))
      .selectAll('text')
      .attr('fill', 'hsl(215, 20%, 55%)')
      .attr('font-size', '10px');

    g.selectAll('.domain, .tick line').attr('stroke', 'hsl(217, 33%, 20%)');

    // Value labels
    g.selectAll('.label')
      .data(data)
      .enter()
      .append('text')
      .attr('x', d => xScale(d.name)! + xScale.bandwidth() / 2)
      .attr('y', d => yScale(d.value) - 5)
      .attr('text-anchor', 'middle')
      .attr('fill', 'hsl(210, 40%, 96%)')
      .attr('font-size', '11px')
      .attr('font-weight', '600')
      .text(d => `${d.value}%`);

  }, [data]);

  return (
    <div className="bg-card border border-border rounded-lg p-4">
      <h4 className="text-sm font-medium text-muted-foreground mb-3">Rhythm Power Distribution</h4>
      <svg ref={svgRef} />
    </div>
  );
}

export default function MetricsPanel({ metrics }: MetricsPanelProps) {
  if (!metrics) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {[1, 2, 3, 4].map(i => (
          <div key={i} className="bg-card border border-border rounded-lg p-4 h-24 animate-pulse">
            <div className="h-4 bg-muted rounded w-24 mb-2" />
            <div className="h-8 bg-muted rounded w-16" />
          </div>
        ))}
      </div>
    );
  }

  const firingStatus = metrics.firingRate > 10 ? 'critical' : metrics.firingRate > 7 ? 'warning' : 'normal';
  const synchronyStatus = metrics.synchrony > 0.8 ? 'critical' : metrics.synchrony > 0.6 ? 'warning' : 'normal';
  const abnormalityStatus = metrics.abnormalityScore > 60 ? 'critical' : metrics.abnormalityScore > 30 ? 'warning' : 'normal';

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard 
          icon={Zap}
          label="Firing Rate" 
          value={metrics.firingRate} 
          unit="Hz"
          status={firingStatus}
        />
        <MetricCard 
          icon={Activity}
          label="Neural Synchrony" 
          value={Math.round(metrics.synchrony * 100)} 
          unit="%"
          status={synchronyStatus}
        />
        <MetricCard 
          icon={Brain}
          label="Abnormality Score" 
          value={metrics.abnormalityScore} 
          unit="/100"
          status={abnormalityStatus}
        />
        <MetricCard 
          icon={TrendingUp}
          label="Dominant Rhythm" 
          value={getDominantRhythm(metrics.rhythmPower)}
        />
      </div>
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <RhythmChart rhythmPower={metrics.rhythmPower} />
        
        <div className="bg-card border border-border rounded-lg p-4">
          <h4 className="text-sm font-medium text-muted-foreground mb-3">Activity Summary</h4>
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-sm text-foreground">Delta (0.5-4 Hz)</span>
              <div className="flex items-center gap-2">
                <div className="w-32 h-2 bg-muted rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-[#8b5cf6] rounded-full transition-all duration-500"
                    style={{ width: `${metrics.rhythmPower.delta}%` }}
                  />
                </div>
                <span className="text-xs text-muted-foreground w-8">{metrics.rhythmPower.delta}%</span>
              </div>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-foreground">Theta (4-8 Hz)</span>
              <div className="flex items-center gap-2">
                <div className="w-32 h-2 bg-muted rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-[#06b6d4] rounded-full transition-all duration-500"
                    style={{ width: `${metrics.rhythmPower.theta}%` }}
                  />
                </div>
                <span className="text-xs text-muted-foreground w-8">{metrics.rhythmPower.theta}%</span>
              </div>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-foreground">Alpha (8-13 Hz)</span>
              <div className="flex items-center gap-2">
                <div className="w-32 h-2 bg-muted rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-[#22c55e] rounded-full transition-all duration-500"
                    style={{ width: `${metrics.rhythmPower.alpha}%` }}
                  />
                </div>
                <span className="text-xs text-muted-foreground w-8">{metrics.rhythmPower.alpha}%</span>
              </div>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-foreground">Beta (13-30 Hz)</span>
              <div className="flex items-center gap-2">
                <div className="w-32 h-2 bg-muted rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-[#f59e0b] rounded-full transition-all duration-500"
                    style={{ width: `${metrics.rhythmPower.beta}%` }}
                  />
                </div>
                <span className="text-xs text-muted-foreground w-8">{metrics.rhythmPower.beta}%</span>
              </div>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-foreground">Gamma (30+ Hz)</span>
              <div className="flex items-center gap-2">
                <div className="w-32 h-2 bg-muted rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-[#ef4444] rounded-full transition-all duration-500"
                    style={{ width: `${metrics.rhythmPower.gamma}%` }}
                  />
                </div>
                <span className="text-xs text-muted-foreground w-8">{metrics.rhythmPower.gamma}%</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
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
