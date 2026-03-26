import React, { useState } from 'react';
import {
  Modal,
  Form,
  Input,
  Button,
  Select,
  Upload,
  message,
  Space,
  Card,
  Divider,
  // Alert,
  Badge,      // Import Badge
  // Tag,  
  Tabs,
  Spin
} from 'antd';
import {
  MailOutlined,
  UploadOutlined,
  // DeleteOutlined,
  PlusOutlined,
  SendOutlined,
  // EyeOutlined,
} from '@ant-design/icons';
import { emailService } from '@/services/emailService';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';

const { TextArea } = Input;
const { Option } = Select;
const { TabPane } = Tabs;

interface EmailSenderProps {
  visible: boolean;
  onClose: () => void;
  invoiceId?: number;
  clientId?: number;
  clientEmail?: string;
  clientName?: string;
}

export const EmailSender: React.FC<EmailSenderProps> = ({
  visible,
  onClose,
  invoiceId,
  clientId,
  clientEmail,
  clientName,
}) => {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [attachments, setAttachments] = useState<any[]>([]);
  // const [selectedTemplate, setSelectedTemplate] = useState<string>('');
  const [selectedTemplate, setSelectedTemplate] = useState<number | undefined>(undefined);
  const queryClient = useQueryClient();

  // Récupérer les templates d'email
  const { data: templates, isLoading: templatesLoading } = useQuery({
    queryKey: ['email-templates'],
    queryFn: () => emailService.getTemplates(),
  });

  // Mutation pour envoyer l'email
  const sendEmailMutation = useMutation({
    mutationFn: (data: any) => emailService.sendEmail(data),
    onSuccess: () => {
      message.success('Email envoyé avec succès');
      form.resetFields();
      setAttachments([]);
      onClose();
      queryClient.invalidateQueries({ queryKey: ['email-logs'] });
    },
    onError: (error: any) => {
      message.error(error.response?.data?.message || 'Erreur lors de l\'envoi');
    },
  });

 const handleTemplateChange = async (templateId: number) => {
  setSelectedTemplate(templateId);
  if (templateId) {
    try {
      const template = await emailService.previewTemplate(templateId, {
        client_name: clientName,
        invoice_number: invoiceId,
      });
      form.setFieldsValue({
        subject: template.subject,
        content: template.html_content,
      });
    } catch (error) {
      console.error('Error loading template:', error);
    }
  }
};

  const handleSubmit = async (values: any) => {
    setLoading(true);
    try {
      const emailData = {
        to_email: values.to_email,
        subject: values.subject,
        content: values.content,
        template_id: selectedTemplate || undefined,
        invoice_id: invoiceId,
        client_id: clientId,
        attachments: attachments.map(att => att.response?.url || att.url),
        cc: values.cc ? values.cc.split(',').map((email: string) => email.trim()) : [],
        bcc: values.bcc ? values.bcc.split(',').map((email: string) => email.trim()) : [],
      };
      
      await sendEmailMutation.mutateAsync(emailData);
    } finally {
      setLoading(false);
    }
  };

  const handleAttachmentChange = ({ fileList }: any) => {
    setAttachments(fileList);
  };

  return (
    <Modal
      title={
        <Space>
          <MailOutlined />
          <span>Envoyer un email</span>
        </Space>
      }
      open={visible}
      onCancel={onClose}
      width={800}
      footer={null}
    >
      <Tabs defaultActiveKey="compose">
        <TabPane tab="Composer" key="compose">
          <Form
            form={form}
            layout="vertical"
            onFinish={handleSubmit}
            initialValues={{
              to_email: clientEmail || '',
            }}
          >
            <Form.Item
              name="to_email"
              label="Destinataire"
              rules={[{ required: true, type: 'email', message: 'Email invalide' }]}
            >
              <Input placeholder="email@exemple.com" />
            </Form.Item>

            <Form.Item name="cc" label="CC">
              <Input placeholder="email1@exemple.com, email2@exemple.com" />
            </Form.Item>

            <Form.Item name="bcc" label="BCC">
              <Input placeholder="email1@exemple.com, email2@exemple.com" />
            </Form.Item>

            <Form.Item label="Template">
              <Select
                placeholder="Sélectionner un template"
                onChange={handleTemplateChange}
                loading={templatesLoading}
                allowClear
              >
                {templates?.map((template: any) => (
                  <Option key={template.id} value={template.id}>
                    {template.name} - {template.category}
                  </Option>
                ))}
              </Select>
            </Form.Item>

            <Form.Item
              name="subject"
              label="Sujet"
              rules={[{ required: true, message: 'Sujet requis' }]}
            >
              <Input placeholder="Sujet de l'email" />
            </Form.Item>

            <Form.Item
              name="content"
              label="Contenu"
              rules={[{ required: true, message: 'Contenu requis' }]}
            >
              <TextArea
                rows={10}
                placeholder="Contenu de l'email (HTML supporté)"
              />
            </Form.Item>

            <Form.Item label="Pièces jointes">
              <Upload
                multiple
                beforeUpload={() => false}
                onChange={handleAttachmentChange}
                fileList={attachments}
              >
                <Button icon={<UploadOutlined />}>Ajouter des fichiers</Button>
              </Upload>
            </Form.Item>

            <Divider />

            <Form.Item>
              <Space>
                <Button
                  type="primary"
                  htmlType="submit"
                  icon={<SendOutlined />}
                  loading={loading}
                >
                  Envoyer
                </Button>
                <Button onClick={onClose}>Annuler</Button>
              </Space>
            </Form.Item>
          </Form>
        </TabPane>

        <TabPane tab="Historique" key="history">
          <EmailHistory invoiceId={invoiceId} clientId={clientId} />
        </TabPane>

        <TabPane tab="Templates" key="templates">
          <EmailTemplateManager />
        </TabPane>
      </Tabs>
    </Modal>
  );
};
// Composant pour l'historique des emails
const EmailHistory: React.FC<{ invoiceId?: number; clientId?: number }> = ({
  invoiceId,
  clientId,
}) => {
  const { data: logs, isLoading } = useQuery({
    queryKey: ['email-logs', { invoiceId, clientId }],
    queryFn: () => emailService.getLogs({ 
      invoice_id: invoiceId,  // Changé de invoiceId à invoice_id
      client_id: clientId     // Changé de clientId à client_id
    }),
  });

  if (isLoading) return <Spin />;

  return (
    <div>
      {logs?.results?.map((log: any) => (
        <Card key={log.id} style={{ marginBottom: 16 }}>
          {/* Ajouter Badge manquant */}
          <Badge.Ribbon 
            text={log.status}
            color={
              log.status === 'sent' ? 'green' : 
              log.status === 'failed' ? 'red' : 
              'blue'
            }
          >
            <div>
              <strong>Sujet:</strong> {log.subject}
            </div>
            <div>
              <strong>Destinataire:</strong> {log.to_email}
            </div>
            <div>
              <strong>Envoyé le:</strong>{' '}
              {new Date(log.sent_at).toLocaleString()}
            </div>
            <Button
              size="small"
              onClick={() => emailService.resendEmail(log.id)}
            >
              Renvoyer
            </Button>
          </Badge.Ribbon>
        </Card>
      ))}
    </div>
  );
};


// Composant pour gérer les templates
const EmailTemplateManager: React.FC = () => {
  const [visible, setVisible] = useState(false);
  
  const { data: templates, refetch } = useQuery({
    queryKey: ['email-templates'],
    queryFn: () => emailService.getTemplates(),
  });

  const createTemplateMutation = useMutation({
    mutationFn: (data: any) => emailService.createTemplate(data),
    onSuccess: () => {
      message.success('Template créé');
      refetch();
      setVisible(false);
    },
  });

  return (
    <div>
      <Button
        type="primary"
        icon={<PlusOutlined />}
        onClick={() => setVisible(true)}
        style={{ marginBottom: 16 }}
      >
        Nouveau template
      </Button>

      <div>
        {templates?.map((template: any) => (
          <Card key={template.id} style={{ marginBottom: 16 }}>
            <div>
              <strong>{template.name}</strong>
              <Badge
                status={template.is_active ? 'success' : 'default'}
                text={template.is_active ? 'Actif' : 'Inactif'}
                style={{ marginLeft: 8 }}
              />
            </div>
            <div>Sujet: {template.subject}</div>
            <div>Catégorie: {template.category}</div>
            <Space style={{ marginTop: 8 }}>
              <Button size="small">Modifier</Button>
              <Button size="small">Dupliquer</Button>
              <Button size="small" danger>
                Supprimer
              </Button>
            </Space>
          </Card>
        ))}
      </div>

      <Modal
        title="Créer un template"
        open={visible}
        onCancel={() => setVisible(false)}
        footer={null}
      >
        <Form
          onFinish={(values) => createTemplateMutation.mutate(values)}
          layout="vertical"
        >
          <Form.Item
            name="name"
            label="Nom"
            rules={[{ required: true }]}
          >
            <Input />
          </Form.Item>
          <Form.Item
            name="subject"
            label="Sujet"
            rules={[{ required: true }]}
          >
            <Input />
          </Form.Item>
          <Form.Item
            name="category"
            label="Catégorie"
            rules={[{ required: true }]}
          >
            <Select>
              <Option value="invoice">Facture</Option>
              <Option value="payment">Paiement</Option>
              <Option value="reminder">Rappel</Option>
              <Option value="welcome">Bienvenue</Option>
              <Option value="custom">Personnalisé</Option>
            </Select>
          </Form.Item>
          <Form.Item
            name="html_content"
            label="Contenu HTML"
            rules={[{ required: true }]}
          >
            <TextArea rows={10} />
          </Form.Item>
          <Form.Item>
            <Button type="primary" htmlType="submit">
              Créer
            </Button>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};