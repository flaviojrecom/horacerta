import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Plus, Clock, BellRing, Settings } from 'lucide-react';
import Logo from './components/Logo';
import AlarmCard from './components/AlarmCard';
import AddAlarmModal from './components/AddAlarmModal';
import SettingsModal from './components/SettingsModal';
import { Alarm, AVAILABLE_TONES, Tone, THEMES } from './types';
import { Button } from './components/ui/Primitives';
import { cn } from './lib/utils';

const App: React.FC = () => {
  const [alarms, setAlarms] = useState<Alarm[]>(() => {
    const saved = localStorage.getItem('hora_certa_alarms_v2');
    return saved ? JSON.parse(saved) : [];
  });
  
  const [defaultTone, setDefaultTone] = useState<string>(() => {
    return localStorage.getItem('hora_certa_default_tone') || AVAILABLE_TONES[0].id;
  });

  const [themeColor, setThemeColor] = useState<string>(() => {
    return localStorage.getItem('hora_certa_theme') || 'amber';
  });

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingAlarm, setEditingAlarm] = useState<Alarm | null>(null);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [currentTime, setCurrentTime] = useState(new Date());
  const [ringingAlarm, setRingingAlarm] = useState<Alarm | null>(null);
  const [isPreviewing, setIsPreviewing] = useState<string | null>(null);

  const audioContextRef = useRef<AudioContext | null>(null);
  const soundIntervalRef = useRef<number | null>(null);

  // Apply theme via CSS variables
  useEffect(() => {
    const theme = THEMES.find(t => t.color === themeColor) || THEMES[0];
    document.documentElement.style.setProperty('--primary', theme.hex);
  }, [themeColor]);

  useEffect(() => {
    localStorage.setItem('hora_certa_alarms_v2', JSON.stringify(alarms));
  }, [alarms]);

  useEffect(() => {
    localStorage.setItem('hora_certa_default_tone', defaultTone);
  }, [defaultTone]);

  useEffect(() => {
    localStorage.setItem('hora_certa_theme', themeColor);
  }, [themeColor]);

  const stopTone = useCallback(() => {
    if (soundIntervalRef.current) {
      clearTimeout(soundIntervalRef.current);
      soundIntervalRef.current = null;
    }
    setIsPreviewing(null);
  }, []);

  const playTone = useCallback((tone: Tone, isPreview = false) => {
    stopTone();
    if (isPreview) setIsPreviewing(tone.id);

    if (!audioContextRef.current) {
      audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
    }
    const ctx = audioContextRef.current;
    
    if (ctx.state === 'suspended') {
      ctx.resume();
    }

    let patternIndex = 0;
    const playNext = () => {
      const duration = tone.pattern[patternIndex] / 1000;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      
      osc.type = 'square';
      osc.frequency.setValueAtTime(tone.frequency, ctx.currentTime);
      
      gain.gain.setValueAtTime(0.3, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + duration);
      
      osc.connect(gain);
      gain.connect(ctx.destination);
      
      osc.start();
      osc.stop(ctx.currentTime + duration);
      
      patternIndex = (patternIndex + 2) % tone.pattern.length;
      const silenceDuration = tone.pattern[patternIndex - 1] || 500;
      soundIntervalRef.current = window.setTimeout(playNext, duration * 1000 + silenceDuration);
    };

    playNext();
  }, [stopTone]);

  useEffect(() => {
    const timer = setInterval(() => {
      const now = new Date();
      setCurrentTime(now);
      
      const timeStr = now.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit', hour12: false });
      const currentDay = now.getDay();
      
      const triggered = alarms.find(a => {
        const isCorrectTime = a.isActive && a.time === timeStr && now.getSeconds() === 0;
        if (!isCorrectTime) return false;

        if (a.days.length > 0) {
          return a.days.includes(currentDay);
        }
        return true;
      });

      if (triggered && !ringingAlarm) {
        setRingingAlarm(triggered);
        const toneData = AVAILABLE_TONES.find(t => t.id === triggered.tone) || AVAILABLE_TONES[0];
        playTone(toneData);
        
        if (triggered.days.length === 0) {
          setAlarms(prev => prev.map(a => 
            a.id === triggered.id ? { ...a, isActive: false } : a
          ));
        }
      }
    }, 1000);
    return () => clearInterval(timer);
  }, [alarms, ringingAlarm, playTone]);

  const handleSaveAlarm = (time: string, label: string, days: number[], tone: string, id?: string) => {
    if (id) {
      setAlarms(prev => prev.map(a => a.id === id ? { ...a, time, label, days, tone } : a));
    } else {
      const newAlarm: Alarm = {
        id: crypto.randomUUID(),
        time, label, days, tone,
        isActive: true,
        createdAt: Date.now()
      };
      setAlarms(prev => [newAlarm, ...prev]);
    }
    setEditingAlarm(null);
    setIsModalOpen(false);
  };

  const handleEditClick = (alarm: Alarm) => {
    setEditingAlarm(alarm);
    setIsModalOpen(true);
  };

  const toggleAlarm = (id: string) => {
    setAlarms(prev => prev.map(a => a.id === id ? { ...a, isActive: !a.isActive } : a));
  };

  const deleteAlarm = (id: string) => {
    setAlarms(prev => prev.filter(a => a.id !== id));
  };

  const toggleDayOnCard = (id: string, day: number) => {
    setAlarms(prev => prev.map(a => {
      if (a.id === id) {
        const newDays = a.days.includes(day) ? a.days.filter(d => d !== day) : [...a.days, day].sort();
        return { ...a, days: newDays };
      }
      return a;
    }));
  };

  const stopAlarm = () => {
    stopTone();
    setRingingAlarm(null);
  };

  return (
    <div className="min-h-screen flex flex-col bg-background selection:bg-primary/20 overflow-x-hidden">
      {/* Dynamic Background Effects */}
      <div className="fixed inset-0 pointer-events-none -z-10 overflow-hidden">
        <div className="absolute top-0 inset-x-0 h-[500px] bg-gradient-to-b from-primary/10 to-transparent blur-[120px]" />
        <div className="absolute -top-24 -right-24 w-96 h-96 bg-primary/10 rounded-full blur-[100px] animate-pulse" />
      </div>

      {/* Header */}
      <header className="sticky top-0 z-40 bg-background/80 backdrop-blur-xl border-b border-border/50 px-4 sm:px-6 py-4">
        <div className="max-w-6xl mx-auto flex justify-between items-center">
          <Logo />
          <div className="flex items-center gap-3 sm:gap-5">
            <div className="flex items-center gap-2 sm:gap-2.5">
              {/* Day Number - Size adjusted to align with stack height */}
              <span className="text-2xl sm:text-3xl font-black text-primary leading-none tabular-nums">
                {currentTime.getDate()}
              </span>
              <div className="flex flex-col items-start justify-center leading-none">
                <span className="text-[9px] sm:text-[10px] font-black text-primary uppercase tracking-widest mb-0.5">
                  {currentTime.toLocaleDateString('pt-BR', { month: 'long' })}
                </span>
                <span className="text-[8px] sm:text-[9px] font-normal text-primary uppercase opacity-90">
                  {currentTime.toLocaleDateString('pt-BR', { weekday: 'long' })}
                </span>
              </div>
            </div>
            
            {/* Time - Size adjusted to align with stack height */}
            <p className="text-2xl sm:text-3xl font-black text-white tracking-tighter tabular-nums leading-none ml-1 sm:ml-2">
              {currentTime.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
            </p>

            <Button 
              variant="ghost"
              size="icon"
              onClick={() => setIsSettingsOpen(true)}
              className="rounded-xl h-9 w-9 sm:h-10 sm:w-10 hover:bg-white/10 text-white shrink-0"
            >
              <Settings className="size-5 sm:size-6" />
            </Button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto w-full px-4 sm:px-6 py-8 sm:py-12 flex-grow flex flex-col">
        {alarms.length === 0 ? (
          <div className="flex-grow flex flex-col items-center justify-center py-12 sm:py-24 text-center">
            <div className="w-24 h-24 sm:w-32 sm:h-32 bg-muted/20 rounded-full flex items-center justify-center mb-8 border border-border/50 relative">
               <Clock className="text-muted-foreground sm:size-14" size={40} />
               <div className="absolute inset-0 border-2 border-primary/30 rounded-full animate-ping" />
            </div>
            <h2 className="text-3xl sm:text-4xl font-black text-foreground mb-4 tracking-tight">Sua rotina começa aqui</h2>
            <p className="text-muted-foreground max-w-sm sm:max-w-md mx-auto mb-10 sm:mb-12 leading-relaxed text-base sm:text-lg">
              Crie alarmes personalizados com tons puros e repetições inteligentes para nunca mais perder um compromisso.
            </p>
            <Button 
              size="lg"
              onClick={() => { setEditingAlarm(null); setIsModalOpen(true); }}
              className="h-12 sm:h-14 px-6 sm:px-8 rounded-full shadow-xl shadow-primary/20 w-fit text-sm font-bold"
            >
              CRIAR MEU PRIMEIRO ALARME
              <Plus size={18} className="ml-2 sm:ml-3" strokeWidth={3} />
            </Button>
          </div>
        ) : (
          <div className="flex-grow">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
              {alarms.map(alarm => (
                <AlarmCard 
                  key={alarm.id} alarm={alarm} onToggle={toggleAlarm} onDelete={deleteAlarm} onToggleDay={toggleDayOnCard}
                  onPreviewTone={(tone) => playTone(tone, true)} isPreviewing={isPreviewing} onStopPreview={stopTone} 
                  onEdit={() => handleEditClick(alarm)}
                />
              ))}
              
              {/* Desktop Shortcut Button */}
              <button 
                onClick={() => { setEditingAlarm(null); setIsModalOpen(true); }}
                className="hidden sm:flex flex-col items-center justify-center gap-5 p-10 rounded-[2.5rem] border border-dashed border-border hover:border-primary/50 hover:bg-primary/5 transition-all group min-h-[220px]"
              >
                <div className="p-4 sm:p-5 bg-muted rounded-full group-hover:bg-primary group-hover:text-primary-foreground transition-all duration-300 shadow-sm">
                  <Plus size={28} className="sm:size-9" strokeWidth={2.5} />
                </div>
                <span className="font-black text-muted-foreground group-hover:text-primary tracking-[0.15em] uppercase text-[10px] sm:text-xs">Agendar mais um</span>
              </button>
            </div>
            
            {/* Primary Action Button - Always visible before footer */}
            <div className="flex justify-center mt-12 sm:mt-16 mb-4">
              <Button 
                size="lg"
                onClick={() => { setEditingAlarm(null); setIsModalOpen(true); }}
                className="h-14 sm:h-16 px-8 sm:px-10 rounded-full shadow-2xl shadow-primary/40 text-base sm:text-lg font-black tracking-tight w-fit"
              >
                <Plus size={20} className="mr-2 sm:mr-3" strokeWidth={3} />
                ADICIONAR NOVO
              </Button>
            </div>
          </div>
        )}
      </main>

      {/* Ringing Overlay */}
      {ringingAlarm && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6 bg-background/95 backdrop-blur-2xl animate-in fade-in duration-700">
          <div className="text-center w-full max-w-lg">
            <div className="relative mb-12 sm:mb-16">
               <div className="absolute inset-0 bg-primary blur-[100px] opacity-20 animate-pulse" />
               <div className="w-36 h-36 sm:w-48 sm:h-48 bg-primary rounded-full flex items-center justify-center mx-auto relative z-10 shadow-2xl animate-bounce">
                  <BellRing className="text-primary-foreground sm:size-24" size={64} strokeWidth={2.5} />
               </div>
            </div>
            <p className="text-primary font-black text-[10px] sm:text-sm tracking-[0.4em] uppercase mb-4 sm:mb-6 opacity-80">Alarme Tocando agora!</p>
            <h1 className="text-7xl sm:text-9xl font-black text-foreground mb-4 tracking-tighter tabular-nums">{ringingAlarm.time}</h1>
            <p className="text-xl sm:text-3xl font-bold text-muted-foreground mb-12 sm:mb-16 uppercase tracking-[0.2em] px-4 truncate">
              {ringingAlarm.label || 'HORA CERTA'}
            </p>
            <div className="max-w-xs mx-auto">
              <Button 
                onClick={stopAlarm} 
                size="lg"
                className="w-full h-20 sm:h-24 rounded-[1.5rem] sm:rounded-[2rem] text-2xl sm:text-3xl font-black shadow-2xl shadow-primary/40"
              >
                DESLIGAR
              </Button>
            </div>
          </div>
        </div>
      )}

      <AddAlarmModal 
        isOpen={isModalOpen} onClose={() => { setIsModalOpen(false); setEditingAlarm(null); }} onSave={handleSaveAlarm} defaultTone={defaultTone}
        onPreviewTone={(tone) => playTone(tone, true)} isPreviewing={isPreviewing} onStopPreview={stopTone}
        alarmToEdit={editingAlarm}
      />

      <SettingsModal 
        isOpen={isSettingsOpen} onClose={() => setIsSettingsOpen(false)} defaultTone={defaultTone} onSetDefaultTone={setDefaultTone}
        onPreviewTone={(tone) => playTone(tone, true)} isPreviewing={isPreviewing} onStopPreview={stopTone}
        themeColor={themeColor} onSetTheme={setThemeColor}
      />

      <footer className="w-full py-4 sm:py-6 bg-card/20 border-t border-border/20 mt-auto">
        <div className="max-w-6xl mx-auto px-4 flex items-center justify-center gap-1.5 text-muted-foreground">
          <Clock size={10} className="text-primary shrink-0" /> 
          <p className="text-[7px] sm:text-[8px] font-medium uppercase tracking-[0.1em] text-center opacity-60">
            Hora Certa: Otimizando o seu tempo com elegância e precisão.
          </p>
        </div>
      </footer>
    </div>
  );
};

export default App;