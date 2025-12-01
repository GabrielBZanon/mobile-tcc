import React, { useState, useEffect } from 'react';
import {
  SafeAreaView,
  ScrollView,
  View,
  Text,
  RefreshControl,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { useAuth } from '../context/AuthContext';
import { apiService } from '../services/api';
import { mockData } from '../services/dataMock';
import { globalStyles } from '../styles/global';
import { colors } from '../styles/colors';
import { formatCurrency, formatDate } from '../utils/formatters';

const HomeScreen = ({ navigation }) => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [dashboard, setDashboard] = useState(null);
  const [movimentacoes, setMovimentacoes] = useState([]);
  const [produtosBaixoEstoque, setProdutosBaixoEstoque] = useState([]);
  const [apiOnline, setApiOnline] = useState(false);

  const loadData = async (useMock = false) => {
    try {
      if (useMock) {
        // Usar dados mock
        setDashboard(mockData.dashboard);
        setMovimentacoes(mockData.movimentacoes.slice(0, 5));
        setProdutosBaixoEstoque(
          mockData.produtos.filter(p => p.estoque < p.estoque_minimo).slice(0, 3)
        );
        setApiOnline(false);
      } else {
        // Tentar buscar da API
        const [dashboardRes, movimentacoesRes, produtosRes] = await Promise.all([
          apiService.getDashboard().catch(() => ({ data: mockData.dashboard })),
          apiService.getMovimentacoes().catch(() => ({ data: mockData.movimentacoes })),
          apiService.getProdutos().catch(() => ({ data: mockData.produtos })),
        ]);

        const dashboardData = dashboardRes.data || mockData.dashboard;
        const movimentacoesData = movimentacoesRes.data || mockData.movimentacoes;
        const produtosData = produtosRes.data || mockData.produtos;

        setDashboard(dashboardData);
        setMovimentacoes(Array.isArray(movimentacoesData) ? movimentacoesData.slice(0, 5) : []);
        
        const produtosComEstoque = Array.isArray(produtosData) 
          ? produtosData.filter(p => (p.estoque || 0) < (p.estoque_minimo || 10))
          : [];
        setProdutosBaixoEstoque(produtosComEstoque.slice(0, 3));
        
        setApiOnline(!!dashboardRes.data);
      }
    } catch (error) {
      console.error('Error loading data:', error);
      // Fallback para dados mock
      setDashboard(mockData.dashboard);
      setMovimentacoes(mockData.movimentacoes.slice(0, 5));
      setProdutosBaixoEstoque(
        mockData.produtos.filter(p => p.estoque < p.estoque_minimo).slice(0, 3)
      );
      setApiOnline(false);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const onRefresh = () => {
    setRefreshing(true);
    loadData();
  };

  const StatCard = ({ title, value, icon, color, onPress }) => (
    <TouchableOpacity 
      style={[styles.statCard, { backgroundColor: color }]}
      onPress={onPress}
      activeOpacity={0.9}
    >
      <View style={styles.statIcon}>
        <Icon name={icon} size={24} color={colors.white} />
      </View>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statTitle}>{title}</Text>
    </TouchableOpacity>
  );

  if (loading) {
    return (
      <View style={[globalStyles.container, globalStyles.center]}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={[globalStyles.text, globalStyles.mt_md]}>
          Carregando dashboard...
        </Text>
      </View>
    );
  }

  return (
    <SafeAreaView style={globalStyles.safeArea}>
      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>Olá, {user?.nome?.split(' ')[0] || 'Usuário'}!</Text>
          <Text style={styles.date}>{new Date().toLocaleDateString('pt-BR', { 
            weekday: 'long', 
            year: 'numeric', 
            month: 'long', 
            day: 'numeric' 
          })}</Text>
        </View>
        <View style={styles.statusBadge}>
          <Icon 
            name={apiOnline ? 'wifi' : 'wifi-off'} 
            size={16} 
            color={colors.white} 
          />
          <Text style={styles.statusText}>
            {apiOnline ? 'Online' : 'Offline'}
          </Text>
        </View>
      </View>

      <ScrollView
        style={globalStyles.container}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        contentContainerStyle={styles.scrollContent}
      >
        {/* Cards de Estatísticas */}
        <View style={styles.statsGrid}>
          <StatCard
            title="Produtos"
            value={dashboard?.total_produtos || 0}
            icon="inventory"
            color={colors.produtos}
            onPress={() => navigation.navigate('Produtos')}
          />
          <StatCard
            title="Fornecedores"
            value={dashboard?.total_fornecedores || 0}
            icon="business"
            color={colors.fornecedores}
            onPress={() => navigation.navigate('Fornecedores')}
          />
          <StatCard
            title="Movimentações"
            value={dashboard?.total_movimentacoes || 0}
            icon="swap-horiz"
            color={colors.movimentacoes}
            onPress={() => navigation.navigate('Movimentacoes')}
          />
          <StatCard
            title="Valor Estoque"
            value={formatCurrency(dashboard?.estoque_valor || 0)}
            icon="attach-money"
            color={colors.success}
          />
        </View>

        {/* Últimas Movimentações */}
        <View style={[globalStyles.card, globalStyles.mb_md]}>
          <View style={styles.sectionHeader}>
            <Text style={globalStyles.subtitle}>Últimas Movimentações</Text>
            <TouchableOpacity onPress={() => navigation.navigate('Movimentacoes')}>
              <Text style={styles.seeAll}>Ver todas</Text>
            </TouchableOpacity>
          </View>
          
          {movimentacoes.length > 0 ? (
            movimentacoes.map((item, index) => (
              <View key={index} style={styles.movementItem}>
                <View style={styles.movementIcon}>
                  <Icon 
                    name={item.tipo === 'entrada' ? 'arrow-downward' : 'arrow-upward'} 
                    size={20} 
                    color={item.tipo === 'entrada' ? colors.success : colors.error} 
                  />
                </View>
                <View style={styles.movementInfo}>
                  <Text style={styles.movementProduct} numberOfLines={1}>
                    {item.produto_nome || 'Produto não especificado'}
                  </Text>
                  <Text style={styles.movementDetails}>
                    {item.tipo === 'entrada' ? 'Entrada' : 'Saída'} • {item.quantidade} unidades
                  </Text>
                </View>
                <View style={styles.movementRight}>
                  <Text style={styles.movementDate}>
                    {formatDate(item.data)}
                  </Text>
                  <Text style={[
                    styles.movementType,
                    { color: item.tipo === 'entrada' ? colors.success : colors.error }
                  ]}>
                    {item.tipo === 'entrada' ? '➕' : '➖'}
                  </Text>
                </View>
              </View>
            ))
          ) : (
            <View style={styles.emptyState}>
              <Icon name="info" size={24} color={colors.gray} />
              <Text style={styles.emptyStateText}>Nenhuma movimentação recente</Text>
            </View>
          )}
        </View>

        {/* Produtos com Baixo Estoque */}
        <View style={globalStyles.card}>
          <View style={styles.sectionHeader}>
            <Text style={globalStyles.subtitle}>Produtos com Baixo Estoque</Text>
            <TouchableOpacity onPress={() => navigation.navigate('Produtos')}>
              <Text style={styles.seeAll}>Ver todos</Text>
            </TouchableOpacity>
          </View>
          
          {produtosBaixoEstoque.length > 0 ? (
            produtosBaixoEstoque.map((produto, index) => (
              <View key={index} style={styles.productItem}>
                <View style={styles.productInfo}>
                  <Text style={styles.productName} numberOfLines={1}>
                    {produto.nome}
                  </Text>
                  <Text style={styles.productCode}>
                    {produto.codigo}
                  </Text>
                </View>
                <View style={styles.productStock}>
                  <Text style={[
                    styles.stockValue,
                    { color: produto.estoque < 5 ? colors.error : colors.warning }
                  ]}>
                    {produto.estoque} unidades
                  </Text>
                  <Text style={styles.stockMin}>
                    Mín: {produto.estoque_minimo || 10}
                  </Text>
                </View>
              </View>
            ))
          ) : (
            <View style={styles.emptyState}>
              <Icon name="check-circle" size={24} color={colors.success} />
              <Text style={styles.emptyStateText}>Todos os produtos com estoque adequado</Text>
            </View>
          )}
        </View>

        {/* Ações Rápidas */}
        <View style={[globalStyles.card, globalStyles.mb_md]}>
          <Text style={globalStyles.subtitle}>Ações Rápidas</Text>
          <View style={styles.actionsGrid}>
            <TouchableOpacity 
              style={styles.actionButton}
              onPress={() => navigation.navigate('Produtos')}
            >
              <View style={[styles.actionIcon, { backgroundColor: colors.produtos + '20' }]}>
                <Icon name="add" size={24} color={colors.produtos} />
              </View>
              <Text style={styles.actionText}>Novo Produto</Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={styles.actionButton}
              onPress={() => navigation.navigate('Fornecedores')}
            >
              <View style={[styles.actionIcon, { backgroundColor: colors.fornecedores + '20' }]}>
                <Icon name="add-business" size={24} color={colors.fornecedores} />
              </View>
              <Text style={styles.actionText}>Novo Fornecedor</Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={styles.actionButton}
              onPress={() => navigation.navigate('Movimentacoes')}
            >
              <View style={[styles.actionIcon, { backgroundColor: colors.movimentacoes + '20' }]}>
                <Icon name="compare-arrows" size={24} color={colors.movimentacoes} />
              </View>
              <Text style={styles.actionText}>Nova Movimentação</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = {
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    backgroundColor: colors.primary,
  },
  greeting: {
    fontSize: 20,
    fontWeight: 'bold',
    color: colors.white,
  },
  date: {
    fontSize: 14,
    color: colors.white,
    opacity: 0.9,
    marginTop: 4,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.white + '20',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  statusText: {
    fontSize: 12,
    color: colors.white,
    marginLeft: 4,
    fontWeight: '500',
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 30,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  statCard: {
    width: '48%',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    ...globalStyles.shadowMd,
  },
  statIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.white + '30',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  statValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: colors.white,
    marginBottom: 4,
  },
  statTitle: {
    fontSize: 14,
    color: colors.white,
    opacity: 0.9,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  seeAll: {
    fontSize: 14,
    color: colors.primary,
    fontWeight: '500',
  },
  movementItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.lightGray,
  },
  movementIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.lightGray,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  movementInfo: {
    flex: 1,
  },
  movementProduct: {
    fontSize: 15,
    fontWeight: '500',
    color: colors.text.primary,
    marginBottom: 2,
  },
  movementDetails: {
    fontSize: 13,
    color: colors.gray,
  },
  movementRight: {
    alignItems: 'flex-end',
  },
  movementDate: {
    fontSize: 12,
    color: colors.gray,
    marginBottom: 4,
  },
  movementType: {
    fontSize: 14,
    fontWeight: 'bold',
  },
  productItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.lightGray,
  },
  productInfo: {
    flex: 1,
  },
  productName: {
    fontSize: 15,
    fontWeight: '500',
    color: colors.text.primary,
    marginBottom: 2,
  },
  productCode: {
    fontSize: 13,
    color: colors.gray,
  },
  productStock: {
    alignItems: 'flex-end',
  },
  stockValue: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 2,
  },
  stockMin: {
    fontSize: 12,
    color: colors.gray,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 30,
  },
  emptyStateText: {
    fontSize: 14,
    color: colors.gray,
    marginTop: 8,
    textAlign: 'center',
  },
  actionsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 8,
  },
  actionButton: {
    alignItems: 'center',
    width: '30%',
  },
  actionIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  actionText: {
    fontSize: 12,
    color: colors.text.secondary,
    textAlign: 'center',
  },
};

export default HomeScreen;