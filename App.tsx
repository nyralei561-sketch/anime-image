
import React, { useState, useCallback, useMemo } from 'react';
import { editImage } from './services/geminiService';
import { UploadIcon, SparklesIcon, DownloadIcon, ErrorIcon } from './components/IconComponents';

const App: React.FC = () => {
  const [originalImage, setOriginalImage] = useState<File | null>(null);
  const [editedImageUrl, setEditedImageUrl] = useState<string | null>(null);
  const [prompt, setPrompt] = useState<string>(
    'adorably cute anime knight girl with heterochromia eyes (red and gold), tsundere expression, blushing intensely, lips pouting slightly, trying to look annoyed but clearly flustered, cheeks glowing pink, eyes looking away while stealing glances, hands gripping her sword awkwardly, small stomp pose or stiff posture from embarrassment, soft winter breeze moving her hair, snowflakes sparkling gently, shiny armor but with a cute vibe, warm breath in cold air, expressive anime face, detailed eyelashes, round soft features, cinematic soft lighting, cute tsundere mood, ultra high-quality anime illustration'
  );
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const originalImageUrl = useMemo(() => {
    if (originalImage) {
      return URL.createObjectURL(originalImage);
    }
    return null;
  }, [originalImage]);

  const handleImageChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files && event.target.files[0]) {
      const file = event.target.files[0];
      setOriginalImage(file);
      setEditedImageUrl(null);
      setError(null);
    }
  };

  const handleGenerateClick = useCallback(async () => {
    if (!originalImage || !prompt) {
      setError('Please upload an image and provide a prompt.');
      return;
    }

    setIsLoading(true);
    setError(null);
    setEditedImageUrl(null);

    try {
      const newImageUrl = await editImage(originalImage, prompt);
      setEditedImageUrl(newImageUrl);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An unknown error occurred.');
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  }, [originalImage, prompt]);
  
  const handleDownload = () => {
    if (!editedImageUrl) return;
    const a = document.createElement('a');
    a.href = editedImageUrl;
    a.download = 'edited-image.png';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };


  return (
    <div className="min-h-screen bg-gray-900 text-gray-200 font-sans">
      <main className="container mx-auto px-4 py-8 md:py-12">
        <header className="text-center mb-10">
          <h1 className="text-4xl md:text-5xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-500">
            AI Image Editor
          </h1>
          <p className="mt-4 text-lg text-gray-400 max-w-2xl mx-auto">
            Bring your creative visions to life. Upload an image, describe your desired transformation, and watch the magic happen.
          </p>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12">
          {/* Controls Panel */}
          <div className="bg-gray-800 p-6 rounded-2xl shadow-lg flex flex-col space-y-6 border border-gray-700">
            <div>
              <label className="text-lg font-semibold text-gray-300 mb-2 block">1. Upload Your Image</label>
              <div className="relative border-2 border-dashed border-gray-600 rounded-xl p-4 text-center cursor-pointer hover:border-purple-400 transition-colors duration-300">
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageChange}
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                  disabled={isLoading}
                />
                {originalImageUrl ? (
                  <img src={originalImageUrl} alt="Original preview" className="mx-auto max-h-48 rounded-lg object-contain" />
                ) : (
                  <div className="flex flex-col items-center justify-center py-8 text-gray-500">
                    <UploadIcon className="w-12 h-12 mb-2" />
                    <span>Click to upload or drag & drop</span>
                  </div>
                )}
              </div>
            </div>

            <div>
              <label htmlFor="prompt" className="text-lg font-semibold text-gray-300 mb-2 block">2. Describe Your Edit</label>
              <textarea
                id="prompt"
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="e.g., Make it a cyberpunk city at night, raining"
                rows={8}
                className="w-full p-3 bg-gray-900 border border-gray-600 rounded-lg text-gray-200 focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-colors duration-300 disabled:opacity-50"
                disabled={isLoading}
              />
            </div>
            
            <button
              onClick={handleGenerateClick}
              disabled={!originalImage || !prompt || isLoading}
              className="w-full flex items-center justify-center gap-2 py-3 px-6 text-lg font-bold text-white bg-purple-600 rounded-lg hover:bg-purple-700 disabled:bg-gray-600 disabled:cursor-not-allowed transition-all duration-300 transform hover:scale-105 focus:outline-none focus:ring-4 focus:ring-purple-500 focus:ring-opacity-50"
            >
              {isLoading ? (
                <>
                  <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Generating...
                </>
              ) : (
                <>
                  <SparklesIcon className="w-6 h-6" />
                  Generate
                </>
              )}
            </button>
          </div>

          {/* Output Panel */}
          <div className="bg-gray-800 p-6 rounded-2xl shadow-lg flex flex-col items-center justify-center border border-gray-700 min-h-[400px]">
            {isLoading && (
              <div className="text-center text-gray-400">
                <SparklesIcon className="w-16 h-16 text-purple-400 animate-pulse mx-auto mb-4" />
                <p className="text-xl font-semibold">Crafting your vision...</p>
                <p>This may take a moment.</p>
              </div>
            )}

            {error && !isLoading && (
              <div className="text-center text-red-400 bg-red-900/20 p-6 rounded-lg">
                <ErrorIcon className="w-16 h-16 mx-auto mb-4" />
                <p className="text-xl font-semibold">Oops! Something went wrong.</p>
                <p className="mt-2 text-sm">{error}</p>
              </div>
            )}
            
            {!isLoading && !error && editedImageUrl && (
              <div className="w-full flex flex-col items-center gap-4">
                 <h2 className="text-2xl font-bold text-gray-200 self-start">Result</h2>
                 <div className="relative group w-full">
                    <img src={editedImageUrl} alt="Edited result" className="rounded-lg w-full object-contain" />
                    <button
                      onClick={handleDownload}
                      className="absolute top-3 right-3 bg-black bg-opacity-50 text-white p-2 rounded-full hover:bg-opacity-75 transition-all opacity-0 group-hover:opacity-100 focus:opacity-100"
                      aria-label="Download image"
                    >
                      <DownloadIcon className="w-6 h-6" />
                    </button>
                 </div>
              </div>
            )}

            {!isLoading && !error && !editedImageUrl && (
              <div className="text-center text-gray-500">
                <p className="text-xl">Your generated image will appear here.</p>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
};

export default App;
