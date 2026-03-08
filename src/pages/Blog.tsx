import { motion } from "framer-motion";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { ChatBot } from "@/components/ChatBot";
import { Floating3DShapes } from "@/components/Floating3DShapes";
import { FloatingParticles } from "@/components/ParallaxBackground";

const blogPosts = [
  {
    id: 1,
    title: "How DrizzlAi Was Founded",
    image: "https://images.unsplash.com/photo-1551836022-deb4988cc6c0?w=800&h=500&fit=crop",
    date: "Dec 14, 2025",
    featured: true,
  },
  {
    id: 2,
    title: "Background of Our Directors",
    image: "https://images.unsplash.com/photo-1551836022-deb4988cc6c0?w=800&h=600&fit=crop",
    date: "Dec 10, 2025",
    large: true,
  },
  {
    id: 3,
    title: "Our Vision",
    image: "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=800&h=500&fit=crop",
    date: "Dec 8, 2025",
  },
  {
    id: 4,
    title: "Optimizing Core Web Vitals for Business Growth",
    image: "https://images.unsplash.com/photo-1518770660439-4636190af475?w=800&h=500&fit=crop",
    date: "Dec 3, 2025",
  },
  {
    id: 5,
    title: "Designing Accessible Websites That Convert",
    image: "https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=800&h=500&fit=crop",
    date: "Nov 28, 2025",
  },
  {
    id: 6,
    title: "Modern Web Architecture: Jamstack, SSR, and You",
    image: "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=800&h=500&fit=crop",
    date: "Nov 25, 2025",
  },
];

const featuredPost = blogPosts.find((p) => p.featured)!;
const latestPosts = blogPosts.filter((p) => !p.featured);

const Blog = () => {
  return (
    <div className="min-h-screen bg-background text-foreground overflow-hidden">
      <Navbar />

      {/* Featured Hero Post */}
      <section className="relative pt-24 pb-16">
        <Floating3DShapes
          shapes={[
            { type: "rect", x: "88%", y: "10%", size: "110px", rotate: 8, opacity: 0.15 },
            { type: "circle", x: "5%", y: "30%", size: "60px", dashed: true, opacity: 0.2, delay: 1 },
            { type: "dot", x: "50%", y: "5%", size: "5px", opacity: 0.4 },
          ]}
        />

        <div className="container mx-auto px-6 relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="max-w-4xl"
          >
            {/* Featured image */}
            <div className="relative h-16 md:h-20 overflow-hidden rounded-xl mb-6 flex items-center justify-center">
              <span className="text-muted-foreground text-sm">
                <img
                  src={featuredPost.image}
                  alt={featuredPost.title}
                  className="h-10 w-auto object-contain opacity-60"
                />
              </span>
            </div>

            <p className="text-muted-foreground text-sm mb-2">{featuredPost.date}</p>
            <h1 className="font-display text-4xl md:text-5xl font-bold mb-6 underline decoration-primary/50 underline-offset-4">
              {featuredPost.title}
            </h1>

            <motion.button
              className="px-5 py-2.5 bg-card border border-border/50 rounded-lg text-sm font-medium text-foreground hover:border-primary/50 transition-colors"
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
            >
              Read article
            </motion.button>
          </motion.div>
        </div>
      </section>

      {/* Latest Stories */}
      <section className="py-16 relative">
        <Floating3DShapes
          shapes={[
            { type: "triangle", x: "92%", y: "60%", size: "80px", opacity: 0.15, delay: 2 },
            { type: "pentagon", x: "3%", y: "70%", size: "70px", dashed: true, opacity: 0.18, delay: 1 },
            { type: "dot", x: "45%", y: "90%", size: "4px", opacity: 0.4 },
          ]}
        />
        <FloatingParticles count={6} />

        <div className="container mx-auto px-6 relative z-10">
          <motion.h2
            className="font-display text-2xl md:text-3xl font-bold mb-10"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            Latest stories
          </motion.h2>

          {/* Bento Grid - Row 1: large left + 2 stacked right */}
          <div className="grid md:grid-cols-5 gap-6 mb-6">
            {/* Large card */}
            <motion.article
              className="md:col-span-3 group relative rounded-2xl overflow-hidden border border-border/50 bg-card/50 cursor-pointer"
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              whileHover={{ y: -4 }}
            >
              <div className="relative h-72 md:h-80 overflow-hidden">
                <img
                  src={latestPosts[0].image}
                  alt={latestPosts[0].title}
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-card via-card/40 to-transparent" />
              </div>
              <div className="p-6">
                <h3 className="font-display text-xl font-bold underline decoration-primary/40 underline-offset-2 mb-2 group-hover:text-primary transition-colors">
                  {latestPosts[0].title}
                </h3>
                <p className="text-muted-foreground text-sm mb-4">{latestPosts[0].date}</p>
                <button className="px-4 py-2 bg-card border border-border/50 rounded-lg text-sm font-medium text-foreground hover:border-primary/50 transition-colors">
                  Read article
                </button>
              </div>
            </motion.article>

            {/* Right stacked cards */}
            <div className="md:col-span-2 flex flex-col gap-6">
              {latestPosts.slice(1, 3).map((post, index) => (
                <motion.article
                  key={post.id}
                  className="group relative rounded-2xl overflow-hidden border border-border/50 bg-card/50 cursor-pointer flex-1"
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: (index + 1) * 0.1 }}
                  whileHover={{ y: -4 }}
                >
                  <div className="relative h-36 overflow-hidden">
                    <img
                      src={post.image}
                      alt={post.title}
                      className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-card via-card/30 to-transparent" />
                  </div>
                  <div className="p-4">
                    <h3 className="font-display text-base font-bold underline decoration-primary/40 underline-offset-2 mb-1 group-hover:text-primary transition-colors">
                      {post.title}
                    </h3>
                    <p className="text-muted-foreground text-xs mb-3">{post.date}</p>
                    <button className="px-3 py-1.5 bg-card border border-border/50 rounded-lg text-xs font-medium text-foreground hover:border-primary/50 transition-colors">
                      Read article
                    </button>
                  </div>
                </motion.article>
              ))}
            </div>
          </div>

          {/* Row 2: equal width cards */}
          <div className="grid md:grid-cols-2 gap-6">
            {latestPosts.slice(3).map((post, index) => (
              <motion.article
                key={post.id}
                className="group relative rounded-2xl overflow-hidden border border-border/50 bg-card/50 cursor-pointer"
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                whileHover={{ y: -4 }}
              >
                <div className="relative h-52 overflow-hidden">
                  <img
                    src={post.image}
                    alt={post.title}
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-card via-card/30 to-transparent" />
                </div>
                <div className="p-5">
                  <h3 className="font-display text-lg font-bold underline decoration-primary/40 underline-offset-2 mb-2 group-hover:text-primary transition-colors">
                    {post.title}
                  </h3>
                  <button className="px-4 py-2 bg-card border border-border/50 rounded-lg text-sm font-medium text-foreground hover:border-primary/50 transition-colors">
                    Read article
                  </button>
                </div>
              </motion.article>
            ))}
          </div>
        </div>
      </section>

      <Footer />
      <ChatBot />
    </div>
  );
};

export default Blog;
