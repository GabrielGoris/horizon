import { BookOpen, Film, Gamepad2, Tv } from "lucide-react";
import type { CreateMediaDTO } from "../../../schemas/media/dto/create-media.dto";
import type { MediaType } from "../../../types";
import { t } from "../../../i18n/index.ts";

export const typeOptions: Array<{
  type: MediaType;
  title: string;
  description: string;
  icon: typeof Gamepad2;
}> = [
  {
    type: "animes",
    title: "Anime",
    description: t("addMedia.estudioFormatoGeneroEPoster"),
    icon: Tv,
  },
  {
    type: "movies",
    title: t("addMedia.filmeSerie"),
    description: t("addMedia.diretorProdutoraGeneroEPoster"),
    icon: Film,
  },
  {
    type: "games",
    title: t("mediaType.game"),
    description: t("addMedia.estudioPlataformaGeneroECapa"),
    icon: Gamepad2,
  },
  {
    type: "books",
    title: t("mediaType.book"),
    description: t("addMedia.autorEditoraCategoriaECapa"),
    icon: BookOpen,
  },
];

export const fieldCopy = {
  animes: {
    title: t("addMedia.adicionarAnime"),
    nameLabel: t("addMedia.tituloDoAnime"),
    namePlaceholder: t("addMedia.exFrierenCowboyBebop"),
    creatorLabel: t("addMedia.estudio"),
    creatorPlaceholder: t("addMedia.exMadhouseMappa"),
    directorLabel: t("addMedia.diretorCriador"),
    directorPlaceholder: t("addMedia.exKeiichiroSaito"),
    metaLabel: t("addMedia.origemIdioma"),
    metaPlaceholder: t("addMedia.exJapaoJapones"),
    categoryPlaceholder: t("addMedia.exAventuraFantasia"),
    coverLabel: t("addMedia.urlDoPoster"),
    descriptionLabel: t("addMedia.sinopse"),
    descriptionPlaceholder: t("addMedia.sobreOQueEEste"),
    statusOptions: {
      queue: t("addMedia.naFilaQueroAssistir"),
      unplanned: t("addMedia.naoPlanejado"),
      in_progress: t("addMedia.assistindo"),
      incomplete: t("addMedia.incompleto"),
      dropped: t("addMedia.dropado"),
      complete: t("addMedia.finalizadoAssistido"),
      want_to_buy: t("addMedia.queroComprar"),
    },
  },
  games: {
    title: t("addMedia.adicionarJogo"),
    nameLabel: t("addMedia.tituloDoJogo"),
    namePlaceholder: t("addMedia.exEldenRing"),
    creatorLabel: t("addMedia.estudioDesenvolvedora"),
    creatorPlaceholder: t("addMedia.exFromsoftware"),
    metaLabel: t("addMedia.plataformaPrincipal"),
    metaPlaceholder: t("addMedia.exPs5PcSwitch"),
    categoryPlaceholder: t("addMedia.exRpgSoulslike"),
    coverLabel: t("addMedia.urlDaCapa"),
    descriptionLabel: t("addMedia.resumoObservacoes"),
    descriptionPlaceholder: t("addMedia.sobreOQueEEste2"),
    statusOptions: {
      queue: t("addMedia.naFilaQueroJogar"),
      unplanned: t("addMedia.naoPlanejado"),
      in_progress: t("addMedia.jogando"),
      incomplete: t("addMedia.incompleto"),
      dropped: t("addMedia.dropado"),
      complete: t("addMedia.finalizadoCompleto"),
      want_to_buy: t("addMedia.queroComprar"),
    },
  },
  movies: {
    title: t("addMedia.adicionarFilmeOuSerie"),
    nameLabel: t("addMedia.titulo"),
    namePlaceholder: t("addMedia.exDunaParteDoisBreaking"),
    creatorLabel: t("addMedia.estudioProdutora"),
    creatorPlaceholder: t("addMedia.exLegendaryPictures"),
    directorLabel: t("addMedia.diretorCriador"),
    directorPlaceholder: t("addMedia.exDenisVilleneuveVinceGilligan"),
    metaLabel: t("addMedia.origemIdioma"),
    metaPlaceholder: t("addMedia.exEstadosUnidosFranca"),
    categoryPlaceholder: t("addMedia.exFiccaoCientificaDrama"),
    coverLabel: t("addMedia.urlDoPoster2"),
    descriptionLabel: t("addMedia.sinopse"),
    descriptionPlaceholder: t("addMedia.sobreOQueEEsta"),
    statusOptions: {
      queue: t("addMedia.naFilaQueroVer"),
      unplanned: t("addMedia.naoPlanejado"),
      in_progress: t("addMedia.assistindo"),
      incomplete: t("addMedia.incompleto"),
      dropped: t("addMedia.dropado"),
      complete: t("addMedia.finalizadoVisto"),
      want_to_buy: t("addMedia.queroComprar"),
    },
  },
  books: {
    title: t("addMedia.adicionarLivro"),
    nameLabel: t("addMedia.tituloDoLivro"),
    namePlaceholder: t("addMedia.exONomeDoVento"),
    creatorLabel: t("addMedia.autor"),
    creatorPlaceholder: t("addMedia.exPatrickRothfuss"),
    metaLabel: t("addMedia.editora"),
    metaPlaceholder: t("addMedia.exArqueiro"),
    categoryPlaceholder: t("addMedia.exFantasiaRomance"),
    coverLabel: t("addMedia.urlDaCapa"),
    descriptionLabel: t("addMedia.sinopseComentario"),
    descriptionPlaceholder: t("addMedia.sobreOQueEEste3"),
    statusOptions: {
      queue: t("addMedia.naFilaQueroLer"),
      unplanned: t("addMedia.naoPlanejado"),
      in_progress: t("addMedia.lendo"),
      incomplete: t("addMedia.incompleto"),
      dropped: t("addMedia.dropado"),
      complete: t("addMedia.finalizadoLido"),
      want_to_buy: t("addMedia.queroComprar"),
    },
  },
};

export function getDefaultValues(type: MediaType): CreateMediaDTO {
  return {
    title: "",
    creator: "",
    director: "",
    type,
    media_format: "movie",
    category: "",
    cover: "",
    backdrop: "",
    status: "queue",
    release_year: "",
    completed_year: "",
    watched_at: "",
    isbn: "",
    page_count: "",
    book_format: "",
    volume_number: "",
    runtime_minutes: "",
    season_count: "",
    episode_count: "",
    campaign_hours: "",
    rating: "",
    meta: "",
    description: "",
  };
}
