import { Camera, Trash2 } from 'lucide-react';
import { useRef } from 'react';
import { ProfileAvatar } from '../../../../../../components/ProfileAvatar';
import type { AvatarPickerProps } from '../../../types';
import { t } from '../../../../../../i18n/index.ts';

export function AvatarPicker({ avatarUrl, name, onRemove, onSelect }: AvatarPickerProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  return (
    <div className="flex items-center gap-5">
      <ProfileAvatar avatarUrl={avatarUrl} name={name} size="lg" />
      <div className="flex flex-col items-start gap-2">
        <input
          ref={inputRef}
          type="file"
          accept="image/png,image/jpeg,image/webp"
          className="hidden"
          onChange={(event) => {
            const file = event.target.files?.[0];
            if (file) onSelect(file);
            event.target.value = '';
          }}
        />
        <button type="button" onClick={() => inputRef.current?.click()} className="flex h-9 items-center gap-2 rounded-lg border border-noir-gold/35 bg-noir-gold/10 px-3 font-mono text-[10px] font-bold uppercase tracking-[0.12em] text-noir-champagne transition hover:bg-noir-gold/20">
          <Camera size={14} /> {avatarUrl ? t("social.trocarFoto") : t("social.adicionarFoto")}
        </button>
        {avatarUrl && (
          <button type="button" onClick={onRemove} className="flex items-center gap-2 font-mono text-[10px] font-bold uppercase tracking-[0.12em] text-neutral-500 transition hover:text-red-300">
            <Trash2 size={13} /> {t("social.removePhoto")}
          </button>
        )}
      </div>
    </div>
  );
}
