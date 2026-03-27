import React, { useState, useEffect, useCallback } from 'react';
import { 
  Copy, 
  RefreshCw, 
  Eye, 
  EyeOff, 
  Shield, 
  ShieldCheck, 
  ShieldAlert, 
  History as HistoryIcon, 
  Settings, 
  Info, 
  Check, 
  Sun, 
  Moon,
  Zap,
  Lock,
  Wifi,
  Briefcase,
  Globe
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from './lib/utils';
import { 
  generatePassword, 
  generatePassphrase, 
  calculateEntropy, 
  checkBreached, 
  getStrengthInfo,
  PasswordOptions,
  PassphraseOptions
} from './lib/passwordUtils';
import { useLocalStorage } from './hooks/useLocalStorage';

// --- Components ---

const Toast = ({ message, onClose }: { message: string, onClose: () => void }) => (
  <motion.div 
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    exit={{ opacity: 0, y: 20 }}
    className="fixed bottom-8 left-1/2 -translate-x-1/2 bg-accent text-white px-6 py-3 rounded-full shadow-lg flex items-center gap-2 z-50"
  >
    <Check size={18} />
    <span className="font-medium">{message}</span>
  </motion.div>
);

export default function App() {
  const [mode, setMode] = useLocalStorage<'light' | 'dark'>('theme', 'light');
  const [activeTab, setActiveTab] = useState<'password' | 'passphrase'>('password');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [history, setHistory] = useLocalStorage<string[]>('password-history', []);

  // Password Options
  const [passOptions, setPassOptions] = useState<PasswordOptions>({
    length: 16,
    uppercase: true,
    lowercase: true,
    numbers: true,
    symbols: true,
    avoidSimilar: false,
    excludeChars: '',
  });

  // Passphrase Options
  const [phraseOptions, setPhraseOptions] = useState<PassphraseOptions>({
    wordCount: 4,
    separator: '-',
    capitalization: 'capitalize',
  });

  const handleGenerate = useCallback(() => {
    let newPass = '';
    if (activeTab === 'password') {
      newPass = generatePassword(passOptions);
    } else {
      newPass = generatePassphrase(phraseOptions);
    }
    setPassword(newPass);
    
    // Add to history
    if (newPass) {
      setHistory(prev => {
        const newHistory = [newPass, ...prev.filter(p => p !== newPass)].slice(0, 5);
        return newHistory;
      });
    }
  }, [activeTab, passOptions, phraseOptions, setHistory]);

  useEffect(() => {
    handleGenerate();
  }, [handleGenerate]);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', mode === 'dark');
  }, [mode]);

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setToast('Copied to clipboard!');
    setTimeout(() => setToast(null), 2000);
  };

  const strength = getStrengthInfo(password);
  const entropy = calculateEntropy(password);
  const isBreached = checkBreached(password);

  const getStrengthColor = (score: number) => {
    switch (score) {
      case 0: return 'bg-red-500';
      case 1: return 'bg-orange-500';
      case 2: return 'bg-yellow-500';
      case 3: return 'bg-blue-500';
      case 4: return 'bg-emerald-500';
      default: return 'bg-gray-300';
    }
  };

  const presets = [
    { name: 'Social Media', icon: Globe, options: { length: 12, uppercase: true, lowercase: true, numbers: true, symbols: false } },
    { name: 'Banking', icon: Lock, options: { length: 20, uppercase: true, lowercase: true, numbers: true, symbols: true } },
    { name: 'WiFi', icon: Wifi, options: { length: 24, uppercase: true, lowercase: true, numbers: true, symbols: false } },
    { name: 'Work', icon: Briefcase, options: { length: 16, uppercase: true, lowercase: true, numbers: true, symbols: true } },
  ];

  const applyPreset = (presetOptions: any) => {
    setActiveTab('password');
    setPassOptions(prev => ({ ...prev, ...presetOptions }));
  };

  return (
    <div className="min-h-screen flex flex-col items-center py-12 px-4 md:px-8">
      {/* Header */}
      <header className="w-full max-w-4xl text-center mb-12">
        <div className="flex justify-between items-center mb-8">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center text-white shadow-lg shadow-primary/20">
              <Shield size={24} />
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-main">SecurePass</h1>
          </div>
          <button 
            onClick={() => setMode(mode === 'light' ? 'dark' : 'light')}
            className="p-2 rounded-full hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors text-main"
          >
            {mode === 'light' ? <Moon size={20} /> : <Sun size={20} />}
          </button>
        </div>

        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-4"
        >
          <h2 className="text-4xl md:text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-indigo-500 to-emerald-500">
            Generate Unbreakable Security
          </h2>
          <p className="text-lg text-muted max-w-2xl mx-auto">
            Professional-grade password generation with real-time entropy analysis and passphrase support.
          </p>
        </motion.div>
      </header>

      <main className="w-full max-w-4xl grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Generator Card */}
        <div className="lg:col-span-2 space-y-6">
          <div className="glass-card rounded-3xl p-6 md:p-8 space-y-8">
            {/* Password Display */}
            <div className="space-y-4">
              <div className="relative group">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  readOnly
                  className="w-full bg-gray-50 dark:bg-gray-900/50 border-2 border-border-color rounded-2xl px-6 py-5 text-2xl font-mono tracking-wider focus:outline-none focus:border-primary transition-all pr-32 text-main"
                />
                <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-1">
                  <button 
                    onClick={() => setShowPassword(!showPassword)}
                    className="p-2 text-muted hover:text-primary transition-colors"
                    title={showPassword ? "Hide Password" : "Show Password"}
                  >
                    {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                  </button>
                  <button 
                    onClick={handleGenerate}
                    className="p-2 text-muted hover:text-primary transition-colors"
                    title="Regenerate"
                  >
                    <RefreshCw size={20} />
                  </button>
                  <button 
                    onClick={() => copyToClipboard(password)}
                    className="p-3 bg-primary text-white rounded-xl hover:bg-indigo-600 transition-all shadow-lg shadow-primary/20 active:scale-95"
                    title="Copy to Clipboard"
                  >
                    <Copy size={20} />
                  </button>
                </div>
              </div>

              {/* Strength Meter */}
              <div className="space-y-2">
                <div className="flex justify-between items-end">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-semibold uppercase tracking-wider text-muted">Strength:</span>
                    <span className={cn(
                      "text-sm font-bold",
                      strength.score <= 1 ? "text-red-500" : strength.score === 2 ? "text-yellow-500" : "text-emerald-500"
                    )}>
                      {strength.label}
                    </span>
                  </div>
                  <div className="text-xs text-muted font-mono">
                    {entropy} bits entropy
                  </div>
                </div>
                <div className="h-2 w-full bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden flex gap-1">
                  {[0, 1, 2, 3].map((i) => (
                    <div 
                      key={i}
                      className={cn(
                        "h-full flex-1 transition-all duration-500",
                        i <= strength.score - 1 ? getStrengthColor(strength.score) : "bg-transparent"
                      )}
                    />
                  ))}
                </div>
              </div>

              {/* Warnings */}
              <AnimatePresence>
                {isBreached && (
                  <motion.div 
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl p-3 flex items-center gap-3 text-red-600 dark:text-red-400 text-sm"
                  >
                    <ShieldAlert size={18} />
                    <p>⚠️ This password may be unsafe or commonly used.</p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Tabs & Controls */}
            <div className="space-y-6">
              <div className="flex p-1 bg-gray-100 dark:bg-gray-800 rounded-xl">
                <button
                  onClick={() => setActiveTab('password')}
                  className={cn(
                    "flex-1 py-2 rounded-lg text-sm font-medium transition-all",
                    activeTab === 'password' ? "bg-white dark:bg-gray-700 shadow-sm text-primary" : "text-muted hover:text-main"
                  )}
                >
                  Password
                </button>
                <button
                  onClick={() => setActiveTab('passphrase')}
                  className={cn(
                    "flex-1 py-2 rounded-lg text-sm font-medium transition-all",
                    activeTab === 'passphrase' ? "bg-white dark:bg-gray-700 shadow-sm text-primary" : "text-muted hover:text-main"
                  )}
                >
                  Passphrase
                </button>
              </div>

              {activeTab === 'password' ? (
                <div className="space-y-6">
                  <div className="space-y-4">
                    <div className="flex justify-between items-center">
                      <label className="text-sm font-semibold text-muted">Length: <span className="text-main">{passOptions.length}</span></label>
                    </div>
                    <input
                      type="range"
                      min="4"
                      max="64"
                      value={passOptions.length}
                      onChange={(e) => setPassOptions({ ...passOptions, length: parseInt(e.target.value) })}
                      className="w-full h-2 bg-gray-200 dark:bg-gray-700 rounded-lg appearance-none cursor-pointer accent-primary"
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {[
                      { id: 'uppercase', label: 'Uppercase (A-Z)', checked: passOptions.uppercase },
                      { id: 'lowercase', label: 'Lowercase (a-z)', checked: passOptions.lowercase },
                      { id: 'numbers', label: 'Numbers (0-9)', checked: passOptions.numbers },
                      { id: 'symbols', label: 'Symbols (!@#$)', checked: passOptions.symbols },
                      { id: 'avoidSimilar', label: 'Avoid Similar (O,0,l,1)', checked: passOptions.avoidSimilar },
                    ].map((opt) => (
                      <label key={opt.id} className="flex items-center gap-3 cursor-pointer group">
                        <div className="relative flex items-center">
                          <input
                            type="checkbox"
                            checked={opt.checked}
                            onChange={() => setPassOptions({ ...passOptions, [opt.id]: !opt.checked } as any)}
                            className="peer sr-only"
                          />
                          <div className="w-5 h-5 border-2 border-border-color rounded-md peer-checked:bg-primary peer-checked:border-primary transition-all" />
                          <Check className="absolute text-white scale-0 peer-checked:scale-75 transition-transform" size={20} />
                        </div>
                        <span className="text-sm font-medium text-muted group-hover:text-main transition-colors">{opt.label}</span>
                      </label>
                    ))}
                  </div>

                  <div className="space-y-2">
                    <label className="text-xs font-bold uppercase tracking-widest text-muted">Exclude Characters</label>
                    <input
                      type="text"
                      placeholder="e.g. abc!@#"
                      value={passOptions.excludeChars}
                      onChange={(e) => setPassOptions({ ...passOptions, excludeChars: e.target.value })}
                      className="w-full bg-transparent border-b border-border-color py-2 text-sm focus:outline-none focus:border-primary transition-colors text-main"
                    />
                  </div>
                </div>
              ) : (
                <div className="space-y-6">
                  <div className="space-y-4">
                    <div className="flex justify-between items-center">
                      <label className="text-sm font-semibold text-muted">Words: <span className="text-main">{phraseOptions.wordCount}</span></label>
                    </div>
                    <input
                      type="range"
                      min="3"
                      max="8"
                      value={phraseOptions.wordCount}
                      onChange={(e) => setPhraseOptions({ ...phraseOptions, wordCount: parseInt(e.target.value) })}
                      className="w-full h-2 bg-gray-200 dark:bg-gray-700 rounded-lg appearance-none cursor-pointer accent-primary"
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label className="text-xs font-bold uppercase tracking-widest text-muted">Separator</label>
                      <div className="flex gap-2">
                        {['-', '.', '_', '!', '@'].map(sep => (
                          <button
                            key={sep}
                            onClick={() => setPhraseOptions({ ...phraseOptions, separator: sep })}
                            className={cn(
                              "w-10 h-10 rounded-lg border-2 transition-all font-mono",
                              phraseOptions.separator === sep ? "border-primary bg-primary/10 text-primary" : "border-border-color hover:border-primary/50 text-main"
                            )}
                          >
                            {sep}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="space-y-2">
                      <label className="text-xs font-bold uppercase tracking-widest text-muted">Capitalization</label>
                      <select
                        value={phraseOptions.capitalization}
                        onChange={(e) => setPhraseOptions({ ...phraseOptions, capitalization: e.target.value as any })}
                        className="w-full bg-transparent border-b border-border-color py-2 text-sm focus:outline-none focus:border-primary transition-colors text-main"
                      >
                        <option value="lowercase">lowercase</option>
                        <option value="capitalize">Capitalize</option>
                        <option value="uppercase">UPPERCASE</option>
                      </select>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Smart Presets */}
          <div className="glass-card rounded-3xl p-6">
            <h3 className="text-sm font-bold uppercase tracking-widest text-muted mb-6 flex items-center gap-2">
              <Zap size={16} className="text-yellow-500" />
              Smart Presets
            </h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {presets.map((preset) => (
                <button
                  key={preset.name}
                  onClick={() => applyPreset(preset.options)}
                  className="flex flex-col items-center gap-3 p-4 rounded-2xl border border-border-color hover:border-primary hover:bg-primary/5 transition-all group"
                >
                  <div className="w-10 h-10 rounded-xl bg-gray-100 dark:bg-gray-800 flex items-center justify-center text-muted group-hover:text-primary transition-colors">
                    <preset.icon size={20} />
                  </div>
                  <span className="text-xs font-bold text-muted group-hover:text-main">{preset.name}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-8">
          {/* Security Stats */}
          <div className="glass-card rounded-3xl p-6 space-y-6">
            <h3 className="text-sm font-bold uppercase tracking-widest text-muted flex items-center gap-2">
              <ShieldCheck size={16} className="text-emerald-500" />
              Security Analysis
            </h3>
            <div className="space-y-4">
              <div className="p-4 rounded-2xl bg-gray-50 dark:bg-gray-900/50 space-y-1 text-main">
                <span className="text-[10px] font-bold uppercase text-muted">Online Attack Time</span>
                <p className="text-lg font-bold">{strength.crackTimes.online}</p>
              </div>
              <div className="p-4 rounded-2xl bg-gray-50 dark:bg-gray-900/50 space-y-1 text-main">
                <span className="text-[10px] font-bold uppercase text-muted">Offline Attack Time</span>
                <p className="text-lg font-bold">{strength.crackTimes.offline}</p>
              </div>
            </div>
          </div>

          {/* History */}
          <div className="glass-card rounded-3xl p-6 space-y-6">
            <h3 className="text-sm font-bold uppercase tracking-widest text-muted flex items-center gap-2">
              <HistoryIcon size={16} className="text-primary" />
              Recent History
            </h3>
            <div className="space-y-3">
              {history.length > 0 ? (
                history.map((h, i) => (
                  <div key={i} className="flex items-center justify-between p-3 rounded-xl bg-gray-50 dark:bg-gray-900/50 group text-main">
                    <span className="text-xs font-mono truncate max-w-[150px]">{h}</span>
                    <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button 
                        onClick={() => copyToClipboard(h)}
                        className="p-1.5 hover:text-primary transition-colors"
                      >
                        <Copy size={14} />
                      </button>
                      <button 
                        onClick={() => setPassword(h)}
                        className="p-1.5 hover:text-primary transition-colors"
                      >
                        <RefreshCw size={14} />
                      </button>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-xs text-muted italic">No history yet</p>
              )}
            </div>
          </div>

          {/* Tips */}
          <div className="glass-card rounded-3xl p-6 space-y-6">
            <h3 className="text-sm font-bold uppercase tracking-widest text-muted flex items-center gap-2">
              <Info size={16} className="text-blue-500" />
              Security Tips
            </h3>
            <ul className="space-y-4">
              {[
                "Use at least 16 characters for critical accounts.",
                "Passphrases are easier to remember but harder to crack.",
                "Never reuse passwords across different sites.",
                "Use a password manager to store your generated keys."
              ].map((tip, i) => (
                <li key={i} className="flex gap-3 text-xs leading-relaxed text-muted">
                  <span className="text-primary font-bold">•</span>
                  {tip}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </main>

      <footer className="mt-20 text-center space-y-4">
        <div className="flex items-center justify-center gap-6">
          <a href="#" className="text-xs font-bold uppercase tracking-widest text-muted hover:text-primary transition-colors">Privacy Policy</a>
          <a href="#" className="text-xs font-bold uppercase tracking-widest text-muted hover:text-primary transition-colors">Terms of Service</a>
          <a href="#" className="text-xs font-bold uppercase tracking-widest text-muted hover:text-primary transition-colors">Contact</a>
        </div>
        <p className="text-xs text-muted">© 2026 SecurePass. Built for privacy and security.</p>
      </footer>

      <AnimatePresence>
        {toast && <Toast message={toast} onClose={() => setToast(null)} />}
      </AnimatePresence>
    </div>
  );
}
