
import React, { useState, useCallback } from 'react';
import { AGE_GROUPS, LANGUAGES } from './constants';
import * as geminiService from './services/geminiService';
import type { AgeGroup, AppView, Language } from './types';
import { BookOpenIcon, SparklesIcon, ArrowPathIcon } from './components/Icons';

const App: React.FC = () => {
  const [view, setView] = useState<AppView>('cover');
  const [prompt, setPrompt] = useState<string>('');
  const [ageGroup, setAgeGroup] = useState<AgeGroup>('Youth');
  const [languageCode, setLanguageCode] = useState<string>('rw');
  const [story, setStory] = useState<string>('');
  const [translatedStory, setTranslatedStory] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [loadingMessage, setLoadingMessage] = useState<string>('');
  const [error, setError] = useState<string | null>(null);

  const handleGenerate = useCallback(async () => {
    if (!prompt.trim()) {
      setError('Please enter a story idea.');
      return;
    }
    setError(null);
    setStory('');
    setTranslatedStory('');
    setIsLoading(true);
    setView('loading');
    
    try {
      setLoadingMessage('Contacting the creative spirits to craft your story...');
      const generatedStory = await geminiService.generateStory(prompt, ageGroup);
      setStory(generatedStory);

      const selectedLang = LANGUAGES.find(l => l.code === languageCode)?.name || 'the selected language';
      setLoadingMessage(`Translating your story into ${selectedLang}...`);
      
      const translated = await geminiService.translateStory(generatedStory, selectedLang);
      setTranslatedStory(translated);

      setView('story');
    } catch (e: unknown) {
      const errorMessage = e instanceof Error ? e.message : 'An unknown error occurred.';
      console.error(e);
      setError(`An error occurred: ${errorMessage} Please try again.`);
      setView('form');
    } finally {
      setIsLoading(false);
      setLoadingMessage('');
    }
  }, [prompt, ageGroup, languageCode]);

  const handleReset = () => {
    setPrompt('');
    setStory('');
    setTranslatedStory('');
    setError(null);
    setView('form');
  };
  
  const renderCover = () => (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gradient-to-br from-slate-900 to-indigo-900 p-4 text-center">
      <div className="mb-4">
        <BookOpenIcon className="w-24 h-24 text-indigo-400" />
      </div>
      <h1 className="text-6xl md:text-8xl font-bold text-white mb-4">ISAAC TEACHER</h1>
      <p className="text-xl md:text-2xl text-indigo-200 mb-8 max-w-2xl">
        Your Personal Story Teller & Language Tutor. Create, read, and learn with AI-powered stories in any language.
      </p>
      <button
        onClick={() => setView('form')}
        className="bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-4 px-8 rounded-full text-xl transition-transform duration-300 ease-in-out transform hover:scale-105 shadow-lg shadow-indigo-600/50"
      >
        Create a Story
      </button>
    </div>
  );

  const renderForm = () => (
    <div className="max-w-4xl mx-auto p-4 sm:p-8">
      <div className="text-center mb-8">
        <h1 className="text-4xl sm:text-5xl font-bold text-indigo-300 mb-2">Story Generator</h1>
        <p className="text-lg text-slate-400">Bring your ideas to life and learn a new language.</p>
      </div>
      <div className="bg-slate-800 p-6 sm:p-8 rounded-2xl shadow-2xl space-y-6 border border-slate-700">
        <div className="space-y-2">
          <label htmlFor="prompt" className="text-lg font-semibold text-slate-300">What's the story about?</label>
          <textarea
            id="prompt"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="e.g., A brave knight who is afraid of spiders"
            className="w-full p-3 bg-slate-900 rounded-md border border-slate-600 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition duration-200 text-lg h-28"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <label htmlFor="ageGroup" className="text-lg font-semibold text-slate-300">Target Audience</label>
            <select
              id="ageGroup"
              value={ageGroup}
              onChange={(e) => setAgeGroup(e.target.value as AgeGroup)}
              className="w-full p-3 bg-slate-900 rounded-md border border-slate-600 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition duration-200 text-lg"
            >
              {AGE_GROUPS.map(group => <option key={group} value={group}>{group}</option>)}
            </select>
          </div>
          <div className="space-y-2">
            <label htmlFor="language" className="text-lg font-semibold text-slate-300">Translate to</label>
            <select
              id="language"
              value={languageCode}
              onChange={(e) => setLanguageCode(e.target.value)}
              className="w-full p-3 bg-slate-900 rounded-md border border-slate-600 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition duration-200 text-lg"
            >
              {LANGUAGES.map(lang => <option key={lang.code} value={lang.code}>{lang.name}</option>)}
            </select>
          </div>
        </div>
        
        {error && <p className="text-red-400 bg-red-900/50 p-3 rounded-md text-center">{error}</p>}
        
        <button
          onClick={handleGenerate}
          disabled={isLoading}
          className="w-full flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-600 disabled:cursor-not-allowed text-white font-bold py-4 px-6 rounded-lg text-xl transition duration-300 transform hover:scale-105"
        >
          <SparklesIcon className="w-6 h-6" />
          Generate Story
        </button>
      </div>
    </div>
  );
  
  const renderLoading = () => (
    <div className="flex flex-col items-center justify-center min-h-screen text-center p-4">
      <div className="w-16 h-16 border-4 border-t-transparent border-indigo-400 rounded-full animate-spin mb-6"></div>
      <h2 className="text-3xl font-bold text-slate-200 mb-2">Creating Magic...</h2>
      <p className="text-lg text-slate-400 max-w-md">{loadingMessage}</p>
    </div>
  );

  const renderStory = () => {
    const selectedLanguageName = LANGUAGES.find(l => l.code === languageCode)?.name || 'Translated';

    return (
      <div className="max-w-7xl mx-auto p-4 sm:p-8">
        <h1 className="text-4xl sm:text-5xl font-bold text-center mb-8 text-indigo-300">Your Story</h1>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="bg-slate-800/50 p-6 rounded-xl border border-slate-700">
            <h2 className="text-2xl font-bold mb-4 text-slate-200">Original Story (English)</h2>
            <p className="text-slate-300 leading-relaxed whitespace-pre-wrap text-lg">{story}</p>
          </div>
          <div className="bg-slate-800/50 p-6 rounded-xl border border-slate-700">
            <h2 className="text-2xl font-bold mb-4 text-slate-200">{selectedLanguageName} Story</h2>
            <p className="text-slate-300 leading-relaxed whitespace-pre-wrap text-lg">{translatedStory}</p>
          </div>
        </div>
        <div className="text-center mt-12">
          <button
            onClick={handleReset}
            className="flex items-center justify-center gap-2 mx-auto bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-3 px-8 rounded-lg text-lg transition duration-300 transform hover:scale-105"
          >
            <ArrowPathIcon className="w-5 h-5" />
            Create Another Story
          </button>
        </div>
      </div>
    );
  };

  const renderView = () => {
    switch(view) {
      case 'cover': return renderCover();
      case 'form': return renderForm();
      case 'loading': return renderLoading();
      case 'story': return renderStory();
      default: return renderCover();
    }
  };

  return <main className="min-h-screen antialiased">{renderView()}</main>;
};

export default App;
