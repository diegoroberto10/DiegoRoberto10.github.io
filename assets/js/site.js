// Comportamento do site: terminal interativo, command palette, toast, tema e
// aba ativa. O tema inicial e aplicado por um script inline no <head>, antes
// do primeiro paint; aqui fica so a troca.
//
// Sem JS a pagina continua inteira: o terminal mostra a saida estatica do HTML
// e so o campo de comando some.

(function () {
  'use strict';

  var root = document.documentElement;
  var EMAIL = 'diegorobertoferreiraleite@gmail.com';
  var GITHUB = 'https://github.com/diegoroberto10';
  var IS_MAC = /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent);
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  // Registro dos apps. Ao publicar um app novo, entra aqui e no HTML.
  var APPS = [
    {
      id: 'marca-tento',
      name: 'Marca Tento',
      tagline: 'Placar de truco paulista para iPhone',
      url: '/marca-tento/'
    }
  ];

  function $(selector, scope) { return (scope || document).querySelector(selector); }
  function $all(selector, scope) {
    return Array.prototype.slice.call((scope || document).querySelectorAll(selector));
  }

  function escapeHtml(text) {
    return String(text).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  // O atalho mostrado segue o sistema: ⌘K no Mac, Ctrl K no resto.
  if (!IS_MAC) $all('[data-mod-key]').forEach(function (el) { el.textContent = 'Ctrl K'; });

  // --- Tema ----------------------------------------------------------------

  var STORAGE_KEY = 'theme';
  var themeMeta = $('meta[name="theme-color"]');

  // Dark e o default do guia: sem atributo. Claro so com data-theme='light'.
  function applyTheme(theme) {
    if (theme === 'light') root.dataset.theme = 'light';
    else delete root.dataset.theme;
    // Valores de --bg-secondary de cada tema: a meta nao le custom property.
    if (themeMeta) themeMeta.content = theme === 'light' ? '#f4f5f7' : '#1e1e1f';
  }

  function currentTheme() { return root.dataset.theme === 'light' ? 'light' : 'dark'; }

  function setTheme(theme) {
    applyTheme(theme);
    try { localStorage.setItem(STORAGE_KEY, theme); } catch (e) { /* modo privado */ }
  }

  function toggleTheme() { setTheme(currentTheme() === 'light' ? 'dark' : 'light'); }

  var themeButton = $('[data-theme-toggle]');
  if (themeButton) themeButton.addEventListener('click', toggleTheme);

  // Sem escolha salva, acompanha a troca de tema do sistema em tempo real.
  window.matchMedia('(prefers-color-scheme: light)').addEventListener('change', function (event) {
    var saved = null;
    try { saved = localStorage.getItem(STORAGE_KEY); } catch (e) { /* modo privado */ }
    if (!saved) applyTheme(event.matches ? 'light' : 'dark');
  });

  // --- Toast ---------------------------------------------------------------

  var toastStack = $('[data-toasts]');
  var ICON_OK = '<svg class="toast-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>';
  var ICON_ERR = '<svg class="toast-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg>';

  function toast(message, variant) {
    if (!toastStack) return;
    var el = document.createElement('div');
    el.className = 'toast toast--' + (variant || 'success');
    el.innerHTML = (variant === 'error' ? ICON_ERR : ICON_OK) +
      '<div class="toast-message">' + escapeHtml(message) + '</div>';
    toastStack.appendChild(el);
    setTimeout(function () {
      el.classList.add('toast--leaving');
      el.addEventListener('animationend', function () { el.remove(); });
    }, 2600);
  }

  // --- Acoes compartilhadas por terminal e palette --------------------------

  function copyEmail() {
    var done = function () { toast('E-mail copiado'); };
    var fail = function () { toast('Não deu para copiar. O e-mail é ' + EMAIL, 'error'); };
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(EMAIL).then(done, fail);
    } else {
      fail();
    }
  }

  // Secao da pagina inicial. Fora dela (pagina de app), navega para la: as
  // paginas legais tambem tem um #contato, que nao e o da pagina inicial.
  var IS_HOME = window.location.pathname === '/' || window.location.pathname === '/index.html';

  function goTo(hash) {
    var target = IS_HOME ? $(hash) : null;
    if (!target) {
      window.location.href = '/' + hash;
      return;
    }
    target.scrollIntoView({ behavior: reduceMotion.matches ? 'auto' : 'smooth' });
    history.replaceState(null, '', hash);
  }

  $all('[data-copy-email]').forEach(function (el) { el.addEventListener('click', copyEmail); });

  // --- Terminal ------------------------------------------------------------

  var term = $('[data-term]');
  var termBody = $('[data-term-body]');
  var termOutput = $('[data-term-output]');
  var termForm = $('[data-term-form]');
  var termInput = $('[data-term-input]');

  var FILES = {
    'perfil.json': function () {
      return '{\n' +
        '  <span class="json-key">"nome"</span>: <span class="json-string">"Diego Roberto Ferreira Leite"</span>,\n' +
        '  <span class="json-key">"foco"</span>: [<span class="json-string">"apps iOS"</span>, <span class="json-string">"desktop"</span>, <span class="json-string">"back-end"</span>],\n' +
        '  <span class="json-key">"linguagens"</span>: [<span class="json-string">"TypeScript"</span>, <span class="json-string">"Dart"</span>],\n' +
        '  <span class="json-key">"apps_publicados"</span>: <span class="json-number">' + APPS.length + '</span>,\n' +
        '  <span class="json-key">"dados_coletados"</span>: <span class="json-number">0</span>\n' +
        '}';
    },
    'sobre.md': function () {
      return 'Trabalho do servidor até a tela: APIs em Node.js e TypeScript,\n' +
        'apps de desktop em Electron e apps móveis em Flutter.\n\n' +
        'Gosto de software com cara de ferramenta, que abre rápido,\n' +
        'faz o que promete e sai do caminho.';
    },
    'contato.txt': function () {
      return 'e-mail  <a href="mailto:' + EMAIL + '">' + EMAIL + '</a>\n' +
        'github  <a href="' + GITHUB + '" rel="noopener">github.com/diegoroberto10</a>';
    }
  };

  var COMMANDS = {
    help: {
      about: 'lista os comandos',
      run: function () {
        var rows = Object.keys(COMMANDS).map(function (name) {
          var pad = new Array(Math.max(2, 14 - name.length)).join(' ');
          return '  <span class="term-prompt">' + name + '</span>' + pad +
            '<span class="term-muted">' + COMMANDS[name].about + '</span>';
        });
        return 'Comandos disponíveis:\n' + rows.join('\n') +
          '\n\n<span class="term-muted">Tab completa, ↑ ↓ percorrem o histórico.</span>';
      }
    },
    whoami: {
      about: 'quem sou eu',
      run: function () { return 'Diego Roberto Ferreira Leite, desenvolvedor de software'; }
    },
    ls: {
      about: 'lista arquivos e apps',
      args: ['apps/'],
      run: function (args) {
        if (args[0] && args[0].replace(/\/$/, '') === 'apps') {
          return APPS.map(function (app) {
            return '<a href="' + app.url + '">' + app.id + '/</a>  <span class="term-muted">' +
              escapeHtml(app.tagline) + '</span>';
          }).join('\n');
        }
        if (args[0]) return '<span class="term-error">ls: ' + escapeHtml(args[0]) + ': diretório não encontrado</span>';
        return '<span class="term-prompt">apps/</span>  ' + Object.keys(FILES).join('  ');
      }
    },
    cat: {
      about: 'mostra um arquivo',
      args: Object.keys(FILES),
      run: function (args) {
        if (!args[0]) return '<span class="term-error">cat: informe um arquivo. Tente: cat sobre.md</span>';
        var file = FILES[args[0]];
        if (!file) return '<span class="term-error">cat: ' + escapeHtml(args[0]) + ': arquivo não encontrado</span>';
        return file();
      }
    },
    open: {
      about: 'abre um app ou o github',
      args: APPS.map(function (app) { return app.id; }).concat(['github']),
      run: function (args) {
        var name = (args[0] || '').replace(/\/$/, '');
        if (name === 'github') {
          window.open(GITHUB, '_blank', 'noopener');
          return '<span class="term-ok">Abrindo o GitHub em outra aba…</span>';
        }
        var app = APPS.filter(function (a) { return a.id === name; })[0];
        if (!app) return '<span class="term-error">open: informe um app. Tente: open ' + APPS[0].id + '</span>';
        setTimeout(function () { window.location.href = app.url; }, 350);
        return '<span class="term-ok">Abrindo ' + escapeHtml(app.name) + '…</span>';
      }
    },
    contato: {
      about: 'e-mail e github',
      run: function () { return FILES['contato.txt'](); }
    },
    email: {
      about: 'copia o e-mail',
      run: function () { copyEmail(); return '<span class="term-ok">' + EMAIL + ' copiado</span>'; }
    },
    tema: {
      about: 'troca entre claro e escuro',
      args: ['claro', 'escuro'],
      run: function (args) {
        var wanted = args[0] === 'claro' ? 'light' : args[0] === 'escuro' ? 'dark' :
          (currentTheme() === 'light' ? 'dark' : 'light');
        setTheme(wanted);
        return 'Tema ' + (wanted === 'light' ? 'claro' : 'escuro') + ' ativado.';
      }
    },
    clear: {
      about: 'limpa a tela',
      run: function () { termOutput.innerHTML = ''; return null; }
    }
  };

  var history_ = [];
  var historyIndex = 0;

  function appendLine(html) {
    var line = document.createElement('div');
    line.className = 'term-line';
    line.innerHTML = html;
    termOutput.appendChild(line);
    termBody.scrollTop = termBody.scrollHeight;
    return line;
  }

  function echo(command) {
    appendLine('<span class="term-prompt">❯</span> ' + escapeHtml(command));
  }

  function run(raw) {
    var command = raw.trim();
    echo(command);
    if (!command) return;
    var parts = command.split(/\s+/);
    var name = parts[0].toLowerCase();
    var spec = COMMANDS[name];
    var result = spec
      ? spec.run(parts.slice(1))
      : '<span class="term-error">comando não encontrado: ' + escapeHtml(name) +
        '</span>\n<span class="term-muted">Digite help para ver os comandos.</span>';
    if (result !== null && result !== undefined) appendLine(result);
  }

  function complete(value) {
    var parts = value.split(/\s+/);
    if (parts.length === 1) {
      var matches = Object.keys(COMMANDS).filter(function (c) { return c.indexOf(parts[0]) === 0; });
      return matches.length === 1 ? matches[0] + ' ' : null;
    }
    var spec = COMMANDS[parts[0]];
    if (!spec || !spec.args) return null;
    var last = parts[parts.length - 1];
    var argMatches = spec.args.filter(function (a) { return a.indexOf(last) === 0; });
    if (argMatches.length !== 1) return null;
    parts[parts.length - 1] = argMatches[0];
    return parts.join(' ');
  }

  // Abertura: digita os tres primeiros comandos sobre a saida estatica do HTML.
  // E o unico movimento automatico da pagina, e so acontece uma vez.
  function intro() {
    var script = [
      { cmd: 'whoami' },
      { cmd: 'cat perfil.json' },
      { cmd: 'ls apps/' }
    ];
    termOutput.innerHTML = '';
    var step = 0;

    function typeCommand(text, done) {
      var line = appendLine('<span class="term-prompt">❯</span> <span data-typing></span><span class="cursor" aria-hidden="true"></span>');
      var target = $('[data-typing]', line);
      var i = 0;
      (function tick() {
        target.textContent = text.slice(0, ++i);
        if (i < text.length) return setTimeout(tick, 38 + Math.random() * 40);
        setTimeout(function () {
          line.innerHTML = '<span class="term-prompt">❯</span> ' + escapeHtml(text);
          done();
        }, 220);
      })();
    }

    (function next() {
      if (step >= script.length) {
        appendLine('<span class="term-muted">Digite help para ver o que mais dá para fazer.</span>');
        return;
      }
      var item = script[step++];
      typeCommand(item.cmd, function () {
        var parts = item.cmd.split(' ');
        appendLine(COMMANDS[parts[0]].run(parts.slice(1)));
        setTimeout(next, 380);
      });
    })();
  }

  if (term && termOutput && termForm && termInput) {
    termForm.addEventListener('submit', function (event) {
      event.preventDefault();
      var value = termInput.value;
      if (value.trim()) history_.push(value.trim());
      historyIndex = history_.length;
      termInput.value = '';
      run(value);
    });

    termInput.addEventListener('keydown', function (event) {
      if (event.key === 'Tab') {
        var completed = complete(termInput.value);
        if (completed) {
          event.preventDefault();
          termInput.value = completed;
        }
      } else if (event.key === 'ArrowUp') {
        if (!history_.length) return;
        event.preventDefault();
        historyIndex = Math.max(0, historyIndex - 1);
        termInput.value = history_[historyIndex];
      } else if (event.key === 'ArrowDown') {
        if (!history_.length) return;
        event.preventDefault();
        historyIndex = Math.min(history_.length, historyIndex + 1);
        termInput.value = history_[historyIndex] || '';
      } else if (event.key === 'l' && event.ctrlKey) {
        event.preventDefault();
        termOutput.innerHTML = '';
      }
    });

    // Clicar em qualquer ponto do terminal foca o campo, como num terminal de
    // verdade, sem roubar o clique de um link nem a selecao de texto.
    termBody.addEventListener('click', function (event) {
      if (event.target.closest('a')) return;
      if (String(window.getSelection())) return;
      termInput.focus({ preventScroll: true });
    });

    if (!reduceMotion.matches) intro();
    else appendLine('<span class="term-muted">Digite help para ver o que mais dá para fazer.</span>');
  }

  // --- Command palette -----------------------------------------------------

  var palette = $('[data-palette]');
  var paletteInput = $('[data-palette-input]');
  var paletteList = $('[data-palette-list]');
  var lastFocus = null;
  var selected = 0;
  var visible = [];

  var ACTIONS = [
    { group: 'Navegar', title: 'Apps', subtitle: 'O que está publicado', run: function () { goTo('#apps'); } },
    { group: 'Navegar', title: 'Sobre', subtitle: 'Como eu trabalho e com o quê', run: function () { goTo('#sobre'); } },
    { group: 'Navegar', title: 'Contato', subtitle: 'E-mail e GitHub', run: function () { goTo('#contato'); } },
    { group: 'Navegar', title: 'Terminal', subtitle: 'Digitar comandos no topo da página', run: function () {
      if (!termInput) { window.location.href = '/'; return; }
      goTo('#inicio');
      setTimeout(function () { termInput.focus({ preventScroll: true }); }, 300);
    } }
  ];

  APPS.forEach(function (app) {
    ACTIONS.push({ group: 'Apps', title: 'Abrir ' + app.name, subtitle: app.tagline, run: function () { window.location.href = app.url; } });
    ACTIONS.push({ group: 'Apps', title: 'Suporte do ' + app.name, subtitle: 'Dúvidas e problemas', run: function () { window.location.href = app.url + '#suporte'; } });
    ACTIONS.push({ group: 'Apps', title: 'Privacidade do ' + app.name, subtitle: 'Política de privacidade', run: function () { window.location.href = app.url + 'privacidade/'; } });
    ACTIONS.push({ group: 'Apps', title: 'Termos de uso do ' + app.name, subtitle: 'Regras de uso do app', run: function () { window.location.href = app.url + 'termos/'; } });
  });

  ACTIONS.push(
    { group: 'Ações', title: 'Copiar e-mail', subtitle: EMAIL, run: copyEmail },
    { group: 'Ações', title: 'Enviar e-mail', subtitle: 'Abre o seu app de e-mail', run: function () { window.location.href = 'mailto:' + EMAIL; } },
    { group: 'Ações', title: 'Abrir GitHub', subtitle: 'github.com/diegoroberto10', run: function () { window.open(GITHUB, '_blank', 'noopener'); } },
    { group: 'Ações', title: 'Alternar tema', subtitle: 'Claro ou escuro', shortcut: 'T', run: toggleTheme }
  );

  // Busca sem acento e sem caixa: "privacidade" acha "Privacidade", "acoes" acha "Ações".
  function normalize(text) {
    return text.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
  }

  function renderPalette() {
    var query = normalize(paletteInput.value.trim());
    visible = ACTIONS.filter(function (action) {
      return !query || normalize(action.title + ' ' + action.subtitle + ' ' + action.group).indexOf(query) !== -1;
    });
    selected = Math.min(selected, Math.max(0, visible.length - 1));

    if (!visible.length) {
      paletteList.innerHTML = '<li class="command-palette-empty">Nada encontrado para “' +
        escapeHtml(paletteInput.value.trim()) + '”.</li>';
      paletteInput.removeAttribute('aria-activedescendant');
      return;
    }

    var html = '';
    var group = null;
    visible.forEach(function (action, index) {
      if (action.group !== group) {
        group = action.group;
        html += '<li class="command-palette-group" role="presentation">' + group + '</li>';
      }
      html += '<li class="command-palette-item' + (index === selected ? ' is-selected' : '') +
        '" id="palette-item-' + index + '" role="option" aria-selected="' + (index === selected) +
        '" data-index="' + index + '">' +
        '<span class="command-palette-item-text">' +
        '<span class="command-palette-item-title">' + escapeHtml(action.title) + '</span>' +
        '<span class="command-palette-item-subtitle">' + escapeHtml(action.subtitle) + '</span>' +
        '</span>' +
        (action.shortcut ? '<span class="command-palette-item-shortcut"><kbd>' + action.shortcut + '</kbd></span>' : '') +
        '</li>';
    });
    paletteList.innerHTML = html;
    paletteInput.setAttribute('aria-activedescendant', 'palette-item-' + selected);
    var current = $('#palette-item-' + selected);
    if (current) current.scrollIntoView({ block: 'nearest' });
  }

  function openPalette() {
    if (!palette || !palette.hidden) return;
    lastFocus = document.activeElement;
    palette.hidden = false;
    paletteInput.value = '';
    selected = 0;
    renderPalette();
    paletteInput.focus();
  }

  function closePalette() {
    if (!palette || palette.hidden) return;
    palette.hidden = true;
    if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
  }

  function runSelected(index) {
    var action = visible[index];
    if (!action) return;
    closePalette();
    action.run();
  }

  if (palette && paletteInput && paletteList) {
    $all('[data-palette-open]').forEach(function (el) { el.addEventListener('click', openPalette); });

    paletteInput.addEventListener('input', function () { selected = 0; renderPalette(); });

    paletteInput.addEventListener('keydown', function (event) {
      if (event.key === 'ArrowDown') {
        event.preventDefault();
        selected = (selected + 1) % Math.max(1, visible.length);
        renderPalette();
      } else if (event.key === 'ArrowUp') {
        event.preventDefault();
        selected = (selected - 1 + visible.length) % Math.max(1, visible.length);
        renderPalette();
      } else if (event.key === 'Enter') {
        event.preventDefault();
        runSelected(selected);
      } else if (event.key === 'Tab') {
        // O dialogo tem um so controle: o foco fica nele.
        event.preventDefault();
      }
    });

    paletteList.addEventListener('mousemove', function (event) {
      var item = event.target.closest('[data-index]');
      if (!item) return;
      var index = Number(item.dataset.index);
      if (index !== selected) { selected = index; renderPalette(); }
    });

    paletteList.addEventListener('click', function (event) {
      var item = event.target.closest('[data-index]');
      if (item) runSelected(Number(item.dataset.index));
    });

    // Clique no scrim fecha; clique na superficie nao (armadilha do guia).
    palette.addEventListener('mousedown', function (event) {
      if (event.target === palette) closePalette();
    });
  }

  document.addEventListener('keydown', function (event) {
    var typing = /INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName);
    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
      event.preventDefault();
      if (palette.hidden) openPalette(); else closePalette();
    } else if (event.key === 'Escape') {
      closePalette();
    } else if (!typing && event.key === '/' ) {
      event.preventDefault();
      openPalette();
    } else if (!typing && !event.metaKey && !event.ctrlKey && !event.altKey && event.key.toLowerCase() === 't') {
      toggleTheme();
    }
  });

  // --- Aba ativa conforme a secao na tela -----------------------------------

  var tabs = $all('.tab-strip .tab[href^="#"]');
  var sections = tabs.map(function (tab) { return $(tab.getAttribute('href')); }).filter(Boolean);

  if ('IntersectionObserver' in window && sections.length) {
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        var id = '#' + entry.target.id;
        var tab = tabs.filter(function (t) { return t.getAttribute('href') === id; })[0];
        if (!tab) return;
        tab.classList.toggle('is-active', entry.isIntersecting);
        if (entry.isIntersecting) tab.setAttribute('aria-current', 'location');
        else tab.removeAttribute('aria-current');
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    sections.forEach(function (section) { spy.observe(section); });
  }

  var year = $('[data-year]');
  if (year) year.textContent = String(new Date().getFullYear());
})();
