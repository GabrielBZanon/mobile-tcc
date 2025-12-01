import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

// URL base da sua API
const API_URL = 'https://api-projeto-kappa.vercel.app';

// Criar instância do axios
const api = axios.create({
  baseURL: API_URL,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Interceptor para adicionar token
api.interceptors.request.use(
  async (config) => {
    const token = await AsyncStorage.getItem('@token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Interceptor para tratamento de erros
api.interceptors.response.use(
  (response) => response,
  (error) => {
    console.error('API Error:', error.response?.data || error.message);
    
    if (error.response?.status === 401) {
      // Token expirado ou inválido
      AsyncStorage.removeItem('@token');
      AsyncStorage.removeItem('@user');
    }
    
    return Promise.reject(error);
  }
);

// Funções da API
export const apiService = {
  // Autenticação
  login: (credentials) => api.post('/auth/login', credentials),
  
  // Produtos
  getProdutos: () => api.get('/produtos'),
  getProdutoById: (id) => api.get(`/produtos/${id}`),
  createProduto: (data) => api.post('/produtos', data),
  updateProduto: (id, data) => api.put(`/produtos/${id}`, data),
  deleteProduto: (id) => api.delete(`/produtos/${id}`),
  
  // Fornecedores
  getFornecedores: () => api.get('/fornecedores'),
  getFornecedorById: (id) => api.get(`/fornecedores/${id}`),
  createFornecedor: (data) => api.post('/fornecedores', data),
  updateFornecedor: (id, data) => api.put(`/fornecedores/${id}`, data),
  deleteFornecedor: (id) => api.delete(`/fornecedores/${id}`),
  
  // Movimentações
  getMovimentacoes: () => api.get('/movimentacoes'),
  getMovimentacaoById: (id) => api.get(`/movimentacoes/${id}`),
  createMovimentacao: (data) => api.post('/movimentacoes', data),
  
  // Dashboard/Estatísticas
  getDashboard: () => api.get('/dashboard'),
  getEstoque: () => api.get('/estoque'),
  
  // Usuários
  getUsuarios: () => api.get('/usuarios'),
  getMeuPerfil: () => api.get('/usuarios/me'),
  updatePerfil: (data) => api.put('/usuarios/me', data),
};

export default api;