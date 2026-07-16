import React from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import {
  FiGrid,
  FiShoppingBag,
  FiBox,
  FiUsers,
  FiTag,
  FiHeadphones,
  FiRefreshCw,
  FiImage,
  FiBarChart2,
  FiList,
  FiLogOut,
  FiLayers,
  FiShoppingCart,
  FiPlus,
} from "react-icons/fi";
import toast from "react-hot-toast";
import { adminLogout } from "../../store/slices/adminAuthSlice";
import logoImg from "../../assets/Korvix.png";

const NAV = [
  { section: "Main" },
  { label: "Dashboard",    icon: FiGrid,        to: "/",                    },
  { section: "Catalog" },
  { label: "Products",     icon: FiBox,         to: "/products",            },
  { label: "Add Product",  icon: FiPlus,        to: "/products/add",        },
  { label: "Categories",   icon: FiLayers,      to: "/categories",          },
  { label: "Brands",       icon: FiList,        to: "/brands",              },
  { section: "Sales" },
  { label: "Orders",       icon: FiShoppingBag, to: "/orders",              },
  { label: "Returns",      icon: FiRefreshCw,   to: "/support/returns",     },
  { section: "Users" },
  { label: "All Users",    icon: FiUsers,       to: "/users",               },
  { section: "Promotions" },
  { label: "Banners",      icon: FiImage,       to: "/promotions/banners",  },
  { label: "Coupons",      icon: FiTag,         to: "/promotions/coupons",  },
  { section: "Reports" },
  { label: "Sales Report", icon: FiBarChart2,   to: "/reports",             },
  { section: "Support" },
  { label: "Tickets",      icon: FiHeadphones,  to: "/support/tickets",     },
  { section: "Seller" },
  { label: "Seller Panel", icon: FiShoppingCart, to: "/seller",             },
];

const Sidebar = ({ isOpen, onClose }) => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user } = useSelector((s) => s.adminAuth);

  const handleLogout = () => {
    dispatch(adminLogout());
    toast.success("Logged out");
    navigate("/login");
  };

  return (
    <>
      {isOpen && (
        <div
          className="d-md-none position-fixed bg-dark bg-opacity-50"
          style={{ inset: 0, zIndex: 1000 }}
          onClick={onClose}
        />
      )}
      <aside className={`admin-sidebar${isOpen ? " open" : ""}`}>
        {/* <span>e</span>Shop <span style={{ fontSize: 11, opacity: .55, fontWeight: 400 }}>Admin</span> */}

        <div className="admin-sidebar-logo">
          <a href="/" className="text-decoration-none d-flex align-items-center gap-2">
            <img src={logoImg} alt="Korvix" style={{ height: 42, width: 'auto', objectFit: 'contain', borderRadius:20, }} />
            <span style={{ fontSize: 13, fontWeight: 600, color: '#131212', opacity: 0.7 }}>Admin</span>
          </a>
        </div>

        <nav className="sidebar-nav">
          {NAV.map((item, i) => {
            if (item.section) {
              return (
                <div key={i} className="sidebar-section-label">
                  {item.section}
                </div>
              );
            }
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === "/"}
                className={({ isActive }) =>
                  `sidebar-link${isActive ? " active" : ""}`
                }
                onClick={onClose}
              >
                <Icon size={17} /> {item.label}
              </NavLink>
            );
          })}
          <button
            className="sidebar-link border-0 bg-transparent w-100 text-start mt-2"
            onClick={handleLogout}
            style={{ color: "rgb(255, 16, 16)" }}
          >
            <FiLogOut size={17} /> Logout
          </button>
        </nav>

        <div className="sidebar-user">
          <div className="sidebar-avatar">
            {user?.name?.[0]?.toUpperCase() || "A"}
          </div>
          <div>
            <div style={{ fontSize: 13, fontWeight: 600, color: "#050505" }}>
              {user?.name || "Admin"}
            </div>
            <div
              style={{
                fontSize: 11,
                color: "rgba(199,210,254,.55)",
                textTransform: "capitalize",
              }}
            >
              {user?.role || "Administrator"}
            </div>
          </div>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
