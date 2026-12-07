# CLAUDE.md

Site pessoal estático para o GitHub Pages (repositório `diegoroberto10.github.io`).
Sem build e sem dependências.

## Visual

Tokens e componentes seguem o data-style-guide (`../data-style-guide`).
`assets/css/tokens.css` é cópia — não edite valores aqui: divergência se resolve no
guia. Antes de criar um componente, confira se ele já existe em
`docs/02-componentes.md`.

Exceções de site, registradas em `assets/css/site.css`: a janela rola (o `body` não tem
`overflow: hidden`) e há dois tamanhos de fonte fora da escala (`--font-size-display`,
`--font-size-title`), para o nome no topo e os títulos de seção.

## Convenções

- Texto do site em português com acentuação completa.
- Comentários em CSS e JS em português sem acentuação, como no guia.
- Dark é o default (sem atributo); claro é `data-theme='light'`.
- Cada app tem pasta própria neste repositório (`/<app>/`, com `privacidade/` e `termos/`)
  e um card na página inicial. O deploy publica só as pastas listadas em
  `.github/workflows/pages.yml`.
