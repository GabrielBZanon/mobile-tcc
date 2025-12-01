import React, { useState, useEffect } from 'react';
import {
  SafeAreaView,
  View,
  Text,
  FlatList,
  TouchableOpacity,
  TextInput,
  ActivityIndicator,
  RefreshControl,
  Alert,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { apiService } from '../services/api';
import { mockData } from '../services/dataMock';
import { useAuth } from '../context/AuthContext';
import { globalStyles } from '../styles/global';
import { colors } from '../styles/colors';
import { formatCurrency } from '../utils/formatters';

const ProdutosScreen = ({ navigation }) => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [produtos, setProdutos] = useState([]);
  const [searchText, setSearchText] = useState('');
  const [apiOnline, setApiOnline] = useState(false);
  const [filter, setFilter] = useState('todos'); // todos, ativos, inativos, baixo_estoque

  const loadProdutos = async () => {
    try {
      setLoading(true);
      
      let produtosData;
      try {
        const response = await apiService.getProdutos();
        produtosData = response.data;
        setApiOnline(true);
      } catch (apiError) {
        produtosData = mockData.produtos;
        setApiOnline(false);
      }
      
      // Filtrar produtos
      let filtered = [...produtosData];
      
      if (filter === 'ativos') {
        filtered = filtered.filter(p => p.status === 'ativo');
      } else if (filter === 'inativos') {
        filtered = filtered.filter(p => p.status === 'inativo');
      } else if (filter === 'baixo_estoque') {
        filtered = filtered.filter(p => (p.estoque || 0) < (p.estoque_minimo || 10));
      }
      
      // Aplicar busca
      if (searchText) {
        filtered = filtered.filter(p =>
          p.nome?.toLowerCase().includes(searchText.toLowerCase()) ||
          p.codigo?.toLowerCase().includes(searchText.toLowerCase()) ||
          p.categoria?.toLowerCase().includes(searchText.toLowerCase())
        );
      }
      
      setProdutos(filtered);
    } catch (error) {
      console.error('Error loading produtos:', error);
      setProdutos(mockData.produtos);
      setApiOnline(false);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadProdutos();
  }, [filter, searchText]);

  const onRefresh = () => {
    setRefreshing(true);
    loadProdutos();
  };

  const renderProduto = ({ item }) => (
    <TouchableOpacity
      style={styles.produtoCard}
      onPress={() => navigation.navigate('ProdutoDetalhes', { produtoId: item.id })}
      activeOpacity={0.7}
    >
      <View style={styles.produtoHeader}>
        <View style={styles.produtoInfo}>
          <Text style={styles.produtoNome} numberOfLines={1}>
            {item.nome}
          </Text>
          <Text style={styles.produtoCodigo}>{item.codigo}</Text>
        </View>
        <View style={[
          styles.statusBadge,
          { backgroundColor: item.status === 'ativo' ? colors.success + '20' : colors.error + '20' }
        ]}>
          <Text style={[
            styles.statusText,
            { color: item.status === 'ativo' ? colors.success : colors.error }
          ]}>
            {item.status === 'ativo' ? 'Ativo' : 'Inativo'}
          </Text>
        </View>
      </View>
      
      <View style={styles.produtoDetails}>
        <View style={styles.detailItem}>
          <Icon name="category" size={16} color={colors.gray} />
          <Text style={styles.detailText}>{item.categoria || 'Sem categoria'}</Text>
        </View>
        <View style={styles.detailItem}>
          <Icon name="warehouse" size={16} color={colors.gray} />
          <Text style={[
            styles.detailText,
            { color: item.estoque < (item.estoque_minimo || 10) ? colors.error : colors.success }
          ]}>
            Estoque: {item.estoque || 0}
          </Text>
        </View>
      </View>
      
      <View style={styles.produtoFooter}>
        <Text style={styles.preco}>{formatCurrency(item.preco)}</Text>
        <View style={styles.fornecedorBadge}>
          <Icon name="business" size={14} color={colors.gray} />
          <Text style={styles.fornecedorText} numberOfLines={1}>
            {item.fornecedor_nome || 'Fornecedor não especificado'}
          </Text>
        </View>
      </View>
    </TouchableOpacity>
  );

  const FilterButton = ({ label, value, icon }) => (
    <TouchableOpacity
      style={[
        styles.filterButton,
        filter === value && styles.filterButtonActive
      ]}
      onPress={() => setFilter(value)}
    >
      <Icon 
        name={icon} 
        size={18} 
        color={filter === value ? colors.primary : colors.gray} 
      />
      <Text style={[
        styles.filterText,
        filter === value && styles.filterTextActive
      ]}>
        {label}
      </Text>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={globalStyles.safeArea}>
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>Produtos</Text>
          <Text style={styles.subtitle}>
            {produtos.length} produto{produtos.length !== 1 ? 's' : ''} encontrado{produtos.length !== 1 ? 's' : ''}
          </Text>
        </View>
        <TouchableOpacity 
          style={styles.addButton}
          onPress={() => navigation.navigate('NovoProduto')}
        >
          <Icon name="add" size={24} color={colors.white} />
        </TouchableOpacity>
      </View>

      {/* Barra de Busca */}
      <View style={styles.searchContainer}>
        <View style={styles.searchInputContainer}>
          <Icon name="search" size={20} color={colors.gray} style={styles.searchIcon} />
          <TextInput
            style={styles.searchInput}
            placeholder="Buscar produtos..."
            value={searchText}
            onChangeText={setSearchText}
          />
          {searchText ? (
            <TouchableOpacity onPress={() => setSearchText('')}>
              <Icon name="close" size={20} color={colors.gray} />
            </TouchableOpacity>
          ) : null}
        </View>
      </View>

      {/* Filtros */}
      <ScrollView 
        horizontal 
        showsHorizontalScrollIndicator={false}
        style={styles.filtersContainer}
      >
        <FilterButton label="Todos" value="todos" icon="apps" />
        <FilterButton label="Ativos" value="ativos" icon="check-circle" />
        <FilterButton label="Inativos" value="inativos" icon="block" />
        <FilterButton label="Baixo Estoque" value="baixo_estoque" icon="warning" />
      </ScrollView>

      {/* Lista de Produtos */}
      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      ) : (
        <FlatList
          data={produtos}
          renderItem={renderProduto}
          keyExtractor={(item) => item.id?.toString() || Math.random().toString()}
          contentContainerStyle={styles.listContainer}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Icon name="inventory" size={64} color={colors.lightGray} />
              <Text style={styles.emptyText}>Nenhum produto encontrado</Text>
              <Text style={styles.emptySubtext}>
                {searchText ? 'Tente outra busca' : 'Adicione seu primeiro produto'}
              </Text>
            </View>
          }
        />
      )}

      {/* Status Bar */}
      <View style={styles.statusBar}>
        <View style={styles.statusInfo}>
          <Icon 
            name={apiOnline ? 'cloud-done' : 'cloud-off'} 
            size={16} 
            color={apiOnline ? colors.success : colors.warning} 
          />
          <Text style={styles.statusText}>
            {apiOnline ? 'Conectado à API' : 'Modo offline'}
          </Text>
        </View>
        <TouchableOpacity 
          style={styles.quickAction}
          onPress={() => navigation.navigate('NovoProduto')}
        >
          <Icon name="add-circle" size={20} color={colors.primary} />
          <Text style={styles.quickActionText}>Novo Produto</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

const styles = {
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    backgroundColor: colors.white,
    borderBottomWidth: 1,
    borderBottomColor: colors.lightGray,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: colors.text.primary,
  },
  subtitle: {
    fontSize: 14,
    color: colors.gray,
    marginTop: 4,
  },
  addButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    ...globalStyles.shadowSm,
  },
  searchContainer: {
    paddingHorizontal: 20,
    paddingVertical: 12,
    backgroundColor: colors.white,
  },
  searchInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.lightGray,
    borderRadius: 8,
    paddingHorizontal: 12,
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    height: 44,
    fontSize: 16,
    color: colors.text.primary,
  },
  filtersContainer: {
    paddingHorizontal: 20,
    paddingVertical: 12,
    backgroundColor: colors.white,
  },
  filterButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.lightGray,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    marginRight: 8,
  },
  filterButtonActive: {
    backgroundColor: colors.primary + '20',
  },
  filterText: {
    fontSize: 14,
    color: colors.gray,
    marginLeft: 6,
  },
  filterTextActive: {
    color: colors.primary,
    fontWeight: '500',
  },
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 40,
  },
  listContainer: {
    padding: 20,
    paddingBottom: 100,
  },
  produtoCard: {
    backgroundColor: colors.white,
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    ...globalStyles.shadowSm,
  },
  produtoHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  produtoInfo: {
    flex: 1,
    marginRight: 12,
  },
  produtoNome: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text.primary,
    marginBottom: 4,
  },
  produtoCodigo: {
    fontSize: 13,
    color: colors.gray,
    backgroundColor: colors.lightGray,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
    alignSelf: 'flex-start',
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '500',
  },
  produtoDetails: {
    flexDirection: 'row',
    marginBottom: 12,
  },
  detailItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 16,
  },
  detailText: {
    fontSize: 14,
    color: colors.gray,
    marginLeft: 4,
  },
  produtoFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: colors.lightGray,
  },
  preco: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.primary,
  },
  fornecedorBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.lightGray,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    maxWidth: '50%',
  },
  fornecedorText: {
    fontSize: 12,
    color: colors.gray,
    marginLeft: 4,
  },
  emptyContainer: {
    alignItems: 'center',
    paddingVertical: 60,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: '500',
    color: colors.gray,
    marginTop: 16,
  },
  emptySubtext: {
    fontSize: 14,
    color: colors.gray,
    marginTop: 8,
    textAlign: 'center',
  },
  statusBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 12,
    backgroundColor: colors.white,
    borderTopWidth: 1,
    borderTopColor: colors.lightGray,
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
  },
  statusInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  quickAction: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  quickActionText: {
    fontSize: 14,
    color: colors.primary,
    fontWeight: '500',
    marginLeft: 4,
  },
};

export default ProdutosScreen;