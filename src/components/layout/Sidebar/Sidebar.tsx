import { useNavigate, useLocation } from 'react-router-dom';
import { useMenuItems, type MenuItem } from '../../../hooks/useMenuItems';
import styles from './Sidebar.module.css';

function NavSection({ item, location }: { item: MenuItem; location: ReturnType<typeof useLocation> }) {
  const navigate = useNavigate();
  const isActive = (path: string) =>
      location.pathname === path || (path.length > 1 && location.pathname.startsWith(path + '/'));

  if (item.children && item.children.length > 0) {
    return (
      <div className={styles.section}>
        <div className={styles.sectionTitle}>{item.label}</div>
        {item.children.map((child) => (
          <button
            key={child.path}
            className={`${styles.navItem} ${isActive(child.path) ? styles.active : ''}`}
            onClick={() => navigate(child.path)}
          >
            {child.label}
          </button>
        ))}
      </div>
    );
  }

  return (
    <button
      className={`${styles.navItem} ${location.pathname === item.path ? styles.active : ''}`}
      onClick={() => navigate(item.path)}
    >
      {item.label}
    </button>
  );
}

const Sidebar: React.FC = () => {
  const location = useLocation();
  const menuItems = useMenuItems();

  return (
    <aside className={styles.sidebar}>
      <div className={styles.logo}>
        <h2>MONOX</h2>
        <p className={styles.subtitle}>Plus Bank</p>
      </div>

      <nav className={styles.nav}>
        {menuItems.map((item) => (
          <NavSection key={item.path} item={item} location={location} />
        ))}
      </nav>
    </aside>
  );
};

export default Sidebar;
