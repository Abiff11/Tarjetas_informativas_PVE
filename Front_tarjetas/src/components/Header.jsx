export function Header({
  eyebrow,
  focusLabel,
  focusValue,
  onToggleSidebar,
  title,
  userProfile,
}) {
  return (
    <header className="header">
      <div className="header__left">
        <button
          aria-label="Abrir menu lateral"
          className="header__menu-toggle"
          onClick={onToggleSidebar}
          type="button"
        >
          =
        </button>

        <div>
          <p className="header__eyebrow">{eyebrow}</p>
          <h1 className="header__title">{title}</h1>
        </div>
      </div>

      <div className="header__right">
        <div className="header__focus-card">
          <span className="header__focus-label">{focusLabel}</span>
          <strong>{focusValue}</strong>
        </div>

        <div className="header__user-button">
          <div className="header__user-avatar">{userProfile.initials}</div>
          <div>
            <div className="header__user-name">{userProfile.name}</div>
            <div className="header__user-grade">{userProfile.gradeLabel}</div>
            <div className="header__user-shift">@{userProfile.username}</div>
          </div>
        </div>
      </div>
    </header>
  );
}
