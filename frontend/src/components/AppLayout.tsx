import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import TopBar from './TopBar';

export default function AppLayout() {
  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar />
      <div className="ml-64 flex-1 flex flex-col">
        <TopBar />
        <main className="flex-1 pt-16 px-margin-desktop pb-12">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
