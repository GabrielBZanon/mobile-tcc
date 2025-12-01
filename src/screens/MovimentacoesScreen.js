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
  Modal,
  ScrollView,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import DateTimePicker from '@react-native-community/datetimepicker';
import { apiService } from '../services/api';
import { mockData } from '../services/dataMock';
import { globalStyles } from '../styles/global';
import { colors } from '../styles/colors';
import { formatCurrency, formatDate, formatDateTime } from '../utils/formatters';

const MovimentacoesScreen = ({ navigation }) => {
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [movimentacoes, setMovimentacoes] = useState([]);
  const [searchText, setSearchText] = useState('');
  const [apiOnline, setApiOnline] = useState(false);
  const [filter, setFilter] = useState('todas'); // todas, entrada, saida, ajuste
  const [showFilterModal, setShowFilterModal] = useState(false);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [dateFilter, setDateFilter] = useState(null);
  const [selectedMovimentacao, setSelectedMovimentacao] = useState(null);
  const [showDetailsModal, setShowDetailsModal] = useState(false);

  const loadMovimentacoes = async () => {
    try {
      setLoading(true);
      
      let movimentacoesData;
      try {
        const response = await apiService.getMovimentacoes();
        movimentacoesData = response.data;
        setApiOnline(true);
      } catch (apiError) {
        movimentacoesData = mockData.movimentacoes;
        setApiOnline(false);
      }
      
      // Filtrar movimentações
      let filtered = [...movimentacoesData];
      
      if (filter === 'entrada') {
        filtered = filtered.filter(m => m.tipo === 'entrada');
      } else if (filter === 'saida') {
        filtered = filtered.filter(m => m.tipo === 'saida');
      } else if (filter === 'ajuste') {
        filtered = filtered.filter(m => m.tipo === 'ajuste');
      }
      
      // Filtrar por data
      if (dateFilter) {
        const filterDate = new Date(dateFilter);
        filtered = filtered.filter(m => {
          const movDate = new Date(m.data);
          return (
            movDate.getDate() === filterDate.getDate() &&
            movDate.getMonth() === filterDate.getMonth() &&
            movDate.getFullYear() === filterDate.getFullYear()
          );
        });
      }
      
      // Aplicar busca
      if (searchText) {
        filtered = filtered.filter(m =>
          m.produto_nome?.toLowerCase().includes(searchText.toLowerCase()) ||
          m.motivo?.toLowerCase().includes(searchText.toLowerCase()) ||
          m.observacao?.toLowerCase().includes(searchText.toLowerCase()) ||
          (m.cliente && m.cliente.toLowerCase().includes(searchText.toLowerCase())) ||
          (m.fornecedor_nome && m.fornecedor_nome.toLowerCase().includes(searchText.toLowerCase()))
        );
      }
      
      // Ordenar por data (mais recente primeiro)
      filtered.sort((a, b) => new Date(b.data) - new Date(a.data));
      
      setMovimentacoes(filtered);
    } catch (error) {
      console.error('Error loading movimentacoes:', error);
      setMovimentacoes(mockData.movimentacoes);
      setApiOnline(false);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadMovimentacoes();
  }, [filter, dateFilter, searchText]);

  const onRefresh = () => {
    setRefreshing(true);
    loadMovimentacoes();
  };

  const handleDateChange = (event, selectedDate) => {
    setShowDatePicker(false);
    if (selectedDate) {
      setDateFilter(selectedDate);
    }
  };

  const clearDateFilter = () => {
    setDateFilter(null);
  };

  const handleShowDetails = (movimentacao) => {
    setSelectedMovimentacao(movimentacao);
    setShowDetailsModal(true);
  };

  const getTipoIcon = (tipo) => {
    switch (tipo) {
      case 'entrada':
        return { icon: 'arrow-downward', color: colors.success, label: 'Entrada' };
      case 'saida':
        return { icon: 'arrow-upward', color: colors.error, label: 'Saída' };
      case 'ajuste':
        return { icon: 'swap-horiz', color: colors.warning, label: 'Ajuste' };
      default:
        return { icon: 'help', color: colors.gray, label: 'Desconhecido' };
    }
  };

  const renderMovimentacao = ({ item }) => {
    const tipoInfo = getTipoIcon(item.tipo);
    
    return (
      <TouchableOpacity
        style={styles.movimentacaoCard}
        onPress={() => handleShowDetails(item)}
        activeOpacity={0.7}
      >
        <View style={styles.movimentacaoHeader}>
          <View style={[styles.tipoIcon, { backgroundColor: tipoInfo.color + '20' }]}>
            <Icon name={tipoInfo.icon} size={20} color={tipoInfo.color} />
          </View>
          <View style={styles.movimentacaoInfo}>
            <Text style={styles.produtoNome} numberOfLines={1}>
              {item.produto_nome || 'Produto não especificado'}
            </Text>
            <Text style={styles.movimentacaoDetails}>
              {tipoInfo.label} • {item.quantidade} unidade{item.quantidade !== 1 ? 's' : ''}
            </Text>
          </View>
          <View style={styles.movimentacaoRight}>
            <Text style={styles.movimentacaoDate}>
              {formatDate(item.data)}
            </Text>
            <Text style={[styles.quantidade, { color: tipoInfo.color }]}>
              {item.tipo === 'entrada' ? '+' : '-'}{item.quantidade}
            </Text>
          </View>
        </View>
        
        <View style={styles.movimentacaoFooter}>
          <Text style={styles.motivo} numberOfLines={1}>
            {item.motivo || 'Sem motivo especificado'}
          </Text>
          {item.cliente ? (
            <View style={styles.clienteTag}>
              <Icon name="person" size={12} color={colors.gray} />
              <Text style={styles.clienteText} numberOfLines={1}>
                {item.cliente}
              </Text>
            </View>
          ) : item.fornecedor_nome ? (
            <View style={styles.fornecedorTag}>
              <Icon name="business" size={12} color={colors.gray} />
              <Text style={styles.fornecedorText} numberOfLines={1}>
                {item.fornecedor_nome}
              </Text>
            </View>
          ) : null}
        </View>
      </TouchableOpacity>
    );
  };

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

  const renderDetailsModal = () => (
    <Modal
      visible={showDetailsModal}
      animationType="slide"
      transparent={true}
      onRequestClose={() => setShowDetailsModal(false)}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          {selectedMovimentacao && (
            <>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>Detalhes da Movimentação</Text>
                <TouchableOpacity onPress={() => setShowDetailsModal(false)}>
                  <Icon name="close" size={24} color={colors.gray} />
                </TouchableOpacity>
              </View>
              
              <ScrollView style={styles.modalBody}>
                <View style={styles.detailSection}>
                  <Text style={styles.detailLabel}>Produto</Text>
                  <Text style={styles.detailValue}>
                    {selectedMovimentacao.produto_nome || 'Não especificado'}
                  </Text>
                </View>
                
                <View style={styles.detailSection}>
                  <Text style={styles.detailLabel}>Tipo</Text>
                  <View style={styles.detailRow}>
                    <View style={[
                      styles.tipoBadge,
                      { backgroundColor: getTipoIcon(selectedMovimentacao.tipo).color + '20' }
                    ]}>
                      <Text style={[
                        styles.tipoBadgeText,
                        { color: getTipoIcon(selectedMovimentacao.tipo).color }
                      ]}>
                        {getTipoIcon(selectedMovimentacao.tipo).label}
                      </Text>
                    </View>
                  </View>
                </View>
                
                <View style={styles.detailGrid}>
                  <View style={styles.detailItem}>
                    <Text style={styles.detailLabel}>Quantidade</Text>
                    <Text style={[
                      styles.detailValue,
                      { color: getTipoIcon(selectedMovimentacao.tipo).color }
                    ]}>
                      {selectedMovimentacao.quantidade} unidades
                    </Text>
                  </View>
                  
                  <View style={styles.detailItem}>
                    <Text style={styles.detailLabel}>Data</Text>
                    <Text style={styles.detailValue}>
                      {formatDateTime(selectedMovimentacao.data)}
                    </Text>
                  </View>
                </View>
                
                <View style={styles.detailSection}>
                  <Text style={styles.detailLabel}>Motivo</Text>
                  <Text style={styles.detailValue}>
                    {selectedMovimentacao.motivo || 'Não especificado'}
                  </Text>
                </View>
                
                {selectedMovimentacao.cliente && (
                  <View style={styles.detailSection}>
                    <Text style={styles.detailLabel}>Cliente</Text>
                    <Text style={styles.detailValue}>
                      {selectedMovimentacao.cliente}
                    </Text>
                  </View>
                )}
                
                {selectedMovimentacao.fornecedor_nome && (
                  <View style={styles.detailSection}>
                    <Text style={styles.detailLabel}>Fornecedor</Text>
                    <Text style={styles.detailValue}>
                      {selectedMovimentacao.fornecedor_nome}
                    </Text>
                  </View>
                )}
                
                {selectedMovimentacao.observacao && (
                  <View style={styles.detailSection}>
                    <Text style={styles.detailLabel}>Observação</Text>
                    <Text style={styles.detailValue}>
                      {selectedMovimentacao.observacao}
                    </Text>
                  </View>
                )}
                
                <View style={styles.detailSection}>
                  <Text style={styles.detailLabel}>Registrado por</Text>
                  <Text style={styles.detailValue}>
                    {selectedMovimentacao.usuario_nome || 'Usuário não identificado'}
                  </Text>
                </View>
              </ScrollView>
              
              <View style={styles.modalFooter}>
                <TouchableOpacity
                  style={styles.modalButton}
                  onPress={() => setShowDetailsModal(false)}
                >
                  <Text style={styles.modalButtonText}>Fechar</Text>
                </TouchableOpacity>
              </View>
            </>
          )}
        </View>
      </View>
    </Modal>
  );

  return (
    <SafeAreaView style={globalStyles.safeArea}>
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>Movimentações</Text>
          <Text style={styles.subtitle}>
            {movimentacoes.length} movimentaç{/*...*/}
            {movimentacoes.length} movimentação{movimentacoes.length !== 1 ? 'ões' : ''} encontrada{movimentacoes.length !== 1 ? 's' : ''}
          </Text>
        </View>
        <TouchableOpacity 
          style={styles.addButton}
          onPress={() => navigation.navigate('NovaMovimentacao')}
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
            placeholder="Buscar movimentações..."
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
      <View style={styles.filtersRow}>
        <ScrollView 
          horizontal 
          showsHorizontalScrollIndicator={false}
          style={styles.filtersScroll}
        >
          <FilterButton label="Todas" value="todas" icon="swap-horiz" />
          <FilterButton label="Entradas" value="entrada" icon="arrow-downward" />
          <FilterButton label="Saídas" value="saida" icon="arrow-upward" />
          <FilterButton label="Ajustes" value="ajuste" icon="build" />
        </ScrollView>
        
        <TouchableOpacity 
          style={styles.dateFilterButton}
          onPress={() => setShowDatePicker(true)}
        >
          <Icon name="calendar-today" size={20} color={colors.primary} />
          {dateFilter && (
            <View style={styles.dateFilterBadge}>
              <Text style={styles.dateFilterText}>
                {formatDate(dateFilter)}
              </Text>
              <TouchableOpacity onPress={clearDateFilter}>
                <Icon name="close" size={14} color={colors.white} />
              </TouchableOpacity>
            </View>
          )}
        </TouchableOpacity>
      </View>

      {/* Lista de Movimentações */}
      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      ) : (
        <FlatList
          data={movimentacoes}
          renderItem={renderMovimentacao}
          keyExtractor={(item) => item.id?.toString() || Math.random().toString()}
          contentContainerStyle={styles.listContainer}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Icon name="compare-arrows" size={64} color={colors.lightGray} />
              <Text style={styles.emptyText}>Nenhuma movimentação encontrada</Text>
              <Text style={styles.emptySubtext}>
                {searchText || dateFilter ? 'Tente outro filtro' : 'Registre sua primeira movimentação'}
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
          onPress={() => navigation.navigate('NovaMovimentacao')}
        >
          <Icon name="add-circle" size={20} color={colors.movimentacoes} />
          <Text style={styles.quickActionText}>Nova Movimentação</Text>
        </TouchableOpacity>
      </View>

      {/* Date Picker */}
      {showDatePicker && (
        <DateTimePicker
          value={dateFilter || new Date()}
          mode="date"
          display="default"
          onChange={handleDateChange}
        />
      )}

      {/* Modal de Detalhes */}
      {renderDetailsModal()}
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
    backgroundColor: colors.movimentacoes,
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
  filtersRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 12,
    backgroundColor: colors.white,
  },
  filtersScroll: {
    flex: 1,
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
    backgroundColor: colors.movimentacoes + '20',
  },
  filterText: {
    fontSize: 14,
    color: colors.gray,
    marginLeft: 6,
  },
  filterTextActive: {
    color: colors.movimentacoes,
    fontWeight: '500',
  },
  dateFilterButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingLeft: 12,
  },
  dateFilterBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.primary,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    marginLeft: 8,
  },
  dateFilterText: {
    fontSize: 12,
    color: colors.white,
    marginRight: 4,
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
  movimentacaoCard: {
    backgroundColor: colors.white,
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    ...globalStyles.shadowSm,
  },
  movimentacaoHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  tipoIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  movimentacaoInfo: {
    flex: 1,
  },
  produtoNome: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text.primary,
    marginBottom: 4,
  },
  movimentacaoDetails: {
    fontSize: 13,
    color: colors.gray,
  },
  movimentacaoRight: {
    alignItems: 'flex-end',
  },
  movimentacaoDate: {
    fontSize: 12,
    color: colors.gray,
    marginBottom: 4,
  },
  quantidade: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  movimentacaoFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: colors.lightGray,
  },
  motivo: {
    fontSize: 14,
    color: colors.text.secondary,
    flex: 1,
    marginRight: 8,
  },
  clienteTag: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.lightGray,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  clienteText: {
    fontSize: 12,
    color: colors.gray,
    marginLeft: 4,
  },
  fornecedorTag: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.lightGray,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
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
    color: colors.movimentacoes,
    fontWeight: '500',
    marginLeft: 4,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: colors.white,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: '80%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: colors.lightGray,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.text.primary,
  },
  modalBody: {
    padding: 20,
  },
  detailSection: {
    marginBottom: 20,
  },
  detailLabel: {
    fontSize: 14,
    color: colors.gray,
    marginBottom: 4,
    fontWeight: '500',
  },
  detailValue: {
    fontSize: 16,
    color: colors.text.primary,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  tipoBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    alignSelf: 'flex-start',
  },
  tipoBadgeText: {
    fontSize: 14,
    fontWeight: '600',
  },
  detailGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  detailItem: {
    flex: 1,
  },
  modalFooter: {
    padding: 20,
    borderTopWidth: 1,
    borderTopColor: colors.lightGray,
  },
  modalButton: {
    backgroundColor: colors.primary,
    borderRadius: 8,
    paddingVertical: 12,
    alignItems: 'center',
  },
  modalButtonText: {
    color: colors.white,
    fontSize: 16,
    fontWeight: '600',
  },
};

export default MovimentacoesScreen;