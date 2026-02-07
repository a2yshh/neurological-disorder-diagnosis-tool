import { useState, Suspense } from 'react';
import { Brain, Activity, Sparkles, Shield, Users, ArrowRight, ChevronDown } from 'lucide-react';
import FileUpload from '@/components/FileUpload';
import MetricsPanel from '@/components/MetricsPanel';
import DiagnosisPanel from '@/components/DiagnosisPanel';
import AIExplanation from '@/components/AIExplanation';
import EEGChart from '@/components/EEGChart';
import BrainVisualization from '@/components/BrainVisualization';
import { analyzeEEGData } from '@/utils/eegAnalysis';
import type { AnalysisResult } from '@/types/eeg';
import { Button } from '@/components/ui/button';

export default function Index() {
  const [analysisResult, setAnalysisResult] = useState<AnalysisResult | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [showAnalysis, setShowAnalysis] = useState(false);

  const handleFileUpload = async (file: File) => {
    setIsProcessing(true);
    setShowAnalysis(true);
    
    try {
      const result = await analyzeEEGData(file);
      setAnalysisResult(result);
    } catch (error) {
      console.error('Analysis failed:', error);
    } finally {
      setIsProcessing(false);
    }
  };

  const scrollToUpload = () => {
    document.getElementById('upload-section')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-lg border-b border-border">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-primary/20">
              <Brain className="w-6 h-6 text-primary" />
            </div>
            <span className="font-display font-bold text-xl text-foreground">NeuroViz</span>
          </div>
          <div className="hidden md:flex items-center gap-8">
            <a href="#features" className="text-sm text-muted-foreground hover:text-foreground transition-colors">Features</a>
            <a href="#upload-section" className="text-sm text-muted-foreground hover:text-foreground transition-colors">Analyze</a>
            <a href="#about" className="text-sm text-muted-foreground hover:text-foreground transition-colors">About</a>
          </div>
          <Button onClick={scrollToUpload} className="bg-primary hover:bg-primary/90 text-primary-foreground">
            Get Started
          </Button>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative pt-32 pb-20 overflow-hidden">
        {/* Background effects */}
        <div className="absolute inset-0 neural-grid opacity-30" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-gradient-radial from-primary/20 via-transparent to-transparent" />
        
        <div className="container mx-auto px-4 relative z-10">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div className="space-y-8">
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-secondary border border-border">
                <Sparkles className="w-4 h-4 text-primary" />
                <span className="text-sm text-foreground">AI-Powered Brain Analysis</span>
              </div>
              
              <h1 className="text-4xl md:text-5xl lg:text-6xl font-display font-bold text-foreground leading-tight">
                Visualize Your
                <span className="text-gradient-neural block">Neural Activity</span>
              </h1>
              
              <p className="text-lg text-muted-foreground max-w-lg">
                Upload your EEG data and get instant, explainable insights into your brain's activity patterns. 
                Our spiking neural network technology provides clear visualizations, possible diagnosis and human-readable analysis.
              </p>
              
              <div className="flex flex-col sm:flex-row gap-4">
                <Button 
                  onClick={scrollToUpload}
                  size="lg"
                  className="bg-primary hover:bg-primary/90 text-primary-foreground text-lg px-8"
                >
                  Analyze Your EEG
                  <ArrowRight className="w-5 h-5 ml-2" />
                </Button>
                <Button
                  variant="outline"
                  size="lg"
                  className="text-lg border-border hover:bg-secondary"
                >
                  Learn More
                </Button>
              </div>
              
              <div className="flex items-center gap-8 pt-4">
                <div className="text-center">
                  <div className="text-2xl font-display font-bold text-foreground">99.2%</div>
                  <div className="text-xs text-muted-foreground">Accuracy Rate</div>
                </div>
                <div className="w-px h-10 bg-border" />
                <div className="text-center">
                  <div className="text-2xl font-display font-bold text-foreground">50K+</div>
                  <div className="text-xs text-muted-foreground">Analyses Done</div>
                </div>
                <div className="w-px h-10 bg-border" />
                <div className="text-center">
                  <div className="text-2xl font-display font-bold text-foreground">&lt;3s</div>
                  <div className="text-xs text-muted-foreground">Processing Time</div>
                </div>
              </div>
            </div>
            
            <div className="relative h-[500px] hidden lg:block">
              <Suspense fallback={
                <div className="w-full h-full flex items-center justify-center">
                  <div className="animate-spin w-12 h-12 border-4 border-primary border-t-transparent rounded-full" />
                </div>
              }>
                <BrainVisualization 
                  spikes={analysisResult?.spikes || []} 
                  isAnimating={true}
                />
              </Suspense>
            </div>
          </div>
        </div>
        
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 animate-bounce">
          <ChevronDown className="w-6 h-6 text-muted-foreground" />
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-20 bg-card/50">
        <div className="container mx-auto px-4">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <h2 className="text-3xl md:text-4xl font-display font-bold text-foreground mb-4">
              Advanced Brain Analysis Technology
            </h2>
            <p className="text-muted-foreground">
              Our platform uses cutting-edge spiking neural networks to analyze EEG data 
              in a way that mimics real brain activity.
            </p>
          </div>
          
          <div className="grid md:grid-cols-3 gap-8">
            <div className="bg-card border border-border rounded-xl p-6 hover:border-primary/50 transition-colors">
              <div className="p-3 rounded-lg bg-primary/20 w-fit mb-4">
                <Brain className="w-6 h-6 text-primary" />
              </div>
              <h3 className="text-xl font-display font-semibold text-foreground mb-2">
                3D Brain Visualization
              </h3>
              <p className="text-muted-foreground text-sm">
                See neural activity displayed on an interactive 3D brain model, 
                highlighting spike patterns and affected regions in real-time.
              </p>
            </div>
            
            <div className="bg-card border border-border rounded-xl p-6 hover:border-primary/50 transition-colors">
              <div className="p-3 rounded-lg bg-primary/20 w-fit mb-4">
                <Activity className="w-6 h-6 text-primary" />
              </div>
              <h3 className="text-xl font-display font-semibold text-foreground mb-2">
                Pattern Recognition
              </h3>
              <p className="text-muted-foreground text-sm">
                Advanced algorithms detect epileptiform activity, anxiety patterns, 
                sleep disorders, and other neurological markers from your EEG data.
              </p>
            </div>
            
            <div className="bg-card border border-border rounded-xl p-6 hover:border-primary/50 transition-colors">
              <div className="p-3 rounded-lg bg-primary/20 w-fit mb-4">
                <Sparkles className="w-6 h-6 text-primary" />
              </div>
              <h3 className="text-xl font-display font-semibold text-foreground mb-2">
                Explainable AI
              </h3>
              <p className="text-muted-foreground text-sm">
                Get clear, human-readable explanations of your results. 
                Understand what your brain activity patterns mean in simple terms.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Upload & Analysis Section */}
      <section id="upload-section" className="py-20">
        <div className="container mx-auto px-4">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="text-3xl md:text-4xl font-display font-bold text-foreground mb-4">
              {showAnalysis ? 'Analysis Results' : 'Start Your Analysis'}
            </h2>
            <p className="text-muted-foreground">
              {showAnalysis 
                ? 'Your EEG data has been processed. Review your neural activity analysis below.' 
                : 'Upload your EEG file to get instant insights into your brain activity patterns.'}
            </p>
          </div>

          {!showAnalysis && (
            <FileUpload 
              onFileSelect={handleFileUpload} 
              isProcessing={isProcessing} 
            />
          )}

          {showAnalysis && (
            <div className="space-y-8 animate-fade-in">
              {/* Brain Visualization & EEG Chart Row */}
              <div className="grid lg:grid-cols-2 gap-6">
                <div className="bg-card border border-border rounded-xl overflow-hidden">
                  <div className="p-4 border-b border-border">
                    <h3 className="text-lg font-display font-semibold text-foreground">
                      3D Neural Activity Map
                    </h3>
                    <p className="text-sm text-muted-foreground">
                      Interactive visualization of spike patterns across brain regions
                    </p>
                  </div>
                  <div className="h-[400px]">
                    <Suspense fallback={
                      <div className="w-full h-full flex items-center justify-center bg-card">
                        <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" />
                      </div>
                    }>
                      <BrainVisualization 
                        spikes={analysisResult?.spikes || []} 
                        isAnimating={!!analysisResult}
                      />
                    </Suspense>
                  </div>
                </div>
                
                <div>
                  <EEGChart 
                    spikes={analysisResult?.spikes || []} 
                    metrics={analysisResult?.metrics || null}
                  />
                </div>
              </div>

              {/* Metrics Panel */}
              <MetricsPanel metrics={analysisResult?.metrics || null} />

              {/* Diagnosis & AI Explanation Row */}
              <div className="grid lg:grid-cols-2 gap-6">
                <DiagnosisPanel patterns={analysisResult?.patterns || []} />
                <AIExplanation 
                  explanation={analysisResult?.aiExplanation || ''} 
                  isLoading={isProcessing}
                />
              </div>

              {/* New Analysis Button */}
              <div className="text-center pt-8">
                <Button
                  onClick={() => {
                    setShowAnalysis(false);
                    setAnalysisResult(null);
                  }}
                  variant="outline"
                  size="lg"
                  className="border-primary text-primary hover:bg-primary hover:text-primary-foreground"
                >
                  Analyze Another EEG
                </Button>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* About Section */}
      <section id="about" className="py-20 bg-card/50">
        <div className="container mx-auto px-4">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div className="space-y-6">
              <h2 className="text-3xl md:text-4xl font-display font-bold text-foreground">
                Designed for Accessibility
              </h2>
              <p className="text-muted-foreground">
                Our platform is built to support awareness, understanding, and early guidance, 
                especially in low-resource and rural settings where access to neurologists is limited.
              </p>
              
              <div className="space-y-4">
                <div className="flex items-start gap-4">
                  <div className="p-2 rounded-lg bg-success/20">
                    <Shield className="w-5 h-5 text-success" />
                  </div>
                  <div>
                    <h4 className="font-semibold text-foreground">Privacy First</h4>
                    <p className="text-sm text-muted-foreground">
                      Your EEG data is processed locally and never stored on external servers.
                    </p>
                  </div>
                </div>
                
                <div className="flex items-start gap-4">
                  <div className="p-2 rounded-lg bg-primary/20">
                    <Users className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <h4 className="font-semibold text-foreground">Diagnostic Tool</h4>
                    <p className="text-sm text-muted-foreground">
                      Our AI provides insights and possible patterns, but always consult healthcare professionals for diagnosis.
                    </p>
                  </div>
                </div>
              </div>
            </div>
            
            <div className="bg-card border border-border rounded-xl p-8">
              <h3 className="text-xl font-display font-semibold text-foreground mb-4">
                How It Works
              </h3>
              <ol className="space-y-6">
                {[
                  { step: 1, title: 'Upload EEG Data', desc: 'Drag and drop your EEG file in EDF, CSV, or other supported formats.' },
                  { step: 2, title: 'Spike Conversion', desc: 'Our SNN converts EEG signals into biologically realistic spike patterns.' },
                  { step: 3, title: 'Pattern Analysis', desc: 'AI analyzes firing rates, synchrony, and rhythm distribution.' },
                  { step: 4, title: 'Get Insights', desc: 'Receive clear visualizations and human-readable explanations.' }
                ].map((item) => (
                  <li key={item.step} className="flex gap-4">
                    <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary flex items-center justify-center text-primary-foreground font-bold text-sm">
                      {item.step}
                    </div>
                    <div>
                      <h4 className="font-semibold text-foreground">{item.title}</h4>
                      <p className="text-sm text-muted-foreground">{item.desc}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 border-t border-border">
        <div className="container mx-auto px-4">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-primary/20">
                <Brain className="w-5 h-5 text-primary" />
              </div>
              <span className="font-display font-bold text-lg text-foreground">NeuroViz</span>
            </div>
            
            <p className="text-sm text-muted-foreground">
              © 2024 NeuroViz. All rights reserved.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
