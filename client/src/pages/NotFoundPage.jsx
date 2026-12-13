import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { Layout } from '../components/layout/Layout';
import { GlowButton } from '../components/buttons/GlowButton';

export default function NotFoundPage() {
  return (
    <Layout showFooter={false}>
      <section className="on-dark relative flex min-h-screen items-center justify-center overflow-hidden px-4 text-center">
        <div className="pointer-events-none absolute inset-0">
          <img
            src="/images/notfound-desert.jpg"
            alt="404 atmospheric desert landscape"
            className="h-full w-full object-cover opacity-55"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#000000] via-[#000000]/55 to-[#000000]/75" />
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="relative z-10 max-w-md"
        >
          <p className="font-heading text-8xl font-bold tracking-tight text-neon-gradient sm:text-9xl">
            404
          </p>
          <h1 className="mt-2 font-heading text-3xl font-bold text-white">
            Page Not Found
          </h1>
          <p className="mt-3 text-sm text-[#94A3B8]">
            The page you are looking for doesn&apos;t exist or has been moved.
          </p>
          <div className="mt-8">
            <Link to="/">
              <GlowButton icon={ArrowRight}>Go Home</GlowButton>
            </Link>
          </div>
        </motion.div>
      </section>
    </Layout>
  );
}
