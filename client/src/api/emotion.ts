export async function predictEmotion(imageFile: File): Promise<string> {
  const formData = new FormData();
  formData.append("file", imageFile);

  const response = await fetch("http://127.0.0.1:8000/predict", {
    method: "POST",
    body: formData,
  });

  if (!response.ok) {
    throw new Error("Prediction failed");
  }

  const data = await response.json();
  return data.emotion;
}
