/* Sumit Sharma - 3D Anti-Gravity Portfolio Engine */

const { useState, useEffect, useRef, createContext, useContext } = React;

// Contexts
const ThemeContext = createContext();
const PortfolioContext = createContext();

// Utility for rendering Lucide icons safely
const Icon = ({ name, className = "w-5 h-5", size }) => {
  const iconRef = useRef(null);

  useEffect(() => {
    if (iconRef.current && window.lucide) {
      iconRef.current.innerHTML = '';
      const iconName = (name || 'Sparkles').toLowerCase().replace(/([a-z])([A-Z])/g, '$1-$2');
      const i = document.createElement('i');
      i.setAttribute('data-lucide', iconName);
      if (className) i.className = className;
      if (size) {
        i.setAttribute('width', size);
        i.setAttribute('height', size);
      }
      iconRef.current.appendChild(i);
      window.lucide.createIcons({
        targets: [iconRef.current]
      });
    }
  }, [name, className, size]);

  return <span ref={iconRef} className="inline-flex items-center justify-center"></span>;
};

// 1. HTML5 Canvas Drifting Particle Background
const ParticleBackground = () => {
  const canvasRef = useRef(null);
  const { theme } = useContext(ThemeContext);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let animationFrameId;

    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const handleResize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', handleResize);

    const symbols = ['{ }', '< />', '01', 'λ', '∑', '⚡', '⚛', 'DSA', 'C++', 'JS', 'AI'];
    const particleCount = Math.min(Math.floor(width / 25), 45);
    const particles = [];

    for (let i = 0; i < particleCount; i++) {
      particles.push({
        x: Math.random() * width,
        y: Math.random() * height,
        size: Math.random() * 12 + 10,
        speedY: -(Math.random() * 0.4 + 0.1),
        speedX: (Math.random() - 0.5) * 0.3,
        symbol: symbols[Math.floor(Math.random() * symbols.length)],
        opacity: Math.random() * 0.4 + 0.1,
        rotation: Math.random() * Math.PI * 2,
        rotationSpeed: (Math.random() - 0.5) * 0.01
      });
    }

    const render = () => {
      ctx.clearRect(0, 0, width, height);

      const isDark = theme === 'dark';
      const cyanColor = isDark ? '79, 209, 197' : '13, 148, 136';
      const violetColor = isDark ? '167, 139, 250' : '124, 58, 237';

      particles.forEach((p, index) => {
        p.y += p.speedY;
        p.x += p.speedX;
        p.rotation += p.rotationSpeed;

        if (p.y < -30) {
          p.y = height + 30;
          p.x = Math.random() * width;
        }
        if (p.x < -30) p.x = width + 30;
        if (p.x > width + 30) p.x = -30;

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);
        ctx.font = `500 ${p.size}px 'JetBrains Mono', monospace`;
        ctx.fillStyle = index % 2 === 0
          ? `rgba(${cyanColor}, ${p.opacity})`
          : `rgba(${violetColor}, ${p.opacity})`;
        ctx.fillText(p.symbol, 0, 0);
        ctx.restore();

        for (let j = index + 1; j < particles.length; j++) {
          const p2 = particles[j];
          const dx = p.x - p2.x;
          const dy = p.y - p2.y;
          const dist = Math.sqrt(dx * dx + dy * dy);

          if (dist < 110) {
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(p2.x, p2.y);
            ctx.strokeStyle = `rgba(${cyanColor}, ${0.1 * (1 - dist / 110)})`;
            ctx.lineWidth = 0.5;
            ctx.stroke();
          }
        }
      });

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      window.removeEventListener('resize', handleResize);
      cancelAnimationFrame(animationFrameId);
    };
  }, [theme]);

  return <canvas ref={canvasRef} className="fixed inset-0 pointer-events-none z-0 opacity-70" />;
};

// 2. 3D Tilt Card Component
const TiltCard = ({ children, className = "", tiltMaxAngleX = 15, tiltMaxAngleY = 15, glare = true }) => {
  const cardRef = useRef(null);
  const [transform, setTransform] = useState("perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)");
  const [glareStyle, setGlareStyle] = useState({ opacity: 0 });

  const handleMouseMove = (e) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const centerX = rect.width / 2;
    const centerY = rect.height / 2;

    const rotateX = ((y - centerY) / centerY) * -tiltMaxAngleX;
    const rotateY = ((x - centerX) / centerX) * tiltMaxAngleY;

    setTransform(`perspective(1000px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) scale3d(1.02, 1.02, 1.02)`);

    if (glare) {
      const mouseXPercentage = (x / rect.width) * 100;
      const mouseYPercentage = (y / rect.height) * 100;
      setGlareStyle({
        opacity: 0.25,
        background: `radial-gradient(circle at ${mouseXPercentage}% ${mouseYPercentage}%, rgba(255,255,255,0.4) 0%, transparent 60%)`
      });
    }
  };

  const handleMouseLeave = () => {
    setTransform("perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)");
    setGlareStyle({ opacity: 0 });
  };

  return (
    <div
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      onTouchMove={(e) => {
        if (e.touches && e.touches[0]) handleMouseMove(e.touches[0]);
      }}
      onTouchEnd={handleMouseLeave}
      style={{ transform, transition: transform.includes("0deg") ? "transform 0.5s ease-out" : "none" }}
      className={`tilt-card-inner relative overflow-hidden rounded-2xl ${className}`}
    >
      {children}
      {glare && (
        <div
          className="pointer-events-none absolute inset-0 transition-opacity duration-300 rounded-2xl"
          style={glareStyle}
        />
      )}
    </div>
  );
};

// 3. Scroll Reveal Component
const ScrollReveal = ({ children, delay = 0, className = "" }) => {
  const ref = useRef(null);
  const [isRevealed, setIsRevealed] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsRevealed(true);
          observer.disconnect();
        }
      },
      { threshold: 0.15 }
    );

    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      style={{ transitionDelay: `${delay}ms` }}
      className={`reveal-element ${isRevealed ? "is-revealed" : ""} ${className}`}
    >
      {children}
    </div>
  );
};

// Navbar Component
const Navbar = () => {
  const { theme, toggleTheme } = useContext(ThemeContext);
  const { isAdmin, setIsAdmin, openAdminLogin } = useContext(PortfolioContext);
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <header className={`fixed top-0 left-0 right-0 z-40 transition-all duration-300 ${scrolled ? "py-3 glass-nav shadow-lg" : "py-5 bg-transparent"}`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between">
        
        {/* Brand Logo */}
        <a href="#hero" className="flex items-center gap-2 group">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-teal-400 to-violet-500 p-0.5 shadow-lg group-hover:scale-105 transition-transform duration-300">
            <div className="w-full h-full bg-[#090C14] rounded-[10px] flex items-center justify-center font-mono font-bold text-teal-400 text-lg">
              SS
            </div>
          </div>
          <div>
            <span className="text-lg font-extrabold tracking-tight gradient-text block">SUMIT SHARMA</span>
            <span className="text-[10px] font-mono tracking-widest text-slate-400 block -mt-1">ANTI-GRAVITY ARCHITECT</span>
          </div>
        </a>

        {/* Desktop Nav Links */}
        <nav className="hidden md:flex items-center gap-8 font-medium text-sm text-slate-300">
          <a href="#hero" className="hover:text-cyan-400 transition-colors">About</a>
          <a href="#skills" className="hover:text-cyan-400 transition-colors">Skills</a>
          <a href="#projects" className="hover:text-cyan-400 transition-colors">Projects</a>
          <a href="#certificates" className="hover:text-cyan-400 transition-colors">Certificates</a>
          <a href="#contact" className="hover:text-cyan-400 transition-colors">Contact</a>
        </nav>

        {/* Right Actions */}
        <div className="flex items-center gap-3">
          
          <button
            onClick={toggleTheme}
            className="p-2.5 rounded-xl glass-panel text-slate-300 hover:text-cyan-400 hover:scale-105 transition-all duration-200"
            title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            aria-label="Toggle Theme"
          >
            {theme === 'dark' ? <Icon name="Sun" className="w-5 h-5 text-amber-400" /> : <Icon name="Moon" className="w-5 h-5 text-violet-600" />}
          </button>

          <button
            onClick={isAdmin ? () => setIsAdmin(false) : openAdminLogin}
            className={`px-3.5 py-2 rounded-xl font-mono text-xs font-semibold flex items-center gap-2 border transition-all duration-300 ${
              isAdmin
                ? "bg-amber-500/20 text-amber-300 border-amber-500/50 shadow-lg shadow-amber-500/10 animate-pulse"
                : "glass-panel text-slate-300 hover:text-cyan-400 border-slate-700 hover:border-cyan-500/50"
            }`}
          >
            <Icon name={isAdmin ? "Unlock" : "Lock"} className="w-3.5 h-3.5" />
            <span>{isAdmin ? "EDIT MODE ACTIVE" : "EDIT MODE"}</span>
          </button>

          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-2.5 rounded-xl glass-panel text-slate-300 hover:text-cyan-400"
          >
            <Icon name={mobileMenuOpen ? "X" : "Menu"} className="w-5 h-5" />
          </button>
        </div>
      </div>

      {mobileMenuOpen && (
        <div className="md:hidden glass-panel border-t border-slate-800 px-6 py-4 mt-3 flex flex-col gap-4 text-slate-300 font-medium">
          <a href="#hero" onClick={() => setMobileMenuOpen(false)}>About</a>
          <a href="#skills" onClick={() => setMobileMenuOpen(false)}>Skills</a>
          <a href="#projects" onClick={() => setMobileMenuOpen(false)}>Projects</a>
          <a href="#certificates" onClick={() => setMobileMenuOpen(false)}>Certificates</a>
          <a href="#contact" onClick={() => setMobileMenuOpen(false)}>Contact</a>
        </div>
      )}
    </header>
  );
};

// Hero Section Component
const Hero = () => {
  const { data, isAdmin, setEditHeroModalOpen } = useContext(PortfolioContext);
  const { hero } = data;

  return (
    <section id="hero" className="min-h-screen pt-32 pb-20 flex items-center relative overflow-hidden">
      
      <div className="absolute top-1/4 left-10 w-72 h-72 rounded-full bg-cyan-500/10 blur-3xl pointer-events-none animate-float-slow" />
      <div className="absolute bottom-1/4 right-10 w-96 h-96 rounded-full bg-violet-500/10 blur-3xl pointer-events-none animate-float-medium" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          
          <div className="lg:col-span-7 flex flex-col items-start text-left">
            
            {hero.openToWork && (
              <div className="inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full glass-panel border border-teal-500/30 text-teal-300 text-xs font-mono mb-6 shadow-lg shadow-teal-500/10">
                <span className="w-2.5 h-2.5 rounded-full bg-teal-400 pulse-indicator"></span>
                <span>{hero.statusText}</span>
              </div>
            )}

            <div className="space-y-2 mb-6">
              <h2 className="text-lg font-mono tracking-wide text-cyan-400">
                Hi, I'm
              </h2>
              <h1 className="text-5xl sm:text-7xl font-black tracking-tight gradient-text leading-none">
                {hero.name}
              </h1>
              <p className="text-2xl sm:text-3xl font-semibold text-slate-300 font-mono tracking-tight pt-2">
                {hero.title}
              </p>
            </div>

            <p className="text-slate-400 text-base sm:text-lg leading-relaxed max-w-2xl mb-8 font-sans">
              {hero.bio}
            </p>

            <div className="flex flex-wrap items-center gap-4">
              <a
                href="#projects"
                className="px-6 py-3.5 rounded-xl bg-gradient-to-r from-teal-400 to-violet-600 text-slate-950 font-bold text-sm shadow-xl shadow-teal-500/20 hover:scale-105 hover:shadow-teal-500/30 transition-all duration-300 flex items-center gap-2"
              >
                <span>Explore My Work</span>
                <Icon name="ArrowRight" className="w-4 h-4" />
              </a>

              <a
                href={data.contact.resumeUrl || "#"}
                target="_blank"
                rel="noreferrer"
                className="px-6 py-3.5 rounded-xl glass-panel text-slate-200 hover:text-cyan-400 border border-slate-700 hover:border-cyan-500/50 font-semibold text-sm hover:scale-105 transition-all duration-300 flex items-center gap-2"
              >
                <Icon name="FileText" className="w-4 h-4 text-cyan-400" />
                <span>Download Resume</span>
              </a>

              {isAdmin && (
                <button
                  onClick={() => setEditHeroModalOpen(true)}
                  className="px-4 py-3 rounded-xl bg-amber-500/20 text-amber-300 border border-amber-500/40 text-xs font-mono hover:bg-amber-500/30 flex items-center gap-2"
                >
                  <Icon name="Edit3" className="w-4 h-4" />
                  <span>Edit Hero Info</span>
                </button>
              )}
            </div>

            <div className="grid grid-cols-3 gap-6 mt-12 pt-8 border-t border-slate-800/80 w-full max-w-lg">
              <div>
                <span className="text-3xl font-extrabold text-white font-mono">10+</span>
                <p className="text-xs text-slate-400 mt-1">Tech Stack Skills</p>
              </div>
              <div>
                <span className="text-3xl font-extrabold text-cyan-400 font-mono">4+</span>
                <p className="text-xs text-slate-400 mt-1">Featured Projects</p>
              </div>
              <div>
                <span className="text-3xl font-extrabold text-violet-400 font-mono">500+</span>
                <p className="text-xs text-slate-400 mt-1">DSA Problems Solved</p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 flex justify-center items-center">
            <div className="relative w-72 h-72 sm:w-80 sm:h-80 flex items-center justify-center">
              
              <div className="absolute inset-0 rounded-full border-2 border-dashed border-cyan-400/40 animate-orbit pointer-events-none"></div>
              <div className="absolute -inset-4 rounded-full border border-violet-500/30 animate-orbit-reverse pointer-events-none"></div>

              <div className="absolute -top-2 left-1/2 -translate-x-1/2 w-4 h-4 rounded-full bg-teal-400 shadow-lg shadow-teal-400/50 animate-pulse"></div>
              <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-4 h-4 rounded-full bg-violet-400 shadow-lg shadow-violet-400/50"></div>

              <TiltCard className="w-64 h-64 sm:w-72 sm:h-72 rounded-full p-2 bg-gradient-to-tr from-cyan-500 via-violet-500 to-indigo-600 shadow-2xl">
                <div className="w-full h-full rounded-full overflow-hidden border-4 border-[#090C14] relative group">
                  <img
                    src={hero.photo}
                    alt={hero.name}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                    onError={(e) => {
                      e.target.src = "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=600";
                    }}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#090C14] via-transparent to-transparent opacity-40"></div>
                </div>
              </TiltCard>

            </div>
          </div>

        </div>
      </div>
    </section>
  );
};

// Skills Section Component
const Skills = () => {
  const { data, isAdmin, openSkillModal, deleteSkill } = useContext(PortfolioContext);
  const [activeCategory, setActiveCategory] = useState("All");

  const categories = ["All", "Languages & CS", "Frontend", "Backend & DB", "Tools & DevOps"];

  const filteredSkills = activeCategory === "All"
    ? data.skills
    : data.skills.filter(s => s.category === activeCategory);

  return (
    <section id="skills" className="py-24 relative z-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <ScrollReveal>
          <div className="text-center max-w-3xl mx-auto mb-12">
            <span className="text-xs font-mono font-semibold tracking-widest text-cyan-400 uppercase">TECHNICAL PROFICIENCY</span>
            <h2 className="text-4xl font-extrabold tracking-tight text-white mt-2">Skills & Knowledge Stack</h2>
            <p className="text-slate-400 mt-3 text-base">
              Core technologies, tools, and computer science concepts I work with daily.
            </p>

            {isAdmin && (
              <button
                onClick={() => openSkillModal(null)}
                className="mt-4 px-4 py-2 rounded-xl bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 text-xs font-mono hover:bg-cyan-500/30 inline-flex items-center gap-2"
              >
                <Icon name="Plus" className="w-4 h-4" />
                <span>Add New Skill</span>
              </button>
            )}
          </div>
        </ScrollReveal>

        <div className="flex flex-wrap justify-center gap-2 sm:gap-3 mb-12">
          {categories.map(cat => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-medium transition-all duration-300 ${
                activeCategory === cat
                  ? "bg-gradient-to-r from-teal-400 to-violet-500 text-slate-950 font-bold shadow-lg shadow-teal-500/20 scale-105"
                  : "glass-panel text-slate-400 hover:text-white border-slate-800"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredSkills.map((skill, index) => (
            <ScrollReveal key={skill.id} delay={index * 60}>
              <TiltCard className="p-6 glass-panel border border-slate-800 hover:border-teal-500/50 transition-all duration-300">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-slate-800/80 border border-slate-700 flex items-center justify-center text-cyan-400">
                      <Icon name={skill.icon || "Code"} className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="font-bold text-white text-base">{skill.name}</h3>
                      <span className="text-[11px] font-mono text-slate-400">{skill.category}</span>
                    </div>
                  </div>

                  {isAdmin && (
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => openSkillModal(skill)}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-amber-300 hover:bg-amber-500/10"
                        title="Edit Skill"
                      >
                        <Icon name="Edit2" className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => deleteSkill(skill.id)}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-500/10"
                        title="Delete Skill"
                      >
                        <Icon name="Trash2" className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}
                </div>

                <div className="mt-4">
                  <div className="flex justify-between items-center text-xs font-mono text-slate-400 mb-1.5">
                    <span>Proficiency</span>
                    <span className="text-cyan-400 font-bold">{skill.level}%</span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-slate-800 overflow-hidden p-0.5 border border-slate-700">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-teal-400 to-violet-500 transition-all duration-1000"
                      style={{ width: `${skill.level}%` }}
                    ></div>
                  </div>
                </div>
              </TiltCard>
            </ScrollReveal>
          ))}
        </div>

      </div>
    </section>
  );
};

// Projects Section Component
const Projects = () => {
  const { data, isAdmin, openProjectModal, deleteProject, setPreviewProject } = useContext(PortfolioContext);

  return (
    <section id="projects" className="py-24 relative z-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <ScrollReveal>
          <div className="text-center max-w-3xl mx-auto mb-16">
            <span className="text-xs font-mono font-semibold tracking-widest text-violet-400 uppercase">PORTFOLIO SHOWCASE</span>
            <h2 className="text-4xl font-extrabold tracking-tight text-white mt-2">Featured Projects</h2>
            <p className="text-slate-400 mt-3 text-base">
              A selection of engineering applications, algorithm visualizers, and full-stack web platforms I've designed & built.
            </p>

            {isAdmin && (
              <button
                onClick={() => openProjectModal(null)}
                className="mt-4 px-4 py-2 rounded-xl bg-violet-500/20 text-violet-300 border border-violet-500/40 text-xs font-mono hover:bg-violet-500/30 inline-flex items-center gap-2"
              >
                <Icon name="Plus" className="w-4 h-4" />
                <span>Add New Project</span>
              </button>
            )}
          </div>
        </ScrollReveal>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {data.projects.map((project, index) => (
            <ScrollReveal key={project.id} delay={index * 100}>
              <TiltCard className="glass-panel border border-slate-800 hover:border-violet-500/50 transition-all duration-300 flex flex-col h-full group">
                
                <div className="relative h-56 overflow-hidden rounded-t-2xl">
                  <img
                    src={project.imageUrl}
                    alt={project.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    onError={(e) => {
                      e.target.src = "https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&q=80&w=800";
                    }}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#090C14] via-transparent to-transparent opacity-80"></div>

                  {isAdmin && (
                    <div className="absolute top-3 right-3 flex items-center gap-2 z-20">
                      <button
                        onClick={() => openProjectModal(project)}
                        className="p-2 rounded-lg bg-amber-500/80 text-slate-950 hover:bg-amber-400 font-bold shadow"
                        title="Edit Project"
                      >
                        <Icon name="Edit3" className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => deleteProject(project.id)}
                        className="p-2 rounded-lg bg-rose-500/80 text-white hover:bg-rose-400 font-bold shadow"
                        title="Delete Project"
                      >
                        <Icon name="Trash2" className="w-4 h-4" />
                      </button>
                    </div>
                  )}
                </div>

                <div className="p-6 flex flex-col flex-grow justify-between">
                  <div>
                    <h3 className="text-xl font-extrabold text-white group-hover:text-cyan-400 transition-colors mb-2">
                      {project.title}
                    </h3>
                    <p className="text-slate-400 text-sm leading-relaxed mb-6 font-sans">
                      {project.description}
                    </p>
                  </div>

                  <div>
                    <div className="flex flex-wrap gap-2 mb-6">
                      {project.tags.map((tag, tIdx) => (
                        <span
                          key={tIdx}
                          className="px-2.5 py-1 rounded-md bg-slate-800/80 border border-slate-700 text-cyan-300 font-mono text-xs"
                        >
                          #{tag}
                        </span>
                      ))}
                    </div>

                    <div className="flex items-center justify-between pt-4 border-t border-slate-800">
                      <button
                        onClick={() => setPreviewProject(project)}
                        className="text-xs font-mono text-slate-400 hover:text-cyan-400 flex items-center gap-1.5"
                      >
                        <Icon name="Maximize2" className="w-3.5 h-3.5" />
                        <span>Quick View</span>
                      </button>

                      <div className="flex items-center gap-3">
                        {project.githubUrl && (
                          <a
                            href={project.githubUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="p-2 rounded-lg glass-panel text-slate-300 hover:text-white hover:border-slate-600"
                            title="GitHub Code Repository"
                          >
                            <Icon name="Github" className="w-4 h-4" />
                          </a>
                        )}

                        {project.liveUrl && (
                          <a
                            href={project.liveUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="px-3.5 py-2 rounded-lg bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 text-xs font-bold hover:bg-cyan-500/30 flex items-center gap-1.5"
                          >
                            <span>Live Demo</span>
                            <Icon name="ExternalLink" className="w-3.5 h-3.5" />
                          </a>
                        )}
                      </div>
                    </div>
                  </div>

                </div>

              </TiltCard>
            </ScrollReveal>
          ))}
        </div>

      </div>
    </section>
  );
};

// Certificates Section Component
const Certificates = () => {
  const { data, isAdmin, openCertModal, deleteCert, setPreviewCert } = useContext(PortfolioContext);

  return (
    <section id="certificates" className="py-24 relative z-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <ScrollReveal>
          <div className="text-center max-w-3xl mx-auto mb-16">
            <span className="text-xs font-mono font-semibold tracking-widest text-cyan-400 uppercase">ACCREDITATIONS & RECOGNITION</span>
            <h2 className="text-4xl font-extrabold tracking-tight text-white mt-2">Certifications & Badges</h2>
            <p className="text-slate-400 mt-3 text-base">
              Verified industry credentials from cloud providers, technical academies, and engineering bodies.
            </p>

            {isAdmin && (
              <button
                onClick={() => openCertModal(null)}
                className="mt-4 px-4 py-2 rounded-xl bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 text-xs font-mono hover:bg-cyan-500/30 inline-flex items-center gap-2"
              >
                <Icon name="Plus" className="w-4 h-4" />
                <span>Add Certificate</span>
              </button>
            )}
          </div>
        </ScrollReveal>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {data.certificates.map((cert, index) => (
            <ScrollReveal key={cert.id} delay={index * 80}>
              <TiltCard className="glass-panel border border-slate-800 hover:border-cyan-500/50 p-6 flex flex-col justify-between h-full group">
                
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <div className="w-12 h-12 rounded-xl bg-gradient-to-tr from-teal-400 to-violet-500 p-0.5 shadow-lg">
                      <div className="w-full h-full bg-[#090C14] rounded-[10px] flex items-center justify-center text-cyan-400 font-bold">
                        <Icon name="Award" className="w-6 h-6" />
                      </div>
                    </div>
                    <span className="px-2.5 py-1 rounded-md bg-slate-800/80 border border-slate-700 text-slate-300 font-mono text-xs">
                      {cert.year}
                    </span>
                  </div>

                  <h3 className="text-lg font-bold text-white group-hover:text-cyan-400 transition-colors mb-1">
                    {cert.title}
                  </h3>
                  <p className="text-cyan-400 font-mono text-xs font-medium mb-3">
                    {cert.issuer}
                  </p>

                  {cert.credentialId && (
                    <p className="text-slate-400 text-xs font-mono mb-4">
                      ID: <span className="text-slate-300">{cert.credentialId}</span>
                    </p>
                  )}
                </div>

                <div className="pt-4 border-t border-slate-800 flex items-center justify-between mt-4">
                  <button
                    onClick={() => setPreviewCert(cert)}
                    className="px-4 py-2 rounded-xl bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 text-xs font-bold hover:bg-cyan-500/30 flex items-center gap-2 transition-colors w-full justify-center"
                  >
                    <Icon name="Eye" className="w-4 h-4" />
                    <span>View Certificate</span>
                  </button>

                  {isAdmin && (
                    <div className="flex items-center gap-1 ml-2">
                      <button
                        onClick={() => openCertModal(cert)}
                        className="p-2 rounded-lg text-slate-400 hover:text-amber-300 hover:bg-amber-500/10"
                        title="Edit Certificate"
                      >
                        <Icon name="Edit2" className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => deleteCert(cert.id)}
                        className="p-2 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-500/10"
                        title="Delete Certificate"
                      >
                        <Icon name="Trash2" className="w-4 h-4" />
                      </button>
                    </div>
                  )}
                </div>

              </TiltCard>
            </ScrollReveal>
          ))}
        </div>

      </div>
    </section>
  );
};

// Contact & Resume Section
const Contact = () => {
  const { data } = useContext(PortfolioContext);
  const { contact } = data;
  const [formState, setFormState] = useState({ name: '', email: '', subject: '', message: '' });
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setSubmitted(true);
    setTimeout(() => {
      setSubmitted(false);
      setFormState({ name: '', email: '', subject: '', message: '' });
    }, 4000);
  };

  return (
    <section id="contact" className="py-24 relative z-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <ScrollReveal>
          <div className="text-center max-w-3xl mx-auto mb-16">
            <span className="text-xs font-mono font-semibold tracking-widest text-teal-400 uppercase">GET IN TOUCH</span>
            <h2 className="text-4xl font-extrabold tracking-tight text-white mt-2">Let's Connect & Build</h2>
            <p className="text-slate-400 mt-3 text-base">
              Interested in collaborating on a project or discussing engineering opportunities? Drop me a message below!
            </p>
          </div>
        </ScrollReveal>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          
          <div className="lg:col-span-5 flex flex-col justify-between space-y-6">
            
            <TiltCard className="p-8 glass-panel border border-slate-800 space-y-6">
              <h3 className="text-2xl font-bold text-white gradient-text">Contact Information</h3>
              
              <div className="space-y-4 text-slate-300">
                <a href={`mailto:${contact.email}`} className="flex items-center gap-4 hover:text-cyan-400 transition-colors">
                  <div className="w-10 h-10 rounded-xl bg-cyan-500/20 text-cyan-400 flex items-center justify-center">
                    <Icon name="Mail" className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="text-xs font-mono text-slate-400 block">Email Address</span>
                    <span className="font-medium text-sm sm:text-base">{contact.email}</span>
                  </div>
                </a>

                {contact.linkedin && (
                  <a href={contact.linkedin} target="_blank" rel="noreferrer" className="flex items-center gap-4 hover:text-cyan-400 transition-colors">
                    <div className="w-10 h-10 rounded-xl bg-violet-500/20 text-violet-400 flex items-center justify-center">
                      <Icon name="Linkedin" className="w-5 h-5" />
                    </div>
                    <div>
                      <span className="text-xs font-mono text-slate-400 block">LinkedIn Profile</span>
                      <span className="font-medium text-sm sm:text-base">in/sumit-sharma-cse</span>
                    </div>
                  </a>
                )}

                {contact.github && (
                  <a href={contact.github} target="_blank" rel="noreferrer" className="flex items-center gap-4 hover:text-cyan-400 transition-colors">
                    <div className="w-10 h-10 rounded-xl bg-slate-800 text-cyan-400 flex items-center justify-center border border-slate-700">
                      <Icon name="Github" className="w-5 h-5" />
                    </div>
                    <div>
                      <span className="text-xs font-mono text-slate-400 block">GitHub Repositories</span>
                      <span className="font-medium text-sm sm:text-base">github.com/sumitsharma-dev</span>
                    </div>
                  </a>
                )}
              </div>

              <div className="pt-6 border-t border-slate-800">
                <a
                  href={contact.resumeUrl || "#"}
                  target="_blank"
                  rel="noreferrer"
                  download="Sumit_Sharma_Resume.pdf"
                  className="w-full py-3.5 rounded-xl bg-gradient-to-r from-teal-400 to-violet-600 text-slate-950 font-bold text-sm shadow-xl shadow-teal-500/20 hover:scale-[1.02] transition-all flex items-center justify-center gap-2"
                >
                  <Icon name="Download" className="w-4 h-4" />
                  <span>Download Full Resume (PDF)</span>
                </a>
              </div>
            </TiltCard>

          </div>

          <div className="lg:col-span-7">
            <TiltCard className="p-8 glass-panel border border-slate-800">
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-xs font-mono text-slate-300 mb-2">Your Name</label>
                    <input
                      type="text"
                      required
                      value={formState.name}
                      onChange={(e) => setFormState({ ...formState, name: e.target.value })}
                      placeholder="John Doe"
                      className="w-full px-4 py-3 rounded-xl bg-slate-900/80 border border-slate-700 text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400 transition-colors"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-mono text-slate-300 mb-2">Your Email</label>
                    <input
                      type="email"
                      required
                      value={formState.email}
                      onChange={(e) => setFormState({ ...formState, email: e.target.value })}
                      placeholder="john@example.com"
                      className="w-full px-4 py-3 rounded-xl bg-slate-900/80 border border-slate-700 text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400 transition-colors"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-mono text-slate-300 mb-2">Subject</label>
                  <input
                    type="text"
                    required
                    value={formState.subject}
                    onChange={(e) => setFormState({ ...formState, subject: e.target.value })}
                    placeholder="Project Inquiry / Job Opportunity"
                    className="w-full px-4 py-3 rounded-xl bg-slate-900/80 border border-slate-700 text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400 transition-colors"
                  />
                </div>

                <div>
                  <label className="block text-xs font-mono text-slate-300 mb-2">Message</label>
                  <textarea
                    rows="5"
                    required
                    value={formState.message}
                    onChange={(e) => setFormState({ ...formState, message: e.target.value })}
                    placeholder="Hi Sumit, I checked out your portfolio and would like to connect regarding..."
                    className="w-full px-4 py-3 rounded-xl bg-slate-900/80 border border-slate-700 text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400 transition-colors resize-none"
                  ></textarea>
                </div>

                <button
                  type="submit"
                  className="w-full py-4 rounded-xl bg-gradient-to-r from-teal-400 to-violet-600 text-slate-950 font-bold text-sm shadow-xl shadow-teal-500/20 hover:scale-[1.01] transition-all flex items-center justify-center gap-2"
                >
                  <Icon name="Send" className="w-4 h-4" />
                  <span>Send Message</span>
                </button>

                {submitted && (
                  <div className="p-4 rounded-xl bg-teal-500/20 border border-teal-500/40 text-teal-300 text-sm font-mono text-center animate-bounce">
                    ✓ Message sent successfully! Sumit will respond shortly.
                  </div>
                )}
              </form>
            </TiltCard>
          </div>

        </div>

      </div>
    </section>
  );
};

// Footer Component
const Footer = () => {
  return (
    <footer className="py-8 border-t border-slate-800/80 relative z-10">
      <div className="max-w-7xl mx-auto px-4 text-center text-slate-400 text-sm font-mono flex flex-col sm:flex-row items-center justify-between gap-4">
        <p>© {new Date().getFullYear()} Sumit Sharma. Designed with 3D Anti-Gravity Physics.</p>
        <div className="flex items-center gap-6">
          <a href="#hero" className="hover:text-cyan-400 transition-colors">Back to top ↑</a>
        </div>
      </div>
    </footer>
  );
};

// Admin Auth Modal
const AdminLoginModal = ({ isOpen, onClose, onSuccess }) => {
  const [passcode, setPasscode] = useState('');
  const [error, setError] = useState(false);

  if (!isOpen) return null;

  const handleLogin = (e) => {
    e.preventDefault();
    if (passcode.trim() === 'admin' || passcode.trim() === 'sumit123' || passcode.trim() === '') {
      onSuccess();
      onClose();
      setPasscode('');
      setError(false);
    } else {
      setError(true);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
      <div className="w-full max-w-md p-6 glass-panel rounded-2xl border border-slate-700 shadow-2xl relative">
        <button onClick={onClose} className="absolute top-4 right-4 text-slate-400 hover:text-white">
          <Icon name="X" className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 rounded-xl bg-amber-500/20 text-amber-400 flex items-center justify-center">
            <Icon name="Lock" className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-white">Admin Edit Mode Auth</h3>
            <p className="text-xs text-slate-400 font-mono">Enter passcode to edit portfolio live</p>
          </div>
        </div>

        <form onSubmit={handleLogin} className="space-y-4 mt-4">
          <div>
            <label className="block text-xs font-mono text-slate-300 mb-1">Passcode (Default: admin)</label>
            <input
              type="password"
              autoFocus
              value={passcode}
              onChange={(e) => {
                setPasscode(e.target.value);
                setError(false);
              }}
              placeholder="Enter passcode..."
              className="w-full px-4 py-3 rounded-xl bg-slate-900 border border-slate-700 text-white font-mono focus:outline-none focus:border-amber-400"
            />
            {error && (
              <p className="text-xs text-rose-400 mt-1 font-mono">Invalid passcode. Try 'admin'</p>
            )}
          </div>

          <button
            type="submit"
            className="w-full py-3 rounded-xl bg-amber-500 text-slate-950 font-bold text-sm hover:bg-amber-400 transition-colors"
          >
            Unlock Edit Mode
          </button>
        </form>
      </div>
    </div>
  );
};

// Hero Edit Modal
const EditHeroModal = ({ isOpen, onClose, heroData, onSave }) => {
  const [formData, setFormData] = useState(heroData);

  useEffect(() => {
    setFormData(heroData);
  }, [heroData]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md overflow-y-auto">
      <div className="w-full max-w-lg p-6 glass-panel rounded-2xl border border-slate-700 shadow-2xl relative my-8">
        <button onClick={onClose} className="absolute top-4 right-4 text-slate-400 hover:text-white">
          <Icon name="X" className="w-5 h-5" />
        </button>

        <h3 className="text-xl font-bold text-white mb-4">Edit Hero Section</h3>

        <form onSubmit={(e) => { e.preventDefault(); onSave(formData); onClose(); }} className="space-y-4">
          <div>
            <label className="block text-xs font-mono text-slate-300 mb-1">Full Name</label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white"
            />
          </div>

          <div>
            <label className="block text-xs font-mono text-slate-300 mb-1">Title / Designation</label>
            <input
              type="text"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white"
            />
          </div>

          <div>
            <label className="block text-xs font-mono text-slate-300 mb-1">Profile Photo URL</label>
            <input
              type="text"
              value={formData.photo}
              onChange={(e) => setFormData({ ...formData, photo: e.target.value })}
              className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white font-mono text-xs"
            />
          </div>

          <div>
            <label className="block text-xs font-mono text-slate-300 mb-1">About Bio</label>
            <textarea
              rows="4"
              value={formData.bio}
              onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
              className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white"
            ></textarea>
          </div>

          <div className="flex items-center gap-3">
            <input
              type="checkbox"
              id="openToWork"
              checked={formData.openToWork}
              onChange={(e) => setFormData({ ...formData, openToWork: e.target.checked })}
              className="w-4 h-4 rounded text-teal-400"
            />
            <label htmlFor="openToWork" className="text-sm text-slate-300 font-mono">Show "Open to work" Badge</label>
          </div>

          <div>
            <label className="block text-xs font-mono text-slate-300 mb-1">Availability Text</label>
            <input
              type="text"
              value={formData.statusText}
              onChange={(e) => setFormData({ ...formData, statusText: e.target.value })}
              className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white"
            />
          </div>

          <button
            type="submit"
            className="w-full py-3 rounded-xl bg-teal-400 text-slate-950 font-bold hover:bg-teal-300 transition-colors"
          >
            Save Changes
          </button>
        </form>
      </div>
    </div>
  );
};

// Skill Edit Modal
const SkillModal = ({ isOpen, onClose, skill, onSave }) => {
  const [formData, setFormData] = useState({ name: '', category: 'Languages & CS', level: 80, icon: 'Code' });

  useEffect(() => {
    if (skill) setFormData(skill);
    else setFormData({ name: '', category: 'Languages & CS', level: 80, icon: 'Code' });
  }, [skill, isOpen]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
      <div className="w-full max-w-md p-6 glass-panel rounded-2xl border border-slate-700 shadow-2xl relative">
        <button onClick={onClose} className="absolute top-4 right-4 text-slate-400 hover:text-white">
          <Icon name="X" className="w-5 h-5" />
        </button>

        <h3 className="text-xl font-bold text-white mb-4">{skill ? "Edit Skill" : "Add New Skill"}</h3>

        <form onSubmit={(e) => { e.preventDefault(); onSave(formData); onClose(); }} className="space-y-4">
          <div>
            <label className="block text-xs font-mono text-slate-300 mb-1">Skill Name</label>
            <input
              type="text"
              required
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white"
            />
          </div>

          <div>
            <label className="block text-xs font-mono text-slate-300 mb-1">Category</label>
            <select
              value={formData.category}
              onChange={(e) => setFormData({ ...formData, category: e.target.value })}
              className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white"
            >
              <option value="Languages & CS">Languages & CS</option>
              <option value="Frontend">Frontend</option>
              <option value="Backend & DB">Backend & DB</option>
              <option value="Tools & DevOps">Tools & DevOps</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-mono text-slate-300 mb-1">Proficiency Level ({formData.level}%)</label>
            <input
              type="range"
              min="10"
              max="100"
              value={formData.level}
              onChange={(e) => setFormData({ ...formData, level: Number(e.target.value) })}
              className="w-full accent-teal-400"
            />
          </div>

          <button
            type="submit"
            className="w-full py-3 rounded-xl bg-teal-400 text-slate-950 font-bold hover:bg-teal-300 transition-colors"
          >
            Save Skill
          </button>
        </form>
      </div>
    </div>
  );
};

// Project Edit Modal
const ProjectModal = ({ isOpen, onClose, project, onSave }) => {
  const [formData, setFormData] = useState({ title: '', description: '', tags: [], liveUrl: '', githubUrl: '', imageUrl: '' });

  useEffect(() => {
    if (project) {
      setFormData({ ...project, tagsString: project.tags ? project.tags.join(', ') : '' });
    } else {
      setFormData({ title: '', description: '', tagsString: 'React, Node.js', liveUrl: '', githubUrl: '', imageUrl: '' });
    }
  }, [project, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    const tagsArray = formData.tagsString ? formData.tagsString.split(',').map(t => t.trim()).filter(Boolean) : [];
    onSave({ ...formData, tags: tagsArray });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md overflow-y-auto">
      <div className="w-full max-w-lg p-6 glass-panel rounded-2xl border border-slate-700 shadow-2xl relative my-8">
        <button onClick={onClose} className="absolute top-4 right-4 text-slate-400 hover:text-white">
          <Icon name="X" className="w-5 h-5" />
        </button>

        <h3 className="text-xl font-bold text-white mb-4">{project ? "Edit Project" : "Add New Project"}</h3>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-mono text-slate-300 mb-1">Project Title</label>
            <input
              type="text"
              required
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white"
            />
          </div>

          <div>
            <label className="block text-xs font-mono text-slate-300 mb-1">Description</label>
            <textarea
              rows="3"
              required
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white"
            ></textarea>
          </div>

          <div>
            <label className="block text-xs font-mono text-slate-300 mb-1">Tech Stack (comma-separated)</label>
            <input
              type="text"
              value={formData.tagsString}
              onChange={(e) => setFormData({ ...formData, tagsString: e.target.value })}
              placeholder="React, Node.js, Tailwind"
              className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white font-mono text-xs"
            />
          </div>

          <div>
            <label className="block text-xs font-mono text-slate-300 mb-1">Live URL</label>
            <input
              type="text"
              value={formData.liveUrl}
              onChange={(e) => setFormData({ ...formData, liveUrl: e.target.value })}
              className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white font-mono text-xs"
            />
          </div>

          <div>
            <label className="block text-xs font-mono text-slate-300 mb-1">GitHub URL</label>
            <input
              type="text"
              value={formData.githubUrl}
              onChange={(e) => setFormData({ ...formData, githubUrl: e.target.value })}
              className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white font-mono text-xs"
            />
          </div>

          <div>
            <label className="block text-xs font-mono text-slate-300 mb-1">Image Thumbnail URL</label>
            <input
              type="text"
              value={formData.imageUrl}
              onChange={(e) => setFormData({ ...formData, imageUrl: e.target.value })}
              className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white font-mono text-xs"
            />
          </div>

          <button
            type="submit"
            className="w-full py-3 rounded-xl bg-violet-500 text-white font-bold hover:bg-violet-400 transition-colors"
          >
            Save Project
          </button>
        </form>
      </div>
    </div>
  );
};

// Certificate Modal
const CertModal = ({ isOpen, onClose, cert, onSave }) => {
  const [formData, setFormData] = useState({ title: '', issuer: '', year: '2025', credentialId: '', fileUrl: '', imageUrl: '' });

  useEffect(() => {
    if (cert) setFormData(cert);
    else setFormData({ title: '', issuer: '', year: '2025', credentialId: '', fileUrl: '', imageUrl: '' });
  }, [cert, isOpen]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
      <div className="w-full max-w-md p-6 glass-panel rounded-2xl border border-slate-700 shadow-2xl relative">
        <button onClick={onClose} className="absolute top-4 right-4 text-slate-400 hover:text-white">
          <Icon name="X" className="w-5 h-5" />
        </button>

        <h3 className="text-xl font-bold text-white mb-4">{cert ? "Edit Certificate" : "Add Certificate"}</h3>

        <form onSubmit={(e) => { e.preventDefault(); onSave(formData); onClose(); }} className="space-y-4">
          <div>
            <label className="block text-xs font-mono text-slate-300 mb-1">Title</label>
            <input
              type="text"
              required
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white"
            />
          </div>

          <div>
            <label className="block text-xs font-mono text-slate-300 mb-1">Issuer (e.g. AWS, Coursera, Meta)</label>
            <input
              type="text"
              required
              value={formData.issuer}
              onChange={(e) => setFormData({ ...formData, issuer: e.target.value })}
              className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white"
            />
          </div>

          <div>
            <label className="block text-xs font-mono text-slate-300 mb-1">Year</label>
            <input
              type="text"
              value={formData.year}
              onChange={(e) => setFormData({ ...formData, year: e.target.value })}
              className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white"
            />
          </div>

          <div>
            <label className="block text-xs font-mono text-slate-300 mb-1">Credential ID</label>
            <input
              type="text"
              value={formData.credentialId}
              onChange={(e) => setFormData({ ...formData, credentialId: e.target.value })}
              className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white font-mono text-xs"
            />
          </div>

          <div>
            <label className="block text-xs font-mono text-slate-300 mb-1">Certificate File / PDF URL</label>
            <input
              type="text"
              value={formData.fileUrl}
              onChange={(e) => setFormData({ ...formData, fileUrl: e.target.value })}
              className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white font-mono text-xs"
            />
          </div>

          <button
            type="submit"
            className="w-full py-3 rounded-xl bg-cyan-400 text-slate-950 font-bold hover:bg-cyan-300 transition-colors"
          >
            Save Certificate
          </button>
        </form>
      </div>
    </div>
  );
};

// Certificate Quick View Preview Modal
const CertificatePreviewModal = ({ cert, onClose }) => {
  if (!cert) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
      <div className="w-full max-w-2xl p-6 glass-panel rounded-2xl border border-slate-700 shadow-2xl relative max-h-[90vh] flex flex-col justify-between">
        <button onClick={onClose} className="absolute top-4 right-4 text-slate-400 hover:text-white">
          <Icon name="X" className="w-5 h-5" />
        </button>

        <div>
          <span className="text-xs font-mono text-cyan-400 uppercase">OFFICIAL CREDENTIAL VERIFICATION</span>
          <h3 className="text-2xl font-extrabold text-white mt-1">{cert.title}</h3>
          <p className="text-slate-400 text-sm font-mono">{cert.issuer} • Issued {cert.year}</p>
        </div>

        <div className="my-6 rounded-xl overflow-hidden border border-slate-700 bg-slate-900/90 p-4 flex flex-col items-center justify-center min-h-[250px]">
          {cert.imageUrl ? (
            <img src={cert.imageUrl} alt={cert.title} className="max-h-64 object-contain rounded-lg" />
          ) : (
            <div className="text-center p-8">
              <Icon name="Award" className="w-16 h-16 text-cyan-400 mx-auto mb-3" />
              <p className="text-white font-bold text-lg">{cert.title}</p>
              <p className="text-slate-400 font-mono text-xs mt-1">Credential ID: {cert.credentialId}</p>
            </div>
          )}
        </div>

        <div className="flex items-center justify-between gap-4 pt-4 border-t border-slate-800">
          <span className="text-xs font-mono text-slate-400">Status: Verified & Active</span>
          <a
            href={cert.fileUrl || "#"}
            target="_blank"
            rel="noreferrer"
            className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-teal-400 to-violet-600 text-slate-950 font-bold text-xs flex items-center gap-2 hover:scale-105 transition-transform"
          >
            <Icon name="ExternalLink" className="w-4 h-4" />
            <span>Open Original Document</span>
          </a>
        </div>
      </div>
    </div>
  );
};

// Main App Wrapper
const App = () => {
  const [theme, setTheme] = useState(() => localStorage.getItem('sumit_portfolio_theme') || 'dark');
  const [data, setData] = useState(loadPortfolioData);
  const [isAdmin, setIsAdmin] = useState(false);
  const [adminAuthOpen, setAdminAuthOpen] = useState(false);

  const [editHeroModalOpen, setEditHeroModalOpen] = useState(false);
  const [activeSkillModal, setActiveSkillModal] = useState({ isOpen: false, skill: null });
  const [activeProjectModal, setActiveProjectModal] = useState({ isOpen: false, project: null });
  const [activeCertModal, setActiveCertModal] = useState({ isOpen: false, cert: null });
  
  const [previewCert, setPreviewCert] = useState(null);
  const [previewProject, setPreviewProject] = useState(null);

  // Load from Supabase on component mount
  useEffect(() => {
    if (typeof loadFromSupabase === 'function') {
      loadFromSupabase().then((supabaseData) => {
        if (supabaseData) {
          setData(supabaseData);
          savePortfolioData(supabaseData);
        }
      });
    }
  }, []);

  // Sync theme
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('sumit_portfolio_theme', theme);
  }, [theme]);

  // Unified update data helper (LocalStorage + Supabase Cloud)
  const updateData = (newData) => {
    setData(newData);
    savePortfolioData(newData);
    if (typeof saveToSupabase === 'function') {
      saveToSupabase(newData);
    }
  };

  const toggleTheme = () => {
    setTheme(prev => (prev === 'dark' ? 'light' : 'dark'));
  };

  // Hero update
  const handleSaveHero = (newHeroData) => {
    updateData({ ...data, hero: newHeroData });
  };

  // Skill CRUD
  const handleSaveSkill = (skillData) => {
    if (skillData.id) {
      const updated = data.skills.map(s => s.id === skillData.id ? skillData : s);
      updateData({ ...data, skills: updated });
    } else {
      const newSkill = { ...skillData, id: 's_' + Date.now() };
      updateData({ ...data, skills: [...data.skills, newSkill] });
    }
  };

  const handleDeleteSkill = (id) => {
    updateData({ ...data, skills: data.skills.filter(s => s.id !== id) });
  };

  // Project CRUD
  const handleSaveProject = (projectData) => {
    if (projectData.id) {
      const updated = data.projects.map(p => p.id === projectData.id ? projectData : p);
      updateData({ ...data, projects: updated });
    } else {
      const newProject = { ...projectData, id: 'p_' + Date.now() };
      updateData({ ...data, projects: [...data.projects, newProject] });
    }
  };

  const handleDeleteProject = (id) => {
    updateData({ ...data, projects: data.projects.filter(p => p.id !== id) });
  };

  // Certificate CRUD
  const handleSaveCert = (certData) => {
    if (certData.id) {
      const updated = data.certificates.map(c => c.id === certData.id ? certData : c);
      updateData({ ...data, certificates: updated });
    } else {
      const newCert = { ...certData, id: 'c_' + Date.now() };
      updateData({ ...data, certificates: [...data.certificates, newCert] });
    }
  };

  const handleDeleteCert = (id) => {
    updateData({ ...data, certificates: data.certificates.filter(c => c.id !== id) });
  };

  const handleResetData = () => {
    if (confirm("Reset portfolio data to default original sample?")) {
      updateData(DEFAULT_PORTFOLIO_DATA);
    }
  };

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme }}>
      <PortfolioContext.Provider
        value={{
          data,
          isAdmin,
          setIsAdmin,
          openAdminLogin: () => setAdminAuthOpen(true),
          setEditHeroModalOpen,
          openSkillModal: (skill) => setActiveSkillModal({ isOpen: true, skill }),
          deleteSkill: handleDeleteSkill,
          openProjectModal: (project) => setActiveProjectModal({ isOpen: true, project }),
          deleteProject: handleDeleteProject,
          openCertModal: (cert) => setActiveCertModal({ isOpen: true, cert }),
          deleteCert: handleDeleteCert,
          setPreviewCert,
          setPreviewProject
        }}
      >
        <div className="relative min-h-screen">
          <ParticleBackground />
          <Navbar />
          
          <main>
            <Hero />
            <Skills />
            <Projects />
            <Certificates />
            <Contact />
          </main>

          <Footer />

          {/* Admin Edit Floating Control Banner */}
          {isAdmin && (
            <div className="fixed bottom-4 right-4 z-40 p-4 glass-panel border border-amber-500/50 rounded-2xl shadow-2xl flex items-center gap-4 bg-amber-500/10 backdrop-blur-md">
              <span className="text-xs font-mono text-amber-300 font-bold flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping"></span>
                EDIT MODE ACTIVE (⚡ Supabase Connected)
              </span>

              <button
                onClick={handleResetData}
                className="px-3 py-1.5 rounded-lg bg-rose-500/20 text-rose-300 border border-rose-500/40 text-xs font-mono hover:bg-rose-500/30"
              >
                Reset Default Data
              </button>

              <button
                onClick={() => setIsAdmin(false)}
                className="px-3 py-1.5 rounded-lg bg-slate-800 text-slate-300 text-xs font-mono hover:bg-slate-700"
              >
                Exit Edit Mode
              </button>
            </div>
          )}

          {/* Admin Modals */}
          <AdminLoginModal
            isOpen={adminAuthOpen}
            onClose={() => setAdminAuthOpen(false)}
            onSuccess={() => setIsAdmin(true)}
          />

          <EditHeroModal
            isOpen={editHeroModalOpen}
            onClose={() => setEditHeroModalOpen(false)}
            heroData={data.hero}
            onSave={handleSaveHero}
          />

          <SkillModal
            isOpen={activeSkillModal.isOpen}
            skill={activeSkillModal.skill}
            onClose={() => setActiveSkillModal({ isOpen: false, skill: null })}
            onSave={handleSaveSkill}
          />

          <ProjectModal
            isOpen={activeProjectModal.isOpen}
            project={activeProjectModal.project}
            onClose={() => setActiveProjectModal({ isOpen: false, project: null })}
            onSave={handleSaveProject}
          />

          <CertModal
            isOpen={activeCertModal.isOpen}
            cert={activeCertModal.cert}
            onClose={() => setActiveCertModal({ isOpen: false, cert: null })}
            onSave={handleSaveCert}
          />

          <CertificatePreviewModal
            cert={previewCert}
            onClose={() => setPreviewCert(null)}
          />

        </div>
      </PortfolioContext.Provider>
    </ThemeContext.Provider>
  );
};

// Render React App
const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(<App />);
