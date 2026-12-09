import type { IncomingMessage } from "node:http";
import type { SteamDetailField, SteamReasonFormatter } from "./steamEnrichment.js";

export type ServerLanguage = "pt-BR" | "en" | "es";

type ServerText = Record<ServerLanguage, string>;

const TEXTS = {
  methodNotAllowed: {
    "pt-BR": "Método não permitido.",
    en: "Method not allowed.",
    es: "Método no permitido.",
  },
  sessionExpired: {
    "pt-BR": "Sua sessão expirou. Entre novamente e tente de novo.",
    en: "Your session expired. Sign in again and try once more.",
    es: "Tu sesión expiró. Vuelve a iniciar sesión e inténtalo de nuevo.",
  },
  notificationsUnavailable: {
    "pt-BR": "Serviço de notificações indisponível.",
    en: "Notification service unavailable.",
    es: "Servicio de notificaciones no disponible.",
  },
  invalidDevice: {
    "pt-BR": "Dispositivo de notificações inválido.",
    en: "Invalid notification device.",
    es: "Dispositivo de notificaciones no válido.",
  },
  deviceRemoveFailed: {
    "pt-BR": "Não foi possível remover este dispositivo.",
    en: "Couldn't remove this device.",
    es: "No se pudo quitar este dispositivo.",
  },
  deviceSaveFailed: {
    "pt-BR": "Não foi possível salvar este dispositivo.",
    en: "Couldn't save this device.",
    es: "No se pudo guardar este dispositivo.",
  },
  deviceLookupFailed: {
    "pt-BR": "Não foi possível localizar este dispositivo.",
    en: "Couldn't find this device.",
    es: "No se pudo encontrar este dispositivo.",
  },
  deviceNotRegistered: {
    "pt-BR": "Este dispositivo ainda não está registrado para notificações.",
    en: "This device isn't registered for notifications yet.",
    es: "Este dispositivo aún no está registrado para notificaciones.",
  },
  pushDeliveryFailed: {
    "pt-BR": "Não foi possível entregar a notificação. Tente abrir o Horizon novamente.",
    en: "Couldn't deliver the notification. Try opening Horizon again.",
    es: "No se pudo entregar la notificación. Intenta abrir Horizon de nuevo.",
  },
  invalidSocialNotification: {
    "pt-BR": "Notificação social inválida.",
    en: "Invalid social notification.",
    es: "Notificación social no válida.",
  },
  notificationSendFailed: {
    "pt-BR": "Não foi possível enviar a notificação.",
    en: "Couldn't send the notification.",
    es: "No se pudo enviar la notificación.",
  },
  invalidSyncEvent: {
    "pt-BR": "Evento de sincronização inválido.",
    en: "Invalid sync event.",
    es: "Evento de sincronización no válido.",
  },
  deleteUnavailable: {
    "pt-BR": "Serviço de exclusão indisponível.",
    en: "Account deletion unavailable.",
    es: "Servicio de eliminación no disponible.",
  },
  deleteSessionExpired: {
    "pt-BR": "Sua sessão expirou. Entre novamente e tente excluir a conta.",
    en: "Your session expired. Sign in again and try deleting the account.",
    es: "Tu sesión expiró. Vuelve a iniciar sesión e intenta eliminar la cuenta.",
  },
  deleteCredentialsRequired: {
    "pt-BR": "Informe seu e-mail e sua senha.",
    en: "Enter your email and password.",
    es: "Indica tu correo y tu contraseña.",
  },
  deleteEmailMismatch: {
    "pt-BR": "O e-mail informado não corresponde à conta atual.",
    en: "The email doesn't match the current account.",
    es: "El correo no coincide con la cuenta actual.",
  },
  deleteFailed: {
    "pt-BR": "Não foi possível excluir a conta agora.",
    en: "Couldn't delete the account right now.",
    es: "No se pudo eliminar la cuenta ahora.",
  },
  catalogUnavailable: {
    "pt-BR": "Serviço de catálogo indisponível.",
    en: "Catalog service unavailable.",
    es: "Servicio de catálogo no disponible.",
  },
  catalogSignIn: {
    "pt-BR": "Entre na sua conta para consultar o catálogo.",
    en: "Sign in to search the catalog.",
    es: "Inicia sesión para consultar el catálogo.",
  },
  catalogRateLimited: {
    "pt-BR": "Muitas consultas ao catálogo. Tente novamente em instantes.",
    en: "Too many catalog requests. Try again in a moment.",
    es: "Demasiadas consultas al catálogo. Inténtalo de nuevo en un momento.",
  },
  catalogInvalidService: {
    "pt-BR": "Serviço de catálogo inválido.",
    en: "Invalid catalog service.",
    es: "Servicio de catálogo no válido.",
  },
  catalogTimeout: {
    "pt-BR": "O serviço de catálogo demorou demais para responder.",
    en: "The catalog took too long to respond.",
    es: "El catálogo tardó demasiado en responder.",
  },
  catalogError: {
    "pt-BR": "Erro ao consultar o catálogo.",
    en: "Error searching the catalog.",
    es: "Error al consultar el catálogo.",
  },
  catalogNoResponse: {
    "pt-BR": "O serviço de catálogo não respondeu.",
    en: "The catalog service didn't respond.",
    es: "El servicio de catálogo no respondió.",
  },
  profileNotFoundOrPrivate: {
    "pt-BR": "Não encontramos esse perfil ou ele é privado.",
    en: "We couldn't find that profile, or it's private.",
    es: "No encontramos ese perfil o es privado.",
  },
  invalidYoutubeLink: {
    "pt-BR": "Link do YouTube inválido.",
    en: "Invalid YouTube link.",
    es: "Enlace de YouTube no válido.",
  },
  invalidHltbTitle: {
    "pt-BR": "Informe um título válido para o HowLongToBeat.",
    en: "Enter a valid title for HowLongToBeat.",
    es: "Indica un título válido para HowLongToBeat.",
  },
  hltbFailed: {
    "pt-BR": "Não foi possível consultar o HowLongToBeat.",
    en: "Couldn't reach HowLongToBeat.",
    es: "No se pudo consultar HowLongToBeat.",
  },
  steamUnavailable: {
    "pt-BR": "Integração com a Steam indisponível.",
    en: "Steam integration unavailable.",
    es: "Integración con Steam no disponible.",
  },
  steamConnectFailed: {
    "pt-BR": "Não foi possível iniciar a conexão com a Steam.",
    en: "Couldn't start the Steam connection.",
    es: "No se pudo iniciar la conexión con Steam.",
  },
  steamEnrichPartial: {
    "pt-BR": "Os jogos foram importados, mas alguns detalhes não puderam ser salvos.",
    en: "The games were imported, but some details couldn't be saved.",
    es: "Los juegos se importaron, pero algunos detalles no se pudieron guardar.",
  },
  steamEnrichGamesRequired: {
    "pt-BR": "Informe os jogos que devem receber detalhes.",
    en: "Choose the games that should get details.",
    es: "Indica los juegos que deben recibir detalles.",
  },
  steamGameNotFound: {
    "pt-BR": "Não encontrado na loja da Steam nem no IGDB.",
    en: "Not found on the Steam store or IGDB.",
    es: "No se encontró en la tienda de Steam ni en IGDB.",
  },
  steamImportedNotFound: {
    "pt-BR": "Registro importado não encontrado no Horizon.",
    en: "Imported record not found in Horizon.",
    es: "Registro importado no encontrado en Horizon.",
  },
  steamDetailsNotSaved: {
    "pt-BR": "As informações foram encontradas, mas não puderam ser salvas.",
    en: "The details were found, but couldn't be saved.",
    es: "Se encontró la información, pero no se pudo guardar.",
  },
  steamPrivate: {
    "pt-BR": "A Steam não liberou sua biblioteca. Deixe os detalhes de jogos do perfil como públicos e tente novamente.",
    en: "Steam didn't share your library. Set your profile's game details to public and try again.",
    es: "Steam no compartió tu biblioteca. Deja los detalles de juegos del perfil como públicos e inténtalo de nuevo.",
  },
  steamLoadFailed: {
    "pt-BR": "Não foi possível carregar sua conexão com a Steam.",
    en: "Couldn't load your Steam connection.",
    es: "No se pudo cargar tu conexión con Steam.",
  },
  steamDisconnectFailed: {
    "pt-BR": "Não foi possível desconectar sua conta Steam.",
    en: "Couldn't disconnect your Steam account.",
    es: "No se pudo desconectar tu cuenta de Steam.",
  },
  steamSaveFailed: {
    "pt-BR": "Não foi possível salvar sua biblioteca Steam no Horizon.",
    en: "Couldn't save your Steam library to Horizon.",
    es: "No se pudo guardar tu biblioteca de Steam en Horizon.",
  },
  steamConnectFirst: {
    "pt-BR": "Conecte sua conta Steam antes de importar.",
    en: "Connect your Steam account before importing.",
    es: "Conecta tu cuenta de Steam antes de importar.",
  },
  steamImported: {
    "pt-BR": "Os jogos foram importados.",
    en: "The games were imported.",
    es: "Los juegos se importaron.",
  },
  steamMissing: {
    "pt-BR": "Faltando: {{fields}}.",
    en: "Missing: {{fields}}.",
    es: "Falta: {{fields}}.",
  },
  fieldStudio: {
    "pt-BR": "estúdio",
    en: "studio",
    es: "estudio",
  },
  fieldGenres: {
    "pt-BR": "gêneros",
    en: "genres",
    es: "géneros",
  },
  fieldDescription: {
    "pt-BR": "descrição",
    en: "description",
    es: "descripción",
  },
  fieldReleaseYear: {
    "pt-BR": "ano de lançamento",
    en: "release year",
    es: "año de lanzamiento",
  },
  fieldCampaign: {
    "pt-BR": "tempo de campanha",
    en: "campaign length",
    es: "duración de la campaña",
  },
  cartuchoUnavailable: {
    "pt-BR": "Integração com o Cartucho indisponível.",
    en: "Cartucho integration unavailable.",
    es: "Integración con Cartucho no disponible.",
  },
  cartuchoInvalidToken: {
    "pt-BR": "Token do Cartucho inválido ou desconectado.",
    en: "Invalid or disconnected Cartucho token.",
    es: "Token de Cartucho no válido o desconectado.",
  },
  cartuchoInvalidList: {
    "pt-BR": "Lista de jogos inválida.",
    en: "Invalid game list.",
    es: "Lista de juegos no válida.",
  },
  cartuchoFailed: {
    "pt-BR": "Não foi possível processar a integração com o Cartucho.",
    en: "Couldn't process the Cartucho integration.",
    es: "No se pudo procesar la integración con Cartucho.",
  },
  pushTestTitle: {
    "pt-BR": "Notificações ativadas",
    en: "Notifications on",
    es: "Notificaciones activadas",
  },
  pushTestBody: {
    "pt-BR": "O Horizon está pronto para acompanhar o seu acervo.",
    en: "Horizon is ready to keep up with your collection.",
    es: "Horizon está listo para seguir tu colección.",
  },
  appUpdateTitle: {
    "pt-BR": "Atualização do Horizon",
    en: "Horizon update",
    es: "Actualización de Horizon",
  },
  appUpdateBody: {
    "pt-BR": "A versão {{version}} está pronta para baixar.",
    en: "Version {{version}} is ready to download.",
    es: "La versión {{version}} está lista para descargar.",
  },
  steamDiscoveryTitle: {
    "pt-BR": "Novidades da Steam",
    en: "New on Steam",
    es: "Novedades de Steam",
  },
  steamSyncTitle: {
    "pt-BR": "Sincronização da Steam",
    en: "Steam sync",
    es: "Sincronización de Steam",
  },
  steamNewGameOne: {
    "pt-BR": "Encontramos 1 jogo novo na sua biblioteca Steam.",
    en: "We found 1 new game in your Steam library.",
    es: "Encontramos 1 juego nuevo en tu biblioteca de Steam.",
  },
  steamNewGames: {
    "pt-BR": "Encontramos {{count}} jogos novos na sua biblioteca Steam.",
    en: "We found {{count}} new games in your Steam library.",
    es: "Encontramos {{count}} juegos nuevos en tu biblioteca de Steam.",
  },
  steamSyncFailedBody: {
    "pt-BR": "Não foi possível sincronizar sua biblioteca Steam. Abra o Horizon para tentar novamente.",
    en: "Couldn't sync your Steam library. Open Horizon to try again.",
    es: "No se pudo sincronizar tu biblioteca de Steam. Abre Horizon para intentarlo de nuevo.",
  },
  steamPushFailed: {
    "pt-BR": "Não foi possível enviar a notificação da Steam.",
    en: "Couldn't send the Steam notification.",
    es: "No se pudo enviar la notificación de Steam.",
  },
  weeklyTitle: {
    "pt-BR": "Seu acervo está chamando",
    en: "Your collection is calling",
    es: "Tu colección te llama",
  },
  weeklyOne: {
    "pt-BR": "Como está o andamento de “{{title}}”?",
    en: "How is “{{title}}” going?",
    es: "¿Cómo va “{{title}}”?",
  },
  weeklyMany: {
    "pt-BR": "Você tem {{count}} obras em andamento. Como está “{{title}}”?",
    en: "You have {{count}} titles in progress. How is “{{title}}” going?",
    es: "Tienes {{count}} obras en curso. ¿Cómo va “{{title}}”?",
  },
  wishlistTitle: {
    "pt-BR": "Uma escolha pendente",
    en: "A pending choice",
    es: "Una decisión pendiente",
  },
  wishlistBody: {
    "pt-BR": "{{title}} está na sua wishlist há mais de seis meses. Ainda faz sentido para você?",
    en: "{{title}} has been on your wishlist for over six months. Still interested?",
    es: "{{title}} lleva más de seis meses en tu lista de deseos. ¿Todavía te interesa?",
  },
  someone: {
    "pt-BR": "Alguém",
    en: "Someone",
    es: "Alguien",
  },
  aTitle: {
    "pt-BR": "uma obra",
    en: "a title",
    es: "una obra",
  },
  yourRecommendation: {
    "pt-BR": "sua recomendação",
    en: "your recommendation",
    es: "tu recomendación",
  },
  friendRequestTitle: {
    "pt-BR": "Novo pedido de amizade",
    en: "New friend request",
    es: "Nueva solicitud de amistad",
  },
  friendRequestBody: {
    "pt-BR": "{{name}} quer ser seu amigo no Horizon.",
    en: "{{name}} wants to be your friend on Horizon.",
    es: "{{name}} quiere ser tu amigo en Horizon.",
  },
  friendAcceptedTitle: {
    "pt-BR": "Pedido de amizade aceito",
    en: "Friend request accepted",
    es: "Solicitud de amistad aceptada",
  },
  friendAcceptedBody: {
    "pt-BR": "{{name}} aceitou seu pedido de amizade.",
    en: "{{name}} accepted your friend request.",
    es: "{{name}} aceptó tu solicitud de amistad.",
  },
  followTitle: {
    "pt-BR": "Novo seguidor",
    en: "New follower",
    es: "Nuevo seguidor",
  },
  followBody: {
    "pt-BR": "{{name}} começou a seguir você.",
    en: "{{name}} started following you.",
    es: "{{name}} empezó a seguirte.",
  },
  reviewTitle: {
    "pt-BR": "Nova review",
    en: "New review",
    es: "Nueva reseña",
  },
  reviewBody: {
    "pt-BR": "{{name}} escreveu sobre “{{title}}”.",
    en: "{{name}} wrote about “{{title}}”.",
    es: "{{name}} escribió sobre “{{title}}”.",
  },
  recommendationTitle: {
    "pt-BR": "Nova recomendação",
    en: "New recommendation",
    es: "Nueva recomendación",
  },
  recommendationBody: {
    "pt-BR": "{{name}} recomendou “{{title}}” para você.",
    en: "{{name}} recommended “{{title}}” to you.",
    es: "{{name}} te recomendó “{{title}}”.",
  },
  recommendationAcceptedTitle: {
    "pt-BR": "Recomendação aceita",
    en: "Recommendation accepted",
    es: "Recomendación aceptada",
  },
  recommendationAcceptedBody: {
    "pt-BR": "{{name}} adicionou “{{title}}” à lista.",
    en: "{{name}} added “{{title}}” to their list.",
    es: "{{name}} añadió “{{title}}” a su lista.",
  },
} satisfies Record<string, ServerText>;

export type ServerTextKey = keyof typeof TEXTS;

export const DEFAULT_SERVER_LANGUAGE: ServerLanguage = "pt-BR";

export function toServerLanguage(value: unknown): ServerLanguage {
  const code = typeof value === "string" ? value.trim().toLowerCase() : "";
  if (code.startsWith("en")) return "en";
  if (code.startsWith("es")) return "es";
  return "pt-BR";
}

export function getRequestLanguage(req: IncomingMessage): ServerLanguage {
  const header = req.headers["accept-language"];
  const value = Array.isArray(header) ? header[0] : header;
  return toServerLanguage(value?.split(",")[0]);
}

const STEAM_FIELD_KEYS: Record<SteamDetailField, ServerTextKey> = {
  campaign: "fieldCampaign",
  description: "fieldDescription",
  genres: "fieldGenres",
  releaseYear: "fieldReleaseYear",
  studio: "fieldStudio",
};

export function getSteamReasonFormatter(language: ServerLanguage): SteamReasonFormatter {
  return (fields) => serverText(language, "steamMissing", { fields: fields.map((field) => serverText(language, STEAM_FIELD_KEYS[field])).join(", ") });
}

export function serverText(language: ServerLanguage, key: ServerTextKey, params: Record<string, string | number> = {}) {
  return TEXTS[key][language].replace(/\{\{(\w+)\}\}/g, (match, name: string) => (name in params ? String(params[name]) : match));
}
