import React from 'react';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import { StoreProvider, useStore } from './context/StoreContext';
import { Navbar } from './components/layout/Navbar';
import { Footer } from './components/layout/Footer';
import { HeroSection } from './components/home/HeroSection';
import { NewDropsSection } from './components/home/NewDropsSection';
import { Clothesline3D } from './components/home/Clothesline3D';
import {
  CompleteTheLookSection,
  NewsletterSection,
  ShopByCategorySection,
  ShopByVideoSection,
  SignatureDropSection,
  StyledByYouSection,
  TrustSection,
  WybeExperienceSection,
} from './components/home/HomeEditorialSections';
import { ShopView } from './components/shop/ShopView';
import { ProductDetailView } from './components/product/ProductDetailView';
import { CartDrawer } from './components/overlays/CartDrawer';
import { WishlistDrawer } from './components/overlays/WishlistDrawer';
import { SearchOverlay } from './components/overlays/SearchOverlay';
import { AccountModal } from './components/overlays/AccountModal';
import { PolicyModal } from './components/overlays/PolicyModal';
import { AiStylistWidget } from './components/ai/AiStylistWidget';

const AppContent: React.FC = () => {
  const { route, toast } = useStore();

  return (
    <div className="min-h-screen bg-[#111111] text-[#F5F2EB] flex flex-col">
      <Navbar />

      <main className="flex-1">
        <AnimatePresence mode="wait">
          {route.view === 'home' && (
            <motion.div
              key="view-home"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25 }}
            >
              <HeroSection />
              <NewDropsSection />
              <Clothesline3D />
              <ShopByCategorySection />
              <SignatureDropSection />
              <ShopByVideoSection />
              <CompleteTheLookSection />
              <WybeExperienceSection />
              <StyledByYouSection />
              <TrustSection />
              <NewsletterSection />
            </motion.div>
          )}

          {route.view === 'shop' && (
            <motion.div
              key="view-shop"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25 }}
            >
              <ShopView />
            </motion.div>
          )}

          {route.view === 'product' && (
            <motion.div
              key={`view-product-${route.slug}`}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25 }}
            >
              <ProductDetailView slug={route.slug} />
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      <Footer />

      <CartDrawer />
      <WishlistDrawer />
      <SearchOverlay />
      <AccountModal />
      <PolicyModal />
      <AiStylistWidget />

      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            role="status"
            aria-live="polite"
            className="fixed bottom-6 left-1/2 z-[80] -translate-x-1/2 rounded-full border border-[#C8F169]/35 bg-[#1B1B1B] px-5 py-2.5 text-[12.5px] font-semibold text-[#F5F2EB] shadow-2xl max-w-[90vw] text-center"
          >
            {toast}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export function App() {
  return (
    <MotionConfig reducedMotion="user">
      <StoreProvider>
        <AppContent />
      </StoreProvider>
    </MotionConfig>
  );
}

export default App;
