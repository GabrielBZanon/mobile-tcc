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
  Linking,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { apiService } from '../services/api';
import { mockData } from '../services/dataMock';
import { globalStyles } from '../styles/global';
import { colors } from '../styles/colors';
import { formatPhone } from '../utils/formatters';

const FornecedoresScreen = ({ navigation }) => {
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [fornecedores, setFornecedores] = useState([]);
  const [searchText, setSearchText] = useState('');
  const [apiOnline, setApiOnline] = useState(false);
  const [filter, setFilter] = useState('todos'); // todos, ativos, inativos

  const loadFornecedores = async () => {
    try {
      setLoading(true);
      
      let fornecedoresData;
      try {
        const response = await apiService.getFornecedores();
        fornecedoresData = response.data;
        setApiOnline(true);
      } catch (apiError) {
        fornecedoresData = mockData.fornecedores;
        setApiOnline(false);
      }
      
      // Filtrar fornecedores
      let filtered = [...fornecedoresData];
      
      if (filter === 'ativos') {
        filtered = filtered.filter(f => f.status === 'ativo');
      } else if (filter === 'inativos') {
        filtered = filtered.filter(f => f.status === 'inativo');
      }
      
      // Aplicar busca
      if (searchText) {
        filtered = filtered.filter(f =>
          f.nome?.toLowerCase().includes(searchText.toLowerCase()) ||
          f.cnpj?.includes(searchText) ||
          f.email?.toLowerCase().includes(searchText.toLowerCase()) ||
          f.responsavel?.toLowerCase().includes(searchText.toLowerCase())
        );
      }
      
      setFornecedores(filtered);
    } catch (error) {
      console.error('Error loading fornecedores:', error);
      setFornecedores(mockData.fornecedores);
      setApiOnline(false);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadFornecedores();
  }, [filter, searchText]);

  const onRefresh = () => {
    setRefreshing(true);
    loadFornecedores();
  };

  const handleCall = (phone) => {
    if (phone) {
      const phoneNumber = phone.replace(/\D/g, '');
      Linking.openURL(`tel:${phoneNumber}`).catch(err => {
        Alert.alert('Erro', 'Não foi possível fazer a ligação');
      });
    }
  };

  const handleEmail = (email) => {
    if (email) {
      Linking.openURL(`mailto:${email}`).catch(err => {
        Alert.alert('Erro', 'Não foi possível abrir o email');
      });
    }
  };

  const renderFornecedor = ({ item }) => (
    <TouchableOpacity
      style={styles.fornecedorCard}
      onPress={() => navigation.navigate('FornecedorDetalhes', { fornecedorId: item.id })}
      activeOpacity={0.7}
    >
      <View style={styles.fornecedorHeader}>
        <View style={styles.fornecedorInfo}>
          <Text style={styles.fornecedorNome} numberOfLines={1}>
            {item.nome}
          </Text>
          <Text style={styles.fornecedorCnpj}>{item.cnpj || 'CNPJ não informado'}</Text>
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
      
      <View style={styles.fornecedorDetails}>
        <View style={styles.detailRow}>
          <Icon name="person" size={16} color={colors.gray} />
          <Text style={styles.detailText} numberOfLines={1}>
            {item.responsavel || 'Responsável não informado'}
          </Text>
        </View>
        
        {item.email && (
          <TouchableOpacity 
            style={styles.detailRow}
            onPress={() => handleEmail(item.email)}
            activeOpacity={0.6}
          >
            <Icon name="email" size={16} color={colors.primary} />
            <Text style={[styles.detailText, styles.linkText]} numberOfLines={1}>
              {item.email}
            </Text>
          </TouchableOpacity>
        )}
        
        {item.telefone && (
          <TouchableOpacity 
            style={styles.detailRow}
            onPress={() => handleCall(item.telefone)}
            activeOpacity={0.6}
          >
            <Icon name="phone" size={16} color={colors.primary} />
            <Text style={[styles.detailText, styles.linkText]}>
              {formatPhone(item.telefone)}
            </Text>
          </TouchableOpacity>
        )}
      </View>
      
      <View style={styles.fornecedorFooter}>
        <View style={styles.produtosCount}>
          <Icon name="inventory" size={16} color={colors.gray} />
          <Text style={styles.produtosText}>
            {item.total_produtos || 0} produto{item.total_produtos !== 1 ? 's' : ''}
          </Text>
        </View>
        
        <View style={styles.actions}>
          <TouchableOpacity 
            style={styles.actionButton}
            onPress={() => handleEmail(item.email)}
            disabled={!item.email}
          >
            <Icon name="email" size={20} color={item.email ? colors.primary : colors.gray} />
          </TouchableOpacity>
          <TouchableOpacity 
            style={styles.actionButton}
            onPress={() => handleCall(item.telefone)}
            disabled={!item.telefone}
          >
            <Icon name="phone" size={20} color={item.telefone ? colors.primary : colors.gray} />
          </TouchableOpacity>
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
          <Text style={styles.title}>Fornecedores</Text>
          <Text style={styles.subtitle}>
            {fornecedores.length} fornecedore{fornecedores.length !== 1 ? 's' : ''} encontrado{fornecedores.length !== 1 ? 's' : ''}
          </Text>
        </View>
        <TouchableOpacity 
          style={styles.addButton}
          onPress={() => navigation.navigate('NovoFornecedor')}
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
            placeholder="Buscar fornecedores..."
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
      <View style={styles.filtersContainer}>
        <FilterButton label="Todos" value="todos" icon="apps" />
        <FilterButton label="Ativos" value="ativos" icon="check-circle" />
        <FilterButton label="Inativos" value="inativos" icon="block" />
      </View>

      {/* Lista de Fornecedores */}
      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      ) : (
        <FlatList
          data={fornecedores}
          renderItem={renderFornecedor}
          keyExtractor={(item) => item.id?.toString() || Math.random().toString()}
          contentContainerStyle={styles.listContainer}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Icon name="business" size={64} color={colors.lightGray} />
              <Text style={styles.emptyText}>Nenhum fornecedor encontrado</Text>
              <Text style={styles.emptySubtext}>
                {searchText ? 'Tente outra busca' : 'Adicione seu primeiro fornecedor'}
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
          onPress={() => navigation.navigate('NovoFornecedor')}
        >
          <Icon name="add-business" size={20} color={colors.primary} />
          <Text style={styles.quickActionText}>Novo Fornecedor</Text>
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
    backgroundColor: colors.fornecedores,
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
    flexDirection: 'row',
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
    backgroundColor: colors.fornecedores + '20',
  },
  filterText: {
    fontSize: 14,
    color: colors.gray,
    marginLeft: 6,
  },
  filterTextActive: {
    color: colors.fornecedores,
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
  fornecedorCard: {
    backgroundColor: colors.white,
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    ...globalStyles.shadowSm,
  },
  fornecedorHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  fornecedorInfo: {
    flex: 1,
    marginRight: 12,
  },
  fornecedorNome: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text.primary,
    marginBottom: 4,
  },
  fornecedorCnpj: {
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
  fornecedorDetails: {
    marginBottom: 12,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
  },
  detailText: {
    fontSize: 14,
    color: colors.gray,
    marginLeft: 8,
    flex: 1,
  },
  linkText: {
    color: colors.primary,
    textDecorationLine: 'underline',
  },
  fornecedorFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: colors.lightGray,
  },
  produtosCount: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  produtosText: {
    fontSize: 14,
    color: colors.gray,
    marginLeft: 6,
  },
  actions: {
    flexDirection: 'row',
  },
  actionButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.lightGray,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 8,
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
  statusText: {
    fontSize: 14,
    color: colors.gray,
    marginLeft: 6,
  },
  quickAction: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  quickActionText: {
    fontSize: 14,
    color: colors.fornecedores,
    fontWeight: '500',
    marginLeft: 4,
  },
};

export default FornecedoresScreen;