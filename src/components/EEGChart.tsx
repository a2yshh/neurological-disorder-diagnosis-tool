import { useEffect, useRef, useMemo } from 'react';
import * as d3 from 'd3';
import type { SpikeEvent, NeuralMetrics } from '@/types/eeg';

interface EEGChartProps {
  spikes: SpikeEvent[];
  metrics: NeuralMetrics | null;
}

export default function EEGChart({ spikes, metrics }: EEGChartProps) {
  const svgRef = useRef<SVGSVGElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  // Generate simulated EEG waveform data
  const waveformData = useMemo(() => {
    const data: { time: number; value: number }[] = [];
    const duration = 10000; // 10 seconds
    const sampleRate = 256; // samples per second
    
    for (let i = 0; i < duration; i += 1000 / sampleRate) {
      let value = 0;
      
      // Base rhythm (alpha-like oscillation)
      value += Math.sin(i * 0.01) * 20;
      value += Math.sin(i * 0.025) * 10; // Beta
      value += Math.sin(i * 0.005) * 15; // Theta
      
      // Add noise
      value += (Math.random() - 0.5) * 10;
      
      // Add spikes where they occur
      const nearbySpike = spikes.find(s => Math.abs(s.time - i) < 20);
      if (nearbySpike) {
        const distance = Math.abs(nearbySpike.time - i);
        const spikeInfluence = Math.exp(-distance / 10) * nearbySpike.amplitude;
        value += spikeInfluence * (nearbySpike.type === 'seizure' ? 1.5 : 1);
      }
      
      data.push({ time: i, value });
    }
    
    return data;
  }, [spikes]);

  useEffect(() => {
    if (!svgRef.current || !containerRef.current || waveformData.length === 0) return;

    const container = containerRef.current;
    const width = container.clientWidth;
    const height = 200;
    const margin = { top: 20, right: 20, bottom: 30, left: 50 };
    const innerWidth = width - margin.left - margin.right;
    const innerHeight = height - margin.top - margin.bottom;

    // Clear previous
    d3.select(svgRef.current).selectAll('*').remove();

    const svg = d3.select(svgRef.current)
      .attr('width', width)
      .attr('height', height);

    const g = svg.append('g')
      .attr('transform', `translate(${margin.left},${margin.top})`);

    // Scales
    const xScale = d3.scaleLinear()
      .domain([0, 10000])
      .range([0, innerWidth]);

    const yScale = d3.scaleLinear()
      .domain([-100, 150])
      .range([innerHeight, 0]);

    // Grid
    g.append('g')
      .attr('class', 'grid')
      .selectAll('line')
      .data(d3.range(0, 10001, 1000))
      .enter()
      .append('line')
      .attr('x1', d => xScale(d))
      .attr('x2', d => xScale(d))
      .attr('y1', 0)
      .attr('y2', innerHeight)
      .attr('stroke', 'hsl(217, 33%, 20%)')
      .attr('stroke-dasharray', '2,2');

    // Line generator
    const line = d3.line<{ time: number; value: number }>()
      .x(d => xScale(d.time))
      .y(d => yScale(d.value))
      .curve(d3.curveMonotoneX);

    // Gradient for the line
    const gradient = svg.append('defs')
      .append('linearGradient')
      .attr('id', 'eeg-gradient')
      .attr('gradientUnits', 'userSpaceOnUse')
      .attr('x1', 0)
      .attr('x2', innerWidth);

    gradient.append('stop')
      .attr('offset', '0%')
      .attr('stop-color', '#0ea5e9');

    gradient.append('stop')
      .attr('offset', '50%')
      .attr('stop-color', '#22d3ee');

    gradient.append('stop')
      .attr('offset', '100%')
      .attr('stop-color', '#0ea5e9');

    // Draw waveform
    g.append('path')
      .datum(waveformData)
      .attr('fill', 'none')
      .attr('stroke', 'url(#eeg-gradient)')
      .attr('stroke-width', 1.5)
      .attr('d', line);

    // Mark spike events
    const spikeMarkers = g.selectAll('.spike-marker')
      .data(spikes.filter(s => s.type !== 'normal'))
      .enter()
      .append('g')
      .attr('class', 'spike-marker')
      .attr('transform', d => `translate(${xScale(d.time)}, 0)`);

    spikeMarkers.append('line')
      .attr('x1', 0)
      .attr('x2', 0)
      .attr('y1', 0)
      .attr('y2', innerHeight)
      .attr('stroke', d => d.type === 'seizure' ? '#ef4444' : '#f59e0b')
      .attr('stroke-width', 2)
      .attr('stroke-dasharray', '4,4')
      .attr('opacity', 0.6);

    spikeMarkers.append('circle')
      .attr('cx', 0)
      .attr('cy', d => yScale(d.amplitude))
      .attr('r', 4)
      .attr('fill', d => d.type === 'seizure' ? '#ef4444' : '#f59e0b');

    // Axes
    const xAxis = d3.axisBottom(xScale)
      .tickValues([0, 2000, 4000, 6000, 8000, 10000])
      .tickFormat(d => `${Number(d) / 1000}s`);

    g.append('g')
      .attr('transform', `translate(0,${innerHeight})`)
      .call(xAxis)
      .selectAll('text')
      .attr('fill', 'hsl(215, 20%, 55%)');

    g.selectAll('.domain, .tick line')
      .attr('stroke', 'hsl(217, 33%, 20%)');

    // Y-axis label
    g.append('text')
      .attr('transform', 'rotate(-90)')
      .attr('x', -innerHeight / 2)
      .attr('y', -35)
      .attr('text-anchor', 'middle')
      .attr('fill', 'hsl(215, 20%, 55%)')
      .attr('font-size', '12px')
      .text('Amplitude (μV)');

  }, [waveformData, spikes]);

  return (
    <div className="w-full bg-card rounded-lg p-4 border border-border">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-display font-semibold text-foreground">EEG Waveform</h3>
        <div className="flex items-center gap-4 text-sm">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-neural-cyan" />
            <span className="text-muted-foreground">Normal</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-spike-medium" />
            <span className="text-muted-foreground">Abnormal</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-spike-high" />
            <span className="text-muted-foreground">Seizure-like</span>
          </div>
        </div>
      </div>
      <div ref={containerRef} className="w-full">
        <svg ref={svgRef} className="w-full" />
      </div>
    </div>
  );
}
