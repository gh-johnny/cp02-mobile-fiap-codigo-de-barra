# Atacadão da Esquina

Aplicativo mobile de gestão de supermercado desenvolvido com **Expo** e **React Native**. Permite escanear códigos de barras de produtos, montar um catálogo local e gerenciar usuários do sistema.

---

## Pré-requisitos

| Ferramenta | Versão mínima |
|---|---|
| Node.js | 18+ |
| npm | 9+ |
| Expo CLI | `npx expo` (sem instalação global necessária) |
| Android / iOS | Emulador, dispositivo físico ou Expo Go |

---

## Configuração inicial

### 1. Instalar dependências

```bash
npm install
```

### 2. Configurar variáveis de ambiente

Copie o arquivo de exemplo e preencha com seu token da API Cosmos Bluesoft:

```bash
cp .env.example .env
```

Edite `.env`:

```
EXPO_PUBLIC_COSMOS_TOKEN=seu_token_aqui
```

> Obtenha seu token gratuitamente em [cosmos.bluesoft.com.br](https://cosmos.bluesoft.com.br).

### 3. Iniciar o servidor de desenvolvimento

```bash
npx expo start
```

No terminal aparecerão as opções:

- **`a`** — abre no emulador Android
- **`i`** — abre no simulador iOS (macOS)
- **Expo Go** — escaneie o QR Code com o app Expo Go no celular

---

## Primeiro acesso

Na primeira execução, o app cria automaticamente um usuário administrador padrão:

| Campo | Valor |
|---|---|
| E-mail | `admin@bruto.com` |
| Senha | `admin123` |

> **Altere a senha após o primeiro login.** Use a tela Admin → editar o usuário Admin.

Você também pode criar uma nova conta pela tela de login (aba **Cadastrar**). Contas criadas pela tela de registro recebem a função **Usuário** por padrão; somente um admin pode promover para Admin.

---

## Funcionalidades principais

### Catálogo de produtos (`/`)

- Lista todos os produtos escaneados com foto, nome, marca e preço médio.
- **Toque** em um produto para editar seus dados.
- **Segure e arraste** para reordenar os produtos na lista.
- Ação de remover disponível via botão na linha do produto ou pressão longa (menu contextual).

### Escaneamento de código de barras (`/scanner`)

- Aponta a câmera para qualquer código de barras (EAN-13, EAN-8, UPC-A, UPC-E, Code128, Code39, QR).
- O app consulta a [API Cosmos Bluesoft](https://cosmos.bluesoft.com.br) e exibe descrição, marca e preços (mínimo, médio e máximo).
- Toque em **+** na folha de resultado para adicionar o produto ao catálogo local.
- Produtos já cadastrados exibem um check verde — não são duplicados.

### Edição de produto

Ao tocar em um produto do catálogo, um modal de edição abre com os campos:

- **Foto** — tire uma foto com a câmera ou escolha da galeria.
- **Descrição** e **Marca** — editáveis livremente.
- **Preços** — médio, mínimo e máximo em R$.

### Administração de usuários (`/admin`) — somente Admin

- Visão em cards com avatar colorido e iniciais de cada usuário.
- Toque em um card para ver detalhes, editar ou excluir.
- Botão **Novo** para criar usuários diretamente pelo admin.
- Ao criar/editar, é possível definir a função (**Usuário** ou **Admin**).
- Não é possível excluir a própria conta.

---

## Arquitetura resumida

```
app/
├── _layout.tsx          # Root layout — AuthProvider + CatalogProvider
├── login.tsx            # Tela de login / cadastro
└── (tabs)/
    ├── _layout.tsx      # Tab bar — redireciona para /login se não autenticado
    ├── index.tsx        # Catálogo (Prateleira)
    ├── scanner.tsx      # Leitor de código de barras
    └── admin.tsx        # Gestão de usuários (admin only)

context/
├── auth.tsx             # AuthContext — sessão, login, registro, logout
└── catalog.tsx          # CatalogContext — CRUD do catálogo local

services/
├── CosmosService.ts     # Consulta à API Bluesoft Cosmos por GTIN
├── UserService.ts       # CRUD de usuários no SQLite (hash SHA-256 + salt)
├── CatalogService.ts    # CRUD do catálogo no SQLite
└── MediaService.ts      # Picker de imagem (câmera / galeria)

lib/
├── database.ts          # Inicialização do banco SQLite (WAL mode)
├── http.ts              # Instância Axios para a API Cosmos
└── env.ts               # Loader tipado de variáveis de ambiente
```

### Persistência

Todos os dados são armazenados **localmente no dispositivo** via **SQLite** (`expo-sqlite`). Não há backend remoto — o app funciona offline (exceto o lookup de código de barras, que requer internet).

Tabelas:

| Tabela | Dados |
|---|---|
| `users` | Usuários com hash SHA-256 + salt |
| `catalog` | Produtos escaneados com ordem personalizada |

### Autenticação

A sessão é mantida via **AsyncStorage** (armazena o `id` do usuário logado). Ao abrir o app, o `AuthProvider` restaura a sessão automaticamente. Senhas nunca são armazenadas em texto claro — somente o hash SHA-256 com salt aleatório.

---

## Scripts disponíveis

| Comando | Descrição |
|---|---|
| `npx expo start` | Inicia o servidor de desenvolvimento |
| `npx expo start --android` | Abre direto no Android |
| `npx expo start --ios` | Abre direto no iOS |
| `npm run lint` | Executa ESLint |
| `npm run format` | Formata o código com Prettier |

---

## Stack tecnológica

- **Expo SDK 54** com New Architecture habilitada
- **Expo Router v6** — roteamento baseado em arquivos
- **React Native 0.81.5** / **React 19**
- **expo-sqlite** — banco de dados local
- **expo-camera** — leitura de código de barras
- **expo-image-picker** — seleção de fotos
- **axios** — cliente HTTP para a API Cosmos
- **lucide-react-native** — ícones
- **react-native-draggable-flatlist** — reordenação por drag-and-drop
- **TypeScript** + **Prettier** + **ESLint**
