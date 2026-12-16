'use client';
import Link from 'next/link';
import { motion, type Variants } from 'motion/react';
import {
  Users, Monitor, Layers, CheckCircle, ArrowRight,
  Clock, MapPin, Wifi, Award, Building2, GraduationCap, Zap
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

const colors = {
  primary: '#1E2E8C',
  accent: '#FE6E02',
  bg: '#F8F7FF',
  border: '#C8D3EE',
  text: '#0D1A4A',
  muted: '#7A8AB0',
  lightBg: '#EBF0FF',
};

const fadeInUp: Variants = {
  hidden: { opacity: 0, y: 30 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] } },
};

const stagger: Variants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.15 } },
};

const modalidades = [
  {
    id: 'presencial',
    icon: Users,
    title: 'Presencial',
    badge: 'Tradicional',
    badgeColor: '#1E2E8C',
    gradient: 'linear-gradient(135deg, #1E2E8C 0%, #2A3FA8 100%)',
    description:
      'La modalidad presencial ofrece la experiencia más inmersiva y efectiva para el aprendizaje. Nuestros relatores certificados facilitan la capacitación directamente en las instalaciones de tu empresa o en nuestros centros de formación.',
    ventajas: [
      'Interacción directa con el relator y los participantes',
      'Dinámicas grupales y ejercicios prácticos en tiempo real',
      'Mayor retención del conocimiento a través de la experiencia directa',
      'Networking entre los participantes',
      'Materiales físicos incluidos',
    ],
    dirigido: 'Empresas que buscan alto impacto en equipos completos, procesos de onboarding, formación técnica con práctica de laboratorio, y capacitaciones que requieren evaluación directa.',
    location: 'En tus instalaciones o centros propios',
    duration: 'Desde 8 horas cronológicas',
  },
  {
    id: 'online',
    icon: Monitor,
    title: 'Online — Aula Virtual',
    badge: 'Flexible',
    badgeColor: '#FE6E02',
    gradient: 'linear-gradient(135deg, #FE6E02 0%, #E5722A 100%)',
    description:
      'Nuestra plataforma de Aula Virtual permite a los participantes aprender a su propio ritmo desde cualquier lugar. Contenidos multimedia de alta calidad, evaluaciones interactivas y seguimiento de progreso en tiempo real.',
    ventajas: [
      'Acceso 24/7 desde cualquier dispositivo',
      'Avance a ritmo propio sin desplazamientos',
      'Videos, lecturas y ejercicios interactivos',
      'Certificado digital al completar el curso',
      'Soporte del relator vía foro y mensajería',
    ],
    dirigido: 'Trabajadores con horarios variables, equipos distribuidos en distintas regiones, empresas que buscan reducir costos de logística y participantes que prefieren el aprendizaje autónomo.',
    location: 'Desde cualquier lugar con conexión a internet',
    duration: 'Autoajustable — sin fecha de vencimiento',
  },
  {
    id: 'hibrido',
    icon: Layers,
    title: 'Híbrido',
    badge: 'Recomendado',
    badgeColor: '#10B981',
    gradient: 'linear-gradient(135deg, #1E2E8C 0%, #FE6E02 100%)',
    description:
      'La modalidad híbrida combina lo mejor de ambos mundos: sesiones presenciales para los contenidos más prácticos y críticos, complementadas con módulos online que permiten flexibilidad total al participante.',
    ventajas: [
      'Flexibilidad para adaptar el programa a cada realidad',
      'Sesiones presenciales para práctica y evaluación',
      'Módulos online para teoría y refuerzo',
      'Menor tiempo fuera de la jornada laboral',
      'Certificación con la misma validez que la modalidad presencial',
    ],
    dirigido: 'Empresas con equipos numerosos, programas de formación extensos, áreas geográficamente dispersas, y organizaciones que buscan el balance entre costo, tiempo y efectividad.',
    location: 'Mixto: instalaciones + plataforma online',
    duration: 'Combinación personalizable según el programa',
  },
];

export default function ModalidadesPage() {
  return (
    <div className="min-h-screen" style={{ backgroundColor: colors.bg }}>

      {/* Hero */}
      <motion.section
        className="relative overflow-hidden py-20 lg:py-28"
        style={{ background: 'linear-gradient(135deg, #1E2E8C 0%, #2A3FA8 60%, #FE6E02 100%)' }}
        initial="hidden"
        animate="visible"
      >
        <div className="absolute inset-0 opacity-10">
          <motion.div
            className="absolute top-10 right-10 w-96 h-96 rounded-full blur-3xl"
            style={{ backgroundColor: '#FE6E02' }}
            animate={{ scale: [1, 1.3, 1], opacity: [0.3, 0.6, 0.3] }}
            transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
          />
          <motion.div
            className="absolute bottom-10 left-10 w-72 h-72 rounded-full blur-3xl"
            style={{ backgroundColor: '#1E2E8C' }}
            animate={{ scale: [1.2, 1, 1.2], opacity: [0.4, 0.2, 0.4] }}
            transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
          />
        </div>

        <div className="container mx-auto px-4 lg:px-8 relative z-10 text-center">
          <motion.div variants={fadeInUp}>
            <Badge className="mb-6 text-sm font-semibold px-4 py-1.5 bg-white/20 text-white border-white/30 hover:bg-white/25">
              <Zap className="h-4 w-4 mr-2" />
              Modalidades de Capacitación
            </Badge>
            <h1 className="text-4xl lg:text-6xl font-extrabold text-white mb-6 leading-tight">
              Aprende como<br />
              <span style={{ color: '#FE6E02' }}>tú lo necesitas</span>
            </h1>
            <p className="text-xl text-white/85 max-w-2xl mx-auto leading-relaxed mb-10">
              Ofrecemos tres modalidades de capacitación para adaptarnos a las necesidades de cada empresa y equipo. Presencial, Online y Híbrido — tú eliges.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button
                asChild
                size="lg"
                className="font-semibold bg-[#FE6E02] hover:bg-[#E5722A] text-white border-0 px-5 py-3 md:px-8 md:py-5 text-sm md:text-base"
              >
                <Link href="/contacto">Solicitar Información <ArrowRight className="ml-2 h-5 w-5" /></Link>
              </Button>
              <Button
                asChild
                size="lg"
                variant="outline"
                className="font-semibold bg-transparent border-white/40 text-white hover:bg-white/10 px-5 py-3 md:px-8 md:py-5 text-sm md:text-base"
              >
                <Link href="/cursos">Ver Cursos</Link>
              </Button>
            </div>
          </motion.div>
        </div>
      </motion.section>

      {/* Stats */}
      <section className="py-10 border-b" style={{ borderColor: colors.border, backgroundColor: '#fff' }}>
        <div className="container mx-auto px-4 lg:px-8">
          <motion.div
            className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center"
            variants={stagger}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
          >
            {[
              { value: '+500', label: 'Empresas capacitadas' },
              { value: '3', label: 'Modalidades disponibles' },
              { value: '+8.000', label: 'Personas formadas' },
              { value: '100%', label: 'Acreditado SENCE' },
            ].map((stat) => (
              <motion.div key={stat.label} variants={fadeInUp}>
                <div className="text-3xl font-extrabold mb-1" style={{ color: colors.primary }}>{stat.value}</div>
                <div className="text-sm" style={{ color: colors.muted }}>{stat.label}</div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Modalidades */}
      <section className="py-20">
        <div className="container mx-auto px-4 lg:px-8">
          <motion.div
            className="text-center mb-14"
            variants={fadeInUp}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
          >
            <h2 className="text-3xl lg:text-4xl font-extrabold mb-4" style={{ color: colors.text }}>
              Tres modalidades, un mismo compromiso
            </h2>
            <p className="text-lg max-w-2xl mx-auto" style={{ color: colors.muted }}>
              Diseñamos cada programa para maximizar la transferencia de conocimiento, adaptándonos a tu realidad operativa.
            </p>
          </motion.div>

          <div className="space-y-16">
            {modalidades.map((m, idx) => {
              const Icon = m.icon;
              const isEven = idx % 2 === 0;
              return (
                <motion.div
                  key={m.id}
                  className={`grid lg:grid-cols-2 gap-10 items-center ${isEven ? '' : 'lg:grid-flow-col-dense'}`}
                  variants={stagger}
                  initial="hidden"
                  whileInView="visible"
                  viewport={{ once: true, amount: 0.2 }}
                >
                  {/* Visual */}
                  <motion.div
                    variants={fadeInUp}
                    className={`relative rounded-2xl overflow-hidden ${isEven ? '' : 'lg:col-start-2'}`}
                  >
                    <div
                      className="p-10 lg:p-16 flex flex-col items-center justify-center min-h-[300px] text-center"
                      style={{ background: m.gradient }}
                    >
                      <div className="rounded-full bg-white/20 p-6 mb-6">
                        <Icon className="h-14 w-14 text-white" />
                      </div>
                      <h3 className="text-3xl font-extrabold text-white mb-3">{m.title}</h3>
                      <div
                        className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-sm font-semibold text-white"
                        style={{ background: 'rgba(255,255,255,0.2)' }}
                      >
                        <Award className="h-4 w-4" />
                        {m.badge}
                      </div>
                      <div className="mt-6 flex flex-col gap-2 text-white/80 text-sm">
                        <div className="flex items-center gap-2 justify-center">
                          <MapPin className="h-4 w-4" />
                          {m.location}
                        </div>
                        <div className="flex items-center gap-2 justify-center">
                          <Clock className="h-4 w-4" />
                          {m.duration}
                        </div>
                      </div>
                    </div>
                  </motion.div>

                  {/* Content */}
                  <motion.div
                    variants={fadeInUp}
                    className={isEven ? '' : 'lg:col-start-1 lg:row-start-1'}
                  >
                    <Badge
                      className="mb-4 text-xs font-semibold px-3 py-1"
                      style={{ backgroundColor: `${m.badgeColor}20`, color: m.badgeColor, border: `1px solid ${m.badgeColor}40` }}
                    >
                      {m.title}
                    </Badge>
                    <p className="text-base leading-relaxed mb-6" style={{ color: colors.muted }}>
                      {m.description}
                    </p>

                    <h4 className="font-bold text-sm uppercase tracking-wider mb-3" style={{ color: colors.primary }}>
                      Ventajas clave
                    </h4>
                    <ul className="space-y-2 mb-6">
                      {m.ventajas.map((v) => (
                        <li key={v} className="flex items-start gap-2 text-sm" style={{ color: colors.text }}>
                          <CheckCircle className="h-4 w-4 mt-0.5 shrink-0" style={{ color: '#10B981' }} />
                          {v}
                        </li>
                      ))}
                    </ul>

                    <Card
                      className="p-4 rounded-xl border mb-6"
                      style={{ borderColor: colors.border, backgroundColor: colors.lightBg }}
                    >
                      <div className="flex items-start gap-2">
                        <Building2 className="h-4 w-4 mt-0.5 shrink-0" style={{ color: colors.primary }} />
                        <div>
                          <p className="text-xs font-bold uppercase tracking-wider mb-1" style={{ color: colors.primary }}>
                            Ideal para
                          </p>
                          <p className="text-sm" style={{ color: colors.muted }}>{m.dirigido}</p>
                        </div>
                      </div>
                    </Card>

                    <Button
                      asChild
                      className="font-semibold bg-[#1E2E8C] hover:bg-[#162270] text-white border-0 px-6"
                    >
                      <Link href="/contacto">
                        Consultar disponibilidad <ArrowRight className="ml-2 h-4 w-4" />
                      </Link>
                    </Button>
                  </motion.div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Comparativa */}
      <section className="py-16 bg-white border-t" style={{ borderColor: colors.border }}>
        <div className="container mx-auto px-4 lg:px-8">
          <motion.div
            className="text-center mb-12"
            variants={fadeInUp}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
          >
            <h2 className="text-2xl lg:text-3xl font-extrabold mb-3" style={{ color: colors.text }}>
              ¿Cuál es la mejor modalidad para tu empresa?
            </h2>
            <p className="text-base" style={{ color: colors.muted }}>
              Compara las modalidades y encuentra la que mejor se adapta a tus necesidades.
            </p>
          </motion.div>

          <div className="overflow-x-auto rounded-xl border" style={{ borderColor: colors.border }}>
            <table className="w-full text-sm">
              <thead>
                <tr style={{ background: colors.lightBg }}>
                  <th className="text-left p-4 font-bold" style={{ color: colors.text }}>Característica</th>
                  <th className="text-center p-4 font-bold" style={{ color: '#1E2E8C' }}>Presencial</th>
                  <th className="text-center p-4 font-bold" style={{ color: '#FE6E02' }}>Online</th>
                  <th className="text-center p-4 font-bold" style={{ color: '#10B981' }}>Híbrido</th>
                </tr>
              </thead>
              <tbody>
                {[
                  ['Flexibilidad horaria', '—', '✓✓', '✓'],
                  ['Interacción directa', '✓✓', '—', '✓'],
                  ['Sin desplazamientos', '—', '✓✓', '✓'],
                  ['Práctica presencial', '✓✓', '—', '✓'],
                  ['Certificado SENCE', '✓', '✓', '✓'],
                  ['Seguimiento de progreso', '✓', '✓✓', '✓✓'],
                ].map(([feat, pres, online, hibrido], i) => (
                  <tr key={feat} style={{ background: i % 2 === 0 ? '#fff' : colors.bg }}>
                    <td className="p-4 font-medium" style={{ color: colors.text }}>{feat}</td>
                    <td className="p-4 text-center" style={{ color: '#1E2E8C' }}>{pres}</td>
                    <td className="p-4 text-center" style={{ color: '#FE6E02' }}>{online}</td>
                    <td className="p-4 text-center" style={{ color: '#10B981' }}>{hibrido}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* CTA Final */}
      <motion.section
        className="py-20"
        style={{ background: 'linear-gradient(135deg, #1E2E8C 0%, #FE6E02 100%)' }}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true }}
      >
        <div className="container mx-auto px-4 lg:px-8 text-center">
          <motion.div variants={fadeInUp} className="max-w-2xl mx-auto">
            <GraduationCap className="h-12 w-12 text-white mx-auto mb-6 opacity-90" />
            <h2 className="text-3xl lg:text-4xl font-extrabold text-white mb-5">
              ¿Listo para capacitar a tu equipo?
            </h2>
            <p className="text-white/85 text-lg mb-8">
              Nuestros asesores te ayudarán a elegir la modalidad ideal según tus objetivos, presupuesto y disponibilidad.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button
                asChild
                size="lg"
                className="font-bold bg-white hover:bg-white/90 text-[#1E2E8C] border-0 px-6 py-3 md:px-10 md:py-5 text-sm md:text-base"
              >
                <Link href="/contacto">Agendar reunión</Link>
              </Button>
              <Button
                asChild
                size="lg"
                variant="outline"
                className="font-semibold bg-transparent border-white/40 text-white hover:bg-white/10 px-6 py-3 md:px-10 md:py-5 text-sm md:text-base"
              >
                <Link href="/cursos">Ver catálogo de cursos</Link>
              </Button>
            </div>
          </motion.div>
        </div>
      </motion.section>

    </div>
  );
}
