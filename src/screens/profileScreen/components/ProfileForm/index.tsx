import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect, useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { setMyProfile } from '../../../../hooks/useMyProfile';
import { updateProfileSchema, type UpdateProfileDTO, type UpdateProfileInput } from '../../../../schemas/profile';
import { updateCustomCategoriesVisibility } from '../../../../services/customLibraryService';
import { removeAvatarsExcept, saveMyProfile, uploadAvatar } from '../../../../services/profileService';
import type { CustomLibraryCategory } from '../../../../types/customLibrary';
import { resizeImageToSquare } from '../../../../utils/image';
import { useCustomCategories } from '../../../initialScreen/hooks/useCustomCategories';
import { HorizonCheckbox } from '../../../../components/HorizonCheckbox';
import { useUsernameAvailability } from '../../hooks/useUsernameAvailability';
import type { ProfileFormProps } from '../types';
import { AvatarPicker } from './components/AvatarPicker';
import { ProfileField } from './components/ProfileField';
import { PublicListsPicker } from './components/PublicListsPicker';
import { UsernameStatus } from './components/UsernameStatus';
import { t } from '../../../../i18n/index.ts';

const INPUT_CLASS = 'h-11 rounded-lg border border-white/10 bg-[#101012] px-4 text-sm outline-none focus:border-noir-gold';

export function ProfileForm({ initialDisplayName = '', onCancel, onSaved, profile, submitLabel }: ProfileFormProps) {
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const [isAvatarRemoved, setIsAvatarRemoved] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [listVisibility, setListVisibility] = useState<Record<string, boolean>>({});
  const customCategories = useCustomCategories();
  const { control, formState: { errors, isSubmitting }, handleSubmit, register } = useForm<UpdateProfileInput, unknown, UpdateProfileDTO>({
    resolver: zodResolver(updateProfileSchema),
    defaultValues: {
      bio: profile?.bio ?? '',
      displayName: profile?.display_name ?? initialDisplayName,
      isPublic: profile?.is_public ?? true,
      username: profile?.username ?? '',
    },
  });
  const [username = '', displayName = '', bio = ''] = useWatch({ control, name: ['username', 'displayName', 'bio'] });
  const availability = useUsernameAvailability(username, profile?.username);
  const currentAvatar = avatarPreview ?? (isAvatarRemoved ? null : profile?.avatar_url ?? null);
  const isListPublic = (category: CustomLibraryCategory) => listVisibility[category.id] ?? Boolean(category.is_public);

  useEffect(() => () => {
    if (avatarPreview) URL.revokeObjectURL(avatarPreview);
  }, [avatarPreview]);

  const onSubmit = handleSubmit(async (values) => {
    if (availability === 'taken' || availability === 'checking') {
      setErrorMessage(availability === 'taken' ? t("social.esseJaEstaEmUso2") : t("social.aguardeAVerificacaoDo"));
      return;
    }

    setErrorMessage(null);

    try {
      const uploaded = avatarFile ? await uploadAvatar(await resizeImageToSquare(avatarFile)) : null;
      const avatarUrl = uploaded ? uploaded.url : isAvatarRemoved ? null : undefined;
      const savedProfile = await saveMyProfile({ ...values, avatarUrl });
      await updateCustomCategoriesVisibility(
        customCategories.categories
          .filter((category) => isListPublic(category) !== Boolean(category.is_public))
          .map((category) => ({ id: category.id, isPublic: isListPublic(category) })),
      );

      if (uploaded || isAvatarRemoved) {
        void removeAvatarsExcept(uploaded?.path ?? null).catch((error) => console.warn('Não foi possível limpar fotos antigas.', error));
      }

      setMyProfile(savedProfile);
      onSaved(savedProfile);
    } catch (saveError) {
      setErrorMessage(saveError instanceof Error ? saveError.message : t("social.naoFoiPossivelSalvarO"));
    }
  });

  return (
    <form onSubmit={(event) => void onSubmit(event)} className="flex flex-col">
      <div className="grid gap-5 px-6 py-6 md:grid-cols-2">
        <div className="md:col-span-2">
          <AvatarPicker
            avatarUrl={currentAvatar}
            name={displayName || username || '?'}
            onRemove={() => {
              setAvatarFile(null);
              setAvatarPreview(null);
              setIsAvatarRemoved(true);
            }}
            onSelect={(file) => {
              setAvatarFile(file);
              setAvatarPreview(URL.createObjectURL(file));
              setIsAvatarRemoved(false);
            }}
          />
        </div>
        <ProfileField label={t("social.nomeDeUsuario")} error={errors.username?.message} hint={<UsernameStatus availability={availability} />}>
          <div className="relative">
            <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-sm text-neutral-600">@</span>
            <input {...register('username')} autoComplete="off" autoCapitalize="none" className={`${INPUT_CLASS} w-full pl-8`} />
          </div>
        </ProfileField>
        <ProfileField label={t("social.nomeDeExibicao")} error={errors.displayName?.message}>
          <input {...register('displayName')} autoComplete="name" className={INPUT_CLASS} />
        </ProfileField>
        <div className="md:col-span-2">
          <ProfileField label={t("social.bio")} error={errors.bio?.message} hint={`${bio.length}/160`}>
            <textarea {...register('bio')} rows={3} className="resize-none rounded-lg border border-white/10 bg-[#101012] px-4 py-3 text-sm outline-none focus:border-noir-gold" />
          </ProfileField>
        </div>
        <div className="md:col-span-2">
          <PublicListsPicker
            categories={customCategories.categories}
            isLoading={customCategories.isLoading}
            isSelected={isListPublic}
            onToggle={(category) => setListVisibility((current) => ({ ...current, [category.id]: !isListPublic(category) }))}
          />
        </div>
        <label className="flex items-start gap-3 md:col-span-2">
          <HorizonCheckbox {...register('isPublic')} className="mt-0.5" />
          <span>
            <span className="block text-sm font-semibold text-white">{t("social.bibliotecaPublica")}</span>
            <span className="block text-xs text-neutral-500">{t("social.qualquerPessoaDoHorizonPode")}</span>
          </span>
        </label>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4 border-t border-white/5 px-6 py-4">
        <p className="text-xs text-red-200" aria-live="polite">{errorMessage ?? ''}</p>
        <div className="flex items-center gap-3">
          {onCancel && <button type="button" onClick={onCancel} disabled={isSubmitting} className="px-3 font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-neutral-400 hover:text-white disabled:opacity-50">{t("social.cancelar")}</button>}
          <button
            type="submit"
            disabled={isSubmitting || availability === 'taken'}
            className="flex h-10 items-center justify-center rounded-lg bg-noir-gold px-5 font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-black transition hover:bg-noir-champagne disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isSubmitting ? t("social.salvando") : submitLabel}
          </button>
        </div>
      </div>
    </form>
  );
}
