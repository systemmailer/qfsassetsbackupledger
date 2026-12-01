import { useState } from "react";
import { Link, Outlet } from "react-router-dom";
import AdminHeader from "./AdminHeader";
import AdminAside from "./AdminAside";

const AdminDashboard = () => {
  const [aside, setAside] = useState(false);

  return (
    <>
      <div className="antialiased bg-gray-50 dark:bg-gray-900 min-h-screen relative transition-colors duration-300">
       
        <AdminHeader setAside={setAside} />

        {/* Sidebar */}
        <AdminAside aside={aside} setAside={setAside} />

        {/* Main Content */}
        <main className="p-6 md:ml-64 min-h-screen pt-24">
          <div className="max-w-7xl mx-auto">
            <Outlet />
          </div>
        </main>

        {/* Footer */}
        <footer className="md:ml-64 px-6 py-4 mt-8 border-t border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800">
          <div className="max-w-7xl mx-auto">
            <p className="text-sm text-gray-600 dark:text-gray-400 text-center">
              {new Date().getFullYear()} © Qfsweb3assetsbackup Admin Panel. All Rights Reserved.
            </p>
          </div>
        </footer>
      </div>
    </>
  );
};

export default AdminDashboard;