import type { Texts } from "../types.ts";

export const errors = {
  errors: {
    usuarioNaoAutenticado: {
      "pt-BR": "Usuário não autenticado.",
      en: "User not signed in.",
      es: "Usuario no autenticado.",
    },
    informeUmaDataValida: {
      "pt-BR": "Informe uma data válida.",
      en: "Enter a valid date.",
      es: "Indica una fecha válida.",
    },
    isbnInvalidoConfiraOs10: {
      "pt-BR": "ISBN inválido. Confira os 10 ou 13 dígitos informados.",
      en: "Invalid ISBN. Check the 10 or 13 digits you entered.",
      es: "ISBN no válido. Revisa los 10 o 13 dígitos.",
    },
    edicaoNaoEncontradaNaBrasilapi: {
      "pt-BR": "Edição não encontrada na BrasilAPI, Google Books ou Open Library.",
      en: "Edition not found on BrasilAPI, Google Books or Open Library.",
      es: "Edición no encontrada en BrasilAPI, Google Books u Open Library.",
    },
    naoFoiPossivelAcessarA: {
      "pt-BR": "Não foi possível acessar a integração com o Cartucho.",
      en: "Couldn't access the Cartucho integration.",
      es: "No se pudo acceder a la integración con Cartucho.",
    },
    oProxyLocalDoCatalogo: {
      "pt-BR": "O proxy local do catálogo retornou a aplicação em vez de dados.",
      en: "The local catalog proxy returned the app instead of data.",
      es: "El proxy local del catálogo devolvió la app en lugar de datos.",
    },
    oCatalogoRetornouUmaResposta: {
      "pt-BR": "O catálogo retornou uma resposta invalida.",
      en: "The catalog returned an invalid response.",
      es: "El catálogo devolvió una respuesta no válida.",
    },
    entreNaSuaContaPara: {
      "pt-BR": "Entre na sua conta para consultar o catálogo.",
      en: "Sign in to search the catalog.",
      es: "Inicia sesión para consultar el catálogo.",
    },
    naoFoiPossivelConsultarO: {
      "pt-BR": "Não foi possivel consultar o catálogo agora.",
      en: "Couldn't search the catalog right now.",
      es: "No se pudo consultar el catálogo ahora.",
    },
    oCatalogoDemorouDemaisPara: {
      "pt-BR": "O catálogo demorou demais para responder.",
      en: "The catalog took too long to respond.",
      es: "El catálogo tardó demasiado en responder.",
    },
    jaExisteUmPedidoDe: {
      "pt-BR": "Já existe um pedido de amizade entre vocês.",
      en: "There's already a friend request between you.",
      es: "Ya hay una solicitud de amistad entre ustedes.",
    },
    acao: {
      "pt-BR": "Ação",
      en: "Action",
      es: "Acción",
    },
    hackAndSlash: {
      "pt-BR": "Hack and Slash",
      en: "Hack and Slash",
      es: "Hack and Slash",
    },
    musica: {
      "pt-BR": "Música",
      en: "Music",
      es: "Música",
    },
    pointAndClick: {
      "pt-BR": "Point and Click",
      en: "Point and Click",
      es: "Point and Click",
    },
    quebraCabeca: {
      "pt-BR": "Quebra-cabeça",
      en: "Puzzle",
      es: "Puzles",
    },
    estrategiaEmTempoReal: {
      "pt-BR": "Estratégia em Tempo Real",
      en: "Real-time strategy",
      es: "Estrategia en tiempo real",
    },
    simulacao: {
      "pt-BR": "Simulação",
      en: "Simulation",
      es: "Simulación",
    },
    estrategia: {
      "pt-BR": "Estratégia",
      en: "Strategy",
      es: "Estrategia",
    },
    tatico: {
      "pt-BR": "Tático",
      en: "Tactical",
      es: "Táctico",
    },
    estrategiaPorTurnos: {
      "pt-BR": "Estratégia por Turnos",
      en: "Turn-based strategy",
      es: "Estrategia por turnos",
    },
    visualNovel: {
      "pt-BR": "Visual Novel",
      en: "Visual Novel",
      es: "Novela visual",
    },
    naoFoiPossivelCarregarOs: {
      "pt-BR": "Não foi possivel carregar os detalhes do jogo.",
      en: "Couldn't load the game details.",
      es: "No se pudieron cargar los detalles del juego.",
    },
    comedia: {
      "pt-BR": "Comédia",
      en: "Comedy",
      es: "Comedia",
    },
    mahouShoujo: {
      "pt-BR": "Mahou Shoujo",
      en: "Mahou Shoujo",
      es: "Mahou Shoujo",
    },
    misterio: {
      "pt-BR": "Mistério",
      en: "Mystery",
      es: "Misterio",
    },
    psicologico: {
      "pt-BR": "Psicológico",
      en: "Psychological",
      es: "Psicológico",
    },
    ficcaoCientifica: {
      "pt-BR": "Ficção científica",
      en: "Sci-fi",
      es: "Ciencia ficción",
    },
    sliceOfLife: {
      "pt-BR": "Slice of life",
      en: "Slice of life",
      es: "Recuentos de la vida",
    },
    naoEncontramosEsseUsuarioNo: {
      "pt-BR": "Não encontramos esse usuário no AniList.",
      en: "We couldn't find that user on AniList.",
      es: "No encontramos ese usuario en AniList.",
    },
    aListaDesseUsuarioNo: {
      "pt-BR": "A lista desse usuário no AniList é privada.",
      en: "That user's AniList list is private.",
      es: "La lista de ese usuario en AniList es privada.",
    },
    oAnilistPediuUmaPausa: {
      "pt-BR": "O AniList pediu uma pausa. Tente de novo em um minuto.",
      en: "AniList asked for a break. Try again in a minute.",
      es: "AniList pidió una pausa. Inténtalo de nuevo en un minuto.",
    },
    naoFoiPossivelFalarCom: {
      "pt-BR": "Não foi possível falar com o AniList agora.",
      en: "Couldn't reach AniList right now.",
      es: "No se pudo conectar con AniList ahora.",
    },
    informeSeuUsuarioDoAnilist: {
      "pt-BR": "Informe seu usuário do AniList.",
      en: "Enter your AniList username.",
      es: "Indica tu usuario de AniList.",
    },
    naoAchamosWatchedCsvDiary: {
      "pt-BR": "Não achamos watched.csv, diary.csv, ratings.csv ou watchlist.csv. Envie o .zip exportado do Letterboxd.",
      en: "We couldn't find watched.csv, diary.csv, ratings.csv or watchlist.csv. Upload the .zip exported from Letterboxd.",
      es: "No encontramos watched.csv, diary.csv, ratings.csv ni watchlist.csv. Sube el .zip exportado de Letterboxd.",
    },
    esseArquivoNaoPareceUma: {
      "pt-BR": "Esse arquivo não parece uma exportação do MyAnimeList (.xml ou .xml.gz).",
      en: "This file doesn't look like a MyAnimeList export (.xml or .xml.gz).",
      es: "Este archivo no parece una exportación de MyAnimeList (.xml o .xml.gz).",
    },
    esseArquivoNaoPareceUma2: {
      "pt-BR": "Esse arquivo não parece uma exportação do Goodreads (.csv).",
      en: "This file doesn't look like a Goodreads export (.csv).",
      es: "Este archivo no parece una exportación de Goodreads (.csv).",
    },
    erroAoSalvar: {
      "pt-BR": "Erro ao salvar.",
      en: "Error saving.",
      es: "Error al guardar.",
    },
    erroAoAtualizar: {
      "pt-BR": "Erro ao atualizar.",
      en: "Error updating.",
      es: "Error al actualizar.",
    },
    naoFoiPossivelAdicionarA: {
      "pt-BR": "Não foi possível adicionar a obra à sua lista.",
      en: "Couldn't add the title to your list.",
      es: "No se pudo añadir la obra a tu lista.",
    },
    useUmaImagemJpegPng: {
      "pt-BR": "Use uma imagem JPEG, PNG, WebP ou AVIF.",
      en: "Use a JPEG, PNG, WebP or AVIF image.",
      es: "Usa una imagen JPEG, PNG, WebP o AVIF.",
    },
    aImagemDeveTerNo: {
      "pt-BR": "A imagem deve ter no máximo 8 MB.",
      en: "The image must be 8 MB at most.",
      es: "La imagen debe tener como máximo 8 MB.",
    },
    facaLoginNovamenteParaEnviar: {
      "pt-BR": "Faça login novamente para enviar uma imagem.",
      en: "Sign in again to upload an image.",
      es: "Vuelve a iniciar sesión para subir una imagen.",
    },
    naoFoiPossivelAbrirO: {
      "pt-BR": "Não foi possível abrir o armazenamento local.",
      en: "Couldn't open local storage.",
      es: "No se pudo abrir el almacenamiento local.",
    },
    naoFoiPossivelAtualizarO: {
      "pt-BR": "Não foi possível atualizar o armazenamento local.",
      en: "Couldn't update local storage.",
      es: "No se pudo actualizar el almacenamiento local.",
    },
    naoFoiPossivelLerO: {
      "pt-BR": "Não foi possível ler o armazenamento local.",
      en: "Couldn't read local storage.",
      es: "No se pudo leer el almacenamiento local.",
    },
    naoFoiPossivelLimparO: {
      "pt-BR": "Não foi possível limpar o armazenamento local.",
      en: "Couldn't clear local storage.",
      es: "No se pudo limpiar el almacenamiento local.",
    },
    naoFoiPossivelLerA: {
      "pt-BR": "Não foi possível ler a fila de sincronização.",
      en: "Couldn't read the sync queue.",
      es: "No se pudo leer la cola de sincronización.",
    },
    naoFoiPossivelAtualizarA: {
      "pt-BR": "Não foi possível atualizar a fila de sincronização.",
      en: "Couldn't update the sync queue.",
      es: "No se pudo actualizar la cola de sincronización.",
    },
    esseNomeDeUsuarioJa: {
      "pt-BR": "Esse nome de usuário já está em uso.",
      en: "That username is already taken.",
      es: "Ese nombre de usuario ya está en uso.",
    },
    naoFoiPossivelRegistrarEste: {
      "pt-BR": "Não foi possível registrar este dispositivo para notificações.",
      en: "Couldn't register this device for notifications.",
      es: "No se pudo registrar este dispositivo para notificaciones.",
    },
    lembretesSobreObrasEmAndamento: {
      "pt-BR": "Lembretes sobre obras em andamento e sua wishlist.",
      en: "Reminders about titles in progress and your wishlist.",
      es: "Recordatorios sobre obras en curso y tu lista de deseos.",
    },
    pedidosDeAmizadeENovidades: {
      "pt-BR": "Pedidos de amizade e novidades dos seus amigos.",
      en: "Friend requests and news from your friends.",
      es: "Solicitudes de amistad y novedades de tus amigos.",
    },
    oTesteDeNotificacoesEsta: {
      "pt-BR": "O teste de notificações está disponível apenas no aplicativo Android.",
      en: "The notification test is only available in the Android app.",
      es: "La prueba de notificaciones solo está disponible en la app de Android.",
    },
    naoFoiPossivelEnviarA: {
      "pt-BR": "Não foi possível enviar a notificação de teste.",
      en: "Couldn't send the test notification.",
      es: "No se pudo enviar la notificación de prueba.",
    },
    naoFoiPossivelRegistrarA: {
      "pt-BR": "Não foi possível registrar a notificação da Steam.",
      en: "Couldn't register the Steam notification.",
      es: "No se pudo registrar la notificación de Steam.",
    },
    naoFoiPossivelEnviarA2: {
      "pt-BR": "Não foi possível enviar a notificação.",
      en: "Couldn't send the notification.",
      es: "No se pudo enviar la notificación.",
    },
    conecteSeAInternetPara: {
      "pt-BR": "Conecte-se à internet para aceitar a recomendação.",
      en: "Connect to the internet to accept the recommendation.",
      es: "Conéctate a internet para aceptar la recomendación.",
    },
    escrevaAlgumaCoisaNaReview: {
      "pt-BR": "Escreva alguma coisa na review.",
      en: "Write something in the review.",
      es: "Escribe algo en la reseña.",
    },
    useUmLinkDoYoutube: {
      "pt-BR": "Use um link do YouTube, TikTok ou Instagram.",
      en: "Use a YouTube, TikTok or Instagram link.",
      es: "Usa un enlace de YouTube, TikTok o Instagram.",
    },
    naoFoiPossivelAcessarA2: {
      "pt-BR": "Não foi possível acessar a integração com a Steam.",
      en: "Couldn't access the Steam integration.",
      es: "No se pudo acceder a la integración con Steam.",
    },
    naoFoiPossivelSincronizar: {
      "pt-BR": "Não foi possível sincronizar.",
      en: "Couldn't sync.",
      es: "No se pudo sincronizar.",
    },
    aventura: {
      "pt-BR": "Aventura",
      en: "Adventure",
      es: "Aventura",
    },
    cartas: {
      "pt-BR": "Cartas",
      en: "Card",
      es: "Cartas",
    },
    luta: {
      "pt-BR": "Luta",
      en: "Fighting",
      es: "Lucha",
    },
    plataforma: {
      "pt-BR": "Plataforma",
      en: "Platformer",
      es: "Plataformas",
    },
    corrida: {
      "pt-BR": "Corrida",
      en: "Racing",
      es: "Carreras",
    },
    tiro: {
      "pt-BR": "Tiro",
      en: "Shooter",
      es: "Disparos",
    },
    esporte: {
      "pt-BR": "Esporte",
      en: "Sports",
      es: "Deportes",
    },
    fantasia: {
      "pt-BR": "Fantasia",
      en: "Fantasy",
      es: "Fantasía",
    },
    terror: {
      "pt-BR": "Terror",
      en: "Horror",
      es: "Terror",
    },
    esportes: {
      "pt-BR": "Esportes",
      en: "Sports",
      es: "Deportes",
    },
    sobrenatural: {
      "pt-BR": "Sobrenatural",
      en: "Supernatural",
      es: "Sobrenatural",
    },
    suspense: {
      "pt-BR": "Suspense",
      en: "Thriller",
      es: "Suspenso",
    },
    biblioteca: {
      "pt-BR": "Biblioteca",
      en: "Library",
      es: "Biblioteca",
    },
    amigos: {
      "pt-BR": "Amigos",
      en: "Friends",
      es: "Amigos",
    },
    invalidImage: {
      "pt-BR": "{{name}} não é uma imagem válida.",
      en: "{{name}} isn't a valid image.",
      es: "{{name}} no es una imagen válida.",
    },
    importedWithoutDate: {
      "pt-BR": "entrou, mas sem a data de conclusão ({{error}})",
      en: "added, but without the completion date ({{error}})",
      es: "se añadió, pero sin la fecha de finalización ({{error}})",
    },
    usernameFormat: {
      "pt-BR": "Use de 3 a 20 caracteres: letras minúsculas, números, ponto ou _.",
      en: "Use 3 to 20 characters: lowercase letters, numbers, dot or _.",
      es: "Usa de 3 a 20 caracteres: minúsculas, números, punto o _.",
    },
    max50: {
      "pt-BR": "Use no máximo 50 caracteres.",
      en: "Use at most 50 characters.",
      es: "Usa como máximo 50 caracteres.",
    },
    max160: {
      "pt-BR": "Use no máximo 160 caracteres.",
      en: "Use at most 160 characters.",
      es: "Usa como máximo 160 caracteres.",
    },
    onlyNumbers: {
      "pt-BR": "Use só números.",
      en: "Use numbers only.",
      es: "Usa solo números.",
    },
    titleRequired: {
      "pt-BR": "O título é obrigatório.",
      en: "Title is required.",
      es: "El título es obligatorio.",
    },
    invalidUrl: {
      "pt-BR": "Insira uma URL válida (http://...)",
      en: "Enter a valid URL (http://...)",
      es: "Introduce una URL válida (http://...)",
    },
    watchedDateRequired: {
      "pt-BR": "Informe a data assistida.",
      en: "Enter the date watched.",
      es: "Indica la fecha en que la viste.",
    },
    completionDateRequired: {
      "pt-BR": "Informe a data de conclusão.",
      en: "Enter the completion date.",
      es: "Indica la fecha de finalización.",
    },
  },
} satisfies Texts;
