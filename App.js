import React, { useState, useEffect } from 'react';
import {
  SafeAreaView,
  ScrollView,
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  RefreshControl,
  Alert,
} from 'react-native';

const API_URL = 'https://api-projeto-kappa.vercel.app';
const WORKING_PROXY = 'https://corsproxy.io/?';

export default function App() {
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(true);
  const [data, setData] = useState({
    produtos: [],
    fornecedores: [],
    movimentacoes: [],
  });
  const [apiStatus, setApiStatus] = useState('🔍 Conectando...');
  const [activeTab, setActiveTab] = useState('dashboard');

  const fetchWithProxy = async (endpoint) => {
    try {
      const proxyUrl = WORKING_PROXY + encodeURIComponent(API_URL + endpoint);
      
      const response = await fetch(proxyUrl, {
        method: 'GET',
        headers: {
          'Accept': 'application/json',
          'Content-Type': 'application/json',
        },
      });
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const result = await response.json();
      return { success: true, data: result };
      
    } catch (error) {
      console.error(`❌ ${endpoint}:`, error.message);
      return { success: false, error: error.message };
    }
  };

  const fetchAllData = async () => {
    try {
      setLoading(true);
      setApiStatus('🔄 Buscando dados da API...');
      
      const endpoints = [
        { key: 'produtos', endpoint: '/produtos' },
        { key: 'fornecedores', endpoint: '/fornecedores' },
        { key: 'movimentacoes', endpoint: '/movimentacoes' },
      ];
      
      const results = await Promise.all(
        endpoints.map(async ({ key, endpoint }) => {
          const result = await fetchWithProxy(endpoint);
          return { key, ...result };
        })
      );
      
      const newData = {
        produtos: [],
        fornecedores: [],
        movimentacoes: [],
      };
      
      let successCount = 0;
      
      results.forEach(result => {
        if (result.success && result.data) {
          newData[result.key] = Array.isArray(result.data) ? result.data : [result.data];
          successCount++;
        } else {
          newData[result.key] = [];
        }
      });
      
      setData(newData);
      
      if (successCount > 0) {
        setApiStatus(`✅ Conectado (${successCount}/3 endpoints)`);
        
        const summary = results
          .map(r => `${r.key}: ${r.success ? '✅' : '❌'}`)
          .join('\n');
        
        Alert.alert(
          'Conexão Estabelecida!',
          `Dados carregados com sucesso:\n\n${summary}`
        );
      } else {
        setApiStatus('❌ Falha na conexão');
        Alert.alert('Erro', 'Não foi possível conectar à API');
      }
      
    } catch (error) {
      console.error('Erro geral:', error);
      setApiStatus('⚠️ Erro inesperado');
      Alert.alert('Erro', error.message);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    if (isLoggedIn) {
      fetchAllData();
    }
  }, [isLoggedIn]);

  const onRefresh = () => {
    setRefreshing(true);
    fetchAllData();
  };

  const renderProdutos = () => {
    if (!data.produtos.length) {
      return <Text style={styles.emptyText}>Nenhum produto encontrado</Text>;
    }

    return data.produtos.map((produto, index) => (
      <View key={index} style={styles.itemCard}>
        <Text style={styles.itemTitle}>{produto.nome || `Produto ${produto.id}`}</Text>
        <View style={styles.row}>
          {produto.preco !== undefined && (
            <Text style={styles.itemText}>
              Preço: R$ {parseFloat(produto.preco).toFixed(2)}
            </Text>
          )}
          {produto.estoque !== undefined && (
            <Text style={styles.itemText}>Estoque: {produto.estoque}</Text>
          )}
        </View>
        {produto.descricao && (
          <Text style={styles.itemDesc}>{produto.descricao}</Text>
        )}
        {produto.categoria && (
          <Text style={styles.itemTag}>{produto.categoria}</Text>
        )}
      </View>
    ));
  };

  const renderFornecedores = () => {
    if (!data.fornecedores.length) {
      return <Text style={styles.emptyText}>Nenhum fornecedor encontrado</Text>;
    }

    return data.fornecedores.map((fornecedor, index) => (
      <View key={index} style={styles.itemCard}>
        <Text style={styles.itemTitle}>{fornecedor.nome || `Fornecedor ${fornecedor.id}`}</Text>
        {fornecedor.email && (
          <Text style={styles.itemText}>Email: {fornecedor.email}</Text>
        )}
        {fornecedor.telefone && (
          <Text style={styles.itemText}>Telefone: {fornecedor.telefone}</Text>
        )}
        {fornecedor.cnpj && (
          <Text style={styles.itemText}>CNPJ: {fornecedor.cnpj}</Text>
        )}
        {fornecedor.endereco && (
          <Text style={styles.itemDesc}>Endereço: {fornecedor.endereco}</Text>
        )}
      </View>
    ));
  };

  const renderMovimentacoes = () => {
    if (!data.movimentacoes.length) {
      return <Text style={styles.emptyText}>Nenhuma movimentação encontrada</Text>;
    }

    return data.movimentacoes.map((mov, index) => (
      <View key={index} style={styles.itemCard}>
        <View style={styles.rowBetween}>
          <Text style={styles.itemTitle}>
            {mov.produto_nome || `Movimentação ${mov.id}`}
          </Text>
          {mov.tipo && (
            <Text style={[
              styles.movType,
              { backgroundColor: mov.tipo === 'entrada' ? '#4CAF50' : '#F44336' }
            ]}>
              {mov.tipo.toUpperCase()}
            </Text>
          )}
        </View>
        {mov.quantidade !== undefined && (
          <Text style={styles.itemText}>Quantidade: {mov.quantidade}</Text>
        )}
        {mov.data && (
          <Text style={styles.itemText}>
            Data: {new Date(mov.data).toLocaleDateString('pt-BR')}
          </Text>
        )}
        {mov.motivo && (
          <Text style={styles.itemText}>Motivo: {mov.motivo}</Text>
        )}
        {mov.observacao && (
          <Text style={styles.itemDesc}>Obs: {mov.observacao}</Text>
        )}
      </View>
    ));
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Cabeçalho */}
      <View style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>Sistema Mobile</Text>
          <Text style={styles.headerSubtitle}>{apiStatus}</Text>
        </View>
        <TouchableOpacity onPress={() => setIsLoggedIn(false)}>
          <Text style={styles.logoutText}>Sair</Text>
        </TouchableOpacity>
      </View>

      {/* Abas de Navegação */}
      <View style={styles.tabsContainer}>
        <TouchableOpacity 
          style={[styles.tab, activeTab === 'dashboard' && styles.tabActive]}
          onPress={() => setActiveTab('dashboard')}
        >
          <Text style={[styles.tabText, activeTab === 'dashboard' && styles.tabTextActive]}>
            📊 Dashboard
          </Text>
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={[styles.tab, activeTab === 'produtos' && styles.tabActive]}
          onPress={() => setActiveTab('produtos')}
        >
          <Text style={[styles.tabText, activeTab === 'produtos' && styles.tabTextActive]}>
            📦 Produtos ({data.produtos.length})
          </Text>
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={[styles.tab, activeTab === 'fornecedores' && styles.tabActive]}
          onPress={() => setActiveTab('fornecedores')}
        >
          <Text style={[styles.tabText, activeTab === 'fornecedores' && styles.tabTextActive]}>
            🏢 Fornecedores ({data.fornecedores.length})
          </Text>
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={[styles.tab, activeTab === 'movimentacoes' && styles.tabActive]}
          onPress={() => setActiveTab('movimentacoes')}
        >
          <Text style={[styles.tabText, activeTab === 'movimentacoes' && styles.tabTextActive]}>
            🔄 Movimentações ({data.movimentacoes.length})
          </Text>
        </TouchableOpacity>
      </View>

      {/* Conteúdo Principal */}
      <ScrollView
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        contentContainerStyle={styles.content}
      >
        {loading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#3498db" />
            <Text style={styles.loadingText}>Carregando dados...</Text>
          </View>
        ) : (
          <>
            {activeTab === 'dashboard' && (
              <View>
                {/* Cards de Estatísticas */}
                <View style={styles.statsContainer}>
                  <View style={[styles.statCard, { backgroundColor: '#3498db' }]}>
                    <Text style={styles.statNumber}>{data.produtos.length}</Text>
                    <Text style={styles.statLabel}>Produtos</Text>
                  </View>
                  
                  <View style={[styles.statCard, { backgroundColor: '#2ecc71' }]}>
                    <Text style={styles.statNumber}>{data.fornecedores.length}</Text>
                    <Text style={styles.statLabel}>Fornecedores</Text>
                  </View>
                  
                  <View style={[styles.statCard, { backgroundColor: '#e74c3c' }]}>
                    <Text style={styles.statNumber}>{data.movimentacoes.length}</Text>
                    <Text style={styles.statLabel}>Movimentações</Text>
                  </View>
                </View>

                {/* Resumo */}
                <View style={styles.section}>
                  <Text style={styles.sectionTitle}>Resumo do Sistema</Text>
                  <Text style={styles.summaryText}>
                    📊 Sistema conectado à API com sucesso!
                  </Text>
                  <Text style={styles.summaryText}>
                    📦 {data.produtos.length} produtos cadastrados
                  </Text>
                  <Text style={styles.summaryText}>
                    🏢 {data.fornecedores.length} fornecedores cadastrados
                  </Text>
                  <Text style={styles.summaryText}>
                    🔄 {data.movimentacoes.length} movimentações registradas
                  </Text>
                  <Text style={styles.summaryText}>
                    🌐 Usando proxy: corsproxy.io
                  </Text>
                </View>

                {/* Últimas Movimentações */}
                <View style={styles.section}>
                  <Text style={styles.sectionTitle}>Últimas Movimentações</Text>
                  {renderMovimentacoes().slice(0, 3)}
                </View>
              </View>
            )}

            {activeTab === 'produtos' && (
              <View style={styles.section}>
                <View style={styles.sectionHeader}>
                  <Text style={styles.sectionTitle}>Produtos ({data.produtos.length})</Text>
                  <TouchableOpacity onPress={onRefresh}>
                    <Text style={styles.refreshText}>🔄 Atualizar</Text>
                  </TouchableOpacity>
                </View>
                {renderProdutos()}
              </View>
            )}

            {activeTab === 'fornecedores' && (
              <View style={styles.section}>
                <View style={styles.sectionHeader}>
                  <Text style={styles.sectionTitle}>Fornecedores ({data.fornecedores.length})</Text>
                  <TouchableOpacity onPress={onRefresh}>
                    <Text style={styles.refreshText}>🔄 Atualizar</Text>
                  </TouchableOpacity>
                </View>
                {renderFornecedores()}
              </View>
            )}

            {activeTab === 'movimentacoes' && (
              <View style={styles.section}>
                <View style={styles.sectionHeader}>
                  <Text style={styles.sectionTitle}>Movimentações ({data.movimentacoes.length})</Text>
                  <TouchableOpacity onPress={onRefresh}>
                    <Text style={styles.refreshText}>🔄 Atualizar</Text>
                  </TouchableOpacity>
                </View>
                {renderMovimentacoes()}
              </View>
            )}

            {/* Rodapé Informativo */}
            <View style={styles.footer}>
              <Text style={styles.footerText}>✅ Conectado à API: {API_URL}</Text>
              <Text style={styles.footerText}>🔄 Última atualização: {new Date().toLocaleTimeString('pt-BR')}</Text>
              <Text style={styles.footerText}>🔧 Usando proxy CORS: corsproxy.io</Text>
            </View>
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    backgroundColor: '#2c3e50',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FFF',
  },
  headerSubtitle: {
    fontSize: 12,
    color: '#ecf0f1',
    opacity: 0.9,
    marginTop: 2,
  },
  logoutText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '500',
  },
  tabsContainer: {
    flexDirection: 'row',
    backgroundColor: '#FFF',
    borderBottomWidth: 1,
    borderBottomColor: '#bdc3c7',
  },
  tab: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
  },
  tabActive: {
    borderBottomWidth: 3,
    borderBottomColor: '#3498db',
  },
  tabText: {
    fontSize: 12,
    color: '#7f8c8d',
    fontWeight: '500',
  },
  tabTextActive: {
    color: '#3498db',
    fontWeight: 'bold',
  },
  content: {
    paddingBottom: 30,
  },
  loadingContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 40,
  },
  loadingText: {
    marginTop: 20,
    fontSize: 16,
    color: '#666',
  },
  statsContainer: {
    flexDirection: 'row',
    padding: 15,
  },
  statCard: {
    flex: 1,
    margin: 5,
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  statNumber: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FFF',
    marginBottom: 5,
  },
  statLabel: {
    fontSize: 12,
    color: '#FFF',
    opacity: 0.9,
  },
  section: {
    backgroundColor: '#FFF',
    margin: 10,
    marginTop: 0,
    borderRadius: 8,
    padding: 15,
    borderWidth: 1,
    borderColor: '#ecf0f1',
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
    paddingBottom: 10,
    borderBottomWidth: 2,
    borderBottomColor: '#ecf0f1',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#2980b9',
  },
  refreshText: {
    color: '#3498db',
    fontSize: 14,
    fontWeight: '500',
  },
  summaryText: {
    fontSize: 14,
    color: '#34495e',
    marginBottom: 8,
    paddingLeft: 5,
  },
  itemCard: {
    backgroundColor: '#F9F9F9',
    padding: 15,
    borderRadius: 6,
    marginBottom: 10,
    borderLeftWidth: 4,
    borderLeftColor: '#3498db',
  },
  itemTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#2c3e50',
    marginBottom: 8,
  },
  itemText: {
    fontSize: 14,
    color: '#34495e',
    marginBottom: 3,
  },
  itemDesc: {
    fontSize: 13,
    color: '#7f8c8d',
    fontStyle: 'italic',
    marginTop: 5,
  },
  itemTag: {
    fontSize: 12,
    color: '#3498db',
    backgroundColor: '#EBF5FB',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 12,
    alignSelf: 'flex-start',
    marginTop: 5,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
  },
  rowBetween: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  movType: {
    fontSize: 11,
    fontWeight: 'bold',
    color: '#FFF',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 12,
  },
  emptyText: {
    textAlign: 'center',
    color: '#7f8c8d',
    fontStyle: 'italic',
    padding: 20,
  },
  footer: {
    backgroundColor: '#FFF',
    margin: 10,
    padding: 15,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#3498db',
  },
  footerText: {
    fontSize: 12,
    color: '#34495e',
    marginBottom: 5,
  },
});