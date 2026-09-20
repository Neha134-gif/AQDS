import Navbar from "../components/layout/Navbar";
import Hero from "../components/landing/Hero";
import WhyAQDS from "../components/landing/WhyAQDS";
import HowItWorks from "../components/landing/HowItWorks";
import ProductPreview from "../components/landing/ProductPreview";
import Features from "../components/landing/Features";
import ComparisonTable from "../components/landing/ComparisonTable";
import Pricing from "../components/landing/Pricing";
import FAQ from "../components/landing/FAQ";
import FinalCTA from "../components/landing/FinalCTA";
import Footer from "../components/layout/Footer";

export default function LandingPage() {
  return (
    <>
      <Navbar />

      <Hero />

      <WhyAQDS />

      <HowItWorks />

      <ProductPreview />

      <Features />

      <ComparisonTable />

      <Pricing />

      <FAQ />

      <FinalCTA />

      <Footer />
    </>
  );
}