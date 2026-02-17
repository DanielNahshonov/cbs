import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import MainLayout from '../../components/layout/MainLayout/MainLayout';
import Input from '../../components/common/Input/Input';
import Button from '../../components/common/Button/Button';
import styles from './Clients.module.css';

interface Client {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  idNumber: string;
  status: 'active' | 'blocked' | 'closed';
  accountsCount: number;
  totalBalance: number;
  createdAt: string;
}

const Clients: React.FC = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [clients, setClients] = useState<Client[]>([]);
  const [filteredClients, setFilteredClients] = useState<Client[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Mock data - will be replaced with API call
    const mockClients: Client[] = [
      {
        id: '1',
        firstName: 'יואב',
        lastName: 'כהן',
        email: 'yoav.cohen@example.com',
        phone: '+972-50-123-4567',
        idNumber: '123456789',
        status: 'active',
        accountsCount: 2,
        totalBalance: 150000,
        createdAt: '2023-01-15',
      },
      {
        id: '2',
        firstName: 'שרה',
        lastName: 'לוי',
        email: 'sara.levi@example.com',
        phone: '+972-52-234-5678',
        idNumber: '234567890',
        status: 'active',
        accountsCount: 1,
        totalBalance: 50000,
        createdAt: '2023-02-20',
      },
      {
        id: '3',
        firstName: 'דוד',
        lastName: 'ישראל',
        email: 'david.israel@example.com',
        phone: '+972-54-345-6789',
        idNumber: '345678901',
        status: 'blocked',
        accountsCount: 1,
        totalBalance: 0,
        createdAt: '2022-11-10',
      },
    ];
    
    setTimeout(() => {
      setClients(mockClients);
      setFilteredClients(mockClients);
      setLoading(false);
    }, 500);
  }, []);

  useEffect(() => {
    if (searchTerm) {
      const filtered = clients.filter(
        (client) =>
          client.firstName.toLowerCase().includes(searchTerm.toLowerCase()) ||
          client.lastName.toLowerCase().includes(searchTerm.toLowerCase()) ||
          client.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
          client.phone.includes(searchTerm) ||
          client.idNumber.includes(searchTerm)
      );
      setFilteredClients(filtered);
    } else {
      setFilteredClients(clients);
    }
  }, [searchTerm, clients]);

  const formatBalance = (amount: number) => {
    return new Intl.NumberFormat('he-IL', {
      style: 'currency',
      currency: 'ILS',
    }).format(amount);
  };

  if (loading) {
    return (
      <MainLayout>
        <div className={styles.container}>
          <div className={styles.loading}>{t('common.loading')}</div>
        </div>
      </MainLayout>
    );
  }

  return (
    <MainLayout>
      <div className={styles.container}>
        <div className={styles.header}>
          <h1>{t('clients.title')}</h1>
          <div className={styles.search}>
            <Input
              placeholder={t('clients.searchPlaceholder')}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>

        <div className={styles.tableWrapper}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>{t('clients.name')}</th>
                <th>{t('clients.email')}</th>
                <th>{t('clients.phone')}</th>
                <th>{t('clients.idNumber')}</th>
                <th>{t('clients.accounts')}</th>
                <th>{t('clients.totalBalance')}</th>
                <th>{t('clients.statusLabel')}</th>
                <th>{t('clients.registered')}</th>
                <th>{t('clients.actions')}</th>
              </tr>
            </thead>
            <tbody>
              {filteredClients.map((client) => (
                <tr key={client.id}>
                  <td>
                    {client.firstName} {client.lastName}
                  </td>
                  <td>{client.email}</td>
                  <td>{client.phone}</td>
                  <td>{client.idNumber}</td>
                  <td>{client.accountsCount}</td>
                  <td>{formatBalance(client.totalBalance)}</td>
                  <td>
                    <span className={`${styles.status} ${styles[client.status]}`}>
                      {t(`clients.status.${client.status}`)}
                    </span>
                  </td>
                  <td>{new Date(client.createdAt).toLocaleDateString()}</td>
                  <td>
                    <Button
                      variant="outline"
                      size="small"
                      onClick={() => navigate(`/clients/${client.id}`)}
                    >
                      {t('clients.viewDetails')}
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {filteredClients.length === 0 && (
          <div className={styles.empty}>
            <p>{t('clients.noClients')}</p>
          </div>
        )}
      </div>
    </MainLayout>
  );
};

export default Clients;
