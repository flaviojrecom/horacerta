import React from 'react';
import { Alarm, AVAILABLE_TONES, Tone } from '../types';
import { Trash2, BellRing, Play, Square, Settings } from 'lucide-react';
import { Switch, Card, Button } from './ui/Primitives';
import { cn } from '../lib/utils';

interface AlarmCardProps {
  alarm: Alarm;
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
  onToggleDay: (id: string, day: number) => void;
  onPreviewTone: (tone: Tone) => void;
  isPreviewing: string | null;
  onStopPreview: () => void;
  onEdit: () => void;
}

const DAYS_INITIALS = ['D', 'S', 'T', 'Q', 'Q', 'S', 'S'];

const AlarmCard: React.FC<AlarmCardProps> = ({ 
  alarm, 
  onToggle, 
  onDelete, 
  onToggleDay,
  onPreviewTone,
  isPreviewing,
  onStopPreview,
  onEdit
}) => {
  const toneData = AVAILABLE_TONES.find(t => t.id === alarm.tone) || AVAILABLE_TONES[0];
  const isThisToneRinging = isPreviewing === `${alarm.id}-preview`;

  const handlePreview = () => {
    if (isThisToneRinging) {
      onStopPreview();
    } else {
      onPreviewTone({ ...toneData, id: `${alarm.id}-preview` });
    }
  };

  return (
    <Card className={cn(
      "relative group transition-all duration-300 border",
      alarm.isActive 
        ? "border-primary/20 bg-primary/5 shadow-lg shadow-primary/5" 
        : "border-border/50 bg-card opacity-60 grayscale-[0.5]"
    )}>
      <div className="p-6">
        <div className="flex justify-between items-start mb-4">
          <div className="space-y-1">
            <h3 className="text-xs font-bold text-muted-foreground uppercase tracking-widest truncate max-w-[140px]">
              {alarm.label || 'Sem nome'}
            </h3>
            <div className="flex items-baseline gap-1">
              <span className="text-5xl font-black text-foreground tracking-tighter leading-none">
                {alarm.time}
              </span>
            </div>
          </div>
          
          <div className="flex items-center gap-3">
            {alarm.isActive && (
              <div className="w-2 h-2 rounded-full bg-primary animate-ping" />
            )}
            <Switch 
              checked={alarm.isActive} 
              onCheckedChange={() => onToggle(alarm.id)} 
            />
          </div>
        </div>

        <div className="flex gap-1.5 mb-6">
          {DAYS_INITIALS.map((dayLabel, index) => {
            const isSelected = alarm.days.includes(index);
            return (
              <button
                key={index}
                onClick={() => onToggleDay(alarm.id, index)}
                className={cn(
                  "w-8 h-8 rounded-full text-[11px] font-bold transition-all border",
                  isSelected 
                    ? "bg-primary border-transparent text-primary-foreground" 
                    : "bg-transparent border-border text-muted-foreground hover:border-foreground/30 hover:text-foreground"
                )}
              >
                {dayLabel}
              </button>
            );
          })}
        </div>

        <div className="flex items-center justify-between pt-4 border-t border-border/40">
          <Button 
            variant={isThisToneRinging ? 'primary' : 'outline'}
            size="sm"
            onClick={handlePreview}
            className="rounded-full h-8 text-[10px] uppercase font-bold tracking-wider"
          >
            {isThisToneRinging ? (
              <><Square size={10} className="mr-1.5 fill-current" /> Parar</>
            ) : (
              <><Play size={10} className="mr-1.5 fill-current" /> {toneData.name}</>
            )}
          </Button>

          <div className="flex items-center gap-1">
            <Button variant="ghost" size="icon" onClick={onEdit} className="text-muted-foreground h-8 w-8">
              <Settings size={16} />
            </Button>
            <Button variant="ghost" size="icon" onClick={() => onDelete(alarm.id)} className="text-muted-foreground hover:text-destructive h-8 w-8">
              <Trash2 size={16} />
            </Button>
          </div>
        </div>
      </div>
    </Card>
  );
};

export default AlarmCard;