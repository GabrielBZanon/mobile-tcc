import { apiService } from './api';
import AsyncStorage from '@react-native-async-storage/async-storage';

export const authService = {
  // Login
  login: async (email, password) => {
    try {
      const response = await apiService.login({ email, password });
      
      if (response.data?.token) {
        // Salvar token e dados do usuário
        await AsyncStorage.setItem('@token', response.data.token);
        await AsyncStorage.setItem('@user', JSON.stringify(response.data.user));
        return { success: true, data: response.data };
      }
      
      throw new Error('Token não recebido');
    } catch (error) {
      console.error('Login error:', error);
      throw error;
    }
  },
  
  // Logout
  logout: async () => {
    try {
      await AsyncStorage.removeItem('@token');
      await AsyncStorage.removeItem('@user');
      return { success: true };
    } catch (error) {
      console.error('Logout error:', error);
      throw error;
    }
  },
  
  // Verificar se está autenticado
  isAuthenticated: async () => {
    try {
      const token = await AsyncStorage.getItem('@token');
      const user = await AsyncStorage.getItem('@user');
      return !!(token && user);
    } catch (error) {
      console.error('Auth check error:', error);
      return false;
    }
  },
  
  // Obter dados do usuário
  getUser: async () => {
    try {
      const userString = await AsyncStorage.getItem('@user');
      return userString ? JSON.parse(userString) : null;
    } catch (error) {
      console.error('Get user error:', error);
      return null;
    }
  },
  
  // Obter token
  getToken: async () => {
    try {
      return await AsyncStorage.getItem('@token');
    } catch (error) {
      console.error('Get token error:', error);
      return null;
    }
  },
  
  // Atualizar dados do usuário
  updateUser: async (userData) => {
    try {
      await AsyncStorage.setItem('@user', JSON.stringify(userData));
      return { success: true };
    } catch (error) {
      console.error('Update user error:', error);
      throw error;
    }
  },
};