import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { ChatBot } from "@/components/ChatBot";
import { Floating3DShapes } from "@/components/Floating3DShapes";
import { FloatingParticles } from "@/components/ParallaxBackground";
import { blogPosts } from "@/data/blogPosts";

const featuredPost = blogPosts.find((p) => p.featured)!;
const latestPosts = blogPosts.filter((p) => !p.featured);

const BlogCard = ({ post, className, imageHeight, titleSize = "text-base", padding = "p-4" }: {
  post: typeof blogPosts[0];
  className?: string;
  imageHeight?: string;
  titleSize?: string;
  padding?: string;
}) => (
  <Link to={`/blog/${post.slug}`}>
    <motion.article
      className={`group relative rounded-2xl overflow-hidden border border-border/50 bg-card/50 cursor-pointer h-full ${className ?? ""}`}
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      whileHover={{ y: -4 }}
    >
      <div className={`relative ${imageHeight ?? "h-36"} overflow-hidden`}>
        <img
          src={post.image}
          alt={post.title}
          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-card via-card/30 to-transparent" />
      </div>
      <div className={padding}>
        <h3 className={`font-display ${titleSize} font-bold underline decoration-primary/40 underline-offset-2 mb-1 group-hover:text-primary transition-colors`}>
          {post.title}
        </h3>
        <p className="text-muted-foreground text-xs mb-3">{post.date}</p>
        <span className="px-3 py-1.5 bg-card border border-border/50 rounded-lg text-xs font-medium text-foreground group-hover:border-primary/50 transition-colors inline-block">
          Read article
        </span>
      </div>
    </motion.article>
  </Link>
);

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
          <Link to={`/blog/${featuredPost.slug}`}>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="max-w-4xl group"
            >
              <div className="relative h-16 md:h-20 overflow-hidden rounded-xl mb-6 flex items-center justify-center">
                <img
                  src={featuredPost.image}
                  alt={featuredPost.title}
                  className="h-10 w-auto object-contain opacity-60"
                />
              </div>

              <p className="text-muted-foreground text-sm mb-2">{featuredPost.date}</p>
              <h1 className="font-display text-4xl md:text-5xl font-bold mb-6 underline decoration-primary/50 underline-offset-4 group-hover:text-primary transition-colors">
                {featuredPost.title}
              </h1>

              <span className="px-5 py-2.5 bg-card border border-border/50 rounded-lg text-sm font-medium text-foreground group-hover:border-primary/50 transition-colors inline-block">
                Read article
              </span>
            </motion.div>
          </Link>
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

          {/* Bento Grid - Row 1 */}
          <div className="grid md:grid-cols-5 gap-6 mb-6">
            <div className="md:col-span-3">
              <BlogCard post={latestPosts[0]} imageHeight="h-72 md:h-80" titleSize="text-xl" padding="p-6" />
            </div>
            <div className="md:col-span-2 flex flex-col gap-6">
              {latestPosts.slice(1, 3).map((post) => (
                <BlogCard key={post.id} post={post} />
              ))}
            </div>
          </div>

          {/* Row 2 */}
          <div className="grid md:grid-cols-2 gap-6">
            {latestPosts.slice(3).map((post) => (
              <BlogCard key={post.id} post={post} imageHeight="h-52" titleSize="text-lg" padding="p-5" />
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
