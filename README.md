# Smart Supply SCM - Mobile App

## Sobre o Projeto
Aplicativo móvel desenvolvido em React Native para gerenciamento de estoque e supply chain, parte integrante do Trabalho de Conclusão de Curso (TCC). O aplicativo permite o controle completo de produtos, fornecedores e movimentações de estoque em tempo real, integrando-se perfeitamente com o sistema web do Smart Supply.

## Funcionalidades
- **Dashboard** com estatísticas em tempo real
- **Gerenciamento de Produtos** (cadastro, edição, visualização)
- **Controle de Fornecedores**
- **Movimentações de Estoque** (entrada/saída)
- **Sincronização com API REST**
- **Pull-to-refresh** para atualização dos dados
- **Interface responsiva** para dispositivos móveis
- **Gerenciamento de usuários** com autenticação

## Tecnologias Utilizadas
- **React Native** 0.72+
- **React** 18.2.0
- **JavaScript (ES6+)**
- **Expo** (opcional)
- **Fetch API** para requisições HTTP
- **Cors Proxy** para contornar restrições CORS
- **Async Storage** para persistência local
- **React Navigation** para navegação entre telas

## Compatibilidade
- **iOS** 12.0+
- **Android** 8.0+ (API Level 26+)
- **Tablets** e **Smartphones**

## Como Executar o Projeto

### Pré-requisitos
- Node.js 16.x ou superior
- npm ou yarn
- Para iOS: Xcode 14+
- Para Android: Android Studio 2022+

### Instalação
```bash
# Clone o repositório
git clone https://github.com/smart-supply-tcc/mobile-app.git

# Acesse a pasta do projeto
cd smart-supply-mobile

# Instale as dependências
npm install
# ou
yarn install
```

### Execução
#### Usando Expo (Recomendado para desenvolvimento)
```bash
# Instale o Expo CLI globalmente
npm install -g expo-cli

# Inicie o projeto
npx expo start
```

#### Usando React Native CLI
```bash
# Para Android
npx react-native run-android

# Para iOS
npx react-native run-ios
```

### Variáveis de Ambiente
Crie um arquivo `.env` na raiz do projeto:
```env
API_URL=https://api-projeto-kappa.vercel.app
WORKING_PROXY=https://corsproxy.io/?
ENVIRONMENT=development
```

## Estrutura do Projeto
```
smart-supply-mobile/
├── App.js                    # Ponto de entrada principal
├── package.json
├── app.json                  # Configurações do Expo
├── .gitignore
├── README.md
├── .env.example             # Exemplo de variáveis de ambiente
├── assets/                   # Recursos estáticos
│   ├── images/
│   ├── fonts/
│   └── icons/
├── src/
│   ├── components/           # Componentes reutilizáveis
│   │   ├── Header/
│   │   ├── Cards/
│   │   ├── Modals/
│   │   └── Forms/
│   ├── screens/             # Telas do aplicativo
│   │   ├── Dashboard/
│   │   ├── Products/
│   │   ├── Suppliers/
│   │   ├── Movements/
│   │   └── Auth/
│   ├── services/            # Serviços e APIs
│   │   ├── api.js
│   │   ├── auth.js
│   │   └── storage.js
│   ├── utils/               # Funções utilitárias
│   │   ├── validators.js
│   │   ├── formatters.js
│   │   └── constants.js
│   ├── navigation/          # Configuração de navegação
│   │   └── AppNavigator.js
│   ├── context/             # Contextos do React
│   │   └── AuthContext.js
│   └── styles/              # Estilos globais
│       └── globalStyles.js
└── __tests__/               # Testes unitários
```

## 🔗 Integração com API
O aplicativo se conecta à API principal do projeto Smart Supply:

- **Base URL**: `https://api-projeto-kappa.vercel.app`
- **Endpoints**:
  - `/produtos` - Lista de produtos
  - `/fornecedores` - Lista de fornecedores
  - `/movimentacoes` - Histórico de movimentações
  - `/usuarios` - Gerenciamento de usuários

### Proxy CORS
Para contornar restrições de CORS durante o desenvolvimento:
```javascript
const WORKING_PROXY = 'https://corsproxy.io/?';
```

## Design System

### Cores Principais
```javascript
{
  primary: '#3498db',      // Azul Principal
  secondary: '#2c3e50',    // Azul Escuro
  success: '#2ecc71',      // Verde
  danger: '#e74c3c',       // Vermelho
  warning: '#f39c12',      // Laranja
  light: '#ecf0f1',        // Cinza Claro
  dark: '#34495e',         // Cinza Escuro
}
```

### Tipografia
- **Família**: System Font (SF Pro no iOS, Roboto no Android)
- **Tamanhos**: Escala modular (12, 14, 16, 18, 20, 24, 32)
- **Pesos**: Regular (400), Medium (500), Semibold (600), Bold (700)

### Componentes
- **Botões**: Primary, Secondary, Outline, Danger
- **Cards**: Com sombras e bordas arredondadas
- **Inputs**: Com validação e feedback visual
- **Modais**: Para ações importantes

## 📱 Telas do Aplicativo

### 1. Login/Autenticação
- Login com email e senha
- Recuperação de senha
- Primeiro acesso

### 2. Dashboard
- Cards com estatísticas em tempo real
- Gráficos de movimentação (entrada/saída)
- Alertas de estoque baixo
- Acesso rápido às funcionalidades principais

### 3. Produtos
- Listagem com busca e filtros
- Detalhes do produto (preço, estoque, fornecedor)
- Adição/edição de produtos
- Categorização por departamento

### 4. Fornecedores
- Cadastro completo de fornecedores
- Histórico de entregas
- Avaliação de desempenho
- Informações de contato

### 5. Movimentações
- Registro de entrada/saída de produtos
- Histórico com filtros por data
- Relatórios de movimentação
- Exportação de dados

### 6. Perfil do Usuário
- Informações pessoais
- Configurações do aplicativo
- Histórico de atividades
- Sair/Logout

## 🔧 Funcionalidades Técnicas

### Offline First
- Cache de dados para uso offline
- Sincronização automática quando online
- Indicador de status da conexão

### Notificações
- Alertas de estoque baixo
- Confirmações de movimentações
- Lembretes de pedidos

### Segurança
- Autenticação JWT
- Refresh tokens automáticos
- Dados sensíveis criptografados

### Performance
- Lazy loading de imagens
- Virtualização de listas longas
- Otimização de re-renders

## Testes

### Testes Unitários
```bash
# Executar testes
npm test

# Executar testes com cobertura
npm test -- --coverage

# Executar testes em modo watch
npm test -- --watch
```

### Testes de Integração
- Testes de API
- Testes de navegação
- Testes de fluxos de usuário

### QA
- Testes manuais em dispositivos reais
- Testes de usabilidade
- Validação com usuários finais

## Build e Distribuição

### Desenvolvimento
```bash
# Android
npm run android:dev

# iOS
npm run ios:dev
```

### Produção
```bash
# Gerar APK Android
npm run android:build

# Gerar IPA iOS
npm run ios:build
```

### Publicação
1. **Android (Play Store)**
   - Gerar keystore
   - Configurar app signing
   - Subir para Google Play Console

2. **iOS (App Store)**
   - Configurar certificados no Apple Developer
   - Arquivar no Xcode
   - Subir via App Store Connect

## Autores

| Nome | Função | Responsabilidades |
|------|--------|-------------------|
| **Gabriel B. Zanon** | Desenvolvedor Full-Stack | Arquitetura do sistema, API, integração mobile-web |
| **Lucas G. Giachetto** | Desenvolvedor Front-End | Interface do usuário, experiência mobile, UI/UX |
| **Lucas M. Colombo** | Desenvolvedor Back-End | API REST, banco de dados, lógica de negócio |
| **Marcos V. Oliveira** | Engenheiro de Qualidade | Testes, garantia de qualidade, documentação |
| **Kauê H. C. Fidellis** | Product Owner / Scrum Master | Gestão do projeto, requisitos, metodologia ágil |

## 📄 Licença
Este projeto é acadêmico e está disponível para **uso livre com fins de estudo**. Ao reutilizar este código ou suas partes, é necessário:

1. **Creditar os autores** mencionados acima
2. **Manter esta nota de licença** em qualquer distribuição
3. **Não utilizar para fins comerciais** sem autorização prévia

**Smart Supply © 2025** · Todos os direitos reservados.



