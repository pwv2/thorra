import { clsx } from "clsx";
import s from "./LandingPage.module.scss";

export default function LandingPage() {
  return (
    <div className={s.root}>
      <header className={s.header}>
        <div className={s.container}>
          <h1 className={s.header__heading}>Welcome to Thorra</h1>
        </div>
      </header>

      <section className={s.section}>
        <div className={clsx(s.container, s.featureGrid)}>
          <div className={s.feature}>
            <div className={s.feature__img}></div>
            <h2 className={s.feature__title}>Swap</h2>
            <p className={s.feature__description}>Quickly swap your assets</p>
          </div>
          <div className={s.feature}>
            <div className={s.feature__img}></div>
            <h2 className={s.feature__title}>Lending</h2>
            <p className={s.feature__description}>Lend your assets and earn interest</p>
          </div>
          <div className={s.feature}>
            <div className={s.feature__img}></div>
            <h2 className={s.feature__title}>Bridge</h2>
            <p className={s.feature__description}>Transfer assets across different blockchains</p>
          </div>
          <div className={s.feature}>
            <div className={s.feature__img}></div>
            <h2 className={s.feature__title}>Thorrascan</h2>
            <p className={s.feature__description}>Explore the Thorra blockchain</p>
          </div>
        </div>
      </section>

      <section className={s.section}>
        <div className={s.container}>
          <h2 className={s.section__title}>How to Earn</h2>
          <div className={s.howToEarnGrid}>
            <div className={s.howToEarnCard}>
              <h3 className={s.howToEarnCard__title}>Step 1</h3>
              <p className={s.howToEarnCard__description}>
                Participate in <a href="">earn actions</a>.
              </p>
            </div>
            <div className={s.howToEarnCard}>
              <h3 className={s.howToEarnCard__title}>Step 2</h3>
              <p className={s.howToEarnCard__description}>Earn BGT Rewards!</p>
            </div>
          </div>
        </div>
      </section>

      <section className={s.section}>
        <div className={s.container}>
          <div className={s.communityGrid}>
            <div className={s.communityCard}>
              <div className={s.communityCard__img}></div>
              <h2 className={s.communityCard__title}>Dive Into The Documentation.</h2>
              <p className={s.communityCard__description}>
                Are you a fellow builder in the marketing? Check out our docs to start building on
                BeraChain today.
              </p>
              <a href="" className={s.docButton}>
                Read Docs
              </a>
            </div>
            <div className={s.communityCard}>
              <div className={s.communityCard__img}></div>
              <h2 className={s.communityCard__title}>Join The Community.</h2>
              <p className={s.communityCard__description}>
                Eager to connect and learn with fellow enthusiasts? Explore and join our vibrant
                community.
              </p>
              <div className={s.socials}>
                <a href="">Discord</a>
                <a href="">Twitter</a>
                <a href="">Telegram</a>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className={s.section}>
        <div className={s.container}>
          <h2 className={s.section__title}>Explore the Thorra Ecosystem</h2>
          <div className={s.exploreGrid}>
            <div className={s.exploreCard}>
              <div className={s.exploreCard__img}></div>
              <h3 className={s.exploreCard__title}>ThorraSwap</h3>
              <p className={s.exploreCard__description}>
                ThorraSwap is a decentralized exchange that allows users to swap assets quickly and
                easily.
              </p>
            </div>
            <div className={s.exploreCard}>
              <div className={s.exploreCard__img}></div>
              <h3 className={s.exploreCard__title}>ThorraScan</h3>
              <p className={s.exploreCard__description}>
                ThorraScan is a block explorer that allows users to explore the Thorra blockchain.
              </p>
            </div>
            <div className={s.exploreCard}>
              <div className={s.exploreCard__img}></div>
              <h3 className={s.exploreCard__title}>Ecosystem</h3>
              <p className={s.exploreCard__description}>
                Thorra Ecosystem is a collection of projects built on the Thorra blockchain.
              </p>
            </div>
            <div className={s.exploreCard}>
              <div className={s.exploreCard__img}></div>
              <h3 className={s.exploreCard__title}>Bridge</h3>
              <p className={s.exploreCard__description}>
                Thorra Ecosystem is a collection of projects built on the Thorra blockchain.
              </p>
            </div>
          </div>
        </div>
      </section>
      <footer className={s.footer}>
        <div className={s.container}>
          <p>© 2023 Thorra. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
