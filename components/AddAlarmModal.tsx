import React, { useState, useEffect, useRef } from 'react';
import { X, Clock, Tag, Music, CalendarDays, Play, Square, ChevronUp, ChevronDown } from 'lucide-react';
import { AVAILABLE_TONES, Tone, Alarm } from '../types';
import { Button, Input, Label } from './ui/Primitives';
import { cn } from '../lib/utils';

interface AddAlarmModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (time: string, label: string, days: number[], tone: string, id?: string) => void;
  defaultTone: string;
  onPreviewTone: (tone: Tone) => void;
  isPreviewing: string | null;
  onStopPreview: () => void;
  alarmToEdit?: Alarm | null;
}

const DAYS_INITIALS = ['D', 'S', 'T', 'Q', 'Q', 'S', 'S'];

const AddAlarmModal: React.FC<AddAlarmModalProps> = ({ 
  isOpen, 
  onClose, 
  onSave, 
  defaultTone,
  onPreviewTone,
  isPreviewing,
  onStopPreview,
  alarmToEdit
}) => {
  const [hour, setHour] = useState(8);
  const [minute, setMinute] = useState(0);
  const [label, setLabel] = useState('');
  const [selectedDays, setSelectedDays] = useState<number[]>([]);
  const [selectedTone, setSelectedTone] = useState(defaultTone);
  const wasOpen = useRef(isOpen);

  useEffect(() => {
    if (wasOpen.current && !isOpen) {
      onStopPreview();
    }
    wasOpen.current = isOpen;
  }, [isOpen, onStopPreview]);

  useEffect(() => {
    if (isOpen) {
      if (alarmToEdit) {
        const [h, m] = alarmToEdit.time.split(':').map(Number);
        setHour(h);
        setMinute(m);
        setLabel(alarmToEdit.label);
        setSelectedDays(alarmToEdit.days);
        setSelectedTone(alarmToEdit.tone);
      } else {
        setHour(8);
        setMinute(0);
        setLabel('');
        setSelectedDays([]);
        setSelectedTone(defaultTone);
      }
    }
  }, [isOpen, alarmToEdit, defaultTone]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const timeString = `${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}`;
    onSave(timeString, label, selectedDays, selectedTone, alarmToEdit?.id);
  };

  const toggleDay = (day: number) => {
    setSelectedDays(prev => 
      prev.includes(day) ? prev.filter(d => d !== day) : [...prev, day].sort()
    );
  };

  const handleHourChange = (val: string) => {
    const clean = val.replace(/\D/g, '').slice(-2);
    const n = parseInt(clean, 10);
    if (!isNaN(n)) {
      if (n >= 0 && n <= 23) setHour(n);
    } else if (clean === '') {
      setHour(0);
    }
  };

  const handleMinuteChange = (val: string) => {
    const clean = val.replace(/\D/g, '').slice(-2);
    const n = parseInt(clean, 10);
    if (!isNaN(n)) {
      if (n >= 0 && n <= 59) setMinute(n);
    } else if (clean === '') {
      setMinute(0);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-background/80 backdrop-blur-sm animate-in fade-in" onClick={onClose} />
      <div className="relative bg-card border border-border rounded-[2rem] w-full max-w-md overflow-hidden shadow-2xl animate-in fade-in zoom-in duration-200">
        <div className="p-6 border-b border-border flex justify-between items-center bg-card/50 backdrop-blur-md sticky top-0 z-10">
          <h2 className="text-xl font-black flex items-center gap-2 text-foreground">
            <Clock className="text-primary" size={22} />
            {alarmToEdit ? 'Editar Alarme' : 'Novo Alarme'}
          </h2>
          <Button variant="ghost" size="icon" onClick={onClose} className="rounded-full">
            <X size={20} />
          </Button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6 max-h-[75vh] overflow-y-auto no-scrollbar">
          {/* Time Selection */}
          <div className="space-y-3">
            <Label className="flex items-center gap-2 justify-center">
              <Clock size={14} className="text-primary" /> Horário
            </Label>
            
            <div className="flex items-center justify-center gap-1.5 bg-muted/30 p-6 rounded-2xl border border-border/50">
              <div className="flex flex-col items-center gap-0.5">
                <Button type="button" variant="ghost" size="icon" onClick={() => setHour(prev => (prev + 1) % 24)} className="h-8 w-8 text-primary">
                  <ChevronUp size={20} />
                </Button>
                <input 
                  type="text"
                  inputMode="numeric"
                  value={hour.toString().padStart(2, '0')}
                  onChange={(e) => handleHourChange(e.target.value)}
                  onFocus={(e) => e.target.select()}
                  className="text-5xl font-black tracking-tighter tabular-nums text-foreground bg-transparent border-none outline-none w-16 text-center p-0 focus:ring-0 select-all"
                />
                <Button type="button" variant="ghost" size="icon" onClick={() => setHour(prev => (prev + 23) % 24)} className="h-8 w-8 text-primary">
                  <ChevronDown size={20} />
                </Button>
              </div>
              <div className="text-4xl font-black text-muted-foreground self-center pb-2">:</div>
              <div className="flex flex-col items-center gap-0.5">
                <Button type="button" variant="ghost" size="icon" onClick={() => setMinute(prev => (prev + 1) % 60)} className="h-8 w-8 text-primary">
                  <ChevronUp size={20} />
                </Button>
                <input 
                  type="text"
                  inputMode="numeric"
                  value={minute.toString().padStart(2, '0')}
                  onChange={(e) => handleMinuteChange(e.target.value)}
                  onFocus={(e) => e.target.select()}
                  className="text-5xl font-black tracking-tighter tabular-nums text-foreground bg-transparent border-none outline-none w-16 text-center p-0 focus:ring-0 select-all"
                />
                <Button type="button" variant="ghost" size="icon" onClick={() => setMinute(prev => (prev + 59) % 60)} className="h-8 w-8 text-primary">
                  <ChevronDown size={20} />
                </Button>
              </div>
            </div>
          </div>

          {/* Label Input */}
          <div className="space-y-2">
            <Label className="flex items-center gap-2">
              <Tag size={14} className="text-primary" /> Nome do Lembrete
            </Label>
            <Input 
              placeholder="Ex: Academia, Reunião..." 
              value={label} 
              onChange={(e) => setLabel(e.target.value)}
              className="rounded-xl border-border/50 focus:border-primary/50"
            />
          </div>

          {/* Day Selection */}
          <div className="space-y-3">
            <Label className="flex items-center gap-2">
              <CalendarDays size={14} className="text-primary" /> Repetir nos dias
            </Label>
            <div className="flex justify-between">
              {DAYS_INITIALS.map((day, idx) => (
                <button
                  key={idx} type="button" onClick={() => toggleDay(idx)}
                  className={cn(
                    "w-9 h-9 rounded-full font-bold text-[13px] transition-all border",
                    selectedDays.includes(idx)
                      ? "bg-primary border-transparent text-primary-foreground shadow-lg shadow-primary/20 scale-110"
                      : "bg-muted/50 border-border text-muted-foreground hover:border-foreground/30"
                  )}
                >
                  {day}
                </button>
              ))}
            </div>
          </div>

          {/* Tone Selection */}
          <div className="space-y-3">
            <Label className="flex items-center gap-2">
              <Music size={14} className="text-primary" /> Som do Alarme
            </Label>
            <div className="grid grid-cols-2 gap-2">
              {AVAILABLE_TONES.map((tone) => (
                <div key={tone.id} className="flex gap-1">
                  <button
                    type="button" onClick={() => setSelectedTone(tone.id)}
                    className={cn(
                      "flex-1 py-2 px-3 rounded-xl text-xs font-bold border transition-all text-left flex justify-between items-center group",
                      selectedTone === tone.id
                        ? "bg-primary/10 border-primary text-primary"
                        : "bg-muted/30 border-border text-muted-foreground hover:border-border/80"
                    )}
                  >
                    <span className="truncate">{tone.name}</span>
                    {selectedTone === tone.id && <div className="w-1.5 h-1.5 bg-primary rounded-full" />}
                  </button>
                  <Button
                    type="button" variant={isPreviewing === tone.id ? 'primary' : 'outline'}
                    size="icon"
                    onClick={() => isPreviewing === tone.id ? onStopPreview() : onPreviewTone(tone)}
                    className="h-10 w-10 shrink-0"
                  >
                    {isPreviewing === tone.id ? <Square size={14} className="fill-current" /> : <Play size={14} className="fill-current" />}
                  </Button>
                </div>
              ))}
            </div>
          </div>

          <Button type="submit" size="lg" className="w-full rounded-2xl h-14 shadow-xl">
            {alarmToEdit ? 'ATUALIZAR ALARME' : 'AGENDAR ALARME'}
          </Button>
        </form>
      </div>
    </div>
  );
};

export default AddAlarmModal;