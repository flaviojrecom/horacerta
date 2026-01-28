import React, { useEffect, useRef } from 'react';
import { X, Settings, Music, Play, Square, Info, Palette } from 'lucide-react';
import { AVAILABLE_TONES, Tone, THEMES } from '../types';
import { Button, Card, Label } from './ui/Primitives';
import { cn } from '../lib/utils';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultTone: string;
  onSetDefaultTone: (toneId: string) => void;
  onPreviewTone: (tone: Tone) => void;
  isPreviewing: string | null;
  onStopPreview: () => void;
  themeColor: string;
  onSetTheme: (color: string) => void;
}

const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  onClose,
  defaultTone,
  onSetDefaultTone,
  onPreviewTone,
  isPreviewing,
  onStopPreview,
  themeColor,
  onSetTheme
}) => {
  const wasOpen = useRef(isOpen);

  useEffect(() => {
    if (wasOpen.current && !isOpen) {
      onStopPreview();
    }
    wasOpen.current = isOpen;
  }, [isOpen, onStopPreview]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-background/90 backdrop-blur-md animate-in fade-in" onClick={onClose} />
      <div className="relative bg-card border border-border rounded-[2.5rem] w-full max-w-lg overflow-hidden shadow-2xl animate-in fade-in zoom-in duration-300">
        <div className="p-8 border-b border-border flex justify-between items-center bg-card/50">
          <h2 className="text-2xl font-black flex items-center gap-3 text-foreground">
            <Settings className="text-primary" size={24} />
            Configurações
          </h2>
          <Button variant="ghost" size="icon" onClick={onClose} className="rounded-full h-10 w-10">
            <X size={22} />
          </Button>
        </div>

        <div className="p-8 space-y-8 max-h-[60vh] overflow-y-auto no-scrollbar">
          {/* Theme Section */}
          <section className="space-y-4">
            <div className="flex items-center gap-2">
              <Palette className="text-primary" size={18} />
              <h3 className="text-sm font-bold text-foreground uppercase tracking-wider">Aparência do Tema</h3>
            </div>
            <div className="flex flex-wrap gap-3 p-4 bg-muted/20 rounded-2xl border border-border/50">
              {THEMES.map((t) => (
                <button
                  key={t.id}
                  onClick={() => onSetTheme(t.color)}
                  className={cn(
                    "w-11 h-11 rounded-full transition-all relative",
                    themeColor === t.color 
                      ? "ring-4 ring-primary/30 scale-110 shadow-lg" 
                      : "hover:scale-105 opacity-80 hover:opacity-100"
                  )}
                  style={{ backgroundColor: t.hex }}
                  title={t.id}
                >
                  {themeColor === t.color && (
                    <div className="absolute inset-0 flex items-center justify-center">
                      <div className="w-2 h-2 bg-white rounded-full" />
                    </div>
                  )}
                </button>
              ))}
            </div>
          </section>

          {/* Tones Section */}
          <section className="space-y-4">
            <div className="flex items-center gap-2">
              <Music className="text-primary" size={18} />
              <h3 className="text-sm font-bold text-foreground uppercase tracking-wider">Tom de Alarme Padrão</h3>
            </div>
            
            <div className="grid grid-cols-2 gap-3">
              {AVAILABLE_TONES.map((tone) => (
                <div 
                  key={tone.id}
                  className={cn(
                    "flex items-center gap-2 p-2 px-3 rounded-xl border transition-all",
                    defaultTone === tone.id 
                      ? "bg-primary/5 border-primary shadow-sm" 
                      : "bg-muted/10 border-border"
                  )}
                >
                  <button onClick={() => onSetDefaultTone(tone.id)} className="flex-1 text-left min-w-0">
                    <span className={cn(
                      "font-bold text-xs truncate block",
                      defaultTone === tone.id ? "text-primary" : "text-muted-foreground"
                    )}>
                      {tone.name}
                    </span>
                  </button>
                  <Button
                    variant={isPreviewing === tone.id ? 'primary' : 'ghost'}
                    size="icon"
                    onClick={() => isPreviewing === tone.id ? onStopPreview() : onPreviewTone(tone)}
                    className="h-8 w-8 shrink-0"
                  >
                    {isPreviewing === tone.id ? <Square size={12} className="fill-current" /> : <Play size={12} className="fill-current" />}
                  </Button>
                </div>
              ))}
            </div>
          </section>

          {/* Info Section */}
          <section className="p-5 bg-primary/5 rounded-2xl border border-primary/10">
            <div className="flex gap-4 items-start">
              <div className="p-2 bg-primary/10 rounded-lg text-primary">
                <Info size={18} />
              </div>
              <div>
                <h4 className="font-bold text-foreground text-sm mb-1">Notas importantes</h4>
                <p className="text-[10px] text-muted-foreground leading-relaxed uppercase font-bold tracking-wider">
                  Os sons são gerados localmente pelo navegador. Garanta que a aba não seja suspensa pelo sistema para funcionamento em background.
                </p>
              </div>
            </div>
          </section>
        </div>

        <div className="p-8 bg-card/50">
          <Button 
            size="lg"
            onClick={onClose}
            className="w-full h-14 rounded-2xl text-lg font-black tracking-tight"
          >
            CONCLUÍDO
          </Button>
        </div>
      </div>
    </div>
  );
};

export default SettingsModal;