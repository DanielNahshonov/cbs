import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { authApi } from '../../services/api/auth';
import { AUTH_CONFIG } from '../../constants';
import Button from '../../components/common/Button/Button';
import Input from '../../components/common/Input/Input';
import styles from './Login.module.css';

interface LoginProps {
  onLogin: () => void;
}

const Login: React.FC<LoginProps> = ({ onLogin }) => {
  console.log('Login component rendering...');
  const navigate = useNavigate();
  const [step, setStep] = useState<'login' | 'otp'>('login');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [otp, setOtp] = useState('');
  const [tempToken, setTempToken] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      const response = await authApi.login({ username, password });
      if (response.requiresOtp) {
        setTempToken(response.token);
        setStep('otp');
      } else {
        localStorage.setItem('monox_auth_token', response.token);
        onLogin();
        navigate('/dashboard');
      }
    } catch (err: any) {
      const errorMessage = err?.message || err?.response?.data?.error || 'Неверный логин или пароль';
      console.error('Login error:', err);
      setError(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  const handleOtpVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    if (!tempToken) {
      setError('Ошибка авторизации. Попробуйте войти снова.');
      setIsLoading(false);
      return;
    }

    try {
      const response = await authApi.verifyOtp({ token: tempToken, otp });
      localStorage.setItem('monox_auth_token', response.token);
      onLogin();
      navigate('/dashboard');
    } catch (err: any) {
      const errorMessage = err?.message || err?.response?.data?.error || 'Неверный OTP код';
      console.error('OTP error:', err);
      setError(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className={styles.loginContainer}>
      <div className={styles.loginCard}>
        <div className={styles.logo}>
          <h1 className={styles.logoText}>MONOX</h1>
          <p className={styles.subtitle}>Core Banking System</p>
        </div>

        {step === 'login' ? (
          <form onSubmit={handleLogin} className={styles.form}>
            <h2 className={styles.title}>Вход в систему</h2>
            
            <Input
              label="Логин"
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Введите логин"
              required
              autoFocus
            />

            <Input
              label="Пароль"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Введите пароль"
              required
            />

            {error && <div className={styles.error}>{error}</div>}

            <Button
              type="submit"
              variant="primary"
              fullWidth
              isLoading={isLoading}
            >
              Войти
            </Button>

            <div className={styles.testInfo}>
              <p>Тестовые данные:</p>
              <p>Логин: <strong>{AUTH_CONFIG.TEST_USER.username}</strong></p>
              <p>Пароль: <strong>{AUTH_CONFIG.TEST_USER.password}</strong></p>
            </div>
          </form>
        ) : (
          <form onSubmit={handleOtpVerify} className={styles.form}>
            <h2 className={styles.title}>Введите OTP код</h2>
            
            <Input
              label="OTP код"
              type="text"
              value={otp}
              onChange={(e) => setOtp(e.target.value)}
              placeholder="000000"
              required
              autoFocus
              maxLength={6}
            />

            {error && <div className={styles.error}>{error}</div>}

            <Button
              type="submit"
              variant="primary"
              fullWidth
              isLoading={isLoading}
            >
              Подтвердить
            </Button>

            <Button
              type="button"
              variant="outline"
              fullWidth
              onClick={() => {
                setStep('login');
                setOtp('');
                setError('');
              }}
            >
              Назад
            </Button>

            <div className={styles.testInfo}>
              <p>Тестовый OTP: <strong>{AUTH_CONFIG.TEST_USER.otp}</strong></p>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

export default Login;
