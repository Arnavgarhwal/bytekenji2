import { useParams, Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { motion } from "framer-motion";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { ChatBot } from "@/components/ChatBot";
import { Floating3DShapes } from "@/components/Floating3DShapes";
import { blogPosts } from "@/data/blogPosts";

const stagger = {
  hidden: {},
  show: { transition: { staggerChildren: 0.12, delayChildren: 0.1 } },
};

const fadeSlideUp = {
  hidden: { opacity: 0, y: 30, filter: "blur(8px)" },
  show: { opacity: 1, y: 0, filter: "blur(0px)", transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] } },
};

const scaleReveal = {
  hidden: { opacity: 0, scale: 0.92, y: 40 },
  show: { opacity: 1, scale: 1, y: 0, transition: { duration: 0.8, ease: [0.22, 1, 0.36, 1] } },
};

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

        {/* Cinematic background glow */}
        <div className="absolute inset-0 pointer-events-none">
          <motion.div
            className="absolute top-1/4 left-1/3 w-[500px] h-[500px] bg-primary/8 rounded-full blur-[150px]"
            initial={{ opacity: 0, scale: 0.5 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1.2, ease: "easeOut" }}
          />
          <motion.div
            className="absolute bottom-1/3 right-1/4 w-[400px] h-[400px] bg-accent/6 rounded-full blur-[120px]"
            initial={{ opacity: 0, scale: 0.5 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1.4, delay: 0.3, ease: "easeOut" }}
          />
        </div>

        <motion.div
          className="container mx-auto px-6 relative z-10 max-w-4xl"
          variants={stagger}
          initial="hidden"
          animate="show"
        >
          {/* Back link */}
          <motion.div variants={fadeSlideUp}>
            <Link
              to="/blog"
              className="inline-flex items-center gap-2 text-muted-foreground hover:text-primary transition-colors mb-8 group"
            >
              <motion.span
                className="inline-block"
                whileHover={{ x: -4 }}
                transition={{ type: "spring", stiffness: 300 }}
              >
                <ArrowLeft className="w-4 h-4" />
              </motion.span>
              Back to Blog
            </Link>
          </motion.div>

          {/* Header */}
          <motion.div variants={fadeSlideUp}>
            <p className="text-muted-foreground text-sm mb-3">{post.date}</p>
            <h1 className="font-display text-4xl md:text-5xl font-bold mb-8 gradient-text">
              {post.title}
            </h1>
          </motion.div>

          {/* Hero Image with cinematic scale-in */}
          <motion.div
            className="relative rounded-2xl overflow-hidden mb-12 border border-border/50"
            variants={scaleReveal}
            style={{ perspective: "1000px", transformStyle: "preserve-3d" }}
          >
            <motion.img
              src={post.image}
              alt={post.title}
              className="w-full h-64 md:h-96 object-cover"
              initial={{ scale: 1.15 }}
              animate={{ scale: 1 }}
              transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
            />
            {/* Film grain overlay */}
            <div className="absolute inset-0 opacity-[0.03] bg-[url('data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIzMDAiIGhlaWdodD0iMzAwIj48ZmlsdGVyIGlkPSJhIj48ZmVUdXJidWxlbmNlIHR5cGU9ImZyYWN0YWxOb2lzZSIgYmFzZUZyZXF1ZW5jeT0iLjgiLz48L2ZpbHRlcj48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWx0ZXI9InVybCgjYSkiIG9wYWNpdHk9IjEiLz48L3N2Zz4=')]" />
            <div className="absolute inset-0 bg-gradient-to-t from-background/20 via-transparent to-transparent" />
          </motion.div>

          {/* Content with staggered paragraph reveals */}
          <motion.div className="prose prose-invert prose-lg max-w-none" variants={fadeSlideUp}>
            {post.content?.split("\n\n").map((paragraph, i) => (
              <motion.p
                key={i}
                className="text-foreground/80 leading-relaxed mb-6"
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-40px" }}
                transition={{ duration: 0.5, delay: i * 0.05, ease: [0.22, 1, 0.36, 1] }}
              >
                {paragraph.startsWith("**") ? (
                  <>
                    <strong className="text-foreground">{paragraph.match(/\*\*(.*?)\*\*/)?.[1]}</strong>
                    {paragraph.replace(/\*\*.*?\*\*/, "")}
                  </>
                ) : (
                  paragraph
                )}
              </motion.p>
            ))}
          </motion.div>

          {/* Related Posts with 3D hover */}
          <motion.div
            className="mt-16 pt-12 border-t border-border/50"
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          >
            <h3 className="font-display text-2xl font-bold mb-8">More stories</h3>
            <div className="grid md:grid-cols-3 gap-6" style={{ perspective: "800px" }}>
              {relatedPosts.map((related, i) => (
                <Link key={related.id} to={`/blog/${related.slug}`}>
                  <motion.div
                    className="group rounded-2xl overflow-hidden border border-border/50 bg-card/50 cursor-pointer"
                    initial={{ opacity: 0, y: 30, rotateY: i % 2 === 0 ? -5 : 5 }}
                    whileInView={{ opacity: 1, y: 0, rotateY: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.6, delay: i * 0.1, ease: [0.22, 1, 0.36, 1] }}
                    whileHover={{ y: -6, scale: 1.03, rotateY: i % 2 === 0 ? 2 : -2 }}
                    style={{ transformStyle: "preserve-3d" }}
                  >
                    <div className="relative h-36 overflow-hidden">
                      <img
                        src={related.image}
                        alt={related.title}
                        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-card via-card/30 to-transparent" />
                    </div>
                    <div className="p-4">
                      <h4 className="font-display text-sm font-bold group-hover:text-primary transition-colors line-clamp-2">
                        {related.title}
                      </h4>
                      <p className="text-muted-foreground text-xs mt-1">{related.date}</p>
                    </div>
                    {/* Hover glow */}
                    <div className="absolute inset-0 pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-500 bg-gradient-to-br from-primary/[0.03] via-transparent to-transparent" />
                  </motion.div>
                </Link>
              ))}
            </div>
          </motion.div>
        </motion.div>
      </section>

      <Footer />
      <ChatBot />
    </div>
  );
};

export default BlogDetail;
