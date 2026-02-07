import { useCallback, useState } from 'react';
import { Upload, FileText, X, AlertCircle } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';

interface FileUploadProps {
  onFileSelect: (file: File) => void;
  isProcessing: boolean;
}

export default function FileUpload({ onFileSelect, isProcessing }: FileUploadProps) {
  const [dragActive, setDragActive] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [error, setError] = useState<string | null>(null);

  const validateFile = (file: File): boolean => {
    const validExtensions = ['.edf', '.csv', '.txt', '.eeg', '.bdf'];
    const extension = '.' + file.name.split('.').pop()?.toLowerCase();
    
    if (!validExtensions.includes(extension)) {
      setError(`Invalid file type. Supported formats: ${validExtensions.join(', ')}`);
      return false;
    }
    
    if (file.size > 50 * 1024 * 1024) { // 50MB limit
      setError('File size exceeds 50MB limit');
      return false;
    }
    
    setError(null);
    return true;
  };

  const handleDrag = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      if (validateFile(file)) {
        setSelectedFile(file);
      }
    }
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    e.preventDefault();
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      if (validateFile(file)) {
        setSelectedFile(file);
      }
    }
  };

  const handleUpload = () => {
    if (selectedFile) {
      onFileSelect(selectedFile);
    }
  };

  const clearFile = () => {
    setSelectedFile(null);
    setError(null);
  };

  return (
    <div className="w-full max-w-xl mx-auto">
      <div
        className={cn(
          "relative border-2 border-dashed rounded-xl p-8 transition-all duration-300",
          dragActive 
            ? "border-primary bg-primary/10" 
            : "border-border bg-card hover:border-primary/50 hover:bg-card/80",
          isProcessing && "opacity-50 pointer-events-none"
        )}
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
      >
        {!selectedFile ? (
          <label className="flex flex-col items-center cursor-pointer">
            <div className="p-4 rounded-full bg-secondary mb-4">
              <Upload className="w-8 h-8 text-primary" />
            </div>
            <h3 className="text-lg font-display font-semibold text-foreground mb-2">
              Upload EEG Data
            </h3>
            <p className="text-sm text-muted-foreground text-center mb-4">
              Drag and drop your EEG file here, or click to browse
            </p>
            <p className="text-xs text-muted-foreground">
              Supported formats: EDF, CSV, TXT, EEG, BDF (max 50MB)
            </p>
            <input
              type="file"
              className="hidden"
              accept=".edf,.csv,.txt,.eeg,.bdf"
              onChange={handleChange}
              disabled={isProcessing}
            />
          </label>
        ) : (
          <div className="flex flex-col items-center">
            <div className="flex items-center gap-4 mb-4">
              <div className="p-3 rounded-lg bg-secondary">
                <FileText className="w-6 h-6 text-primary" />
              </div>
              <div className="flex-1">
                <p className="font-medium text-foreground">{selectedFile.name}</p>
                <p className="text-sm text-muted-foreground">
                  {(selectedFile.size / 1024 / 1024).toFixed(2)} MB
                </p>
              </div>
              <button
                onClick={clearFile}
                className="p-2 rounded-lg hover:bg-secondary transition-colors"
                disabled={isProcessing}
              >
                <X className="w-5 h-5 text-muted-foreground" />
              </button>
            </div>
            
            <Button
              onClick={handleUpload}
              disabled={isProcessing}
              className="w-full bg-primary hover:bg-primary/90 text-primary-foreground"
            >
              {isProcessing ? (
                <>
                  <div className="w-4 h-4 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin mr-2" />
                  Analyzing EEG Data...
                </>
              ) : (
                'Analyze EEG Data'
              )}
            </Button>
          </div>
        )}
      </div>
      
      {error && (
        <div className="mt-4 flex items-center gap-2 text-spike-high bg-spike-high/10 border border-spike-high/30 rounded-lg p-3">
          <AlertCircle className="w-5 h-5 flex-shrink-0" />
          <p className="text-sm">{error}</p>
        </div>
      )}
    </div>
  );
}
