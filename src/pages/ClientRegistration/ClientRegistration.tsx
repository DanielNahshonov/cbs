import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import MainLayout from '../../components/layout/MainLayout/MainLayout';
import Input from '../../components/common/Input/Input';
import Button from '../../components/common/Button/Button';
import styles from './ClientRegistration.module.css';

interface ClientRegistration {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  passportUploaded: boolean;
  photoUploaded: boolean;
  documentsSigned: boolean;
  status: 'pending' | 'in_review' | 'approved' | 'rejected';
  createdAt: string;
  updatedAt: string;
}

const ClientRegistration: React.FC = () => {
  const { t } = useTranslation();
  const [registrations, setRegistrations] = useState<ClientRegistration[]>([]);
  const [filteredRegistrations, setFilteredRegistrations] = useState<ClientRegistration[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState<string>('all');

  useEffect(() => {
    // Mock data
    const mockRegistrations: ClientRegistration[] = [
      {
        id: '1',
        firstName: 'יואב',
        lastName: 'כהן',
        email: 'ivan@example.com',
        phone: '+7 (999) 111-22-33',
        passportUploaded: true,
        photoUploaded: true,
        documentsSigned: false,
        status: 'in_review',
        createdAt: '2026-02-10T10:00:00Z',
        updatedAt: '2026-02-15T10:00:00Z',
      },
      {
        id: '2',
        firstName: 'שרה',
        lastName: 'לוי',
        email: 'petr@example.com',
        phone: '+7 (999) 222-33-44',
        passportUploaded: true,
        photoUploaded: false,
        documentsSigned: false,
        status: 'pending',
        createdAt: '2026-02-12T10:00:00Z',
        updatedAt: '2026-02-12T10:00:00Z',
      },
      {
        id: '3',
        firstName: 'דוד',
        lastName: 'ישראל',
        email: 'david@example.com',
        phone: '+7 (999) 333-44-55',
        passportUploaded: false,
        photoUploaded: false,
        documentsSigned: false,
        status: 'pending',
        createdAt: '2026-02-14T10:00:00Z',
        updatedAt: '2026-02-14T10:00:00Z',
      },
    ];
    
    setRegistrations(mockRegistrations);
    setFilteredRegistrations(mockRegistrations);
  }, []);

  useEffect(() => {
    let filtered = registrations;

    if (searchTerm) {
      filtered = filtered.filter(
        (reg) =>
          reg.firstName.toLowerCase().includes(searchTerm.toLowerCase()) ||
          reg.lastName.toLowerCase().includes(searchTerm.toLowerCase()) ||
          reg.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
          reg.phone.includes(searchTerm)
      );
    }

    if (filterStatus !== 'all') {
      filtered = filtered.filter((reg) => reg.status === filterStatus);
    }

    setFilteredRegistrations(filtered);
  }, [searchTerm, filterStatus, registrations]);

  const getCurrentStep = (reg: ClientRegistration): string => {
    if (!reg.passportUploaded) return t('registration.step.passport');
    if (!reg.photoUploaded) return t('registration.step.photo');
    if (!reg.documentsSigned) return t('registration.step.documents');
    return t('registration.step.review');
  };

  const getCompletionPercentage = (reg: ClientRegistration): number => {
    let completed = 0;
    if (reg.passportUploaded) completed++;
    if (reg.photoUploaded) completed++;
    if (reg.documentsSigned) completed++;
    return Math.round((completed / 3) * 100);
  };

  const handleStatusChange = (id: string, newStatus: string) => {
    setRegistrations((prev) =>
      prev.map((reg) => (reg.id === id ? { ...reg, status: newStatus as any } : reg))
    );
  };

  return (
    <MainLayout>
      <div className={styles.container}>
        <div className={styles.header}>
          <h1>{t('registration.title')}</h1>
          <div className={styles.filters}>
            <Input
              placeholder={t('registration.searchPlaceholder')}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            <select
              className={styles.select}
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
            >
              <option value="all">{t('registration.filterAllStatuses')}</option>
              <option value="pending">{t('registration.status.pending')}</option>
              <option value="in_review">{t('registration.status.inReview')}</option>
              <option value="approved">{t('registration.status.approved')}</option>
              <option value="rejected">{t('registration.status.rejected')}</option>
            </select>
          </div>
        </div>

        <div className={styles.tableWrapper}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>{t('registration.name')}</th>
                <th>{t('registration.email')}</th>
                <th>{t('registration.phone')}</th>
                <th>{t('registration.passport')}</th>
                <th>{t('registration.photo')}</th>
                <th>{t('registration.documents')}</th>
                <th>{t('registration.progress')}</th>
                <th>{t('registration.currentStep')}</th>
                <th>{t('registration.statusLabel')}</th>
                <th>{t('registration.actions')}</th>
              </tr>
            </thead>
            <tbody>
              {filteredRegistrations.map((reg) => {
                const completion = getCompletionPercentage(reg);
                return (
                  <tr key={reg.id}>
                    <td>
                      {reg.firstName} {reg.lastName}
                    </td>
                    <td>{reg.email}</td>
                    <td>{reg.phone}</td>
                    <td>
                      <span className={reg.passportUploaded ? styles.completed : styles.pending}>
                        {reg.passportUploaded ? '✓' : '✗'}
                      </span>
                    </td>
                    <td>
                      <span className={reg.photoUploaded ? styles.completed : styles.pending}>
                        {reg.photoUploaded ? '✓' : '✗'}
                      </span>
                    </td>
                    <td>
                      <span className={reg.documentsSigned ? styles.completed : styles.pending}>
                        {reg.documentsSigned ? '✓' : '✗'}
                      </span>
                    </td>
                    <td>
                      <div className={styles.progressBar}>
                        <div
                          className={styles.progressFill}
                          style={{ width: `${completion}%` }}
                        />
                        <span className={styles.progressText}>{completion}%</span>
                      </div>
                    </td>
                    <td>{getCurrentStep(reg)}</td>
                    <td>
                      <span className={`${styles.status} ${styles[reg.status]}`}>
                        {t(`registration.status.${reg.status}`)}
                      </span>
                    </td>
                    <td>
                      <div className={styles.actions}>
                        {reg.status === 'pending' && (
                          <Button
                            size="small"
                            variant="primary"
                            onClick={() => handleStatusChange(reg.id, 'in_review')}
                          >
                            {t('registration.startReview')}
                          </Button>
                        )}
                        {reg.status === 'in_review' && (
                          <>
                            <Button
                              size="small"
                              variant="primary"
                              onClick={() => handleStatusChange(reg.id, 'approved')}
                            >
                              {t('registration.approve')}
                            </Button>
                            <Button
                              size="small"
                              variant="danger"
                              onClick={() => handleStatusChange(reg.id, 'rejected')}
                            >
                              {t('registration.reject')}
                            </Button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {filteredRegistrations.length === 0 && (
          <div className={styles.empty}>
            <p>{t('registration.noRegistrations')}</p>
          </div>
        )}
      </div>
    </MainLayout>
  );
};

export default ClientRegistration;
