import AsyncStorage from '@react-native-async-storage/async-storage';

export const storageService = {
  // Salvar dados
  setItem: async (key, value) => {
    try {
      const stringValue = typeof value === 'object' ? JSON.stringify(value) : value;
      await AsyncStorage.setItem(key, stringValue);
      return true;
    } catch (error) {
      console.error('Storage set error:', error);
      return false;
    }
  },
  
  // Obter dados
  getItem: async (key) => {
    try {
      const value = await AsyncStorage.getItem(key);
      if (!value) return null;
      
      try {
        return JSON.parse(value);
      } catch {
        return value;
      }
    } catch (error) {
      console.error('Storage get error:', error);
      return null;
    }
  },
  
  // Remover dados
  removeItem: async (key) => {
    try {
      await AsyncStorage.removeItem(key);
      return true;
    } catch (error) {
      console.error('Storage remove error:', error);
      return false;
    }
  },
  
  // Limpar todos os dados
  clearAll: async () => {
    try {
      await AsyncStorage.clear();
      return true;
    } catch (error) {
      console.error('Storage clear error:', error);
      return false;
    }
  },
  
  // Obter múltiplos itens
  getMultiple: async (keys) => {
    try {
      const values = await AsyncStorage.multiGet(keys);
      return values.reduce((acc, [key, value]) => {
        if (value !== null) {
          try {
            acc[key] = JSON.parse(value);
          } catch {
            acc[key] = value;
          }
        }
        return acc;
      }, {});
    } catch (error) {
      console.error('Storage multi-get error:', error);
      return {};
    }
  },
};