import { useState } from 'react';
import { RefreshCw, Zap, RotateCcw, Download, User, ArrowLeft } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import UploadSection from './components/UploadSection';
import { Gender } from './types';
import { generateHairstyle, saveToDisk } from './services/aiService';

type FlowStep = 'INPUT' | 'RESULTS';

export default function App() {
  const [step, setStep] = useState<FlowStep>('INPUT');
  const [gender, setGender] = useState<Gender>('Male');
  const [sourceImage, setSourceImage] = useState<string | null>(null);
  const [resultImage, setResultImage] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleGenerate = async () => {
    if (!sourceImage) return;

    setStep('RESULTS');
    setIsGenerating(true);
    setError(null);
    setResultImage(null);

    try {
      // Pass a descriptive string so the prompt receives context about what we want
      const imageUrl = await generateHairstyle(
        sourceImage, 
        "Modern Stylish Professional Hair", 
        { gender, useGender: true, age: 25, useAge: false }
      );
      setResultImage(imageUrl);
      
      try {
          const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
          await saveToDisk(imageUrl, `hairstyle-4k-${timestamp}.png`);
      } catch (saveErr) {
          console.warn("Auto-save failed", saveErr);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error occurred');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleReset = () => {
    setStep('INPUT');
    setSourceImage(null);
    setResultImage(null);
    setError(null);
    setGender('Male');
  };

  const handleDownload = () => {
    if (!resultImage) return;
    const link = document.createElement('a');
    link.href = resultImage;
    link.download = `neural-hairstyle-${Date.now()}.png`;
    link.click();
  };

  return (
    <div className="h-[100dvh] flex flex-col bg-bg-deep select-none overflow-hidden">
      {/* Header */}
      <header className="h-16 md:h-20 border-b border-white/5 flex items-center justify-between px-4 md:px-8 bg-bg-panel/80 backdrop-blur-xl sticky top-0 z-50 shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-accent-amber rounded-lg flex items-center justify-center font-black text-black text-sm">H</div>
          <div>
            <h1 className="text-xs md:text-sm font-bold tracking-[0.2em] uppercase">HairStyle <span className="text-accent-amber">AI Studio</span></h1>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 text-[9px] text-white/40 uppercase tracking-widest font-mono">
            <div className={`w-1.5 h-1.5 rounded-full ${isGenerating ? 'bg-amber-400 animate-pulse' : 'bg-status-green'}`}></div>
            <span className="hidden sm:inline">{isGenerating ? 'PROCESSING' : 'READY'}</span>
          </div>
          {step !== 'INPUT' && (
             <button 
                onClick={handleReset}
                className="w-8 h-8 rounded-full bg-white/5 border border-white/10 flex items-center justify-center hover:bg-white/10 transition-all text-white/40 hover:text-white"
             >
               <RotateCcw className="w-4 h-4" />
             </button>
          )}
        </div>
      </header>

      <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 md:py-12 overflow-y-auto no-scrollbar">
        <AnimatePresence mode="wait">
          {step === 'INPUT' && (
            <motion.div
              key="input"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="max-w-2xl mx-auto space-y-12 pb-20"
            >
              <div className="text-center space-y-4">
                <h2 className="text-3xl md:text-4xl font-black text-white tracking-tight uppercase italic">
                  PORTRAIT <span className="text-accent-amber">BRIDGE</span>
                </h2>
                <p className="text-[10px] md:text-xs text-white/40 font-mono uppercase tracking-widest max-w-md mx-auto leading-relaxed">
                  Provide a clear front-facing portrait. The engine will craft a single large 4k generated outcome with a 1.8mm macro aesthetic.
                </p>
              </div>

              {/* Gender Selection */}
              <div className="space-y-6">
                <label className="text-[10px] uppercase tracking-[0.3em] text-white/20 font-bold flex items-center gap-2 justify-center">
                  <User className="w-4 h-4 text-accent-amber" /> Select Identity Target
                </label>
                <div className="grid grid-cols-2 gap-4 max-w-md mx-auto">
                  {(['Male', 'Female'] as Gender[]).map(g => (
                    <button
                      key={g}
                      onClick={() => setGender(g)}
                      className={`py-5 rounded-2xl text-xs font-bold transition-all border flex flex-col items-center justify-center gap-3 ${
                        gender === g 
                          ? 'bg-accent-amber text-black border-accent-amber shadow-[0_0_30px_rgba(245,158,11,0.15)]' 
                          : 'bg-white/5 text-white/40 border-white/10 hover:border-white/20 hover:bg-white/10'
                      }`}
                    >
                      {g.toUpperCase()}
                    </button>
                  ))}
                </div>
              </div>

              {/* Upload Section */}
              <div className="relative group max-w-lg mx-auto">
                <div className="absolute -inset-1 bg-accent-amber/5 rounded-[2.5rem] blur group-hover:bg-accent-amber/10 transition-colors"></div>
                <UploadSection 
                  selectedImage={sourceImage}
                  onImageSelect={setSourceImage}
                  onClear={() => setSourceImage(null)}
                />
              </div>

              {/* Action */}
              <div className="pt-8 flex justify-center">
                <button
                  onClick={handleGenerate}
                  disabled={!sourceImage || isGenerating}
                  className={`
                    w-full max-w-md py-5 rounded-2xl flex items-center justify-center gap-3 transition-all uppercase font-black tracking-widest text-xs
                    ${sourceImage && !isGenerating
                      ? 'bg-accent-amber text-black shadow-[0_0_50px_rgba(245,158,11,0.2)] hover:scale-[1.02]'
                      : 'bg-white/5 text-white/10 border border-white/5 cursor-not-allowed'}
                  `}
                >
                  {isGenerating ? <RefreshCw className="w-5 h-5 animate-spin" /> : <Zap className="w-5 h-5 fill-current" />}
                  {isGenerating ? 'Synthesizing 4K Image...' : 'Execute Neural Generation'}
                </button>
              </div>
            </motion.div>
          )}

          {step === 'RESULTS' && (
            <motion.div
              key="results"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="max-w-4xl mx-auto space-y-10"
            >
              <div className="flex flex-col md:flex-row items-center justify-between gap-6 pb-6 border-b border-white/5">
                <div>
                  <h3 className="text-3xl font-black tracking-tight uppercase italic text-center md:text-left">
                    4K NEURAL <span className="text-accent-amber">OUTPUT</span>
                  </h3>
                  <p className="text-[9px] font-mono text-white/30 uppercase tracking-widest mt-2 block text-center md:text-left">
                    {isGenerating ? "Processing heavy latent space operations..." : "Render complete • High fidelity"}
                  </p>
                </div>
                
                <div className="flex gap-3">
                  <button 
                    onClick={handleReset}
                    className="px-6 py-4 bg-white/5 text-white/60 border border-white/10 rounded-xl text-[10px] font-bold tracking-widest hover:bg-white/10 hover:text-white transition-all uppercase flex gap-2 items-center"
                  >
                    <ArrowLeft className="w-4 h-4" /> Start Over
                  </button>
                  <button 
                    onClick={handleDownload}
                    disabled={isGenerating || !resultImage}
                    className="px-6 py-4 bg-accent-amber text-black rounded-xl text-[10px] font-black tracking-widest hover:bg-amber-600 transition-all disabled:opacity-20 uppercase flex items-center gap-2"
                  >
                    <Download className="w-4 h-4" /> Save High-Res
                  </button>
                </div>
              </div>

              <div className="w-full flex justify-center items-center py-4 md:py-10">
                <div className="w-full max-w-2xl aspect-[3/4] md:aspect-square relative rounded-3xl overflow-hidden bg-black/50 border border-white/10 shadow-[0_0_80px_rgba(0,0,0,0.5)]">
                  {isGenerating ? (
                    <div className="absolute inset-0 flex flex-col items-center justify-center gap-6 bg-bg-panel/50 backdrop-blur-sm">
                      <div className="relative">
                        <RefreshCw className="w-12 h-12 text-accent-amber animate-spin opacity-50 absolute inset-0 blur-md" />
                        <RefreshCw className="w-12 h-12 text-accent-amber animate-spin relative z-10" />
                      </div>
                      <div className="text-center space-y-2">
                        <span className="text-xs font-bold text-accent-amber uppercase tracking-widest block">Building 4k Macro Output</span>
                        <span className="text-[9px] font-mono text-white/40 uppercase tracking-[0.2em] block">Please stand by...</span>
                      </div>
                    </div>
                  ) : error ? (
                    <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 bg-red-950/20 p-8 text-center">
                      <Zap className="w-12 h-12 text-red-500/50" />
                      <span className="text-xs text-red-400 font-bold tracking-widest uppercase">Generation Failed</span>
                      <p className="text-[10px] text-white/50 font-mono leading-relaxed">{error}</p>
                      <button 
                        onClick={handleGenerate}
                        className="mt-4 px-6 py-3 bg-red-500/10 hover:bg-red-500/20 text-red-400 rounded-lg text-[9px] font-bold uppercase tracking-widest transition-colors border border-red-500/20"
                      >
                        RETRY GENERATION
                      </button>
                    </div>
                  ) : resultImage ? (
                    <motion.div 
                      className="absolute inset-0 w-full h-full"
                      initial={{ opacity: 0, scale: 0.98 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ duration: 0.8, ease: "easeOut" }}
                    >
                      <img 
                        src={resultImage} 
                        alt="High Res Neural Render" 
                        className="w-full h-full object-cover"
                      />
                    </motion.div>
                  ) : null}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      <footer className="h-12 border-t border-white/5 bg-bg-panel/50 backdrop-blur-md flex items-center px-8 justify-between text-[7px] text-white/10 font-mono tracking-[0.2em] shrink-0 uppercase">
        <div className="flex items-center gap-6">
          <span>PORT: 3000</span>
          <span className="hidden sm:inline">RENDER_ENGINE: LATEST</span>
        </div>
        <span>© 2026 AIS STUDIO</span>
      </footer>
    </div>
  );
}
