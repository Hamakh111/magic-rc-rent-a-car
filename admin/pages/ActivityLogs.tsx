import React, { useState, useEffect } from 'react';
import { adminGetLogs } from '../services';
import { AdminLog } from '../types';
import { Clock, Activity, Search, RefreshCw, User, FileText } from 'lucide-react';

const ActivityLogs: React.FC = () => {
    const [logs, setLogs] = useState<AdminLog[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');

    useEffect(() => { loadLogs(); }, []);

    const loadLogs = async () => {
        setLoading(true);
        try {
            const data = await adminGetLogs();
            setLogs(data);
        } catch (err) {
            console.error('Failed to load logs:', err);
        } finally {
            setLoading(false);
        }
    };

    // Helper to format action string
    const formatAction = (action: string) => {
        return action.split('_').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ');
    };

    // Helper to format details
    const formatDetails = (details: any) => {
        try {
            const str = JSON.stringify(details);
            return str === '{}' ? '-' : str.length > 50 ? str.substring(0, 50) + '...' : str;
        } catch (e) {
            return '-';
        }
    };

    const filteredLogs = logs.filter(log =>
        log.action.toLowerCase().includes(searchQuery.toLowerCase()) ||
        log.target_table.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (log.details && JSON.stringify(log.details).toLowerCase().includes(searchQuery.toLowerCase()))
    );

    return (
        <div>
            <div className="admin-table-wrapper">
                <div className="admin-table-header">
                    <h3>
                        <Activity size={18} style={{ display: 'inline', verticalAlign: -4, marginRight: 8 }} />
                        Activity Logs
                    </h3>
                    <div className="admin-table-actions">
                        <div className="admin-search">
                            <Search size={14} color="#555" />
                            <input
                                placeholder="Search logs..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                            />
                        </div>
                        <button className="admin-btn admin-btn-secondary admin-btn-sm" onClick={loadLogs} title="Refresh Logs">
                            <RefreshCw size={14} />
                        </button>
                    </div>
                </div>

                {loading ? (
                    <div className="admin-spinner" style={{ padding: 40 }} />
                ) : filteredLogs.length === 0 ? (
                    <div className="admin-empty">
                        <div className="admin-empty-icon"><Activity size={28} color="#555" /></div>
                        <h4>No activity logs found</h4>
                    </div>
                ) : (
                    <div className="admin-table-scroll">
                        <table className="admin-table">
                            <thead>
                                <tr>
                                    <th>Time</th>
                                    <th>Admin</th>
                                    <th>Action</th>
                                    <th>Target</th>
                                    <th>Details</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filteredLogs.map((log) => (
                                    <tr key={log.id}>
                                        <td style={{ fontSize: 12, color: '#555', whiteSpace: 'nowrap' }}>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                                                <Clock size={12} />
                                                {new Date(log.created_at).toLocaleString()}
                                            </div>
                                        </td>
                                        <td>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                                                <User size={12} color="#666" />
                                                <span title={log.admin_id} style={{ fontSize: 11, fontFamily: 'monospace' }}>
                                                    {log.admin_id.substring(0, 8)}...
                                                </span>
                                            </div>
                                        </td>
                                        <td>
                                            <span className="status-badge" style={{
                                                background: log.action.includes('delete') ? '#fee2e2' : log.action.includes('create') ? '#dcfce7' : '#e0f2fe',
                                                color: log.action.includes('delete') ? '#ef4444' : log.action.includes('create') ? '#16a34a' : '#0284c7'
                                            }}>
                                                {formatAction(log.action)}
                                            </span>
                                        </td>
                                        <td style={{ fontSize: 12 }}>
                                            <span style={{ fontWeight: 600 }}>{log.target_table}</span>
                                            {log.target_id && <span style={{ color: '#888', marginLeft: 4, isplay: 'block', fontSize: 10 }}>#{log.target_id.substring(0, 6)}</span>}
                                        </td>
                                        <td style={{ fontSize: 11, fontFamily: 'monospace', color: '#444' }}>
                                            {formatDetails(log.details)}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    );
};

export default ActivityLogs;
