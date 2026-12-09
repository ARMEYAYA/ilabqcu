import React, { useEffect } from 'react';
import { Outlet } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import Toast from '../components/Toast';
import { useApp } from '../store/appContext';

export default function EmployeeLayout() {
  const { unreadCount, pendingRequest, liveAnnouncement } = useApp();

  useEffect(() => {
    document.title = unreadCount > 0 || pendingRequest.isPending
      ? `(${unreadCount || 1}) VISTA-NET`
      : 'VISTA-NET';
  }, [unreadCount, pendingRequest.isPending]);

  return (
    <div className="min-h-screen flex flex-col bg-background text-on-surface">
      {/* Fixed top Navbar */}
      <Navbar />

      {/* Main Content Area */}
      <main className="w-full pt-14 bg-background min-h-screen flex-1">
        <div className="max-w-7xl mx-auto px-margin py-space-xl">
          <Outlet />
        </div>
      </main>
      <div id="employee-live-announcement" className="sr-only" role="status" aria-live="polite">{liveAnnouncement}</div>
      <Toast />

      {/* Persistent Footer */}
      <Footer />
    </div>
  );
}
