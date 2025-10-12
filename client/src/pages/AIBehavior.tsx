import { useState } from 'react';
import { Camera, Upload, Loader2, Save, Share2, RotateCcw } from 'lucide-react';
import { analyzeBehavior, saveBehaviorDetection, getBehaviorHistory } from '@/api/behavior';
import { BehaviorAnalysisResult, BehaviorDetection } from '@/types/behavior';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/useToast';
import { BottomNav } from '@/components/BottomNav';
import { useEffect } from 'react';
import { format } from 'date-fns';

export function AIBehavior() {
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [result, setResult] = useState<BehaviorAnalysisResult | null>(null);
  const [history, setHistory] = useState<BehaviorDetection[]>([]);
  const { toast } = useToast();

  useEffect(() => {
    loadHistory();
  }, []);

  const loadHistory = async () => {
    try {
      console.log('Loading behavior detection history...');
      const response = await getBehaviorHistory();
      setHistory(response.detections);
      console.log('History loaded:', response.detections.length, 'detections');
    } catch (error: unknown) {
      console.error('Error loading history:', error);
    }
  };

  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setSelectedImage(reader.result as string);
        setResult(null);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAnalyze = async () => {
    if (!selectedImage) return;

    setAnalyzing(true);
    try {
      console.log('Analyzing dog behavior...');
      const response = await analyzeBehavior(selectedImage);
      setResult(response.result);
      console.log('Analysis complete:', response.result.behavior);
      toast({
        title: 'Analysis Complete',
        description: `Detected: ${response.result.behavior}`,
      });
    } catch (error: unknown) {
      console.error('Error analyzing behavior:', error);
      toast({
        title: 'Error',
        description: error instanceof Error ? error.message : 'An error occurred',
        variant: 'destructive',
      });
    } finally {
      setAnalyzing(false);
    }
  };

  const handleSave = async () => {
    if (!result || !selectedImage) return;

    try {
      console.log('Saving detection to history...');
      await saveBehaviorDetection({
        image: selectedImage,
        behavior: result.behavior,
        confidence: result.confidence,
        description: result.description,
      });
      toast({
        title: 'Success',
        description: 'Detection saved to history!',
      });
      console.log('Detection saved');
      loadHistory();
    } catch (error: unknown) {
      console.error('Error saving detection:', error);
      toast({
        title: 'Error',
        description: error instanceof Error ? error.message : 'An error occurred',
        variant: 'destructive',
      });
    }
  };

  const handleShare = () => {
    toast({
      title: 'Share',
      description: 'Sharing functionality coming soon!',
    });
  };

  const handleReset = () => {
    setSelectedImage(null);
    setResult(null);
  };

  const getBehaviorEmoji = (behavior: string) => {
    const emojiMap: { [key: string]: string } = {
      Happy: '🐶',
      Angry: '😡',
      Sad: '😔',
      Sleeping: '💤',
      Barking: '🐕',
      Howling: '😲',
      Dizzy: '😵',
      Standing: '🐾',
      Yawning: '😪',
    };
    return emojiMap[behavior] || '🐶';
  };

  return (
    <div className="pb-20">
      <div className="max-w-4xl mx-auto">
        <div className="mb-6">
          <h1 className="text-3xl font-bold bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">
            AI Behavior Detection
          </h1>
          <p className="text-muted-foreground mt-1">Understand your dog's emotions and behavior</p>
        </div>

        <Card className="mb-6">
          <CardContent className="p-6">
            {!selectedImage ? (
              <div className="space-y-4">
                <div className="border-2 border-dashed border-muted-foreground/25 rounded-lg p-12 text-center">
                  <Camera className="h-16 w-16 mx-auto mb-4 text-muted-foreground/50" />
                  <p className="text-muted-foreground mb-4">Select or capture a photo of your dog</p>
                  <div className="flex gap-3 justify-center">
                    <Button asChild>
                      <label className="cursor-pointer">
                        <Camera className="h-4 w-4 mr-2" />
                        Take Photo
                        <input type="file" accept="image/*" capture="environment" onChange={handleImageSelect} className="hidden" />
                      </label>
                    </Button>
                    <Button variant="outline" asChild>
                      <label className="cursor-pointer">
                        <Upload className="h-4 w-4 mr-2" />
                        Upload Photo
                        <input type="file" accept="image/*" onChange={handleImageSelect} className="hidden" />
                      </label>
                    </Button>
                  </div>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="relative rounded-lg overflow-hidden">
                  <img src={selectedImage} alt="Selected" className="w-full h-auto max-h-96 object-contain bg-muted" />
                </div>

                {!result ? (
                  <div className="flex gap-3">
                    <Button onClick={handleReset} variant="outline" className="flex-1">
                      <RotateCcw className="h-4 w-4 mr-2" />
                      Retake
                    </Button>
                    <Button onClick={handleAnalyze} disabled={analyzing} className="flex-1">
                      {analyzing ? (
                        <>
                          <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                          Analyzing...
                        </>
                      ) : (
                        'Analyze Behavior'
                      )}
                    </Button>
                  </div>
                ) : (
                  <Card className="bg-gradient-to-br from-primary/10 to-primary/5 border-primary/20">
                    <CardContent className="p-6 text-center">
                      <div className="text-6xl mb-4">{result.emoji}</div>
                      <h3 className="text-2xl font-bold mb-2">{result.behavior}</h3>
                      <p className="text-lg text-primary font-semibold mb-4">{result.confidence}% confident</p>
                      <p className="text-muted-foreground mb-6">{result.description}</p>
                      <div className="flex gap-3">
                        <Button onClick={handleReset} variant="outline" className="flex-1">
                          <RotateCcw className="h-4 w-4 mr-2" />
                          Analyze Another
                        </Button>
                        <Button onClick={handleSave} variant="outline" className="flex-1">
                          <Save className="h-4 w-4 mr-2" />
                          Save
                        </Button>
                        <Button onClick={handleShare} className="flex-1">
                          <Share2 className="h-4 w-4 mr-2" />
                          Share
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                )}
              </div>
            )}
          </CardContent>
        </Card>

        {history.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle>Recent Detections</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {history.map((detection) => (
                  <div
                    key={detection._id}
                    className="flex items-center gap-4 p-3 rounded-lg border hover:bg-muted/50 transition-colors"
                  >
                    <img src={detection.image} alt="Detection" className="w-16 h-16 rounded-lg object-cover" />
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <span className="text-2xl">{getBehaviorEmoji(detection.behavior)}</span>
                        <span className="font-semibold">{detection.behavior}</span>
                        <span className="text-sm text-muted-foreground">({detection.confidence}%)</span>
                      </div>
                      <p className="text-sm text-muted-foreground">{format(new Date(detection.createdAt), 'MMM d, yyyy h:mm a')}</p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}
      </div>

      <BottomNav />
    </div>
  );
}