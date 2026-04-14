import { NavLink } from 'react-router-dom';

export function Sidebar({
  isDesktopViewport,
  isDesktopVisible,
  isOpen,
  navigationSections,
  userProfile,
  onClose,
  onDesktopHide,
  onDesktopReveal,
  onLogout,
}) {
  return (
    <>
      {isDesktopViewport ? (
        <div
          aria-hidden="true"
          className="sidebar__hover-zone"
          onMouseEnter={onDesktopReveal}
        />
      ) : null}

      <aside
        className={`sidebar ${isOpen ? 'sidebar--open' : ''} ${
          isDesktopViewport && !isDesktopVisible ? 'sidebar--desktop-hidden' : ''
        }`}
        onMouseEnter={isDesktopViewport ? onDesktopReveal : undefined}
        onMouseLeave={isDesktopViewport ? onDesktopHide : undefined}
      >
        <div className="sidebar__peek" aria-hidden="true">
          <span className="sidebar__peek-icon">=</span>
        </div>

        <div className="sidebar__logo">
          <img className="side_logo" src="../public/logo_PVE.png" alt="Logo PVE" />
          <span className="sidebar__logo-text">Tarjetas Informativas</span>
          <span className="sidebar__logo-sub">Front operativo</span>
        </div>

        <nav className="sidebar__nav" aria-label="Navegacion principal">
          {navigationSections.map((section) => (
            <div className="sidebar__section" key={section.title}>
              <span className="sidebar__section-title">{section.title}</span>

              {section.items.map((item) => (
                <NavLink
                  className={({ isActive }) =>
                    `sidebar__link ${isActive ? 'active' : ''}`
                  }
                  key={item.to}
                  onClick={onClose}
                  to={item.to}
                >
                  <span className="sidebar__link-text">{item.label}</span>
                  {item.badge ? (
                    <span className="sidebar__link-badge">{item.badge}</span>
                  ) : null}
                </NavLink>
              ))}
            </div>
          ))}
        </nav>

        <div className="sidebar__user">
          <div className="sidebar__user-name">{userProfile.name}</div>
          <div className="sidebar__user-grade">{userProfile.gradeLabel}</div>
          <div className="sidebar__user-role">{userProfile.roleLabel}</div>
          <button className="sidebar__logout" onClick={onLogout} type="button">
            Cerrar sesion
          </button>
        </div>

        <div className="sidebar__footer">
          <div className="sidebar__version">Bloque 5 - Auth frontend</div>
        </div>
      </aside>

      {!isDesktopViewport && isOpen ? (
        <button
          aria-label="Cerrar menu lateral"
          className="sidebar__overlay"
          onClick={onClose}
          type="button"
        />
      ) : null}
    </>
  );
}
