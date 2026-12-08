# Traduções

Idiomas: `pt-BR` (base), `en` e `es`. Os textos ficam em `texts/`, um arquivo por área do app, com as três línguas juntas em cada texto:

```ts
filtros: {
  "pt-BR": "Filtros",
  en: "Filters",
  es: "Filtros",
},
```

| Arquivo | Onde aparece |
| --- | --- |
| `common.ts` | Menu, cabeçalho, categorias, status, lançamentos |
| `app.ts` | Componentes gerais (avisos, diálogos, atualização) |
| `auth.ts` | Login, cadastro e recuperação de senha |
| `addMedia.ts` | Busca e formulário de adicionar obra |
| `library.ts` | Biblioteca, estante, filtros e prioridade |
| `dossier.ts` | Dossiê e prévia da obra |
| `custom.ts` | Categorias personalizadas |
| `social.ts` | Amigos, perfil, feed, reviews e recomendações |
| `discover.ts` | Descobrir |
| `stats.ts` | Estatísticas e retrospectiva |
| `settings.ts` | Configurações e onboarding |
| `importer.ts` | Importação e sincronização |
| `errors.ts` | Mensagens de erro e gêneros |

## Adicionar um texto

1. Coloque o texto no arquivo da área, com as três línguas. O TypeScript acusa erro se faltar alguma.
2. Use no código: `t("area.chave")`, ou `t("area.chave", { name })` para `{{name}}`.

Em componentes, `t` vem de `useTranslation()` ou de `src/i18n/index.ts`.

## Adicionar um idioma

1. Adicione o idioma em `AppLanguage` e `APP_LANGUAGES` no `locale.ts`.
2. O TypeScript vai apontar todos os textos sem a nova língua. Preencha e registre em `resources` no `index.ts`.

Idioma e país ficam salvos no aparelho e podem ser trocados em Configurações → Conta → Idioma e região. Trocar recarrega o app.
