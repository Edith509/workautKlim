import { useEffect, useState } from 'react';
import * as XLSX from 'xlsx';

const API_BASE_URL = 'http://localhost:4000/api';

interface TrainingMeta {
  _id: string;
  title: string;
  description?: string;
}

function parseIdFromPath(): string | null {
  const m = window.location.pathname.match(/\/plan\/(.+)/);
  return m ? decodeURIComponent(m[1]) : null;
}

function cellText(cell: any) {
  if (!cell) return '';
  if (cell.w) return String(cell.w);
  if (cell.v === undefined || cell.v === null) return '';
  return String(cell.v);
}

export function PlanContent({ id, onClose }: { id: string; onClose?: () => void }) {
  const [training, setTraining] = useState<TrainingMeta | null>(null);
  const [table, setTable] = useState<any[][] | null>(null);

  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) {
      setError('Не указан id тренировки');
      return;
    }

    async function load() {
      try {
        setError(null);

        // Получаем метаданные тренировки
        const metaRes = await fetch(`${API_BASE_URL}/trainings/${id}`);
        if (!metaRes.ok) throw new Error('Не удалось загрузить метаданные тренировки');
        const meta = await metaRes.json();
        setTraining(meta);

        // Загружаем xlsx файл
        const planRes = await fetch(`${API_BASE_URL}/trainings/${id}/plan`);
        if (!planRes.ok) throw new Error(`Ошибка загрузки файла: ${planRes.status}`);
        const buffer = await planRes.arrayBuffer();
        const wb = XLSX.read(buffer, { type: 'array' });
        const first = wb.SheetNames[0];
        const ws = wb.Sheets[first];

        // Построим 2D матрицу с данными и стилями, и выделим merges
        const range = XLSX.utils.decode_range(ws['!ref'] || 'A1:A1');
        const rows: any[][] = [];
        const mergesLocal = ws['!merges'] || [];
        const skip: Record<string, boolean> = {};

        for (let r = range.s.r; r <= range.e.r; r++) {
          const row: any[] = [];
          for (let c = range.s.c; c <= range.e.c; c++) {
            const addr = XLSX.utils.encode_cell({ r, c });
            if (skip[addr]) {
              row.push(null);
              continue;
            }

            const cell = ws[addr];
            // Найдём merge для этой ячейки (если она начальная)
            const mergeInfo = mergesLocal.find((m: any) => m.s.r === r && m.s.c === c);
            let colspan = 1;
            let rowspan = 1;
            if (mergeInfo) {
              colspan = mergeInfo.e.c - mergeInfo.s.c + 1;
              rowspan = mergeInfo.e.r - mergeInfo.s.r + 1;
              // отметим покрытые ячейки как пропущенные
              for (let rr = mergeInfo.s.r; rr <= mergeInfo.e.r; rr++) {
                for (let cc = mergeInfo.s.c; cc <= mergeInfo.e.c; cc++) {
                  const a2 = XLSX.utils.encode_cell({ r: rr, c: cc });
                  if (a2 !== addr) skip[a2] = true;
                }
              }
            }

            // Стиль (если есть)
            let style: any = undefined;
            if (cell && cell.s) {
              const cs = cell.s;
              style = {} as any;
              if (cs.fill && cs.fill.fgColor && (cs.fill.fgColor.rgb || cs.fill.fgColor.theme)) {
                // поддержка rgb в виде 'FF0000' или 'FFFF0000'
                style.background = (cs.fill.fgColor.rgb || cs.fill.fgColor.theme);
              }
              if (cs.font && cs.font.bold) style.fontWeight = 'bold';
              if (cs.alignment && cs.alignment.horizontal) style.textAlign = cs.alignment.horizontal;
            }

            row.push({ text: cellText(cell), colspan, rowspan, style });
          }
          rows.push(row);
        }

        setTable(rows);
      } catch (e: any) {
        console.error(e);
        setError(e.message || 'Ошибка при загрузке');
      }
    }

    load();
  }, [id]);

  return (
    <div style={{ padding: 20 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <button className="tg-btn tg-btn-outline" onClick={() => {
          if (onClose) return onClose();
          // fallback когда открыто в отдельной вкладке — вернём на главную
          if (window.history.length > 1) return window.history.back();
          window.location.href = '/';
        }}>Назад</button>
        <h2 style={{ margin: 0 }}>{training?.title || 'План тренировки'}</h2>
        <a style={{ marginLeft: 'auto' }} className="tg-btn tg-btn-outline" href={`${API_BASE_URL}/trainings/${id}/plan`} target="_blank" rel="noreferrer">Скачать</a>
      </div>

      {training?.description && (
        <p style={{ color: '#444' }}>{training.description}</p>
      )}

      {error && <div style={{ color: 'red' }}>{error}</div>}

      {table ? (
        <div style={{ overflow: 'auto', marginTop: 8 }}>
          <table style={{ borderCollapse: 'collapse', width: '100%' }}>
            <tbody>
              {table.map((row, ri) => (
                <tr key={ri}>
                  {row.map((cell: any, ci: number) => {
                    if (!cell) return null;
                    const style: any = {
                      border: '1px solid #eee',
                      padding: 6,
                      fontSize: 13,
                      verticalAlign: 'top',
                      ...(cell.style || {}),
                    };
                    if (style.background && typeof style.background === 'string') {
                      // normalize rgb
                      let bg = style.background as string;
                      if (!bg.startsWith('#')) {
                        bg = '#' + bg.replace(/^FF/, '');
                      }
                      style.background = bg;
                    }

                    const Tag = ri === 0 ? 'th' : 'td';

                    return (
                      <Tag key={ci} colSpan={cell.colspan} rowSpan={cell.rowspan} style={style}>
                        {cell.text}
                      </Tag>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        !error && <p>Загрузка плана...</p>
      )}
    </div>
  );
}

export default function PlanView() {
  const id = parseIdFromPath();
  if (!id) {
    return <div style={{ padding: 20 }}>Неверный URL: ожидается /plan/:id</div>;
  }
  return <PlanContent id={id} />;
}