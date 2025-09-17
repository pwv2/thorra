import o from "~/styles/objects.module.scss";
import s from "./LandingPage.module.scss";

export default function LandingPage() {
  return (
    <>
      <nav className={s.nav}>
        <div className={s.container}></div>
      </nav>

      <header className={s.hero}></header>

      <section className={s.features}>
        <div className={s.container}>
          <div className={s.feature}></div>
          <div className={s.feature}></div>
          <div className={s.feature}></div>
          <div className={s.feature}></div>
        </div>
      </section>

      <section className={s.join}>
        <div className={s.container}>
          <img src="" alt="" className={s.join__img} />
          <strong className={s.join__about}>About</strong>
          <h2 className={s.join__heading}>What's Thorra Hub</h2>
          <p className={s.join__description}>
            Due to the rapid development of the Thorra ecosystem, we have
            decided to build infrastructure on Thorra, enabling more DeFi
            projects and dApps to integrate seamlessly while fully supporting
            100% EVM compatibility. Every transaction happened on Re:Chain
            creates real-world impact.
          </p>
          <p className={s.join__description}>
            By integrating blockchain innovation with ReFi principles, Re:Chain
            supports sustainability, ESG initiatives, and Real-World Assets
            (RWA), empowering communities and developers to build dApps that
            drive meaningful change.
          </p>
          <a href="#" className={o.gradientButton}>
            Join Now
          </a>
        </div>
      </section>

      <section className={s.explore}>
        <div className={s.container}>
          <h2 className={s.explore__heading}>
            Explore
            <br />
            Thorra Hub
          </h2>
        </div>
      </section>

      <section className={s.ecosystem}>
        <div className={s.container}>
          <img src="" alt="" className={s.ecosystem__img} />
          <img src="" alt="" className={s.ecosystem__buildnow} />
        </div>
      </section>

      <section className={s.collaborators}>
        <div className={s.container}>
          <h2 className={s.collaborators__heading}>Future Collaborators</h2>
          <div className={s.collaborators__list}>
            <img src="" alt="" className={s.collaborators__logo} />
            <img src="" alt="" className={s.collaborators__logo} />
            <img src="" alt="" className={s.collaborators__logo} />
            <img src="" alt="" className={s.collaborators__logo} />
            <img src="" alt="" className={s.collaborators__logo} />
            <img src="" alt="" className={s.collaborators__logo} />
          </div>
        </div>
      </section>

      <footer className={s.footer}>
        <div className={s.container}>
          <p className={s.footer__text}>
            © 2025 Thorra Hub. All rights reserved.
          </p>
        </div>
      </footer>
    </>
  );
}
