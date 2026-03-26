// app/invoices/create/page.tsx
'use client';

import React, { useState } from 'react';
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
} from 'antd';
import { PlusOutlined, DeleteOutlined, ArrowLeftOutlined } from '@ant-design/icons';
import { useRouter } from 'next/navigation';
import dayjs from 'dayjs';
import { useCreateInvoice } from '@/hooks/useInvoice';
import { CreateInvoiceData, InvoiceItem } from '@/types/invoice';
import { useClients } from '@/hooks/useClients';

const { TextArea } = Input;
const { Option } = Select;

const InvoiceCreatePage: React.FC = () => {
  const router = useRouter();
  const [form] = Form.useForm();
  const [items, setItems] = useState<InvoiceItem[]>([]);
  
  const createMutation = useCreateInvoice();
  const { data: clientsData } = useClients();

  const calculateItemTotal = (quantity: number, unitPrice: number, taxRate: number) => {
    const subtotal = quantity * unitPrice;
    const taxAmount = (subtotal * taxRate) / 100;
    const total = subtotal + taxAmount;
    return { subtotal, taxAmount, total };
  };

  const calculateTotals = () => {
    let subtotal = 0;
    let taxAmount = 0;
    let totalAmount = 0;

    items.forEach(item => {
      const itemSubtotal = item.quantity * item.unit_price;
      const itemTax = (itemSubtotal * item.tax_rate) / 100;
      subtotal += itemSubtotal;
      taxAmount += itemTax;
      totalAmount += itemSubtotal + itemTax;
    });

    return { subtotal, taxAmount, totalAmount };
  };

  const handleAddItem = () => {
    setItems([
      ...items,
      {
        description: '',
        quantity: 1,
        unit: '',
        unit_price: 0,
        tax_rate: 0,
      },
    ]);
  };

  const handleRemoveItem = (index: number) => {
    const newItems = items.filter((_, i) => i !== index);
    setItems(newItems);
  };

  const handleItemChange = (index: number, field: keyof InvoiceItem, value: any) => {
    const newItems = [...items];
    newItems[index] = { ...newItems[index], [field]: value };
    
    const { taxAmount, total } = calculateItemTotal(
      newItems[index].quantity,
      newItems[index].unit_price,
      newItems[index].tax_rate
    );
    newItems[index].tax_amount = taxAmount;
    newItems[index].total = total;
    
    setItems(newItems);
  };

  const itemColumns = [
    {
      title: 'Description',
      dataIndex: 'description',
      key: 'description',
      render: (_: any, _record: any, index: number) => (
        <Input
          value={items[index]?.description}
          onChange={(e) => handleItemChange(index, 'description', e.target.value)}
          placeholder="Description"
        />
      ),
    },
    {
      title: 'Quantité',
      dataIndex: 'quantity',
      key: 'quantity',
      width: 100,
      render: (_: any, _record: any, index: number) => (
        <InputNumber
          min={0}
          value={items[index]?.quantity}
          onChange={(value) => handleItemChange(index, 'quantity', value)}
          style={{ width: '100%' }}
        />
      ),
    },
    {
      title: 'Unité',
      dataIndex: 'unit',
      key: 'unit',
      width: 100,
      render: (_: any, _record: any, index: number) => (
        <Input
          value={items[index]?.unit}
          onChange={(e) => handleItemChange(index, 'unit', e.target.value)}
          placeholder="Unité"
        />
      ),
    },
    {
      title: 'Prix unitaire',
      dataIndex: 'unit_price',
      key: 'unit_price',
      width: 120,
      render: (_: any, _record: any, index: number) => (
        <InputNumber
          min={0}
          value={items[index]?.unit_price}
          onChange={(value) => handleItemChange(index, 'unit_price', value)}
          style={{ width: '100%' }}
          formatter={value => `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
        />
      ),
    },
    {
      title: 'TVA (%)',
      dataIndex: 'tax_rate',
      key: 'tax_rate',
      width: 100,
      render: (_: any, _record: any, index: number) => (
        <InputNumber
          min={0}
          max={100}
          value={items[index]?.tax_rate}
          onChange={(value) => handleItemChange(index, 'tax_rate', value)}
          style={{ width: '100%' }}
        />
      ),
    },
    {
      title: 'Total',
      key: 'total',
      width: 120,
      render: (_: any, _record: any, index: number) => (
        <span>{items[index]?.total?.toLocaleString() || 0}</span>
      ),
    },
    {
      title: 'Actions',
      key: 'actions',
      width: 80,
      render: (_: any, _record: any, index: number) => (
        <Popconfirm
          title="Supprimer cet article ?"
          onConfirm={() => handleRemoveItem(index)}
          okText="Oui"
          cancelText="Non"
        >
          <Button icon={<DeleteOutlined />} danger size="small" />
        </Popconfirm>
      ),
    },
  ];

  const { subtotal, taxAmount, totalAmount } = calculateTotals();

  const onFinish = async (values: any) => {
    const invoiceData: CreateInvoiceData = {
      client: values.client,
      title: values.title,
      description: values.description,
      due_date: values.due_date.format('YYYY-MM-DD'),
      currency: values.currency,
      customs_declaration_number: values.customs_declaration_number,
      import_export_code: values.import_export_code,
      notes: values.notes,
      payment_terms: values.payment_terms,
      items: items.map(item => ({
        description: item.description,
        quantity: item.quantity,
        unit: item.unit,
        unit_price: item.unit_price,
        tax_rate: item.tax_rate,
      })),
    };

    try {
      await createMutation.mutateAsync(invoiceData);
      router.push('/invoices');
    } catch (error) {
      console.error('Error creating invoice:', error);
    }
  };

  return (
    <div>
      <div style={{ marginBottom: 16 }}>
        <Button 
          icon={<ArrowLeftOutlined />} 
          onClick={() => router.push('/invoices')}
        >
          Retour
        </Button>
      </div>

      <Card title="Nouvelle Facture">
        <Form
          form={form}
          layout="vertical"
          onFinish={onFinish}
          initialValues={{
            currency: 'XAF',
          }}
        >
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="client"
                label="Client"
                rules={[{ required: true, message: 'Veuillez sélectionner un client' }]}
              >
                <Select placeholder="Sélectionner un client" showSearch>
                  {clientsData?.results?.map((client: any) => (
                    <Option key={client.id} value={client.id}>
                      {client.name}
                    </Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="title"
                label="Titre"
                rules={[{ required: true, message: 'Veuillez saisir un titre' }]}
              >
                <Input placeholder="Titre de la facture" />
              </Form.Item>
            </Col>
          </Row>

          <Form.Item name="description" label="Description">
            <TextArea rows={3} placeholder="Description de la facture" />
          </Form.Item>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="due_date"
                label="Date d'échéance"
                rules={[{ required: true, message: 'Veuillez sélectionner une date d\'échéance' }]}
              >
                <DatePicker style={{ width: '100%' }} />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="currency" label="Devise">
                <Select>
                  <Option value="XAF">XAF - Franc CFA</Option>
                  <Option value="USD">USD - Dollar US</Option>
                  <Option value="EUR">EUR - Euro</Option>
                </Select>
              </Form.Item>
            </Col>
          </Row>

          <Card title="Articles" style={{ marginBottom: 16 }}>
            <Table
              columns={itemColumns}
              dataSource={items.map((item, index) => ({ ...item, key: index }))}
              pagination={false}
              footer={() => (
                <Button
                  type="dashed"
                  onClick={handleAddItem}
                  icon={<PlusOutlined />}
                  style={{ width: '100%' }}
                >
                  Ajouter un article
                </Button>
              )}
            />
            
            {items.length > 0 && (
              <div style={{ marginTop: 16, textAlign: 'right' }}>
                <Row>
                  <Col span={18}></Col>
                  <Col span={6}>
                    <div>
                      <strong>Sous-total:</strong> {subtotal.toLocaleString()} {form.getFieldValue('currency')}
                    </div>
                    <div>
                      <strong>TVA:</strong> {taxAmount.toLocaleString()} {form.getFieldValue('currency')}
                    </div>
                    <div style={{ fontSize: 18, marginTop: 8 }}>
                      <strong>Total:</strong> {totalAmount.toLocaleString()} {form.getFieldValue('currency')}
                    </div>
                  </Col>
                </Row>
              </div>
            )}
          </Card>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="customs_declaration_number" label="Numéro de déclaration en douane">
                <Input />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="import_export_code" label="Code import/export">
                <Input />
              </Form.Item>
            </Col>
          </Row>

          <Form.Item name="notes" label="Notes">
            <TextArea rows={3} placeholder="Notes supplémentaires" />
          </Form.Item>

          <Form.Item name="payment_terms" label="Conditions de paiement">
            <TextArea rows={2} placeholder="Conditions de paiement" />
          </Form.Item>

          <Form.Item>
            <Space>
              <Button type="primary" htmlType="submit" loading={createMutation.isPending}>
                Créer la facture
              </Button>
              <Button onClick={() => router.push('/invoices')}>Annuler</Button>
            </Space>
          </Form.Item>
        </Form>
      </Card>
    </div>
  );
};

export default InvoiceCreatePage;