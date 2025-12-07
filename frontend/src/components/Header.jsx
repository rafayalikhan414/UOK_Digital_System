
import React, { useContext, useEffect, useState } from "react";
import { Bell, User, LogOut } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { AuthContext } from "../context/authContext";

const Header = ({ onNotificationClick }) => {
  const { user, logout } = useContext(AuthContext);
  const [userData, setUserData] = useState({ name: "User" });
  const [openProfile, setOpenProfile] = useState(false);
  const [openNotifications, setOpenNotifications] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const navigate = useNavigate();

  // Fetch Notifications
  useEffect(() => {
    if (!user) return;

    const fetchNotifications = async () => {
      try {
        const res = await fetch(
          "https://uokdigitalsystem-production-7da8.up.railway.app/api/notifications",
          {
            headers: { Authorization: `Bearer ${user.token}` },
          }
        );
        const data = await res.json();

        if (res.ok) {
          if (Array.isArray(data)) {
            setNotifications(data);
          } else if (Array.isArray(data.notifications)) {
            setNotifications(data.notifications);
          } else {
            setNotifications([]);
          }
        }
      } catch (error) {
        console.error("❌ Error fetching notifications:", error);
      }
    };

    fetchNotifications();
  }, [user]);

  // Fetch User Info
  useEffect(() => {
    if (!user) return;

    const fetchUserData = async () => {
      try {
        const url =
          user.role === "student"
            ? "https://uokdigitalsystem-production-7da8.up.railway.app/api/users/student/me"
            : "https://uokdigitalsystem-production-7da8.up.railway.app/api/users/admin/me";

        const res = await fetch(url, {
          headers: { Authorization: `Bearer ${user.token}` },
        });

        const data = await res.json();
        setUserData({
          name: data.full_name || data.name || data.role_name || "User",
        });
      } catch (err) {
        console.error("❌ Error fetching user data:", err);
        setUserData({ name: "User" });
      }
    };

    fetchUserData();
  }, [user]);

  // Mark Notification as Read
  const handleReadNotification = async (id) => {
    try {
      await fetch(
        `https://uokdigitalsystem-production-7da8.up.railway.app/api/notifications/${id}/read`,
        {
          method: "PUT",
          headers: { Authorization: `Bearer ${user.token}` },
        }
      );

      // Update notifications state locally
      setNotifications((prev) =>
        prev.map((n) =>
          n.id === id ? { ...n, is_read: true } : n
        )
      );

      setOpenNotifications(false);

      if (typeof onNotificationClick === "function") {
        onNotificationClick();
        return;
      }

      if (user.role === "university-admin") navigate("/university-dashboard");
      else if (user.role === "faculty-admin") navigate("/faculty-dashboard");
      else if (user.role === "student") navigate("/dashboard");
      else navigate("/login");
    } catch (err) {
      console.error("❌ Error marking notification as read:", err);
    }
  };

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  // Correct unread count
  const unreadCount = Array.isArray(notifications)
    ? notifications.filter((n) => !n.is_read).length
    : 0;

  return (
    <div className="flex justify-between items-center shadow-md px-6 py-6 bg-green-600 mb-6 relative">
      <h2 className="text-xl font-semibold text-gray-100">
        {`Welcome, ${userData.name}`}
      </h2>

      <div className="flex items-center gap-6 relative">
        {/* Notifications */}
        <div className="relative">
          <button
            onClick={() => {
              setOpenNotifications(!openNotifications);
              setOpenProfile(false);
            }}
            className="relative"
          >
            <Bell className="w-6 h-6 text-white" />
            {unreadCount > 0 && (
              <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs font-bold w-5 h-5 flex items-center justify-center rounded-full">
                {unreadCount}
              </span>
            )}
          </button>

          {openNotifications && (
            <div className="absolute right-0 mt-2 w-64 bg-white shadow-lg rounded-lg z-20 max-h-80 overflow-y-auto">
              {Array.isArray(notifications) && notifications.length > 0 ? (
                notifications.map((n) => (
                  <div
                    key={n.id}
                    onClick={() => handleReadNotification(n.id)}
                    className={`px-4 py-3 border-b text-sm cursor-pointer ${
                      !n.is_read
                        ? "bg-gray-100 font-semibold"
                        : "text-gray-700"
                    }`}
                  >
                    {n.message}
                  </div>
                ))
              ) : (
                <div className="px-4 py-3 text-gray-500 text-sm">
                  No new notifications
                </div>
              )}
            </div>
          )}
        </div>

        {/* Profile */}
        <div className="relative">
          <button
            onClick={() => {
              setOpenProfile(!openProfile);
              setOpenNotifications(false);
            }}
          >
            <User className="w-7 h-7 text-white cursor-pointer" />
          </button>

          {openProfile && (
            <div className="absolute right-0 mt-2 w-40 bg-white shadow-lg rounded-lg z-20">
              <button
                onClick={handleLogout}
                className="flex items-center gap-2 px-4 py-2 text-gray-700 hover:bg-gray-100 w-full"
              >
                <LogOut className="w-4 h-4" /> Logout
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Header;
