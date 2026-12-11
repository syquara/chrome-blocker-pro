# Blocker Pro

Extensão para Google Chrome que ajuda a limitar o acesso a sites escolhidos pelo usuário. Ela redireciona sites bloqueados para uma tela local e permite desbloqueá-los temporariamente com senha.

## Recursos

- Bloqueio de um domínio e seus subdomínios.
- Adição e remoção de sites pela página de configurações ou pelo popup.
- Desbloqueio temporário protegido por senha.
- Configuração da duração do desbloqueio e do atraso antes de desbloquear.
- Mensagem personalizada na tela de bloqueio.
- Armazenamento das configurações com `chrome.storage.sync` e do estado temporário com `chrome.storage.local`.

## Requisitos

- Google Chrome com suporte a extensões Manifest V3.
- Não é necessário instalar dependências nem compilar o projeto.

## Instalação para desenvolvimento

1. Baixe ou clone este repositório.
2. Abra `chrome://extensions` no Chrome.
3. Ative **Modo do desenvolvedor**.
4. Clique em **Carregar sem compactação** e selecione a pasta `chrome-blocker-pro`.
5. Na primeira instalação, conclua a configuração inicial: defina uma senha e a duração do desbloqueio.

Após alterar os arquivos, use o botão de atualizar da extensão em `chrome://extensions` para recarregá-la.

## Como usar

Clique no ícone da extensão para abrir o popup. Informe a senha e escolha **Desbloquear** para liberar temporariamente a navegação; **Adicionar site atual** inclui o domínio da aba na lista; **Bloquear agora** inclui o domínio atual e aplica o bloqueio. Abra **Configurações** para administrar a lista, alterar duração, atraso, senha e mensagem de bloqueio.

Os domínios são comparados pelo nome do host. Por exemplo, adicionar `example.com` também corresponde a `www.example.com` e a outros subdomínios.

## Estrutura

```text
.
├── background.js       # Eventos de navegação e redirecionamento de abas
├── blocked.html/js     # Configuração inicial e tela exibida para sites bloqueados
├── popup.html/js       # Ações rápidas da extensão
├── options.html/js     # Configurações protegidas por senha
├── style.css           # Estilos compartilhados
├── core/
│   ├── auth.js         # Hash SHA-256 da senha
│   ├── blocker.js      # Comparação de domínio
│   └── storage.js      # Acesso aos armazenamentos do Chrome
└── manifest.json       # Manifesto e permissões da extensão
```

## Permissões

- `storage`: salvar senha em hash, lista de sites e preferências.
- `tabs` e `webNavigation`: observar abas e redirecionar navegações bloqueadas.
- `<all_urls>`: permitir a verificação de navegação em qualquer site.

## Notas

- A senha é armazenada como hash SHA-256. Isso evita guardar o texto diretamente, mas não substitui uma proteção criptográfica forte contra tentativa offline de senhas fracas.
- As configurações usam `chrome.storage.sync`, que pode sincronizá-las conforme a conta e as políticas do Chrome.
- O bloqueio é aplicado pela extensão no navegador em que ela está instalada e habilitada.
- O repositório não contém testes automatizados ou processo de empacotamento no momento.
