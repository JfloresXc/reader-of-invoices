'use client';

import { useState, useRef, ChangeEvent, DragEvent } from 'react';
import { UI_TEXTS, SERVICES, HELP_TEXT } from '../constants/Constants';

interface SuministroState {
  id: string;
  status: 'waiting' | 'processing' | 'success' | 'error';
  message?: string;
}

export default function Home() {
  const [file, setFile] = useState<File | null>(null);
  const [supplies, setSupplies] = useState<string[]>([]);
  const [headed, setHeaded] = useState(false);
  const [service, setService] = useState('luz-del-sur');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [status, setStatus] = useState<'idle' | 'running' | 'completed' | 'error'>('idle');
  const [items, setItems] = useState<Record<string, SuministroState>>({});
  const [isDragActive, setIsDragActive] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDrag = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setIsDragActive(true);
    } else if (e.type === 'dragleave') {
      setIsDragActive(false);
    }
  };

  const processFile = (selectedFile: File) => {
    if (selectedFile.type !== 'text/plain' && !selectedFile.name.endsWith('.txt')) {
      alert('Por favor, sube solo archivos de texto (.txt)');
      return;
    }

    setFile(selectedFile);
    const reader = new FileReader();
    reader.onload = (e) => {
      const text = e.target?.result as string;
      const lines = text
        .split('\n')
        .map((line) => line.trim())
        .filter((line) => line.length > 0);
      setSupplies(lines);
      
      const initialItems: Record<string, SuministroState> = {};
      lines.forEach((id) => {
        initialItems[id] = { id, status: 'waiting' };
      });
      setItems(initialItems);
      setStatus('idle');
    };
    reader.readAsText(selectedFile);
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      processFile(e.target.files[0]);
    }
  };

  const handleRemoveFile = () => {
    setFile(null);
    setSupplies([]);
    setItems({});
    setStatus('idle');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const startDownload = async () => {
    if (supplies.length === 0 || status === 'running') return;

    setStatus('running');
    
    const resetItems = { ...items };
    Object.keys(resetItems).forEach((key) => {
      resetItems[key] = { id: key, status: 'waiting' };
    });
    setItems(resetItems);

    try {
      const response = await fetch('/api/download', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ supplies, headed, service }),
      });

      if (!response.body) {
        setStatus('error');
        return;
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        
        buffer = lines.pop() || '';

        for (const line of lines) {
          if (line.startsWith('data: ')) {
            const data = JSON.parse(line.substring(6));
            if (data.type === 'update') {
              setItems((prev) => ({
                ...prev,
                [data.id]: {
                  id: data.id,
                  status: data.status,
                  message: data.message,
                },
              }));
            }
          }
        }
      }

      setStatus('completed');
    } catch (e) {
      setStatus('error');
    }
  };

  const completedCount = Object.values(items).filter(
    (item) => item.status === 'success' || item.status === 'error'
  ).length;

  const progressPercent = supplies.length > 0 ? Math.round((completedCount / supplies.length) * 100) : 0;

  return (
    <div className="container">
      <div className="header-container">
        <header className="header-text">
          <h1>
            <span>Portal de Recibos</span> de Servicios
          </h1>
          <p>{UI_TEXTS.subtitle}</p>
        </header>
        <button className="btn-help" onClick={() => setIsModalOpen(true)}>
          ?
        </button>
      </div>

      <main className="main-card">
        <div className="service-selector-group">
          <label className="service-selector-label">Selecciona el Servicio:</label>
          <select
            className="service-selector-select"
            value={service}
            onChange={(e) => setService(e.target.value)}
            disabled={status === 'running'}
          >
            {SERVICES.map((s) => (
              <option key={s.id} value={s.id} disabled={s.id === 'servicio-futuro'}>
                {s.name}
              </option>
            ))}
          </select>
        </div>

        {!file ? (
          <div
            className={`drop-zone ${isDragActive ? 'active' : ''}`}
            onDragEnter={handleDrag}
            onDragOver={handleDrag}
            onDragLeave={handleDrag}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
          >
            <svg
              width="48"
              height="48"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
              <polyline points="17 8 12 3 7 8" />
              <line x1="12" y1="3" x2="12" y2="15" />
            </svg>
            <p>{UI_TEXTS.dragDropText}</p>
            <span>Formatos aceptados: .txt</span>
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileChange}
              accept=".txt"
              style={{ display: 'none' }}
            />
          </div>
        ) : (
          <div className="file-info">
            <div className="file-details">
              <svg
                width="24"
                height="24"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                style={{ color: 'var(--primary)' }}
              >
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                <polyline points="14 2 14 8 20 8" />
                <line x1="16" y1="13" x2="8" y2="13" />
                <line x1="16" y1="17" x2="8" y2="17" />
                <polyline points="10 9 9 9 8 9" />
              </svg>
              <div>
                <div className="file-name">{file.name}</div>
                <div className="file-size">{(file.size / 1024).toFixed(2)} KB • {supplies.length} suministros</div>
              </div>
            </div>
            <button className="btn-remove" onClick={handleRemoveFile} disabled={status === 'running'}>
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </button>
          </div>
        )}

        {supplies.length > 0 && (
          <>
            <div className="controls-row">
              <label className="toggle-container">
                <input
                  type="checkbox"
                  checked={headed}
                  onChange={(e) => setHeaded(e.target.checked)}
                  disabled={status === 'running'}
                  style={{ display: 'none' }}
                />
                <div className="toggle-switch"></div>
                <span style={{ fontSize: '0.95rem', fontWeight: 500, color: 'var(--text-main)' }}>
                  {UI_TEXTS.headlessToggleText}
                </span>
              </label>

              <button
                className="btn-primary"
                onClick={startDownload}
                disabled={status === 'running'}
              >
                {status === 'running' ? (
                  <>
                    <svg
                      width="20"
                      height="20"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      style={{ animation: 'pulse 1s infinite' }}
                    >
                      <path d="M21.5 2v6h-6M21.34 15.57a10 10 0 1 1-.57-8.38l5.67-5.67" />
                    </svg>
                    <span>{UI_TEXTS.statusProcessing}</span>
                  </>
                ) : (
                  <>
                    <svg
                      width="20"
                      height="20"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                      <polyline points="7 10 12 15 17 10" />
                      <line x1="12" y1="15" x2="12" y2="3" />
                    </svg>
                    <span>{UI_TEXTS.downloadBtnText}</span>
                  </>
                )}
              </button>
            </div>

            {status !== 'idle' && (
              <div className="progress-section">
                <div className="progress-header">
                  <span className="progress-title">{UI_TEXTS.progressTitle}</span>
                  <span className="progress-percent">{progressPercent}% ({completedCount}/{supplies.length})</span>
                </div>
                <div className="progress-bar-bg">
                  <div className="progress-bar-fill" style={{ width: `${progressPercent}%` }}></div>
                </div>

                <div className="list-container">
                  {supplies.map((id) => {
                    const item = items[id];
                    return (
                      <div className="list-item" key={id}>
                        <div className="suministro-info">
                          <svg
                            width="18"
                            height="18"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            style={{ color: 'var(--text-muted)' }}
                          >
                            <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                            <line x1="16" y1="2" x2="16" y2="6" />
                            <line x1="8" y1="2" x2="8" y2="6" />
                            <line x1="3" y1="10" x2="21" y2="10" />
                          </svg>
                          <span className="suministro-num">{id}</span>
                        </div>
                        <div>
                          {item?.status === 'waiting' && (
                            <span className="badge badge-waiting">
                              {UI_TEXTS.statusWaiting}
                            </span>
                          )}
                          {item?.status === 'processing' && (
                            <span className="badge badge-processing">
                              {UI_TEXTS.statusProcessing}
                            </span>
                          )}
                          {item?.status === 'success' && (
                            <span className="badge badge-success">
                              <svg
                                width="14"
                                height="14"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="3"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                style={{ marginRight: '4px' }}
                              >
                                <polyline points="20 6 9 17 4 12" />
                              </svg>
                              {UI_TEXTS.statusSuccess}
                            </span>
                          )}
                          {item?.status === 'error' && (
                            <span className="badge badge-error" title={item.message}>
                              <svg
                                width="14"
                                height="14"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="3"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                style={{ marginRight: '4px' }}
                              >
                                <line x1="18" y1="6" x2="6" y2="18" />
                                <line x1="6" y1="6" x2="18" y2="18" />
                              </svg>
                              {UI_TEXTS.statusError}
                            </span>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </>
        )}
      </main>
      {isModalOpen && (
        <div className="modal-overlay" onClick={() => setIsModalOpen(false)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header-row">
              <h2>{HELP_TEXT.modalTitle}</h2>
              <button className="modal-close-icon" onClick={() => setIsModalOpen(false)}>
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="18" y1="6" x2="6" y2="18"></line>
                  <line x1="6" y1="6" x2="18" y2="18"></line>
                </svg>
              </button>
            </div>
            <div className="modal-content-body">
              <p>{HELP_TEXT.intro}</p>
              <p><strong>{HELP_TEXT.formatTitle}</strong> {HELP_TEXT.formatDesc}</p>
              <p>{HELP_TEXT.formatExample}</p>
              <ul>
                {HELP_TEXT.exampleLines.map((line, idx) => (
                  <li key={idx}><code>{line}</code></li>
                ))}
              </ul>
              <p><strong>{HELP_TEXT.processTitle}</strong></p>
              <ol>
                {HELP_TEXT.processSteps.map((step, idx) => (
                  <li key={idx}>{step}</li>
                ))}
              </ol>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
