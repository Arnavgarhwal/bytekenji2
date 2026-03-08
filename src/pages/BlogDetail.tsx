import { useParams, Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { motion } from "framer-motion";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { ChatBot } from "@/components/ChatBot";
import { Floating3DShapes } from "@/components/Floating3DShapes";
import { blogPosts } from "@/data/blogPosts";

const BlogDetail = () => {
  const { slug } = useParams<{ slug: string }>();
  const post = blogPosts.find((p) => p.slug === slug);

  if (!post) {
    return (
      <div className="min-h-screen bg-background text-foreground">
        <Navbar />
        <div className="container mx-auto px-6 pt-32 text-center">
          <h1 className="font-display text-4xl font-bold mb-4">Article not found</h1>
          <Link to="/blog" className="text-primary hover:underline">← Back to Blog</Link>
        </div>
        <Footer />
      </div>
    );
  }

  const relatedPosts = blogPosts.filter((p) => p.id !== post.id).slice(0, 3);

  return (
    <div className="min-h-screen bg-background text-foreground overflow-hidden">
      <Navbar />

      <section className="relative pt-24 pb-16">
        <Floating3DShapes
          shapes={[
            { type: "rect", x: "90%", y: "8%", size: "100px", rotate: 10, opacity: 0.15 },
            { type: "circle", x: "3%", y: "40%", size: "50px", dashed: true, opacity: 0.2, delay: 1 },
            { type: "dot", x: "60%", y: "5%", size: "5px", opacity: 0.4 },
          ]}
        />

        <div className="container mx-auto px-6 relative z-10 max-w-4xl">
          {/* Back link */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
          >
            <Link
              to="/blog"
              className="inline-flex items-center gap-2 text-muted-foreground hover:text-primary transition-colors mb-8"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to Blog
            </Link>
          </motion.div>

          {/* Header */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <p className="text-muted-foreground text-sm mb-3">{post.date}</p>
            <h1 className="font-display text-4xl md:text-5xl font-bold mb-8 gradient-text">
              {post.title}
            </h1>
          </motion.div>

          {/* Hero Image */}
          <motion.div
            className="relative rounded-2xl overflow-hidden mb-12 border border-border/50"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <img
              src={post.image}
              alt={post.title}
              className="w-full h-64 md:h-96 object-cover"
            />
          </motion.div>

          {/* Content */}
          <motion.div
            className="prose prose-invert prose-lg max-w-none"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
          >
            {post.content?.split("\n\n").map((paragraph, i) => (
              <p key={i} className="text-foreground/80 leading-relaxed mb-6">
                {paragraph.startsWith("**") ? (
                  <>
                    <strong className="text-foreground">{paragraph.match(/\*\*(.*?)\*\*/)?.[1]}</strong>
                    {paragraph.replace(/\*\*.*?\*\*/, "")}
                  </>
                ) : (
                  paragraph
                )}
              </p>
            ))}
          </motion.div>

          {/* Related Posts */}
          <motion.div
            className="mt-16 pt-12 border-t border-border/50"
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
          >
            <h3 className="font-display text-2xl font-bold mb-8">More stories</h3>
            <div className="grid md:grid-cols-3 gap-6">
              {relatedPosts.map((related) => (
                <Link key={related.id} to={`/blog/${related.slug}`}>
                  <motion.div
                    className="group rounded-2xl overflow-hidden border border-border/50 bg-card/50 cursor-pointer"
                    whileHover={{ y: -4 }}
                  >
                    <div className="relative h-36 overflow-hidden">
                      <img
                        src={related.image}
                        alt={related.title}
                        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-card via-card/30 to-transparent" />
                    </div>
                    <div className="p-4">
                      <h4 className="font-display text-sm font-bold group-hover:text-primary transition-colors line-clamp-2">
                        {related.title}
                      </h4>
                      <p className="text-muted-foreground text-xs mt-1">{related.date}</p>
                    </div>
                  </motion.div>
                </Link>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      <Footer />
      <ChatBot />
    </div>
  );
};

export default BlogDetail;
