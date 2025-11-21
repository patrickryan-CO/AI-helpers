import React, { useState, useRef } from 'react';
import { editImageWithGemini } from '../services/geminiService';
import { Upload, Wand2, Image as ImageIcon, Download, Loader2 } from 'lucide-react';

const ImageDojo: React.FC = () => {
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [mimeType, setMimeType] = useState<string>('image/jpeg');
  const [resultImage, setResultImage] = useState<string | null>(null);
  const [prompt, setPrompt] = useState('');
  const [loading, setLoading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setMimeType(file.type);
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64String = reader.result as string;
        // Keep full data url for display
        setSelectedImage(base64String);
        setResultImage(null);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleGenerate = async () => {
    if (!selectedImage || !prompt.trim() || loading) return;

    setLoading(true);
    try {
      // Extract base64 data part only for API
      const base64Data = selectedImage.split(',')[1];
      const result = await editImageWithGemini(base64Data, mimeType, prompt);
      if (result) {
        setResultImage(result);
      }
    } catch (err) {
      alert("Failed to edit image. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-4 space-y-6 pb-24">
      <div className="bg-white p-6 rounded-2xl shadow-md border-l-4 border-purple-500">
        <h2 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
          <Wand2 className="text-purple-500" /> Image Studio
        </h2>
        <p className="text-slate-600 mt-2">
          Upload an image and use <strong>Gemini 2.5 Flash Image</strong> to transform it.
          Try prompts like "Add a cowboy hat", "Make it look like a sketch", or "Change the background to Mars".
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Input Section */}
        <div className="space-y-4">
          <div 
            className="border-2 border-dashed border-slate-300 rounded-2xl h-64 flex flex-col items-center justify-center bg-slate-50 hover:bg-slate-100 transition cursor-pointer relative overflow-hidden"
            onClick={() => fileInputRef.current?.click()}
          >
            {selectedImage ? (
              <img src={selectedImage} alt="Original" className="w-full h-full object-contain" />
            ) : (
              <div className="text-center p-4 text-slate-400">
                <Upload size={48} className="mx-auto mb-2" />
                <p className="font-medium">Click to upload image</p>
              </div>
            )}
            <input 
              type="file" 
              ref={fileInputRef} 
              className="hidden" 
              accept="image/*" 
              onChange={handleFileChange} 
            />
            {selectedImage && (
              <div className="absolute bottom-2 right-2 bg-black/50 text-white text-xs px-2 py-1 rounded">Original</div>
            )}
          </div>

          <div className="flex gap-2">
            <input
              type="text"
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="Describe your edit (e.g., 'Add fireworks in the sky')"
              className="flex-1 p-3 border border-slate-300 rounded-xl outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-100 transition"
            />
            <button
              onClick={handleGenerate}
              disabled={!selectedImage || !prompt.trim() || loading}
              className={`px-6 rounded-xl font-bold text-white transition flex items-center gap-2
                ${!selectedImage || !prompt.trim() || loading ? 'bg-slate-300 cursor-not-allowed' : 'bg-purple-600 hover:bg-purple-700 shadow-lg hover:shadow-xl'}
              `}
            >
              {loading ? <Loader2 className="animate-spin" /> : <Wand2 size={20} />}
            </button>
          </div>
        </div>

        {/* Output Section */}
        <div className="border-2 border-slate-200 rounded-2xl h-64 md:h-auto flex flex-col items-center justify-center bg-white relative overflow-hidden">
          {loading ? (
            <div className="text-center">
              <Loader2 size={48} className="animate-spin text-purple-500 mx-auto mb-4" />
              <p className="text-slate-500 animate-pulse">Gemini is reimagining your reality...</p>
            </div>
          ) : resultImage ? (
            <>
              <img src={resultImage} alt="Edited" className="w-full h-full object-contain" />
              <a 
                href={resultImage} 
                download="gemini-edit.png"
                className="absolute bottom-4 right-4 bg-white text-slate-800 p-2 rounded-full shadow-lg hover:bg-slate-50 transition"
              >
                <Download size={20} />
              </a>
            </>
          ) : (
            <div className="text-center text-slate-400 p-6">
              <ImageIcon size={48} className="mx-auto mb-2 opacity-50" />
              <p>The generated image will appear here</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ImageDojo;