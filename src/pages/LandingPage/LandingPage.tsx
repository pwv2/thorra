import clsx from "clsx";
import { Link } from "react-router-dom";
import { Button } from "~/components/Button";
import IconDiscord from "../../assets/discord.svg?react";
import IconJoin from "../../assets/join.svg?react";
import IconLogoBadge from "../../assets/logo-badge.svg?react";
import IconLogo from "../../assets/logo.svg?react";
import IconArrowDown from "../../assets/triangle-down.svg?react";
import IconTwitter from "../../assets/twitter.svg?react";
import s from "./LandingPage.module.scss";

export default function LandingPage() {
  return (
    <div className={s.page}>
      <nav className={s.nav}>
        <div className={s.container}>
          <Link className={s.nav__logo} to="/">
            <IconLogo />
          </Link>
          <div className={s.nav__links}>
            <a
              href="http://localhost:3000/swap"
              className={clsx(s.nav__link, s.nav__hub)}
            >
              Thorra Hub
            </a>
            <a href="" className={s.nav__link}>
              Community
            </a>
            <a href="" className={s.nav__link}>
              Developers
            </a>
            <a href="" className={s.nav__link}>
              About
            </a>
          </div>
          <div className={s.nav__socials}>
            <a
              href="https://twitter.com/thorra"
              target="_blank"
              rel="noopener noreferrer"
              className={s.nav__iconLink}
            >
              <IconTwitter />
            </a>
            <a
              href="https://discord.gg/thorra"
              target="_blank"
              rel="noopener noreferrer"
              className={s.nav__iconLink}
            >
              <IconDiscord />
            </a>
          </div>
        </div>
      </nav>

      <header className={s.hero}>
        <img src="/circle.png" alt="" className={s.hero__img} />
      </header>

      <section className={s.features}>
        <div className={clsx(s.container, s.features__container)}>
          {[1, 2, 3, 4].map((_, i) => (
            <div key={`feature-${i}`} className={s.feature}>
              <div className={s.feature__video}></div>
              <div className={s.feature__card}>
                <strong className={s.feature__title}>Thorra</strong>
              </div>
              <IconArrowDown className={s.feature__arrow} />
              <div className={s.feature__img}></div>
              <div className={s.feature__bar}></div>
            </div>
          ))}
        </div>
      </section>

      <section className={s.join}>
        <div className={s.join__image}>
          <img src="/hub.png" alt="" className={s.join__img} />
        </div>
        <div className={s.join__content}>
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
          <Button
            className={s.join__button}
            outerClassName={s.join__buttonOuter}
          >
            <IconJoin />
            <span>Join Now</span>
          </Button>
        </div>
      </section>

      <section className={s.explore}>
        <div className={s.container}>
          <h2 className={s.explore__heading}>
            <span>Explore</span>
            <br />
            <span>Thorra Hub</span>
          </h2>
          <div className={s.explore__grids}>
            <div className={s.exploreCard}>
              <div className={s.exploreCard__img}></div>
              <p className={s.exploreCard__description}>
                Thorra Lite Paper—The ReFi settlement layer empowering
                real-world impact and innovation assets.
              </p>
              <div className={s.exploreCard__date}>FEB 05, 2025</div>
            </div>
            <div className={s.exploreCard}>
              <div className={s.exploreCard__img}></div>
              <p className={s.exploreCard__description}>
                What is Regenerative Finance(ReFi)?
              </p>
              <div className={s.exploreCard__date}>FEB 05, 2025</div>
            </div>
            <div className={s.exploreCard}>
              <div className={s.exploreCard__img}></div>
              <p className={s.exploreCard__description}>Why Build on Thorra?</p>
              <div className={s.exploreCard__date}>FEB 05, 2025</div>
            </div>
          </div>
        </div>
      </section>

      <section className={s.ecosystem}>
        <div className={s.container}>
          <IconLogoBadge className={s.ecosystem__logo} />
          <div className={s.ecosystem__title}>
            Thorra Hub
            <br /> Ecosystem <br />
            Grant
          </div>
          <div className={s.ecosystem__video}>
            <video
              src="/globe.webm"
              poster="/globe-poster.png"
              autoPlay
              loop
              muted
              playsInline
            />
          </div>
          <div className={s.ecosystem__button}>
            <span>
              Build
              <br />
              Now
            </span>
            <img src="/circle.png" alt="build now" />
          </div>
        </div>
      </section>

      <section className={s.partners}>
        <div className={s.container}>
          <h2 className={s.partners__heading}>
            <span>Future</span>
            <br />
            <span>Collaborators</span>
          </h2>
          <div className={s.partners__list}>
            {[1, 2, 3, 4, 5, 6, 7].map((_, i) => (
              <div key={`partner-${i}`} className={s.partner}>
                <div className={s.partner__card}>
                  <IconArrowDown className={s.partner__arrow} />
                  <div className={s.partner__img}></div>
                  <div className={s.partner__bar}></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <footer className={s.footer}>
        <div className={s.container}>
          <div className={s.footer__card}>
            <div className={s.footer__left}>
              <IconLogo className={s.footer__logo} />
              <div className={s.footer__copyright}>
                <span>2025 copyright</span>
                <span>•</span>
                <span>Thorra hub</span>
                <span>•</span>
                <span>All right reserved</span>
              </div>
            </div>
            <div className={s.footer__right}>
              <div className={s.footer__column}>
                <div className={s.footer__title}>Community</div>
                <div className={s.footer__link}>Ecosystem</div>
              </div>
              <div className={s.footer__column}>
                <div className={s.footer__title}>Developers</div>
                <div className={s.footer__link}>Let's build</div>
                <div className={s.footer__link}>Docs</div>
              </div>
              <div className={s.footer__column}>
                <div className={s.footer__title}>About</div>
                <div className={s.footer__link}>Vision</div>
                <div className={s.footer__link}>Blog</div>
                <div className={s.footer__link}>Contacts</div>
              </div>
              <div className={clsx(s.footer__column, s.footer__socials)}>
                <a
                  href="https://twitter.com/thorra"
                  target="_blank"
                  rel="noopener noreferrer"
                  className={s.footer__iconLink}
                >
                  <IconTwitter />
                </a>
                <a
                  href="https://discord.gg/thorra"
                  target="_blank"
                  rel="noopener noreferrer"
                  className={s.footer__iconLink}
                >
                  <IconDiscord />
                </a>
              </div>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
