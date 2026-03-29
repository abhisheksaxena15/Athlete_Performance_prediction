import { useState, useCallback } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Upload, FileText, Check } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const DataUpload = () => {
  const { toast } = useToast();
  const [isDragging, setIsDragging] = useState(false);
  const [uploadedFiles, setUploadedFiles] = useState<File[]>([]);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    
    const files = Array.from(e.dataTransfer.files);
    const validFiles = files.filter(
      file => file.name.endsWith('.csv') || file.name.endsWith('.json')
    );
    
    if (validFiles.length === 0) {
      toast({
        title: "Invalid file type",
        description: "Please upload CSV or JSON files only",
        variant: "destructive",
      });
      return;
    }
    
    setUploadedFiles(prev => [...prev, ...validFiles]);
    toast({
      title: "Files added",
      description: `${validFiles.length} file(s) ready to upload`,
    });
  }, [toast]);

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const files = Array.from(e.target.files);
      setUploadedFiles(prev => [...prev, ...files]);
      toast({
        title: "Files added",
        description: `${files.length} file(s) ready to upload`,
      });
    }
  };

  const handleUpload = () => {
    if (uploadedFiles.length === 0) return;
    
    // Stub API call
    console.log("Uploading files:", uploadedFiles);
    toast({
      title: "Upload successful",
      description: `${uploadedFiles.length} file(s) processed successfully`,
    });
    setUploadedFiles([]);
  };

  return (
    <div className="animate-fade-in">
      <div className="mb-6">
        <h1 className="text-3xl md:text-4xl font-heading font-bold mb-2">
          Upload Smartwatch Data
        </h1>
        <p className="text-muted-foreground">
          Upload CSV or JSON files from your fitness devices
        </p>
      </div>

      <Card className="p-8 mb-6">
        <div
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          className={`
            border-2 border-dashed rounded-xl p-12 text-center transition-all
            ${isDragging 
              ? 'border-primary bg-primary/5' 
              : 'border-border hover:border-primary/50 hover:bg-muted/50'
            }
          `}
        >
          <div className="flex flex-col items-center gap-4">
            <div className="h-16 w-16 rounded-full bg-primary/10 flex items-center justify-center">
              <Upload className="h-8 w-8 text-primary" />
            </div>
            
            <div>
              <h3 className="text-xl font-semibold mb-1">
                Drop your files here
              </h3>
              <p className="text-muted-foreground mb-4">
                or click to browse (CSV, JSON)
              </p>
            </div>

            <input
              type="file"
              multiple
              accept=".csv,.json"
              onChange={handleFileInput}
              className="hidden"
              id="file-input"
            />
            <label htmlFor="file-input">
              <Button variant="outline" asChild>
                <span>Browse Files</span>
              </Button>
            </label>
          </div>
        </div>

        {uploadedFiles.length > 0 && (
          <div className="mt-6 space-y-3">
            <h4 className="font-semibold">Ready to upload ({uploadedFiles.length})</h4>
            {uploadedFiles.map((file, index) => (
              <div 
                key={index}
                className="flex items-center justify-between p-3 bg-secondary rounded-lg"
              >
                <div className="flex items-center gap-3">
                  <FileText className="h-5 w-5 text-primary" />
                  <div>
                    <p className="font-medium">{file.name}</p>
                    <p className="text-sm text-muted-foreground">
                      {(file.size / 1024).toFixed(2)} KB
                    </p>
                  </div>
                </div>
                <Check className="h-5 w-5 text-success" />
              </div>
            ))}

            <Button 
              onClick={handleUpload}
              className="w-full gradient-primary mt-4"
            >
              Upload {uploadedFiles.length} File(s)
            </Button>
          </div>
        )}
      </Card>

      <Card className="p-6">
        <h3 className="font-semibold mb-3">Supported Formats</h3>
        <ul className="space-y-2 text-sm text-muted-foreground">
          <li>• CSV files with timestamp, heart rate, steps, distance columns</li>
          <li>• JSON files with structured fitness data</li>
          <li>• Maximum file size: 50MB per file</li>
          <li>• Data from: Garmin, Fitbit, Apple Watch, Strava exports</li>
        </ul>
      </Card>
    </div>
  );
};

export default DataUpload;
