import type { Texts } from "../types.ts";

export const importer = {
  importer: {
    chooseFile: {
      "pt-BR": "Escolher arquivo",
      en: "Choose file",
      es: "Elegir archivo",
    },
    chooseFiles: {
      "pt-BR": "Escolher arquivos",
      en: "Choose files",
      es: "Elegir archivos",
    },
    yourUser: {
      "pt-BR": "Seu usuário",
      en: "Your username",
      es: "Tu usuario",
    },
    open: {
      "pt-BR": "Abrir {{name}}",
      en: "Open {{name}}",
      es: "Abrir {{name}}",
    },
    sources: {
      letterboxd: {
        types: {
          "pt-BR": "Filmes",
          en: "Movies",
          es: "Películas",
        },
        description: {
          "pt-BR": "Filmes assistidos, notas, reviews, datas do diário e watchlist.",
          en: "Watched films, ratings, reviews, diary dates and watchlist.",
          es: "Películas vistas, notas, reseñas, fechas del diario y watchlist.",
        },
        howTo: {
          "pt-BR": "No Letterboxd, abra Settings → Data → Export your data e envie o .zip baixado.",
          en: "On Letterboxd, open Settings → Data → Export your data and upload the downloaded .zip.",
          es: "En Letterboxd, abre Settings → Data → Export your data y sube el .zip descargado.",
        },
      },
      anilist: {
        types: {
          "pt-BR": "Animes e mangás",
          en: "Anime and manga",
          es: "Animes y mangas",
        },
        description: {
          "pt-BR": "Animes e mangás com status, nota e data de conclusão.",
          en: "Anime and manga with status, rating and completion date.",
          es: "Animes y mangas con estado, nota y fecha de finalización.",
        },
        howTo: {
          "pt-BR": "Digite seu usuário do AniList. A lista precisa estar pública.",
          en: "Type your AniList username. Your list must be public.",
          es: "Escribe tu usuario de AniList. La lista tiene que ser pública.",
        },
      },
      myanimelist: {
        types: {
          "pt-BR": "Animes e mangás",
          en: "Anime and manga",
          es: "Animes y mangas",
        },
        description: {
          "pt-BR": "Animes e mangás com status, nota e data de conclusão.",
          en: "Anime and manga with status, rating and completion date.",
          es: "Animes y mangas con estado, nota y fecha de finalización.",
        },
        howTo: {
          "pt-BR": "No MyAnimeList, abra Export, exporte a lista de anime e a de mangá e envie os arquivos .xml.gz.",
          en: "On MyAnimeList, open Export, export your anime and manga lists and upload the .xml.gz files.",
          es: "En MyAnimeList, abre Export, exporta tus listas de anime y manga y sube los archivos .xml.gz.",
        },
      },
      goodreads: {
        types: {
          "pt-BR": "Livros",
          en: "Books",
          es: "Libros",
        },
        description: {
          "pt-BR": "Livros lidos, lendo e quero ler, com nota e data de leitura.",
          en: "Read, currently reading and want to read, with rating and read date.",
          es: "Leídos, leyendo y quiero leer, con nota y fecha de lectura.",
        },
        howTo: {
          "pt-BR": "No Goodreads, abra Import and export, clique em Export Library e envie o .csv.",
          en: "On Goodreads, open Import and export, click Export Library and upload the .csv.",
          es: "En Goodreads, abre Import and export, haz clic en Export Library y sube el .csv.",
        },
      },
    },
    phases: {
      importing: {
        "pt-BR": "Salvando na sua biblioteca",
        en: "Saving to your library",
        es: "Guardando en tu biblioteca",
      },
      reading: {
        "pt-BR": "Lendo seus dados",
        en: "Reading your data",
        es: "Leyendo tus datos",
      },
      resolving: {
        "pt-BR": "Encontrando capas e informações",
        en: "Finding covers and details",
        es: "Buscando portadas e información",
      },
    },
    progressOf: {
      "pt-BR": "{{done}} de {{total}}",
      en: "{{done}} of {{total}}",
      es: "{{done}} de {{total}}",
    },
    keepOpen: {
      "pt-BR": "Deixe esta tela aberta até terminar.",
      en: "Keep this screen open until it finishes.",
      es: "Deja esta pantalla abierta hasta que termine.",
    },
    doneTitle: {
      "pt-BR": "Importação do {{source}} concluída",
      en: "{{source}} import finished",
      es: "Importación de {{source}} terminada",
    },
    doneSummary: {
      "pt-BR": "{{created}} obras adicionadas e {{updated}} completadas.",
      en: "{{created}} titles added and {{updated}} completed.",
      es: "{{created}} obras añadidas y {{updated}} completadas.",
    },
    doneReviews: {
      "pt-BR": "{{count}} reviews importadas.",
      en: "{{count}} reviews imported.",
      es: "{{count}} reseñas importadas.",
    },
    reviewsLabel: {
      "pt-BR": "Reviews",
      en: "Reviews",
      es: "Reseñas",
    },
    failedCount: {
      "pt-BR": "{{count}} não entraram",
      en: "{{count}} weren't imported",
      es: "{{count}} no se importaron",
    },
    seeShelf: {
      "pt-BR": "Ver minha estante",
      en: "See my shelf",
      es: "Ver mi estante",
    },
    importAnother: {
      "pt-BR": "Importar outra",
      en: "Import another",
      es: "Importar otra",
    },
    preview: {
      eyebrow: {
        "pt-BR": "Prévia · {{source}}",
        en: "Preview · {{source}}",
        es: "Vista previa · {{source}}",
      },
      title: {
        "pt-BR": "Confira antes de importar",
        en: "Review before importing",
        es: "Revisa antes de importar",
      },
      description: {
        "pt-BR": "Obras que você já tem não são sobrescritas: só completamos nota, data e status mais avançado.",
        en: "Titles you already have aren't overwritten: we only fill in rating, date and a more advanced status.",
        es: "Las obras que ya tienes no se sobrescriben: solo completamos nota, fecha y un estado más avanzado.",
      },
      new: {
        "pt-BR": "Novas",
        en: "New",
        es: "Nuevas",
      },
      updates: {
        "pt-BR": "Vão ser completadas",
        en: "Will be completed",
        es: "Se completarán",
      },
      unchanged: {
        "pt-BR": "Já estão iguais",
        en: "Already the same",
        es: "Ya son iguales",
      },
      reviews: {
        "pt-BR": "{{count}} reviews",
        en: "{{count}} reviews",
        es: "{{count}} reseñas",
      },
      unmatched: {
        "pt-BR": "Sem capa encontrada",
        en: "No cover found",
        es: "Sin portada",
      },
      whatChanges: {
        "pt-BR": "O que muda nas {{count}} obras que você já tem",
        en: "What changes in the {{count}} titles you already have",
        es: "Qué cambia en las {{count}} obras que ya tienes",
      },
      statusChange: {
        "pt-BR": "status vira “{{status}}”",
        en: "status becomes “{{status}}”",
        es: "el estado pasa a “{{status}}”",
      },
      ratingChange: {
        "pt-BR": "nota {{rating}}★",
        en: "rating {{rating}}★",
        es: "nota {{rating}}★",
      },
      dateChange: {
        "pt-BR": "concluído em {{date}}",
        en: "finished on {{date}}",
        es: "terminado el {{date}}",
      },
      queueOne: {
        "pt-BR": "Trazer também a obra que você ainda quer ver ou ler",
        en: "Also bring the title you still want to watch or read",
        es: "Traer también la obra que aún quieres ver o leer",
      },
      queueMany: {
        "pt-BR": "Trazer também as {{count}} obras que você ainda quer ver ou ler",
        en: "Also bring the {{count}} titles you still want to watch or read",
        es: "Traer también las {{count}} obras que aún quieres ver o leer",
      },
      queueHintOne: {
        "pt-BR": "É a da sua lista “{{list}}” no {{source}}. Ela entra com o status “Na fila”. Desmarque para importar só o que você já assistiu, leu ou está acompanhando.",
        en: "It's from your “{{list}}” list on {{source}}. It comes in as “Up next”. Uncheck to import only what you've watched, read or are following.",
        es: "Es de tu lista “{{list}}” en {{source}}. Entra con el estado “En la cola”. Desmárcalo para importar solo lo que ya viste, leíste o estás siguiendo.",
      },
      queueHintMany: {
        "pt-BR": "São as da sua lista “{{list}}” no {{source}}. Elas entram com o status “Na fila”. Desmarque para importar só o que você já assistiu, leu ou está acompanhando.",
        en: "They're from your “{{list}}” list on {{source}}. They come in as “Up next”. Uncheck to import only what you've watched, read or are following.",
        es: "Son de tu lista “{{list}}” en {{source}}. Entran con el estado “En la cola”. Desmárcalo para importar solo lo que ya viste, leíste o estás siguiendo.",
      },
      laterList: {
        "pt-BR": "para depois",
        en: "for later",
        es: "para después",
      },
      more: {
        "pt-BR": "E mais {{count}} obras.",
        en: "And {{count}} more titles.",
        es: "Y {{count}} obras más.",
      },
      nothing: {
        "pt-BR": "Nada para importar",
        en: "Nothing to import",
        es: "Nada que importar",
      },
      confirm: {
        "pt-BR": "Importar {{count}} obras",
        en: "Import {{count}} titles",
        es: "Importar {{count}} obras",
      },
    },
    errors: {
      noEntries: {
        "pt-BR": "Não encontramos nenhuma obra para importar.",
        en: "We couldn't find any titles to import.",
        es: "No encontramos ninguna obra para importar.",
      },
      generic: {
        "pt-BR": "Não foi possível ler a importação.",
        en: "Couldn't read the import.",
        es: "No se pudo leer la importación.",
      },
    },
  },
  sync: {
    title: {
      "pt-BR": "Sincronização automática",
      en: "Automatic sync",
      es: "Sincronización automática",
    },
    description: {
      "pt-BR": "Conecte seus perfis e o Horizon traz sozinho o que você registrar por lá, a cada 6 horas quando o app abre. Nada que você já tem é sobrescrito.",
      en: "Connect your profiles and Horizon brings in what you log there on its own, every 6 hours when the app opens. Nothing you already have is overwritten.",
      es: "Conecta tus perfiles y Horizon trae solo lo que registres allí, cada 6 horas al abrir la app. No se sobrescribe nada de lo que ya tienes.",
    },
    notSupporter: {
      "pt-BR": "A importação acima é grátis. Manter tudo sincronizado é um benefício de apoiador.",
      en: "The import above is free. Keeping everything in sync is a supporter perk.",
      es: "La importación de arriba es gratis. Mantener todo sincronizado es una ventaja de colaborador.",
    },
    hints: {
      letterboxd: {
        "pt-BR": "Seu @ do Letterboxd. Puxa os filmes mais recentes do seu diário.",
        en: "Your Letterboxd @. Pulls the latest films from your diary.",
        es: "Tu @ de Letterboxd. Trae las películas más recientes de tu diario.",
      },
      anilist: {
        "pt-BR": "Seu @ do AniList, com a lista pública.",
        en: "Your AniList @, with a public list.",
        es: "Tu @ de AniList, con la lista pública.",
      },
      myanimelist: {
        "pt-BR": "Seu @ do MyAnimeList, com a lista pública.",
        en: "Your MyAnimeList @, with a public list.",
        es: "Tu @ de MyAnimeList, con la lista pública.",
      },
      goodreads: {
        "pt-BR": "O link do seu perfil no Goodreads (goodreads.com/user/show/…).",
        en: "Your Goodreads profile link (goodreads.com/user/show/…).",
        es: "El enlace de tu perfil de Goodreads (goodreads.com/user/show/…).",
      },
    },
    profileLink: {
      "pt-BR": "Link do perfil",
      en: "Profile link",
      es: "Enlace del perfil",
    },
    userPlaceholder: {
      "pt-BR": "@usuario",
      en: "@username",
      es: "@usuario",
    },
    waiting: {
      "pt-BR": "Aguardando a primeira sincronização",
      en: "Waiting for the first sync",
      es: "Esperando la primera sincronización",
    },
    failed: {
      "pt-BR": "Falhou em {{when}}: {{error}}",
      en: "Failed on {{when}}: {{error}}",
      es: "Falló el {{when}}: {{error}}",
    },
    unknownError: {
      "pt-BR": "erro desconhecido",
      en: "unknown error",
      es: "error desconocido",
    },
    synced: {
      "pt-BR": "Sincronizado em {{when}}",
      en: "Synced on {{when}}",
      es: "Sincronizado el {{when}}",
    },
    syncedChanges: {
      "pt-BR": "{{added}} novas, {{updated}} atualizadas",
      en: "{{added}} new, {{updated}} updated",
      es: "{{added}} nuevas, {{updated}} actualizadas",
    },
    nothingNew: {
      "pt-BR": "nada novo",
      en: "nothing new",
      es: "nada nuevo",
    },
    disconnect: {
      "pt-BR": "Desconectar {{name}}",
      en: "Disconnect {{name}}",
      es: "Desconectar {{name}}",
    },
    loadError: {
      "pt-BR": "Não foi possível carregar suas sincronizações.",
      en: "Couldn't load your syncs.",
      es: "No se pudieron cargar tus sincronizaciones.",
    },
    invalidGoodreads: {
      "pt-BR": "Cole o link do seu perfil no Goodreads (com o número).",
      en: "Paste your Goodreads profile link (with the number).",
      es: "Pega el enlace de tu perfil de Goodreads (con el número).",
    },
    invalidUser: {
      "pt-BR": "Esse usuário não parece válido.",
      en: "That username doesn't look valid.",
      es: "Ese usuario no parece válido.",
    },
    saveError: {
      "pt-BR": "Não foi possível salvar a conexão.",
      en: "Couldn't save the connection.",
      es: "No se pudo guardar la conexión.",
    },
    disconnectError: {
      "pt-BR": "Não foi possível desconectar.",
      en: "Couldn't disconnect.",
      es: "No se pudo desconectar.",
    },
    toastTitle: {
      "pt-BR": "{{source}} sincronizado",
      en: "{{source}} synced",
      es: "{{source}} sincronizado",
    },
    toastManualTitle: {
      "pt-BR": "Biblioteca sincronizada",
      en: "Library synced",
      es: "Biblioteca sincronizada",
    },
    toastMessage: {
      "pt-BR": "{{created}} novas e {{updated}} atualizadas na sua biblioteca.",
      en: "{{created}} new and {{updated}} updated in your library.",
      es: "{{created}} nuevas y {{updated}} actualizadas en tu biblioteca.",
    },
  },
} satisfies Texts;
