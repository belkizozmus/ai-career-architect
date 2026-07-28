import React from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';

export default function Layout() {
  return (
    <div className="flex h-screen bg-slate-50 dark:bg-slate-950 transition-colors overflow-hidden font-sans">
      
      <Sidebar />

      <div className="flex-1 flex flex-col overflow-y-auto">
        <main className="flex-1 p-8">
          <Outlet />
        </main>
      </div>

    </div>
  );
}