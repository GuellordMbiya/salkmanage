// app/invoices/create/page.tsx
'use client';

import React, { useState, useCallback, useMemo, useEffect } from 'react';
import {
  Form,
  Input,
  Button,
  Select,
  DatePicker,
  Space,
  Card,
  Table,
  InputNumber,
  Popconfirm,
  message,
  Row,
  Col,
  Divider,
  Typography,
  Statistic,
  Tooltip,
  Badge,
  Switch,
  Collapse,
  Alert,
  Spin,
} from 'antd';
import {
  PlusOutlined,
  DeleteOutlined,
  ArrowLeftOutlined,
  SaveOutlined,
  PrinterOutlined,
  MailOutlined,
  CalculatorOutlined,
  InfoCircleOutlined,
  FilePdfOutlined,
  DollarOutlined,
  TagOutlined,
  CalendarOutlined,
  UserOutlined,
  ReloadOutlined,
} from '@ant-design/icons';
import { useRouter } from 'next/navigation';
import dayjs from 'dayjs';
import { useCreateInvoice } from '@/hooks/useInvoice';
// import { useClients } from "@/hooks/useClients";
// import { useCreateInvoice } from '@/services/clientService';
import { clientService } from '@/services/clientService';
import { InvoiceItem } from '@/types/invoice';
import { Client } from '@/types';

const { TextArea } = Input;
const { Option } = Select;
const { Title, Text } = Typography;
const { Panel } = Collapse;

// Types pour les options
interface TaxOption {
  value: number;
  label: string;
}

interface CurrencyOption {
  value: string;
  label: string;
  symbol: string;
}

const InvoiceCreatePage: React.FC = () => {
  const router = useRouter();
  const [form] = Form.useForm();
  const [items, setItems] = useState<InvoiceItem[]>([]);
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [discount, setDiscount] = useState(0);
  const [discountType, setDiscountType] = useState<'percentage' | 'fixed'>('percentage');
  const [clients, setClients] = useState<Client[]>([]);
  const [loadingClients, setLoadingClients] = useState(false);
  const [searchClientText, setSearchClientText] = useState('');
  
  const createMutation = useCreateInvoice();

  // Charger les clients depuis le backend
  useEffect(() => {
    loadClients();
  }, []);

  const loadClients = async () => {
    setLoadingClients(true);
    try {
      const data = await clientService.getAll();
      setClients(data);
      if (data.length === 0) {
        message.warning('Aucun client trouvé. Veuillez d\'abord créer un client.');
      }
    } catch (error) {
      console.error('Error loading clients:', error);
      message.error('Erreur lors du chargement des clients');
    } finally {
      setLoadingClients(false);
    }
  };

  const handleRefreshClients = () => {
    loadClients();
  };

  // Options prédéfinies
  const taxOptions: TaxOption[] = [
    { value: 16, label: '16%' },
    { value: 0, label: '0%' },
    { value: 5.5, label: '5.5%' },
    { value: 10, label: '10%' },
    { value: 20, label: '20%' },
  ];

  const currencyOptions: CurrencyOption[] = [
    { value: 'CDF', label: 'CDF', symbol: 'FC' },
    { value: 'USD', label: 'USD', symbol: '$' },
    { value: 'EUR', label: 'EUR', symbol: '€' },
  ];

  const calculateItemTotal = useCallback((quantity: number, unitPrice: number, taxRate: number) => {
    const subtotal = quantity * unitPrice;
    const taxAmount = (subtotal * taxRate) / 100;
    const total = subtotal + taxAmount;
    return { subtotal, taxAmount, total };
  }, []);

  const calculateTotals = useCallback(() => {
    let subtotal = 0;
    let taxAmount = 0;
    
    items.forEach(item => {
      const itemSubtotal = item.quantity * item.unit_price;
      const itemTax = (itemSubtotal * item.tax_rate) / 100;
      subtotal += itemSubtotal;
      taxAmount += itemTax;
    });
    
    let totalAmount = subtotal + taxAmount;
    
    // Appliquer la remise
    let discountAmount = 0;
    if (discount > 0) {
      if (discountType === 'percentage') {
        discountAmount = (totalAmount * discount) / 100;
      } else {
        discountAmount = discount;
      }
      totalAmount -= discountAmount;
    }
    
    return { subtotal, taxAmount, totalAmount, discountAmount };
  }, [items, discount, discountType]);

  const handleAddItem = useCallback(() => {
    setItems(prev => [
      ...prev,
      {
        id: Date.now(), // ID temporaire
        description: '',
        quantity: 1,
        unit: '',
        unit_price: 0,
        tax_rate: 0,
        tax_amount: 0,
        total: 0,
      },
    ]);
  }, []);

  const handleRemoveItem = useCallback((index: number) => {
    setItems(prev => prev.filter((_, i) => i !== index));
  }, []);

  const handleItemChange = useCallback((index: number, field: keyof InvoiceItem, value: any) => {
    setItems(prev => {
      const newItems = [...prev];
      newItems[index] = { ...newItems[index], [field]: value };
      
      const { subtotal, taxAmount, total } = calculateItemTotal(
        newItems[index].quantity,
        newItems[index].unit_price,
        newItems[index].tax_rate
      );
      newItems[index].subtotal = subtotal;
      newItems[index].tax_amount = taxAmount;
      newItems[index].total = total;
      
      return newItems;
    });
  }, [calculateItemTotal]);

  const handleDuplicateItem = useCallback((index: number) => {
    const itemToDuplicate = items[index];
    setItems(prev => [
      ...prev,
      {
        ...itemToDuplicate,
        id: Date.now(),
      },
    ]);
    message.success('Article dupliqué');
  }, [items]);

  // Filtrer les clients basés sur la recherche
  const filteredClients = useMemo(() => {
    if (!searchClientText) return clients;
    return clients.filter(client => 
      client.name?.toLowerCase().includes(searchClientText.toLowerCase()) ||
      client.email?.toLowerCase().includes(searchClientText.toLowerCase()) ||
      client.phone?.includes(searchClientText)
    );
  }, [clients, searchClientText]);

  // Colonnes du tableau avec améliorations
  const itemColumns = useMemo(() => [
    {
      title: 'Description',
      dataIndex: 'description',
      key: 'description',
      width: '25%',
      render: (_: any, _record: any, index: number) => (
        <Input.TextArea
          value={items[index]?.description}
          onChange={(e) => handleItemChange(index, 'description', e.target.value)}
          placeholder="Description détaillée de l'article"
          autoSize={{ minRows: 1, maxRows: 3 }}
          rows={1}
        />
      ),
    },
    {
      title: 'Quantité',
      dataIndex: 'quantity',
      key: 'quantity',
      width: '10%',
      align: 'right' as const,
      render: (_: any, _record: any, index: number) => (
        <InputNumber
          min={0.01}
          step={0.01}
          value={items[index]?.quantity}
          onChange={(value) => handleItemChange(index, 'quantity', value)}
          style={{ width: '100%' }}
          precision={2}
        />
      ),
    },
    {
      title: 'Unité',
      dataIndex: 'unit',
      key: 'unit',
      width: '10%',
      render: (_: any, _record: any, index: number) => (
        <Select
          value={items[index]?.unit || undefined}
          onChange={(value) => handleItemChange(index, 'unit', value)}
          style={{ width: '100%' }}
          placeholder="Unité"
          allowClear
        >
          <Option value="pièce">Pièce</Option>
          <Option value="heure">Heure</Option>
          <Option value="jour">Jour</Option>
          <Option value="mois">Mois</Option>
          <Option value="kg">Kg</Option>
          <Option value="litre">Litre</Option>
          <Option value="mètre">Mètre</Option>
          <Option value="document">Document</Option>
        </Select>
      ),
    },
    {
      title: 'Prix unitaire',
      dataIndex: 'unit_price',
      key: 'unit_price',
      width: '12%',
      align: 'right' as const,
      render: (_: any, _record: any, index: number) => (
        <InputNumber
          min={0}
          step={0.01}
          value={items[index]?.unit_price}
          onChange={(value) => handleItemChange(index, 'unit_price', value)}
          style={{ width: '100%' }}
          formatter={value => `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
          precision={2}
        />
      ),
    },
    {
      title: 'TVA',
      dataIndex: 'tax_rate',
      key: 'tax_rate',
      width: '10%',
      align: 'right' as const,
      render: (_: any, _record: any, index: number) => (
        <Select
          value={items[index]?.tax_rate}
          onChange={(value) => handleItemChange(index, 'tax_rate', value)}
          style={{ width: '100%' }}
        >
          {taxOptions.map(opt => (
            <Option key={opt.value} value={opt.value}>{opt.label}</Option>
          ))}
        </Select>
      ),
    },
    {
      title: 'Total HT',
      key: 'subtotal',
      width: '10%',
      align: 'right' as const,
      render: (_: any, _record: any, index: number) => (
        <Text strong>
          {items[index]?.subtotal?.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 }) || '0,00'}
        </Text>
      ),
    },
    {
      title: 'Total TTC',
      key: 'total',
      width: '12%',
      align: 'right' as const,
      render: (_: any, _record: any, index: number) => (
        <Text strong style={{ color: '#52c41a' }}>
          {items[index]?.total?.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 }) || '0,00'}
        </Text>
      ),
    },
    {
      title: 'Actions',
      key: 'actions',
      width: '8%',
      align: 'center' as const,
      render: (_: any, _record: any, index: number) => (
        <Space>
          <Tooltip title="Dupliquer">
            <Button
              icon={<CopyOutlined />}
              size="small"
              onClick={() => handleDuplicateItem(index)}
            />
          </Tooltip>
          <Popconfirm
            title="Supprimer cet article ?"
            onConfirm={() => handleRemoveItem(index)}
            okText="Oui"
            cancelText="Non"
          >
            <Tooltip title="Supprimer">
              <Button icon={<DeleteOutlined />} danger size="small" />
            </Tooltip>
          </Popconfirm>
        </Space>
      ),
    },
  ], [items, handleItemChange, handleDuplicateItem, handleRemoveItem]);

  const { subtotal, taxAmount, totalAmount, discountAmount } = calculateTotals();
  const currentCurrency = form.getFieldValue('currency') || 'CDF';
  const currencySymbol = currencyOptions.find(c => c.value === currentCurrency)?.symbol || 'FC';

  const onFinish = async (values: any) => {
    if (items.length === 0) {
      message.warning('Veuillez ajouter au moins un article à la facture');
      return;
    }

    const itemsData = items.map(item => ({
      description: item.description,
      quantity: item.quantity,
      unit: item.unit,
      unit_price: item.unit_price,
      tax_rate: item.tax_rate,
      tax_amount: item.tax_amount,
      total: item.total,
    }));

    const invoiceData = {
      ...values,
      due_date: values.due_date.format('YYYY-MM-DD'),
      invoice_date: values.invoice_date.format('YYYY-MM-DD'),
      items: itemsData,
      discount: discount,
      discount_type: discountType,
      subtotal: subtotal,
      tax_total: taxAmount,
      discount_amount: discountAmount,
      total: totalAmount,
    };

    try {
      await createMutation.mutateAsync(invoiceData);
      message.success('Facture créée avec succès !');
      router.push('/invoices');
    } catch (error) {
      console.error('Error creating invoice:', error);
      message.error('Erreur lors de la création de la facture');
    }
  };

  const handlePreview = () => {
    message.info('Fonctionnalité de prévisualisation à venir');
  };

  const handleSaveAsDraft = () => {
    message.info('Fonctionnalité de sauvegarde brouillon à venir');
  };

  return (
    <div style={{ padding: '24px', background: '#f0f2f5', minHeight: '100vh' }}>
      <div style={{ maxWidth: 1400, margin: '0 auto' }}>
        {/* En-tête */}
        <div style={{ marginBottom: 24, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Space>
            <Button 
              icon={<ArrowLeftOutlined />} 
              onClick={() => router.push('/invoices')}
            >
              Retour
            </Button>
            <Title level={3} style={{ margin: 0 }}>Nouvelle Facture</Title>
            <Badge count="Brouillon" style={{ backgroundColor: '#faad14' }} />
          </Space>
          <Space>
            <Button icon={<SaveOutlined />} onClick={handleSaveAsDraft}>
              Sauvegarder
            </Button>
            <Button icon={<PrinterOutlined />} onClick={handlePreview}>
              Prévisualiser
            </Button>
          </Space>
        </div>

        <Form
          form={form}
          layout="vertical"
          onFinish={onFinish}
          initialValues={{
            currency: 'CDF',
            due_date: dayjs().add(30, 'days'),
            invoice_date: dayjs(),
            status: 'draft',
          }}
        >
          <Row gutter={24}>
            {/* Colonne principale */}
            <Col xs={24} lg={16}>
              {/* Informations client et facture */}
              <Card style={{ marginBottom: 24 }}>
                <Row gutter={16}>
                  <Col span={24}>
                    <Form.Item
                      name="title"
                      label="Titre de la facture"
                      rules={[{ required: true, message: 'Veuillez saisir un titre' }]}
                    >
                      <Input 
                        placeholder="Ex: Facture pour services de conseil" 
                        size="large"
                      />
                    </Form.Item>
                  </Col>
                </Row>
                
                <Row gutter={16}>
                  <Col span={12}>
                    <Form.Item
                      name="client"
                      label="Client"
                      rules={[{ required: true, message: 'Veuillez sélectionner un client' }]}
                    >
                      <Select
                        placeholder="Sélectionner un client"
                        showSearch
                        optionFilterProp="children"
                        size="large"
                        loading={loadingClients}
                        notFoundContent={loadingClients ? <Spin size="small" /> : "Aucun client trouvé"}
                        onSearch={setSearchClientText}
                        filterOption={false}
                        dropdownRender={(menu) => (
                          <>
                            {menu}
                            <Divider style={{ margin: '8px 0' }} />
                            <Space style={{ padding: '0 8px 4px' }}>
                              <Button 
                                type="link" 
                                icon={<ReloadOutlined />} 
                                onClick={handleRefreshClients}
                                size="small"
                              >
                                Rafraîchir
                              </Button>
                              <Button 
                                type="link" 
                                icon={<UserOutlined />} 
                                onClick={() => router.push('/clients/create')}
                                size="small"
                              >
                                Nouveau client
                              </Button>
                            </Space>
                          </>
                        )}
                      >
                        {filteredClients.map(client => (
                          <Option key={client.id} value={client.id}>
                            <Space direction="vertical" size={0}>
                              <Text strong>{client.name}</Text>
                              {client.email && <Text type="secondary" style={{ fontSize: 12 }}>{client.email}</Text>}
                              {client.phone && <Text type="secondary" style={{ fontSize: 12 }}>{client.phone}</Text>}
                            </Space>
                          </Option>
                        ))}
                      </Select>
                    </Form.Item>
                  </Col>
                  <Col span={12}>
                    <Form.Item
                      name="description"
                      label="Description"
                      tooltip="Description générale de la facture"
                    >
                      <Input placeholder="Description optionnelle" />
                    </Form.Item>
                  </Col>
                </Row>

                <Row gutter={16}>
                  <Col span={12}>
                    <Form.Item
                      name="invoice_date"
                      label="Date de facture"
                      rules={[{ required: true, message: 'Veuillez sélectionner une date' }]}
                    >
                      <DatePicker 
                        style={{ width: '100%' }} 
                        format="DD/MM/YYYY"
                        size="large"
                        suffixIcon={<CalendarOutlined />}
                      />
                    </Form.Item>
                  </Col>
                  <Col span={12}>
                    <Form.Item
                      name="due_date"
                      label="Date d'échéance"
                      rules={[{ required: true, message: 'Veuillez sélectionner une date d\'échéance' }]}
                    >
                      <DatePicker 
                        style={{ width: '100%' }} 
                        format="DD/MM/YYYY"
                        size="large"
                        suffixIcon={<CalendarOutlined />}
                      />
                    </Form.Item>
                  </Col>
                </Row>
              </Card>

              {/* Articles */}
              <Card 
                title={
                  <Space>
                    <TagOutlined />
                    <span>Articles et services</span>
                    <Badge count={items.length} showZero />
                  </Space>
                }
                style={{ marginBottom: 24 }}
              >
                <Table
                  columns={itemColumns}
                  dataSource={items.map((item, index) => ({ ...item, key: index }))}
                  pagination={false}
                  size="middle"
                  scroll={{ x: 1000 }}
                  footer={() => (
                    <Button
                      type="dashed"
                      onClick={handleAddItem}
                      icon={<PlusOutlined />}
                      style={{ width: '100%', marginTop: 16 }}
                      size="large"
                    >
                      Ajouter un article
                    </Button>
                  )}
                  locale={{ emptyText: 'Aucun article. Cliquez sur "Ajouter un article" pour commencer' }}
                />
              </Card>

              {/* Options avancées */}
              <Collapse 
                style={{ marginBottom: 24 }}
                onChange={() => setShowAdvanced(!showAdvanced)}
              >
                <Panel 
                  header={
                    <Space>
                      <CalculatorOutlined />
                      <span>Options avancées</span>
                    </Space>
                  } 
                  key="1"
                >
                  <Row gutter={16}>
                    <Col span={12}>
                      <Form.Item name="customs_declaration_number" label="Numéro de déclaration en douane">
                        <Input placeholder="Numéro de déclaration" />
                      </Form.Item>
                    </Col>
                    <Col span={12}>
                      <Form.Item name="import_export_code" label="Code import/export">
                        <Input placeholder="Code import/export" />
                      </Form.Item>
                    </Col>
                  </Row>
                  
                  <Form.Item name="notes" label="Notes internes">
                    <TextArea rows={3} placeholder="Notes internes (non visibles par le client)" />
                  </Form.Item>
                </Panel>
              </Collapse>
            </Col>

            {/* Colonne droite - Résumé */}
            <Col xs={24} lg={8}>
              <Card title="Résumé de la facture" style={{ position: 'sticky', top: 24 }}>
                <div style={{ marginBottom: 16 }}>
                  <Form.Item name="currency" label="Devise" style={{ marginBottom: 0 }}>
                    <Select size="large">
                      {currencyOptions.map(opt => (
                        <Option key={opt.value} value={opt.value}>
                          <Space>
                            <DollarOutlined />
                            {opt.label} - {opt.symbol}
                          </Space>
                        </Option>
                      ))}
                    </Select>
                  </Form.Item>
                </div>

                <Divider />

                <div style={{ marginBottom: 16 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                    <Text type="secondary">Sous-total HT</Text>
                    <Text strong>{subtotal.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} {currencySymbol}</Text>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                    <Text type="secondary">TVA</Text>
                    <Text strong>{taxAmount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} {currencySymbol}</Text>
                  </div>
                  
                  {discount > 0 && (
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8, color: '#ff4d4f' }}>
                      <Text type="secondary">Remise</Text>
                      <Text strong>-{discountAmount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} {currencySymbol}</Text>
                    </div>
                  )}

                  <Divider style={{ margin: '12px 0' }} />

                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                    <Text strong style={{ fontSize: 18 }}>Total TTC</Text>
                    <Text strong style={{ fontSize: 24, color: '#52c41a' }}>
                      {totalAmount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} {currencySymbol}
                    </Text>
                  </div>
                </div>

                <Divider />

                {/* Remise */}
                <div style={{ marginBottom: 16 }}>
                  <Space style={{ width: '100%', justifyContent: 'space-between' }}>
                    <Text>Ajouter une remise</Text>
                    <Switch 
                      checked={discount > 0}
                      onChange={(checked) => {
                        if (!checked) setDiscount(0);
                        else setDiscount(10);
                      }}
                      size="small"
                    />
                  </Space>
                  
                  {discount > 0 && (
                    <div style={{ marginTop: 12 }}>
                      <Space style={{ width: '100%' }}>
                        <Select
                          value={discountType}
                          onChange={setDiscountType}
                          style={{ width: 100 }}
                        >
                          <Option value="percentage">%</Option>
                          <Option value="fixed">Fixe</Option>
                        </Select>
                        <InputNumber
                          min={0}
                          max={discountType === 'percentage' ? 100 : undefined}
                          value={discount}
                          onChange={(value) => setDiscount(value || 0)}
                          style={{ flex: 1 }}
                          placeholder="Montant"
                          formatter={value => discountType === 'percentage' ? `${value}%` : `${currencySymbol} ${value}`}
                          parser={value => value ? parseFloat(value.replace(/[^0-9.-]+/g, '')) : 0}
                        />
                      </Space>
                    </div>
                  )}
                </div>

                <Divider />

                {/* Conditions de paiement */}
                <Form.Item name="payment_terms" label="Conditions de paiement">
                  <Select placeholder="Sélectionner les conditions">
                    <Option value="net_30">Net 30 jours</Option>
                    <Option value="net_15">Net 15 jours</Option>
                    <Option value="net_7">Net 7 jours</Option>
                    <Option value="due_on_receipt">Dû à réception</Option>
                  </Select>
                </Form.Item>

                {/* Actions */}
                <div style={{ marginTop: 24 }}>
                  <Space direction="vertical" style={{ width: '100%' }} size="middle">
                    <Button 
                      type="primary" 
                      htmlType="submit" 
                      size="large" 
                      block
                      icon={<SaveOutlined />}
                      loading={createMutation.isPending}
                    >
                      Créer la facture
                    </Button>
                    <Button 
                      icon={<MailOutlined />} 
                      size="large" 
                      block
                      onClick={() => message.info('Fonctionnalité à venir')}
                    >
                      Envoyer par email
                    </Button>
                    <Button 
                      icon={<FilePdfOutlined />} 
                      size="large" 
                      block
                      onClick={() => message.info('Fonctionnalité à venir')}
                    >
                      Télécharger PDF
                    </Button>
                  </Space>
                </div>
              </Card>

              {/* Conseils */}
              {items.length === 0 && (
                <Alert
                  message="Conseil"
                  description="Ajoutez au moins un article pour créer la facture"
                  type="info"
                  showIcon
                  icon={<InfoCircleOutlined />}
                  style={{ marginTop: 16 }}
                />
              )}

              {/* Statistiques clients */}
              {clients.length > 0 && (
                <Card style={{ marginTop: 16 }}>
                  <Statistic
                    title="Clients disponibles"
                    value={clients.length}
                    prefix={<UserOutlined />}
                    valueStyle={{ color: '#3f8600' }}
                  />
                </Card>
              )}
            </Col>
          </Row>
        </Form>
      </div>
    </div>
  );
};

// Composant manquant pour l'icône Copy
const CopyOutlined = () => (
  <svg width="1em" height="1em" viewBox="0 0 24 24" fill="currentColor">
    <path d="M16 1H4c-1.1 0-2 .9-2 2v14h2V3h12V1zm3 4H8c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h11c1.1 0 2-.9 2-2V7c0-1.1-.9-2-2-2zm0 16H8V7h11v14z"/>
  </svg>
);

export default InvoiceCreatePage;