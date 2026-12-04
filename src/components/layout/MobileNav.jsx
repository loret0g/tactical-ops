import { NavLink } from "react-router-dom";
import { navigation } from "../../data/navigation";

export default function MobileNav() {
  return (
    <nav className="mobile-nav" aria-label="Navegación móvil">
      {navigation.map(({ mobileLabel, path, icon: Icon }) => (
        <NavLink
          key={path}
          to={path}
          end={path === "/"}
          className={({ isActive }) =>
            `mobile-nav-link ${isActive ? "active" : ""}`
          }
        >
          <Icon size={22} />
          <span>{mobileLabel}</span>
        </NavLink>
      ))}
    </nav>
  );
}
