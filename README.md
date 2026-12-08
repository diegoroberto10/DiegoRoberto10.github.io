# diegoroberto10.github.io

Site pessoal de Diego Roberto Ferreira Leite, servido pelo GitHub Pages em
<https://diegoroberto10.github.io/>.

HTML, CSS e JavaScript puros: sem build, sem dependências. Cada app mora numa pasta
própria dentro deste site, com página do app, política de privacidade e termos de uso:

| App | Página | Privacidade | Termos |
|---|---|---|---|
| Marca Tento | `/marca-tento/` | `/marca-tento/privacidade/` | `/marca-tento/termos/` |

As URLs de privacidade e de termos são as que vão nas lojas (App Store Connect e
Google Play Console).

## Estrutura

```
index.html            página inicial: terminal, apps, sobre, contato
404.html              página de erro servida pelo GitHub Pages
favicon.ico           ícone da aba (16, 32 e 48 px), gerado do assets/img/favicon.svg
assets/css/tokens.css cópia do data-style-guide — não edite
assets/css/site.css   estilos do site
assets/js/site.js     terminal interativo, command palette (⌘K), toast, tema
marca-tento/          página do app, privacidade/ e termos/
assets/img/           favicon, ícone e capturas dos apps
.nojekyll             serve os arquivos como estão, sem Jekyll
```

## Rodar localmente

```bash
/usr/bin/python3 -m http.server 8000   # python do sistema; o asdf não tem versão fixada aqui
```

Abra <http://localhost:8000>. Os links usam caminhos a partir da raiz (`/marca-tento/`), então abra pelo servidor e não pelo arquivo.

## Publicar

O deploy é feito pelo workflow `.github/workflows/pages.yml` (*Settings › Pages* com
fonte *GitHub Actions*): todo push na `main` publica o site. Só vão para o ar
`index.html`, `404.html`, `favicon.ico`, `.nojekyll`, `assets/` e as pastas dos apps; ao criar a pasta
de um app novo, inclua-a no passo *Montar _site* do workflow.

## Adicionar um app

1. Copie a pasta `marca-tento/` para `<nome-do-app>/` e troque textos, capturas, ficha
   técnica, política e termos. Os caminhos de abas, rodapé e breadcrumb são fixos em cada
   página: troque `/marca-tento/` pelo caminho novo.
2. Inclua a pasta nova no `cp` do passo *Montar _site* em `.github/workflows/pages.yml`.
3. Na página inicial, copie o `<article class="app-panel">` em `index.html` e troque textos, ficha técnica,
   ícone, capturas e links.
4. Registre o app no array `APPS` de `assets/js/site.js`: ele alimenta o `ls apps/` e o
   `open` do terminal e os itens da command palette.
5. Atualize os contadores ("1 app publicado" no rodapé, `apps_publicados` no
   `perfil.json` estático do terminal) e a tabela acima.
