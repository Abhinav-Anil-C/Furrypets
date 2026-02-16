import React, { useState } from "react";
import Layout from "../components/Layout";
import { Button } from "../components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";
import { predictEmotion } from "../api/emotion";

const PetBehavior: React.FC = () => {
  const [image, setImage] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [emotion, setEmotion] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(false);

  // Handle image upload
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setImage(file);
      setPreview(URL.createObjectURL(file));
      setEmotion(null);
    }
  };

  // Handle prediction
  const handlePredict = async () => {
    if (!image) return;

    setLoading(true);
    setEmotion(null);

    try {
      const result = await predictEmotion(image);
      setEmotion(result);
    } catch (error) {
      console.error("Prediction failed:", error);
      setEmotion("Error analyzing image");
    }

    setLoading(false);
  };

  return (
    <Layout>
      <div className="max-w-3xl mx-auto mt-10 p-4">
        <Card className="shadow-lg">
          <CardHeader>
            <CardTitle className="text-2xl font-semibold">
              Dog Emotion Detector
            </CardTitle>
          </CardHeader>

          <CardContent>
            <div className="flex flex-col items-center gap-5">

              {/* Image Upload */}
              <input
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="cursor-pointer"
              />

              {/* Preview */}
              {preview && (
                <img
                  src={preview}
                  alt="Preview"
                  className="w-64 h-64 object-cover rounded-xl shadow"
                />
              )}

              {/* Predict Button */}
              <Button
                onClick={handlePredict}
                disabled={!image || loading}
                className="px-6 py-2"
              >
                {loading ? "Analyzing..." : "Predict Emotion"}
              </Button>

              {/* Result */}
              {emotion && (
                <div className="mt-4 text-xl font-semibold text-green-600">
                  Emotion: {emotion.toUpperCase()}
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
};

export default PetBehavior;
