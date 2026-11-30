import { PageHero, Button, Footer } from '@/components/ui';
import { NavBar } from '@/components/interactive';

export default function NotFound() {
  return (
    <>
      <NavBar />
      <main id="main">
        <PageHero eyebrow="404" title="This page has moved, or never existed." lede="Try the home page, or tell us what you were looking for."
          actions={<><Button size="lg" onBrand href="/" icon="arrowRight">Go to the home page</Button><Button variant="secondary" size="lg" onBrand href="/contact/">Contact us</Button></>} />
      </main>
      <Footer />
    </>
  );
}
