// app/invoices/page.tsx
'use client';

import React, { useState } from 'react';
import {
  Table,
  Tag,
  Space,
  Button,
  Input,
  Select,
  DatePicker,
  Modal,
  message,
  Tooltip,
} from 'antd';
import {
  EyeOutlined,
  EditOutlined,
  DeleteOutlined,
  SendOutlined,
  StopOutlined,
  CopyOutlined,
  PlusOutlined,
} from '@ant-design/icons';
import { useRouter } from 'next/navigation';
import dayjs from 'dayjs';
import { useInvoices, useDeleteInvoice, useSendInvoice, useCancelInvoice, useDuplicateInvoice } from '@/hooks/useInvoice';
import { Invoice } from '@/types/invoice';

const { Search } = Input;
const { Option } = Select;
const { RangePicker } = DatePicker;

const InvoiceList: React.FC = () => {
  const router = useRouter();
  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState<string>();
  const [searchText, setSearchText] = useState('');
  const [dateRange, setDateRange] = useState<[dayjs.Dayjs, dayjs.Dayjs] | null>(null);

  const { data, isLoading } = useInvoices({
    page,
    status: statusFilter,
    search: searchText,
  });

  const deleteMutation = useDeleteInvoice();
  const sendMutation = useSendInvoice();
  const cancelMutation = useCancelInvoice();
  const duplicateMutation = useDuplicateInvoice();

  const getStatusColor = (status: string) => {
    const colors = {
      draft: 'default',
      sent: 'blue',
      paid: 'green',
      overdue: 'red',
      cancelled: 'gray',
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

  const columns = [
    {
      title: 'N° Facture',
      dataIndex: 'invoice_number',
      key: 'invoice_number',
      render: (text: string, record: Invoice) => (
        <a onClick={() => router.push(`/invoices/${record.id}`)}>{text}</a>
      ),
    },
    {
      title: 'Client',
      dataIndex: 'client_name',
      key: 'client_name',
    },
    {
      title: 'Titre',
      dataIndex: 'title',
      key: 'title',
    },
    // {
    //   title: 'Montant Total',
    //   dataIndex: 'total_amount',
    //   key: 'total_amount',
    //   render: (amount: number, record: Invoice) => (
    //     <span>{amount.toLocaleString()} {record.currency}</span>
    //   ),
    // },
    // {
    //   title: 'Montant Payé',
    //   dataIndex: 'amount_paid',
    //   key: 'amount_paid',
    //   render: (amount: number, record: Invoice) => (
    //     <span>{amount.toLocaleString()} {record.currency}</span>
    //   ),
    // },
    // {
    //   title: 'Solde',
    //   dataIndex: 'balance_due',
    //   key: 'balance_due',
    //   render: (amount: number, record: Invoice) => (
    //     <span style={{ color: amount > 0 ? '#f5222d' : '#52c41a' }}>
    //       {amount.toLocaleString()} {record.currency}
    //     </span>
    //   ),
    // },
    {
      title: 'Date d\'émission',
      dataIndex: 'issue_date',
      key: 'issue_date',
      render: (date: string) => dayjs(date).format('DD/MM/YYYY'),
    },
    {
      title: 'Date d\'échéance',
      dataIndex: 'due_date',
      key: 'due_date',
      render: (date: string) => dayjs(date).format('DD/MM/YYYY'),
    },
    {
      title: 'Statut',
      dataIndex: 'status',
      key: 'status',
      render: (status: string) => (
        <Tag color={getStatusColor(status)}>{getStatusText(status)}</Tag>
      ),
    },
    {
      title: 'Actions',
      key: 'actions',
      render: (_: any, record: Invoice) => (
        <Space>
          <Tooltip title="Voir">
            <Button
              icon={<EyeOutlined />}
              size="small"
              onClick={() => router.push(`/invoices/${record.id}`)}
            />
          </Tooltip>
          {record.status === 'draft' && (
            <>
              <Tooltip title="Modifier">
                <Button
                  icon={<EditOutlined />}
                  size="small"
                  onClick={() => router.push(`/invoices/${record.id}/edit`)}
                />
              </Tooltip>
              <Tooltip title="Envoyer">
                <Button
                  icon={<SendOutlined />}
                  size="small"
                  onClick={() => sendMutation.mutate(record.id)}
                  loading={sendMutation.isPending}
                />
              </Tooltip>
            </>
          )}
          {record.status !== 'cancelled' && record.status !== 'paid' && (
            <Tooltip title="Annuler">
              <Button
                icon={<StopOutlined />}
                size="small"
                danger
                onClick={() => {
                  Modal.confirm({
                    title: 'Confirmation',
                    content: 'Êtes-vous sûr de vouloir annuler cette facture ?',
                    onOk: () => cancelMutation.mutate(record.id),
                  });
                }}
                loading={cancelMutation.isPending}
              />
            </Tooltip>
          )}
          <Tooltip title="Dupliquer">
            <Button
              icon={<CopyOutlined />}
              size="small"
              onClick={() => duplicateMutation.mutate(record.id)}
              loading={duplicateMutation.isPending}
            />
          </Tooltip>
          <Tooltip title="Supprimer">
            <Button
              icon={<DeleteOutlined />}
              size="small"
              danger
              onClick={() => {
                Modal.confirm({
                  title: 'Confirmation',
                  content: 'Êtes-vous sûr de vouloir supprimer cette facture ?',
                  onOk: () => deleteMutation.mutate(record.id),
                });
              }}
              loading={deleteMutation.isPending}
            />
          </Tooltip>
        </Space>
      ),
    },
  ];

  return (
    <div>
      <div style={{ marginBottom: 16, display: 'flex', justifyContent: 'space-between' }}>
        <Space wrap>
          <Search
            placeholder="Rechercher par numéro, titre ou client"
            onSearch={(value) => setSearchText(value)}
            style={{ width: 300 }}
            allowClear
          />
          <Select
            placeholder="Statut"
            allowClear
            style={{ width: 150 }}
            onChange={(value) => setStatusFilter(value)}
          >
            <Option value="draft">Brouillon</Option>
            <Option value="sent">Envoyé</Option>
            <Option value="paid">Payé</Option>
            <Option value="overdue">En retard</Option>
            <Option value="cancelled">Annulé</Option>
            <Option value="partially_paid">Partiellement payé</Option>
          </Select>
          <RangePicker
            onChange={(dates) => setDateRange(dates as [dayjs.Dayjs, dayjs.Dayjs] | null)}
          />
        </Space>
        <Button
          type="primary"
          icon={<PlusOutlined />}
          onClick={() => router.push('/invoices/create')}
        >
          Nouvelle Facture
        </Button>
      </div>

      <Table
        columns={columns}
        dataSource={data?.results || []}
        loading={isLoading}
        rowKey="id"
        pagination={{
          current: page,
          total: data?.count || 0,
          pageSize: 20,
          onChange: (page) => setPage(page),
          showTotal: (total) => `Total ${total} factures`,
        }}
      />
    </div>
  );
};

export default InvoiceList;