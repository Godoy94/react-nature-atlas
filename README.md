# Atlas da Natureza

Explorador de biodiversidade e observações de vida selvagem construído com **React 19.3.1** e **TypeScript**, consumindo a **iNaturalist API** em português (`locale=pt-BR`, sem necessidade de chave de API).

![Captura de tela do Atlas da Natureza](docs/screenshot.png)

## Funcionalidades

- **Observações reais de biodiversidade** via `https://api.inaturalist.org/v1/observations` com fotos em resolução otimizada e paginação.
- **Filtros por grupo taxonômico**: *Todos os grupos*, *Aves* (`Aves`), *Mamíferos* (`Mammalia`), *Plantas* (`Plantae`), *Insetos* (`Insecta`), *Répteis* (`Reptilia`) e *Anfíbios* (`Amphibia`).
- **Busca com debounce (350 ms)** por espécie ou localização e **filtro por qualidade do registro** (*Nível Pesquisa* ou *Aguardando identificação*).
- **Ficha completa em modal** com foto ampliada, nome popular em português, nome científico, observador, data, localização, crédito da imagem e links para iNaturalist e Wikipédia.
- **Caderno de Campo pessoal** persistido em `localStorage`, permitindo favoritar espécies e registrar anotações próprias de campo para cada observação.
- **Tratamento completo de estados**: carregamento com skeletons, erro com botão de nova tentativa e estado vazio orientativo.

## Stack

- **React 19.3.1** + **TypeScript 5.9** (modo estrito)
- **Vite 8**
- **Vitest 5** + **Testing Library** + **jsdom** (30 testes unitários e de componente com `fetch` mockado)
- **Oxlint** (`--deny-warnings`)
- **GitHub Actions** (CI em Node 22: lint, testes e build)

## Estrutura de pastas

```text
src/
├── components/
│   ├── FilterBar.tsx
│   ├── Header.tsx
│   ├── ObservationCard.tsx
│   ├── ObservationModal.tsx
│   └── StateFeedback.tsx
├── constants/
│   └── taxa.ts
├── hooks/
│   ├── useDebounce.ts
│   └── useFieldNotebook.ts
├── services/
│   └── inaturalistApi.ts
├── test/
│   └── setup.ts
├── types/
│   └── nature.ts
├── App.tsx
├── index.css
└── main.tsx
```

## Como executar localmente

```bash
# Instalar dependências
npm install

# Rodar em modo desenvolvimento
npm run dev

# Executar linter
npm run lint

# Executar testes unitários e de componente
npm test

# Gerar build de produção
npm run build
```

## API pública utilizada

- **iNaturalist API v1** — `https://api.inaturalist.org/v1/observations` (gratuita e sem necessidade de API key).
