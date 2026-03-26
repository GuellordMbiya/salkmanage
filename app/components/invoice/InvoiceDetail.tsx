// app/invoices/[id]/page.tsx
'use client';

import React, { useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import {
  Card,
  Descriptions,
  Table,
  Tag,
  Button,
  Space,
  Divider,
  Typography,
  Modal,
  Form,
  Input,
  DatePicker,
  Select,
  InputNumber,
  Row,
  Col,
} from 'antd';
import {
  ArrowLeftOutlined,
  SendOutlined,
  StopOutlined,
  CopyOutlined,
  DollarOutlined,
  PrinterOutlined,
} from '@ant-design/icons';
import dayjs from 'dayjs';
import { useInvoice, useSendInvoice, useCancelInvoice, useDuplicateInvoice, useAddPayment } from '@/hooks/useInvoice';
import { CreatePaymentData, InvoiceItem } from '@/types/invoice';

const { Title } = Typography;
const { TextArea } = Input;

const InvoiceDetailPage: React.FC = () => {
  const params = useParams();
  const router = useRouter();
  const id = parseInt(params.id as string);
  
  const [isPaymentModalVisible, setIsPaymentModalVisible] = useState(false);
  const [paymentForm] = Form.useForm();

  const { data: invoice, isLoading, refetch } = useInvoice(id);
  const sendMutation = useSendInvoice();
  const cancelMutation = useCancelInvoice();
  const duplicateMutation = useDuplicateInvoice();
  const addPaymentMutation = useAddPayment(id);

  const getStatusColor = (status: string) => {
    const colors = {
      draft: 'default',
      sent: 'blue',
      paid: 'green',
      overdue: 'red',
      cancelled: 'default',
      partially_paid: 'orange',
    };
    return colors[status as keyof typeof colors] || 'default';
  };

  const getStatusText = (status: string) => {
    const texts = {
      draft: 'Brouillon',
      sent: 'Envoyé',
      paid: 'Payé',
      overdue: 'En retard',
      cancelled: 'Annulé',
      partially_paid: 'Partiellement payé',
    };
    return texts[status as keyof typeof texts] || status;
  };

  const handleAddPayment = async (values: any) => {
    const paymentData: CreatePaymentData = {
      amount: values.amount,
      payment_method: values.payment_method,
      reference_number: values.reference_number,
      payment_date: values.payment_date.format('YYYY-MM-DD'),
      notes: values.notes,
    };

    try {
      await addPaymentMutation.mutateAsync(paymentData);
      setIsPaymentModalVisible(false);
      paymentForm.resetFields();
      refetch();
    } catch (error) {
      console.error('Error adding payment:', error);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const itemColumns = [
    {
      title: 'Description',
      dataIndex: 'description',
      key: 'description',
    },
    {
      title: 'Quantité',
      dataIndex: 'quantity',
      key: 'quantity',
    },
    {
      title: 'Unité',
      dataIndex: 'unit',
      key: 'unit',
    },
    {
      title: 'Prix unitaire',
      dataIndex: 'unit_price',
      key: 'unit_price',
      render: (price: number) => price?.toLocaleString() || '0',
    },
    {
      title: 'TVA (%)',
      dataIndex: 'tax_rate',
      key: 'tax_rate',
    },
    {
      title: 'Montant TVA',
      dataIndex: 'tax_amount',
      key: 'tax_amount',
      render: (amount: number) => amount?.toLocaleString() || '0',
    },
    {
      title: 'Total',
      dataIndex: 'total',
      key: 'total',
      render: (total: number) => total?.toLocaleString() || '0',
    },
  ];

  const paymentColumns = [
    {
      title: 'Date',
      dataIndex: 'payment_date',
      key: 'payment_date',
      render: (date: string) => dayjs(date).format('DD/MM/YYYY'),
    },
    {
      title: 'Montant',
      dataIndex: 'amount',
      key: 'amount',
      render: (amount: number) => amount?.toLocaleString() || '0',
    },
    {
      title: 'Méthode',
      dataIndex: 'payment_method',
      key: 'payment_method',
      render: (method: string) => {
        const methods: Record<string, string> = {
          cash: 'Espèces',
          bank_transfer: 'Virement bancaire',
          check: 'Chèque',
          credit_card: 'Carte de crédit',
          mobile_money: 'Mobile Money',
        };
        return methods[method] || method;
      },
    },
    {
      title: 'Référence',
      dataIndex: 'reference_number',
      key: 'reference_number',
    },
    {
      title: 'Reçu par',
      dataIndex: 'received_by_name',
      key: 'received_by_name',
    },
    {
      title: 'Notes',
      dataIndex: 'notes',
      key: 'notes',
    },
  ];

  if (isLoading) {
    return (
      <div style={{ padding: '24px', textAlign: 'center' }}>
        Chargement...
      </div>
    );
  }

  if (!invoice) {
    return (
      <div style={{ padding: '24px', textAlign: 'center' }}>
        Facture non trouvée
      </div>
    );
  }

  return (
    <div style={{ padding: '24px' }}>
      <Space style={{ marginBottom: 16 }} wrap>
        <Button 
          icon={<ArrowLeftOutlined />} 
          onClick={() => router.push('/invoices')}
        >
          Retour
        </Button>
        {invoice.status === 'draft' && (
          <>
            <Button
              type="primary"
              icon={<SendOutlined />}
              onClick={() => sendMutation.mutate(invoice.id)}
              loading={sendMutation.isPending}
            >
              Envoyer
            </Button>
            <Button
              icon={<CopyOutlined />}
              onClick={() => duplicateMutation.mutate(invoice.id)}
              loading={duplicateMutation.isPending}
            >
              Dupliquer
            </Button>
          </>
        )}
        {invoice.status !== 'cancelled' && invoice.status !== 'paid' && (
          <Button
            danger
            icon={<StopOutlined />}
            onClick={() => {
              Modal.confirm({
                title: 'Confirmation',
                content: 'Êtes-vous sûr de vouloir annuler cette facture ?',
                onOk: () => cancelMutation.mutate(invoice.id),
              });
            }}
            loading={cancelMutation.isPending}
          >
            Annuler
          </Button>
        )}
        {invoice.balance_due > 0 && invoice.status !== 'cancelled' && (
          <Button
            type="primary"
            icon={<DollarOutlined />}
            onClick={() => setIsPaymentModalVisible(true)}
          >
            Enregistrer un paiement
          </Button>
        )}
        <Button icon={<PrinterOutlined />} onClick={handlePrint}>
          Imprimer
        </Button>
      </Space>

      <Card>
        <div style={{ textAlign: 'center', marginBottom: 24 }}>
          <Title level={2}>FACTURE</Title>
          <Title level={4}>N° {invoice.invoice_number}</Title>
        </div>

        <Descriptions bordered column={{ xs: 1, sm: 2 }} size="middle">
          <Descriptions.Item label="Client">
            <strong>{invoice.client_name}</strong>
          </Descriptions.Item>
          <Descriptions.Item label="Date d'émission">
            {dayjs(invoice.issue_date).format('DD/MM/YYYY')}
          </Descriptions.Item>
          <Descriptions.Item label="Créé par">
            {invoice.created_by_name}
          </Descriptions.Item>
          <Descriptions.Item label="Date d'échéance">
            {dayjs(invoice.due_date).format('DD/MM/YYYY')}
          </Descriptions.Item>
          <Descriptions.Item label="Statut" span={2}>
            <Tag color={getStatusColor(invoice.status)}>
              {getStatusText(invoice.status)}
            </Tag>
          </Descriptions.Item>
        </Descriptions>

        <Divider />

        <Title level={4}>Articles</Title>
        <Table
          columns={itemColumns}
          dataSource={invoice.items || []}
          rowKey="id"
          pagination={false}
          summary={(pageData: readonly InvoiceItem[]) => {
            let subtotal = 0;
            let taxTotal = 0;
            let grandTotal = 0;

            pageData.forEach((item) => {
              subtotal += (item.unit_price || 0) * (item.quantity || 0);
              taxTotal += item.tax_amount || 0;
              grandTotal += item.total || 0;
            });

            return (
              <Table.Summary fixed>
                <Table.Summary.Row>
                  <Table.Summary.Cell index={0} colSpan={4}>
                    <strong>Sous-total</strong>
                  </Table.Summary.Cell>
                  <Table.Summary.Cell index={1}>
                    <strong>{subtotal.toLocaleString()} {invoice.currency}</strong>
                  </Table.Summary.Cell>
                  <Table.Summary.Cell index={2}>
                    <strong>{taxTotal.toLocaleString()} {invoice.currency}</strong>
                  </Table.Summary.Cell>
                  <Table.Summary.Cell index={3}>
                    <strong>{grandTotal.toLocaleString()} {invoice.currency}</strong>
                  </Table.Summary.Cell>
                </Table.Summary.Row>
              </Table.Summary>
            );
          }}
        />

        <Divider />

        <Row gutter={[16, 16]}>
          <Col xs={24} md={12}>
            <Card title="Informations supplémentaires" size="small">
              {invoice.customs_declaration_number && (
                <p>
                  <strong>Numéro de déclaration en douane:</strong>{' '}
                  {invoice.customs_declaration_number}
                </p>
              )}
              {invoice.import_export_code && (
                <p>
                  <strong>Code import/export:</strong> {invoice.import_export_code}
                </p>
              )}
              {invoice.notes && (
                <p>
                  <strong>Notes:</strong> {invoice.notes}
                </p>
              )}
              {invoice.payment_terms && (
                <p>
                  <strong>Conditions de paiement:</strong> {invoice.payment_terms}
                </p>
              )}
            </Card>
          </Col>
          <Col xs={24} md={12}>
            <Card title="Récapitulatif financier" size="small">
              <Row>
                <Col span={12}>
                  <p><strong>Sous-total:</strong></p>
                  <p><strong>TVA:</strong></p>
                  <p><strong>Total:</strong></p>
                  <p><strong>Montant payé:</strong></p>
                  <p><strong>Solde dû:</strong></p>
                </Col>
                <Col span={12} style={{ textAlign: 'right' }}>
                  <p>{invoice.subtotal.toLocaleString()} {invoice.currency}</p>
                  <p>{invoice.tax_amount.toLocaleString()} {invoice.currency}</p>
                  <p>
                    <strong>{invoice.total_amount.toLocaleString()} {invoice.currency}</strong>
                  </p>
                  <p style={{ color: '#52c41a' }}>
                    {invoice.amount_paid.toLocaleString()} {invoice.currency}
                  </p>
                  <p style={{ 
                    color: invoice.balance_due > 0 ? '#f5222d' : '#52c41a', 
                    fontSize: 16 
                  }}>
                    <strong>{invoice.balance_due.toLocaleString()} {invoice.currency}</strong>
                  </p>
                </Col>
              </Row>
            </Card>
          </Col>
        </Row>

        {invoice.payments && invoice.payments.length > 0 && (
          <>
            <Divider />
            <Title level={4}>Historique des paiements</Title>
            <Table
              columns={paymentColumns}
              dataSource={invoice.payments}
              rowKey="id"
              pagination={false}
            />
          </>
        )}
      </Card>

      <Modal
        title="Enregistrer un paiement"
        open={isPaymentModalVisible}
        onCancel={() => setIsPaymentModalVisible(false)}
        footer={null}
        width={500}
      >
        <Form
          form={paymentForm}
          layout="vertical"
          onFinish={handleAddPayment}
        >
          <Form.Item
            name="amount"
            label="Montant"
            rules={[
              { required: true, message: 'Veuillez saisir le montant' },
              {
                validator: (_, value) => {
                  if (value > invoice.balance_due) {
                    return Promise.reject(
                      new Error(`Le montant ne peut pas dépasser le solde dû (${invoice.balance_due.toLocaleString()} ${invoice.currency})`)
                    );
                  }
                  return Promise.resolve();
                },
              },
            ]}
          >
            <InputNumber
              style={{ width: '100%' }}
              min={0}
              placeholder="Montant"
              formatter={value => `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
              parser={value => value?.replace(/\$\s?|(,*)/g, '') as any}
            />
          </Form.Item>

          <Form.Item
            name="payment_method"
            label="Mode de paiement"
            rules={[{ required: true, message: 'Veuillez sélectionner le mode de paiement' }]}
          >
            <Select placeholder="Sélectionner un mode de paiement">
              <Select.Option value="cash">Espèces</Select.Option>
              <Select.Option value="bank_transfer">Virement bancaire</Select.Option>
              <Select.Option value="check">Chèque</Select.Option>
              <Select.Option value="credit_card">Carte de crédit</Select.Option>
              <Select.Option value="mobile_money">Mobile Money</Select.Option>
            </Select>
          </Form.Item>

          <Form.Item 
            name="reference_number" 
            label="Numéro de référence"
          >
            <Input placeholder="Numéro de référence" />
          </Form.Item>

          <Form.Item
            name="payment_date"
            label="Date de paiement"
            rules={[{ required: true, message: 'Veuillez sélectionner la date de paiement' }]}
          >
            <DatePicker 
              style={{ width: '100%' }} 
              format="DD/MM/YYYY"
            />
          </Form.Item>

          <Form.Item name="notes" label="Notes">
            <TextArea rows={3} placeholder="Notes supplémentaires" />
          </Form.Item>

          <Form.Item>
            <Space>
              <Button 
                type="primary" 
                htmlType="submit" 
                loading={addPaymentMutation.isPending}
              >
                Enregistrer
              </Button>
              <Button onClick={() => setIsPaymentModalVisible(false)}>
                Annuler
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default InvoiceDetailPage;