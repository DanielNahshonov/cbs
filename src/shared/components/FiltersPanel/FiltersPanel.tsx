import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import type { FilterField, FilterValues } from '../../types/listPage';
import Button from '../../../components/common/Button/Button';
import styles from './FiltersPanel.module.css';

export type { FilterValues };

interface FiltersPanelProps {
  schema: FilterField[];
  onSubmit: (values: FilterValues) => void;
  onReset: () => void;
}

export function FiltersPanel({ schema, onSubmit, onReset }: FiltersPanelProps) {
  const { t } = useTranslation();
  const { register, handleSubmit, reset } = useForm<FilterValues>({
    defaultValues: schema.reduce<FilterValues>((acc, f) => {
      acc[f.name] = '';
      return acc;
    }, {}),
  });

  const handleReset = () => {
    reset(
      schema.reduce<FilterValues>((acc, f) => {
        acc[f.name] = '';
        return acc;
      }, {})
    );
    onReset();
  };

  if (schema.length === 0) return null;

  return (
    <form
      className={styles.panel}
      onSubmit={handleSubmit(onSubmit)}
      role="search"
    >
      <div className={styles.fields}>
        {schema.map((field) => (
          <div key={field.name} className={styles.field}>
            <label htmlFor={field.name} className={styles.label}>
              {field.label}
            </label>
            {field.type === 'text' && (
              <input
                id={field.name}
                type="text"
                className={styles.input}
                {...register(field.name)}
              />
            )}
            {field.type === 'number' && (
              <input
                id={field.name}
                type="number"
                className={styles.input}
                {...register(field.name, { valueAsNumber: true })}
              />
            )}
            {field.type === 'date' && (
              <input
                id={field.name}
                type="date"
                className={styles.input}
                {...register(field.name)}
              />
            )}
            {field.type === 'select' && (
              <select
                id={field.name}
                className={styles.select}
                {...register(field.name)}
              >
                <option value="">{t('common.search')}</option>
                {field.options?.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            )}
          </div>
        ))}
      </div>
      <div className={styles.actions}>
        <Button type="submit" variant="primary" size="small">
          {t('common.apply')}
        </Button>
        <Button type="button" variant="outline" size="small" onClick={handleReset}>
          {t('common.reset')}
        </Button>
      </div>
    </form>
  );
}
