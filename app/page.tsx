'use client';

import { useState } from 'react';

interface ExhibitorData {
  success: boolean;
  emails: string[];
  exhibitors?: Array<{
    name: string;
    email: string | null;
    website: string | null;
  }>;
  total: number;
  message?: string;
  error?: string;
}

export default function Home() {
  const [data, setData] = useState<ExhibitorData | null>(null);
  const [loading, setLoading] = useState(false);

  const scrapeEmails = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/scrape');
      const result = await response.json();
      setData(result);
    } catch (error) {
      console.error('Error:', error);
      setData({
        success: false,
        emails: [],
        total: 0,
        error: 'Failed to fetch data'
      });
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = () => {
    if (data?.emails) {
      navigator.clipboard.writeText(data.emails.join('\n'));
      alert('Emails copied to clipboard!');
    }
  };

  const downloadCSV = () => {
    if (data?.emails) {
      const csv = 'Email\n' + data.emails.join('\n');
      const blob = new Blob([csv], { type: 'text/csv' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'exhibitor_emails.csv';
      a.click();
    }
  };

  return (
    <div style={{
      minHeight: '100vh',
      padding: '40px 20px',
      fontFamily: 'system-ui, -apple-system, sans-serif',
      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
    }}>
      <div style={{
        maxWidth: '900px',
        margin: '0 auto',
        background: 'white',
        borderRadius: '12px',
        padding: '40px',
        boxShadow: '0 20px 60px rgba(0,0,0,0.3)'
      }}>
        <h1 style={{
          fontSize: '32px',
          fontWeight: 'bold',
          marginBottom: '10px',
          color: '#1a202c'
        }}>
          ISE 2026 Exhibitor Email Extractor
        </h1>

        <p style={{
          color: '#718096',
          marginBottom: '30px',
          fontSize: '14px'
        }}>
          Extract email addresses from the ISE 2026 exhibitor gallery
        </p>

        <button
          onClick={scrapeEmails}
          disabled={loading}
          style={{
            background: loading ? '#cbd5e0' : '#667eea',
            color: 'white',
            padding: '14px 32px',
            border: 'none',
            borderRadius: '8px',
            fontSize: '16px',
            fontWeight: '600',
            cursor: loading ? 'not-allowed' : 'pointer',
            transition: 'all 0.2s',
            marginBottom: '30px'
          }}
        >
          {loading ? 'Extracting...' : 'Extract Emails'}
        </button>

        {data && (
          <div>
            {data.success ? (
              <>
                <div style={{
                  background: '#f7fafc',
                  padding: '20px',
                  borderRadius: '8px',
                  marginBottom: '20px',
                  border: '1px solid #e2e8f0'
                }}>
                  <h2 style={{
                    fontSize: '20px',
                    fontWeight: '600',
                    marginBottom: '10px',
                    color: '#2d3748'
                  }}>
                    Results
                  </h2>
                  <p style={{ color: '#4a5568', fontSize: '16px' }}>
                    <strong>Total Emails Found:</strong> {data.total}
                  </p>
                  {data.message && (
                    <p style={{ color: '#d69e2e', marginTop: '10px', fontSize: '14px' }}>
                      ⚠️ {data.message}
                    </p>
                  )}
                </div>

                {data.total > 0 && (
                  <>
                    <div style={{ marginBottom: '20px' }}>
                      <button
                        onClick={copyToClipboard}
                        style={{
                          background: '#48bb78',
                          color: 'white',
                          padding: '10px 20px',
                          border: 'none',
                          borderRadius: '6px',
                          fontSize: '14px',
                          fontWeight: '600',
                          cursor: 'pointer',
                          marginRight: '10px'
                        }}
                      >
                        📋 Copy to Clipboard
                      </button>
                      <button
                        onClick={downloadCSV}
                        style={{
                          background: '#4299e1',
                          color: 'white',
                          padding: '10px 20px',
                          border: 'none',
                          borderRadius: '6px',
                          fontSize: '14px',
                          fontWeight: '600',
                          cursor: 'pointer'
                        }}
                      >
                        ⬇️ Download CSV
                      </button>
                    </div>

                    <div style={{
                      background: '#f7fafc',
                      padding: '20px',
                      borderRadius: '8px',
                      border: '1px solid #e2e8f0',
                      maxHeight: '400px',
                      overflowY: 'auto'
                    }}>
                      <h3 style={{
                        fontSize: '16px',
                        fontWeight: '600',
                        marginBottom: '15px',
                        color: '#2d3748'
                      }}>
                        Email List:
                      </h3>
                      <ul style={{
                        listStyle: 'none',
                        padding: 0,
                        margin: 0
                      }}>
                        {data.emails.map((email, index) => (
                          <li
                            key={index}
                            style={{
                              padding: '10px',
                              background: index % 2 === 0 ? 'white' : '#edf2f7',
                              borderRadius: '4px',
                              marginBottom: '4px',
                              fontSize: '14px',
                              fontFamily: 'monospace',
                              color: '#2d3748'
                            }}
                          >
                            {email}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </>
                )}
              </>
            ) : (
              <div style={{
                background: '#fff5f5',
                padding: '20px',
                borderRadius: '8px',
                border: '1px solid #feb2b2'
              }}>
                <p style={{ color: '#c53030', fontSize: '16px' }}>
                  <strong>Error:</strong> {data.error || 'Failed to extract emails'}
                </p>
              </div>
            )}
          </div>
        )}

        <div style={{
          marginTop: '40px',
          paddingTop: '20px',
          borderTop: '1px solid #e2e8f0',
          fontSize: '12px',
          color: '#718096'
        }}>
          <p>
            <strong>Note:</strong> This tool extracts publicly available email addresses from the ISE 2026 exhibitor gallery.
            The effectiveness depends on how the website structures its data. Dynamic content loaded via JavaScript may not be captured.
          </p>
        </div>
      </div>
    </div>
  );
}
