import React, { useState, useCallback } from 'react';
import { generateVeoPrompt } from './services/geminiService';

// --- ICONS ---
const SparklesIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className={className}>
    <path fillRule="evenodd" d="M10.868 2.884c.321-.772 1.415-.772 1.736 0l1.681 4.06c.064.155.19.284.351.35l4.06 1.682c.772.321.772 1.415 0 1.736l-4.06 1.681c-.16.067-.287.195-.35.351l-1.682 4.06c-.32.772-1.415-.772-1.736 0l-1.681-4.06c-.064-.155-.19-.284-.351-.35l-4.06-1.682c-.772-.321-.772-1.415 0 1.736l4.06-1.681c.16-.067.287.195-.35-.351l1.682-4.06zM9.53 14.53a.75.75 0 10-1.06-1.06l-1.97 1.97a.75.75 0 001.06 1.06l1.97-1.97zM14.53 9.53a.75.75 0 10-1.06-1.06l-1.97 1.97a.75.75 0 001.06 1.06l1.97-1.97z" clipRule="evenodd" />
  </svg>
);
const ClipboardIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M15.666 3.888A2.25 2.25 0 0013.5 2.25h-3c-1.03 0-1.9.693-2.166 1.638m7.332 0c.055.194.084.4.084.612v0a2.25 2.25 0 01-2.25 2.25h-1.5a2.25 2.25 0 01-2.25-2.25V4.5A2.25 2.25 0 019 2.25h.084m7.5 0h.084a2.25 2.25 0 012.25 2.25v15a2.25 2.25 0 01-2.25 2.25h-12a2.25 2.25 0 01-2.25-2.25v-15a2.25 2.25 0 012.25 2.25h3.166c.261-.945 1.136-1.638 2.166-1.638h3c.362 0 .706.103 1.003.284m-7.166 0a2.25 2.25 0 00-2.25 2.25v15a2.25 2.25 0 002.25 2.25h12a2.25 2.25 0 002.25 2.25v-15a2.25 2.25 0 00-2.25-2.25h-3.166c-.261-.945-1.136-1.638-2.166-1.638h-3c-.362 0 .706.103 1.003.284z" />
  </svg>
);
const CheckIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
  </svg>
);
const EyeIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178z" />
        <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
    </svg>
);


// --- DATA ---
interface DetailOption {
  id: string;
  name: string;
  imageUrl: string;
  description: string;
}

const PROMPT_ELEMENTS: { [key: string]: { title: string; options: DetailOption[] } } = {
  subject: {
    title: "Subject",
    options: [
      { id: 'Majestic lion', name: 'Lion', imageUrl: 'https://i.ai.dev/https://images.unsplash.com/photo-1614027164847-1b28accfb6cc?w=200&auto=format&fit=crop', description: "The central character. A majestic lion establishes a powerful, wild tone for the video." },
      { id: 'Futuristic robot', name: 'Robot', imageUrl: 'https://i.ai.dev/https://images.unsplash.com/photo-1535378917042-10a22c95931a?w=200&auto=format&fit=crop', description: "The central character. A futuristic robot suggests themes of technology, sci-fi, or artificial intelligence." },
      { id: 'Ancient dragon', name: 'Dragon', imageUrl: 'https://i.ai.dev/https://images.unsplash.com/photo-1629811545591-135f212b3c10?w=200&auto=format&fit=crop', description: "The central character. An ancient dragon introduces elements of fantasy, myth, and immense scale." },
      { id: 'Stealthy ninja', name: 'Ninja', imageUrl: 'https://i.ai.dev/https://images.unsplash.com/photo-1600179524149-b3659e355745?w=200&auto=format&fit=crop', description: "The central character. A stealthy ninja implies action, mystery, and agility in the scene." },
    ]
  },
  action: {
    title: "Action",
    options: [
      { id: 'sprinting across a field', name: 'Sprinting', imageUrl: 'https://i.ai.dev/https://media.giphy.com/media/l3q2zbskZp2j8wniE/giphy.gif', description: "The primary activity. 'Sprinting' creates a sense of speed, urgency, and dynamic energy." },
      { id: 'soaring through clouds', name: 'Flying', imageUrl: 'https://i.ai.dev/https://media.giphy.com/media/3oKIPd8EtLUiCYHPS0/giphy.gif', description: "The primary activity. 'Flying' or 'soaring' conveys freedom, a grand scale, and a unique perspective." },
      { id: 'casting a magic spell', name: 'Magic Spell', imageUrl: 'https://i.ai.dev/https://media.giphy.com/media/ot2ceT5pOvK48/giphy.gif', description: "The primary activity. 'Casting a spell' introduces fantasy elements, visual effects, and a sense of power." },
      { id: 'exploring a cave', name: 'Exploring', imageUrl: 'https://i.ai.dev/https://media.giphy.com/media/kKefeAAbh59mmJ61sM/giphy.gif', description: "The primary activity. 'Exploring' builds suspense, adventure, and a sense of discovery." },
    ]
  },
  setting: {
    title: "Setting",
    options: [
      { id: 'in a cyberpunk city', name: 'Cyberpunk City', imageUrl: 'https://i.ai.dev/https://images.unsplash.com/photo-1549335221-38c368d2a845?w=200&auto=format&fit=crop', description: "The environment. A cyberpunk city is defined by neon lights, towering skyscrapers, and advanced, gritty technology." },
      { id: 'on a serene beach at sunset', name: 'Beach Sunset', imageUrl: 'https://i.ai.dev/https://images.unsplash.com/photo-1507525428034-b723a996f6ea?w=200&auto=format&fit=crop', description: "The environment. A beach at sunset provides a serene, beautiful backdrop with warm, natural lighting." },
      { id: 'in a mystical enchanted forest', name: 'Enchanted Forest', imageUrl: 'https://i.ai.dev/https://images.unsplash.com/photo-1448375240586-882707db888b?w=200&auto=format&fit=crop', description: "The environment. A mystical forest is filled with magical light, strange plants, and a sense of wonder." },
      { id: 'in a vast, empty desert', name: 'Desert', imageUrl: 'https://i.ai.dev/https://images.unsplash.com/photo-1473580044384-7ba9967e16a0?w=200&auto=format&fit=crop', description: "The environment. A vast desert emphasizes isolation, massive scale, and harsh, natural beauty." },
    ]
  },
  camera: {
    title: "Camera",
    options: [
      { id: 'dynamic drone shot', name: 'Drone Shot', imageUrl: 'https://i.ai.dev/https://media.giphy.com/media/3o752c42dJpiW82J2w/giphy.gif', description: "Camera technique. A drone shot provides a high-angle, sweeping view to establish a location or follow action from above." },
      { id: 'extreme close-up', name: 'Close-up', imageUrl: 'https://i.ai.dev/https://media.giphy.com/media/39j2p2tC20xDG/giphy.gif', description: "Camera technique. An extreme close-up focuses on a small detail, intensifying emotion and drawing attention." },
      { id: 'cinematic panning shot', name: 'Panning Shot', imageUrl: 'https://i.ai.dev/https://media.giphy.com/media/JIX9t2j0ZTNdbE0csl/giphy.gif', description: "Camera technique. A panning shot follows a moving subject horizontally, creating a smooth sense of motion." },
      { id: 'shaky cam handheld shot', name: 'Shaky Cam', imageUrl: 'https://i.ai.dev/https://media.giphy.com/media/l2Jedx6fML54e8wko/giphy.gif', description: "Camera technique. A shaky, handheld shot creates a raw, immediate, and often chaotic feeling, placing the viewer in the action." },
    ]
  },
  lighting: {
    title: "Lighting",
    options: [
      { id: 'golden hour', name: 'Golden Hour', imageUrl: 'https://i.ai.dev/https://images.unsplash.com/photo-1528823793653-9a5a342ae425?w=200&auto=format&fit=crop', description: "Lighting style. The period after sunrise or before sunset, known for its warm, soft light that casts long shadows." },
      { id: 'dramatic neon glow', name: 'Neon Glow', imageUrl: 'https://i.ai.dev/https://images.unsplash.com/photo-1580133318324-f2f76d946136?w=200&auto=format&fit=crop', description: "Lighting style. Vibrant, artificial light, common in cyberpunk or city scenes, creating a futuristic or retro mood." },
      { id: 'soft moonlight', name: 'Moonlight', imageUrl: 'https://i.ai.dev/https://images.unsplash.com/photo-1532074534363-5a8a3c89a543?w=200&auto=format&fit=crop', description: "Lighting style. Soft, cool, and often mysterious light for nighttime scenes to create atmosphere and subtle illumination." },
      { id: 'dramatic volumetric lighting', name: 'Volumetric', imageUrl: 'https://i.ai.dev/https://images.unsplash.com/photo-1544465492-3e28e4e4b52c?w=200&auto=format&fit=crop', description: "Lighting style. Light rays visible in the air (e.g., through fog or dust), adding depth and drama to a scene." },
    ]
  },
  style: {
    title: "(Optional) Select styles",
    options: [
      { id: 'Cinematic', name: '电影感', imageUrl: 'https://i.ai.dev/https://images.unsplash.com/photo-1535016120720-40c646be5580?w=200&auto=format&fit=crop', description: "Visual aesthetic. Characterized by high-quality, dramatic visuals, careful composition, and color grading, mimicking a feature film." },
      { id: 'Anime', name: '卡通动画', imageUrl: 'https://i.ai.dev/https://images.unsplash.com/photo-1618336753974-a269593f63a7?w=200&auto=format&fit=crop', description: "Visual aesthetic. A distinct Japanese animation style known for vibrant colors, expressive characters, and stylized action." },
      { id: 'Motion Blur', name: '动态模糊', imageUrl: 'https://i.ai.dev/https://images.unsplash.com/photo-1517402693820-2b1a8ded3517?w=200&auto=format&fit=crop', description: "Visual aesthetic. The streaking effect of moving objects, used to emphasize speed and create a sense of fluid, dynamic movement." },
      { id: 'Vintage Film', name: '复古', imageUrl: 'https://i.ai.dev/https://images.unsplash.com/photo-1497531120410-49352a10d95e?w=200&auto=format&fit=crop', description: "Visual aesthetic. Emulates the look of old film stock, with grain, muted colors, light leaks, and a nostalgic feel." },
    ]
  }
};


// --- Component for individual selectable card ---
interface DetailCardProps {
  option: DetailOption;
  isSelected: boolean;
  onToggle: () => void;
  onHover: (option: DetailOption | null) => void;
}
const DetailCard: React.FC<DetailCardProps> = ({ option, isSelected, onToggle, onHover }) => (
  <button
    onClick={onToggle}
    onMouseEnter={() => onHover(option)}
    onMouseLeave={() => onHover(null)}
    aria-pressed={isSelected}
    className={`relative group overflow-hidden rounded-lg border-2 text-left p-0 transition-all duration-300 ${
      isSelected ? 'border-purple-500 scale-105' : 'border-gray-700 hover:border-gray-500'
    }`}
  >
    <img src={option.imageUrl} alt={option.name} className="w-full h-24 object-cover" />
    <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent"></div>
    {isSelected && (
      <div className="absolute top-2 right-2 bg-purple-600 rounded-full p-1 text-white">
        <CheckIcon className="w-4 h-4" />
      </div>
    )}
    <div className="absolute bottom-0 left-0 p-2">
      <h3 className="font-bold text-white text-sm">{option.name}</h3>
    </div>
  </button>
);


function App() {
  const [userInput, setUserInput] = useState('');
  const [selectedDetails, setSelectedDetails] = useState<{ [key: string]: string[] }>({
    subject: [], action: [], setting: [], camera: [], lighting: [], style: []
  });
  const [previewedDetail, setPreviewedDetail] = useState<DetailOption | null>(null);
  const [generatedPrompt, setGeneratedPrompt] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isCopied, setIsCopied] = useState(false);
  
  const handleDetailToggle = (category: string, detailId: string) => {
    setSelectedDetails(prev => {
      const currentSelection = prev[category] || [];
      const isSelected = currentSelection.includes(detailId);
      const newSelection = isSelected 
        ? currentSelection.filter(id => id !== detailId) 
        : [...currentSelection, detailId];
      return { ...prev, [category]: newSelection };
    });
  };

  const handleGenerate = useCallback(async () => {
    if (!userInput.trim() || isLoading) return;

    setIsLoading(true);
    setError(null);
    setGeneratedPrompt('');
    setIsCopied(false);

    try {
      const { style, ...otherDetails } = selectedDetails;
      const prompt = await generateVeoPrompt(userInput, style, otherDetails);
      setGeneratedPrompt(prompt);
    } catch (e) {
      if (e instanceof Error) {
        setError(e.message);
      } else {
        setError('An unknown error occurred.');
      }
    } finally {
      setIsLoading(false);
    }
  }, [userInput, isLoading, selectedDetails]);

  const handleCopy = useCallback(() => {
    if (generatedPrompt) {
      navigator.clipboard.writeText(generatedPrompt);
      setIsCopied(true);
      setTimeout(() => setIsCopied(false), 2000);
    }
  }, [generatedPrompt]);

  return (
    <div className="min-h-screen bg-gray-900 text-gray-200 flex flex-col items-center p-4 sm:p-6 lg:p-8 font-sans">
      <div className="w-full max-w-7xl mx-auto">
        <header className="text-center mb-8">
          <h1 className="text-4xl sm:text-5xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-indigo-500">
            Veo Prompt Enhancer
          </h1>
          <p className="mt-2 text-lg text-gray-400">
            Transform your simple ideas into powerful prompts for Veo 3.1
          </p>
        </header>

        <main className="space-y-8">
          <div className="bg-gray-800/50 backdrop-blur-sm rounded-xl border border-gray-700 p-6 shadow-lg">
              <label htmlFor="userInput" className="block text-lg font-medium text-gray-300 mb-2">
                1. Describe your core video idea
              </label>
              <textarea
                id="userInput"
                rows={4}
                value={userInput}
                onChange={(e) => setUserInput(e.target.value)}
                placeholder="e.g., a cat wearing sunglasses driving a convertible car..."
                className="w-full bg-gray-900 border border-gray-600 rounded-lg p-3 text-gray-200 focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition duration-200 placeholder-gray-500"
              />
          </div>
          
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
             <div className="bg-gray-800/50 backdrop-blur-sm rounded-xl border border-gray-700 p-6 shadow-lg space-y-6">
                <h2 className="text-lg font-medium text-gray-300">2. Build your prompt with details</h2>
                <div className="space-y-6">
                  {Object.entries(PROMPT_ELEMENTS).map(([key, { title, options }]) => (
                    <div key={key}>
                      <h3 className="text-md font-semibold text-gray-300 mb-3">{title}</h3>
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        {options.map((option) => (
                          <DetailCard 
                            key={option.id}
                            option={option}
                            isSelected={(selectedDetails[key] || []).includes(option.id)}
                            onToggle={() => handleDetailToggle(key, option.id)}
                            onHover={setPreviewedDetail}
                          />
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="lg:sticky top-8 bg-gray-800/50 backdrop-blur-sm rounded-xl border border-gray-700 p-6 shadow-lg min-h-[300px]">
                <h2 className="text-lg font-medium text-gray-300 mb-4">Option Preview</h2>
                 <div className="transition-opacity duration-300">
                  {previewedDetail ? (
                    <div className="space-y-3">
                      <img src={previewedDetail.imageUrl} alt={previewedDetail.name} className="w-full h-48 object-cover rounded-lg" />
                      <h3 className="text-xl font-bold text-white">{previewedDetail.name}</h3>
                      <p className="text-gray-400">{previewedDetail.description}</p>
                    </div>
                  ) : (
                     <div className="flex flex-col items-center justify-center h-full text-center text-gray-500 pt-10">
                        <EyeIcon className="w-12 h-12 mb-2" />
                        <p>Hover over an option to see details</p>
                    </div>
                  )}
                 </div>
              </div>
          </div>
          
          
          <div className="px-6">
             <button
              onClick={handleGenerate}
              disabled={isLoading || !userInput.trim()}
              className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-purple-600 to-indigo-600 text-white font-semibold py-3 px-4 rounded-lg shadow-md hover:from-purple-700 hover:to-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-900 focus:ring-purple-500 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 transform hover:scale-105"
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
                  <SparklesIcon className="w-5 h-5" />
                  Enhance Prompt
                </>
              )}
            </button>
          </div>


          <div className="space-y-2">
            <h2 className="text-lg font-medium text-gray-300">3. Your Generated Veo Prompt</h2>
            <div className="relative min-h-[160px] bg-gray-900/70 border border-gray-700 rounded-xl p-4 text-gray-300 font-mono text-sm whitespace-pre-wrap transition-all duration-300">
              {isLoading && (
                <div className="absolute inset-0 flex items-center justify-center bg-gray-900/50 rounded-xl">
                  <div className="text-center">
                      <SparklesIcon className="w-8 h-8 text-purple-400 mx-auto animate-pulse" />
                      <p className="mt-2 text-gray-400">Crafting the perfect prompt...</p>
                  </div>
                </div>
              )}
              {error && <p className="text-red-400">{error}</p>}
              {generatedPrompt && (
                <>
                  <button
                    onClick={handleCopy}
                    className="absolute top-3 right-3 p-2 bg-gray-700/50 hover:bg-gray-600 rounded-lg text-gray-400 hover:text-white transition-colors"
                    aria-label="Copy prompt"
                  >
                    {isCopied ? <CheckIcon className="w-5 h-5 text-green-400" /> : <ClipboardIcon className="w-5 h-5" />}
                  </button>
                  <p>{generatedPrompt}</p>
                </>
              )}
              {!isLoading && !error && !generatedPrompt && (
                <p className="text-gray-500">Your enhanced prompt will appear here...</p>
              )}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}

export default App;