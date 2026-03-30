'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

interface Notification {
  _id: string;
  title: string;
  body: string;
  sentAt: string;
  successCount: number;
  failureCount: number;
}

interface Device {
  _id: string;
  fcmToken: string;
  platform: string;
  createdAt: string;
}

export default function AdminDashboard() {
  const [deviceCount, setDeviceCount] = useState(0);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [devices, setDevices] = useState<Device[]>([]);
  const [devicesLoading, setDevicesLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<'notifications' | 'devices'>('notifications');
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [sending, setSending] = useState(false);
  const [message, setMessage] = useState('');
  const router = useRouter();

  useEffect(() => {
    const token = localStorage.getItem('adminToken');
    if (!token) {
      router.push('/admin/login');
      return;
    }
    fetchData();
  }, [router]);

  const fetchData = async () => {
    setDevicesLoading(true);
    try {
      const [countRes, historyRes, devicesRes] = await Promise.all([
        fetch('/api/devices/count'),
        fetch('/api/notifications/history'),
        fetch('/api/devices'),
      ]);

      const countData = await countRes.json();
      const historyData = await historyRes.json();
      const devicesData = await devicesRes.json();

      setDeviceCount(countData.count || 0);
      setNotifications(historyData.notifications || []);
      setDevices(devicesData.devices || []);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setDevicesLoading(false);
    }
  };

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    setSending(true);
    setMessage('');

    try {
      const response = await fetch('/api/notifications/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title, body }),
      });

      const data = await response.json();

      if (data.success) {
        setMessage(`Sent to ${data.sent} devices, ${data.failed} failed`);
        setTitle('');
        setBody('');
        fetchData();
      } else {
        setMessage(data.message);
      }
    } catch {
      setMessage('Failed to send notification');
    } finally {
      setSending(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('adminToken');
    router.push('/admin/login');
  };

  return (
    <div className="min-h-screen p-4 md:p-8">
      <div className="max-w-6xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-2xl md:text-3xl font-bold">Admin Dashboard</h1>
          <button
            onClick={handleLogout}
            className="bg-red-500/20 text-red-400 px-3 md:px-4 py-2 rounded hover:bg-red-500/30 cursor-pointer text-sm"
          >
            Logout
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6 mb-8">
          <div className="bg-[var(--card)] rounded-lg p-4 md:p-6">
            <p className="text-sm text-[var(--muted)] mb-1">Registered Devices</p>
            <p className="text-3xl md:text-4xl font-bold text-[var(--primary)]">{deviceCount}</p>
          </div>
          <div className="bg-[var(--card)] rounded-lg p-4 md:p-6">
            <p className="text-sm text-[var(--muted)] mb-1">Total Notifications</p>
            <p className="text-3xl md:text-4xl font-bold text-[var(--primary)]">{notifications.length}</p>
          </div>
          <div className="bg-[var(--card)] rounded-lg p-4 md:p-6">
            <p className="text-sm text-[var(--muted)] mb-1">Success Rate</p>
            <p className="text-3xl md:text-4xl font-bold text-green-400">
              {notifications.reduce((acc, n) => acc + n.successCount, 0) + 
               notifications.reduce((acc, n) => acc + n.failureCount, 0) > 0
                ? Math.round((notifications.reduce((acc, n) => acc + n.successCount, 0) / 
                   (notifications.reduce((acc, n) => acc + n.successCount, 0) + 
                    notifications.reduce((acc, n) => acc + n.failureCount, 0))) * 100)
                : 0}%
            </p>
          </div>
        </div>

        <div className="bg-[var(--card)] rounded-lg p-4 md:p-6 mb-8">
          <h2 className="text-xl font-semibold mb-4">Send Notification</h2>

          {message && (
            <div className={`px-4 py-3 rounded mb-4 ${message.includes('Failed') || message.includes('failed') ? 'bg-red-500/20 text-red-400' : 'bg-green-500/20 text-green-400'}`}>
              {message}
            </div>
          )}

          <form onSubmit={handleSend} className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-2">Title</label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full bg-[var(--background)] border border-[var(--muted)] rounded px-4 py-2 text-[var(--foreground)]"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Message</label>
              <textarea
                value={body}
                onChange={(e) => setBody(e.target.value)}
                rows={3}
                className="w-full bg-[var(--background)] border border-[var(--muted)] rounded px-4 py-2 text-[var(--foreground)]"
                required
              />
            </div>

            <button
              type="submit"
              disabled={sending || deviceCount === 0}
              className="w-full bg-[var(--primary)] hover:bg-[var(--primary-hover)] text-white font-semibold py-3 px-6 rounded transition-colors disabled:opacity-50 cursor-pointer"
            >
              {sending ? 'Sending...' : `Send to ${deviceCount} Devices`}
            </button>
          </form>
        </div>

        <div className="bg-[var(--card)] rounded-lg p-4 md:p-6">
          <div className="flex border-b border-[var(--muted)] mb-4">
            <button
              onClick={() => setActiveTab('notifications')}
              className={`px-4 py-2 font-semibold cursor-pointer ${activeTab === 'notifications' ? 'text-[var(--primary)] border-b-2 border-[var(--primary)]' : 'text-[var(--muted)]'}`}
            >
              Notification History
            </button>
            <button
              onClick={() => setActiveTab('devices')}
              className={`px-4 py-2 font-semibold cursor-pointer ${activeTab === 'devices' ? 'text-[var(--primary)] border-b-2 border-[var(--primary)]' : 'text-[var(--muted)]'}`}
            >
              Registered Devices
            </button>
          </div>

          {activeTab === 'notifications' && (
            <div className="overflow-x-auto">
              {notifications.length === 0 ? (
                <p className="text-[var(--muted)] text-center py-8">No notifications sent yet</p>
              ) : (
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-[var(--muted)]">
                      <th className="text-left py-3 px-2">Title</th>
                      <th className="text-left py-3 px-2">Message</th>
                      <th className="text-left py-3 px-2">Sent At</th>
                      <th className="text-right py-3 px-2">Success</th>
                      <th className="text-right py-3 px-2">Failed</th>
                    </tr>
                  </thead>
                  <tbody>
                    {notifications.map((notification) => (
                      <tr key={notification._id} className="border-b border-[var(--muted)]/30">
                        <td className="py-3 px-2 font-medium">{notification.title}</td>
                        <td className="py-3 px-2 text-[var(--muted)] max-w-xs truncate">{notification.body}</td>
                        <td className="py-3 px-2 text-[var(--muted)]">{new Date(notification.sentAt).toLocaleDateString()}</td>
                        <td className="py-3 px-2 text-right text-green-400">{notification.successCount}</td>
                        <td className="py-3 px-2 text-right text-red-400">{notification.failureCount}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          )}

          {activeTab === 'devices' && (
            <div className="overflow-x-auto">
              {devicesLoading ? (
                <p className="text-[var(--muted)] text-center py-8">Loading devices...</p>
              ) : devices.length === 0 ? (
                <p className="text-[var(--muted)] text-center py-8">No devices registered yet</p>
              ) : (
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-[var(--muted)]">
                      <th className="text-left py-3 px-2">Token</th>
                      <th className="text-left py-3 px-2">Platform</th>
                      <th className="text-left py-3 px-2">Registered</th>
                    </tr>
                  </thead>
                  <tbody>
                    {devices.map((device) => (
                      <tr key={device._id} className="border-b border-[var(--muted)]/30">
                        <td className="py-3 px-2 font-mono text-xs text-[var(--muted)] max-w-xs truncate">{device.fcmToken}</td>
                        <td className="py-3 px-2 capitalize">{device.platform}</td>
                        <td className="py-3 px-2 text-[var(--muted)]">{new Date(device.createdAt).toLocaleDateString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
