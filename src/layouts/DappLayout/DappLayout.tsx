import clsx from "clsx";
import { Link, Outlet, useLocation } from "react-router-dom";
import IconLogo from "../../assets/logo.svg?react";
import s from "./DappLayout.module.scss";

export default function PageLayout() {
  const location = useLocation();

  const isActive = (path: string) => {
    if (path === "/") {
      return location.pathname === "/";
    }
    return location.pathname.startsWith(path);
  };

  return (
    <div className={s.root}>
      <nav className={s.nav}>
        <div className={s.nav__container}>
          <div className={s.nav__left}>
            <Link className={s.nav__logo} to="/">
              <IconLogo />
            </Link>
            <Link
              className={clsx(s.nav__link, isActive("/swap") && s.active)}
              to="/swap"
            >
              Swap
            </Link>
            <Link
              className={clsx(s.nav__link, isActive("/lending") && s.active)}
              to="/lending"
            >
              Lending
            </Link>
            <Link
              className={clsx(s.nav__link, isActive("/stableco") && s.active)}
              to="/stableco"
            >
              StableCoin
            </Link>
            <Link
              className={clsx(s.nav__link, isActive("/earn") && s.active)}
              to="/earn"
            >
              Earn
            </Link>
          </div>
          <div className={s.nav__right}>
            <div className={s.nav__link}>Docs</div>
            <Link
              className={clsx(s.nav__link, isActive("/bridge") && s.active)}
              to="/bridge"
            >
              Bridge
            </Link>
            <div className={s.nav__link}>ThorraScan</div>
          </div>
        </div>
      </nav>

      <Outlet />
    </div>
  );
}
