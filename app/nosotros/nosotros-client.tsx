'use client';
import { useRouter } from 'next/navigation';
import {
  Target, Heart, Shield, Zap, Users, Globe,
  Award, Building2, GraduationCap, CheckCircle,
  ArrowRight, Sparkles, TrendingUp, Eye, Linkedin,
  BookOpen, Mail
} from 'lucide-react';
import { motion } from 'motion/react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

const CorporateColors = {
  primary: '#111298',
  primaryLight: '#E8EAFF',
  secondary: '#111298',
  accent: '#FE6E02',
  accentLight: '#FFF0E6',
  textPrimary: '#1F2937',
  textSecondary: '#6B7280',
  bgLight: '#F9FAFB',
  border: '#E5E7EB',
  white: '#FFFFFF',
  black: '#000000',
  success: '#10B981',
  warning: '#F59E0B',
  error: '#EF4444',
};
const CorporateShadow = {
  sm: '0 1px 2px 0 rgba(0,0,0,0.05)',
  md: '0 4px 6px -1px rgba(0,0,0,0.1)',
  lg: '0 10px 15px -3px rgba(0,0,0,0.1)',
  xl: '0 20px 25px -5px rgba(0,0,0,0.1)',
};

export default function NosotrosPage() {
  const router = useRouter();
  const values = [
    {
      icon: Target,
      title: 'Excelencia Educativa',
      description: 'Trabajamos para desarrollar contenidos y metodologías pertinentes para cada proceso formativo.'
    },
    {
      icon: Heart,
      title: 'Pasión por el Desarrollo',
      description: 'Promovemos espacios de aprendizaje orientados al desarrollo de personas y organizaciones.'
    },
    {
      icon: Shield,
      title: 'Integridad y Transparencia',
      description: 'Actuamos con transparencia y conforme a las normativas aplicables.'
    },
    {
      icon: Zap,
      title: 'Innovación Continua',
      description: 'Buscamos incorporar herramientas y metodologías que aporten a la experiencia de aprendizaje.'
    },
    {
      icon: Users,
      title: 'Compromiso con el Cliente',
      description: 'Consideramos las necesidades de cada organización al diseñar nuestras propuestas de capacitación.'
    },
    {
      icon: Globe,
      title: 'Impacto Social',
      description: 'Buscamos contribuir al desarrollo de competencias para el entorno laboral y social.'
    }
  ];

  const milestones = [
    {
      year: 'Paso 01',
      title: 'Acreditación SENCE',
      description: 'Registro vigente como Organismo Técnico de Capacitación ante SENCE'
    },
    {
      year: 'Paso 02',
      title: 'Certificación NCh 2728:2015',
      description: 'Sistema de Gestión de Calidad certificado bajo norma chilena vigente'
    },
    {
      year: 'Paso 03',
      title: 'Plataforma E-Learning Propia',
      description: 'Campus virtual integrado para formación online, blended y sincrónica'
    },
    {
      year: 'Paso 04',
      title: 'Cobertura Nacional',
      description: 'Capacitaciones presenciales y online en todo Chile'
    },
    {
      year: 'Paso 05',
      title: 'Programas Sectoriales',
      description: 'Oferta formativa especializada para sector público y privado'
    },
    {
      year: 'Paso 06',
      title: 'Equipo Profesional',
      description: 'Relatores con experiencia sectorial comprobable y formación pedagógica'
    }
  ];

  const team = [
    {
      name: 'Osvaldo Yáñez',
      role: 'Gerente General',
      bio: '',
      icon: 'OY'
    },
    {
      name: 'Makarena Martínez',
      role: 'Representante de Gerencia',
      bio: '',
      icon: 'MM'
    },
    {
      name: 'Israel Cifuentes',
      role: 'Asesor Comercial',
      bio: '',
      icon: 'IC'
    },
    {
      name: 'Bárbara Pérez',
      role: 'Encargada de Capacitación',
      bio: '',
      icon: 'BP'
    },
    {
      name: 'Daniela Navarrete',
      role: 'Coordinadora Académica',
      bio: '',
      icon: 'DN'
    },
    {
      name: 'Cristel Reyes',
      role: 'Coordinadora Académica',
      bio: '',
      icon: 'CR'
    }
  ];

  const certifications = [
    {
      name: 'OTEC - El poder de Crear',
      description: 'OTEC con sistema de gestión de calidad certificado bajo NCh 2728:2015.',
      logo: null
    },
    // { // ATE pausado temporalmente
    //   name: 'ATE - El poder de Crear',
    //   description: 'ATE registrada y validada por el Ministerio de Educación de Chile',
    //   icon: Award
    // }
  ];

  return (
    <div className="min-h-screen" style={{ backgroundColor: 'white' }}>

      {/* Hero Section */}
      <section
        className="pt-32 pb-20 relative overflow-hidden"
        style={{
          background: '#111298',
          minHeight: '600px'
        }}
      >
        {/* Imagen de fondo que cubre todo el ancho */}
        <motion.div
          className="absolute inset-0"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1.2 }}
        >
          <img
            src="https://images.unsplash.com/photo-1563457012475-13cf086fd600?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxIaXNwYW5pYyUyMGJ1c2luZXNzJTIwdHJhaW5pbmclMjBwcmVzZW50YXRpb24lMjBwZW9wbGV8ZW58MXx8fHwxNzc0MDI5OTQyfDA&ixlib=rb-4.1.0&q=80&w=1080"
            alt="Capacitación Profesional"
            className="w-full h-full object-cover"
          />

          {/* Overlay de gradiente desde la izquierda */}
          <div
            className="absolute inset-0"
            style={{
              background: `linear-gradient(to right,
                #111298 0%,
                #111298F8 15%,
                #111298E8 25%,
                #111298B8 35%,
                #11129880 45%,
                #11129840 55%,
                transparent 70%)`
            }}
          />
        </motion.div>

        {/* Efectos decorativos */}
        <div className="absolute inset-0 opacity-10 pointer-events-none">
          <div className="absolute top-0 right-0 w-96 h-96 rounded-full blur-3xl" style={{ backgroundColor: CorporateColors.accent }} />
          <div className="absolute bottom-0 left-0 w-96 h-96 rounded-full blur-3xl" style={{ backgroundColor: CorporateColors.secondary }} />
        </div>

        {/* Contenido de texto */}
        <div className="container mx-auto px-4 lg:px-8 relative z-10 h-full">
          <div className="flex items-center h-full">
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8 }}
              className="max-w-2xl"
            >
              <Badge
                className="mb-6"
                style={{
                  backgroundColor: CorporateColors.accent,
                  color: 'white',
                  fontSize: '0.875rem',
                  padding: '0.5rem 1.5rem'
                }}
              >
                Sobre Nosotros
              </Badge>

              <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold mb-6 text-white">
                Transformando
                <br />
                el Futuro
                <br />
                <span style={{ color: CorporateColors.accent }}>a través de la Educación</span>
              </h1>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Mission & Vision */}
      <section className="py-20">
        <div className="container mx-auto px-4 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Mission */}
            <Card
              className="p-10"
              style={{
                backgroundColor: 'white',
                border: `1px solid ${CorporateColors.border}`,
                boxShadow: CorporateShadow.lg
              }}
            >
              <div
                className="w-16 h-16 rounded-2xl flex items-center justify-center mb-6"
                style={{ backgroundColor: CorporateColors.primary }}
              >
                <Target className="w-8 h-8 text-white" />
              </div>
              <h2 className="text-3xl font-bold mb-4" style={{ color: CorporateColors.primary }}>
                Nuestra Misión
              </h2>
              <p className="text-lg leading-relaxed" style={{ color: CorporateColors.textSecondary, textAlign: 'justify' }}>
                Nuestra misión es contribuir en la creación y crecimiento de las organizaciones, mediante programas de capacitación de excelencia, entregando servicios de alta eficiencia y de calidad, que sean adecuados a las necesidades específicas de nuestros clientes y que permitan potenciar el desarrollo de habilidades personales y competencias técnicas de sus colaboradores.
              </p>
            </Card>

            {/* Vision */}
            <Card
              className="p-10"
              style={{
                backgroundColor: 'white',
                border: `1px solid ${CorporateColors.border}`,
                boxShadow: CorporateShadow.lg
              }}
            >
              <div
                className="w-16 h-16 rounded-2xl flex items-center justify-center mb-6"
                style={{ backgroundColor: CorporateColors.accent }}
              >
                <Eye className="w-8 h-8 text-white" />
              </div>
              <h2 className="text-3xl font-bold mb-4" style={{ color: CorporateColors.primary }}>
                Nuestra Visión
              </h2>
              <p className="text-lg leading-relaxed" style={{ color: CorporateColors.textSecondary, textAlign: 'justify' }}>
                Nuestra visión es ser líder a nivel nacional en servicios de capacitación, siendo reconocidos como un socio estratégico para nuestros clientes a la hora de incrementar las competencias y habilidades de sus colaboradores, entregando soluciones a la medida de sus necesidades, aumentando la empleabilidad todo esto con enfoque en la mejora continua y así aportar al desarrollo social y económico del país.
              </p>
            </Card>
          </div>

          {/* CTA Ebook */}
          <div className="max-w-4xl mx-auto mt-16">
            <Card
              className="p-8 text-center"
              style={{
                backgroundColor: CorporateColors.primaryLight,
                border: `2px solid ${CorporateColors.primary}`
              }}
            >
              <div
                className="w-16 h-16 rounded-full mx-auto mb-4 flex items-center justify-center"
                style={{ backgroundColor: CorporateColors.primary }}
              >
                <BookOpen className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-2xl font-bold mb-3" style={{ color: CorporateColors.primary }}>
                Conoce Nuestra Trayectoria Completa
              </h3>
              <p className="text-base mb-6 max-w-2xl mx-auto" style={{ color: CorporateColors.textSecondary }}>
                Conozca nuestra trayectoria y experiencias de capacitación.
              </p>
              <Button
                size="lg"
                onClick={() => router.push('/ebook')}
                style={{
                  backgroundColor: CorporateColors.accent,
                  color: 'white'
                }}
              >
                <BookOpen className="mr-2 w-5 h-5" />
                Conocer nuestra trayectoria
                <ArrowRight className="ml-2 w-5 h-5" />
              </Button>
            </Card>
          </div>
        </div>
      </section>

      {/* Values */}
      <section className="py-20" style={{ backgroundColor: CorporateColors.bgLight }}>
        <div className="container mx-auto px-4 lg:px-8">
          <div className="text-center mb-16">
            <Badge
              variant="outline"
              className="mb-4"
              style={{
                borderColor: CorporateColors.accent,
                color: CorporateColors.accent
              }}
            >
              Nuestros Valores
            </Badge>
            <h2 className="text-3xl md:text-4xl font-bold mb-4" style={{ color: CorporateColors.textPrimary }}>
              Lo que nos Define
            </h2>
            <p className="text-lg max-w-3xl mx-auto" style={{ color: CorporateColors.textSecondary }}>
              Principios que guían cada decisión y acción en nuestra organización
            </p>
          </div>

          <div className="m-swipe grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {values.map((value, index) => (
              <Card
                key={index}
                className="p-8 hover:scale-105 transition-all"
                style={{
                  backgroundColor: 'white',
                  border: `1px solid ${CorporateColors.border}`,
                  boxShadow: CorporateShadow.md
                }}
              >
                <div
                  className="w-14 h-14 rounded-xl flex items-center justify-center mb-4"
                  style={{ backgroundColor: CorporateColors.primaryLight }}
                >
                  <value.icon className="w-7 h-7" style={{ color: CorporateColors.primary }} />
                </div>
                <h3 className="text-xl font-semibold mb-3" style={{ color: CorporateColors.textPrimary }}>
                  {value.title}
                </h3>
                <p style={{ color: CorporateColors.textSecondary }}>
                  {value.description}
                </p>
              </Card>
            ))}
          </div>
        </div>
      </section>


      {/* Team */}
      <section className="py-20" style={{ backgroundColor: CorporateColors.bgLight }}>
        <div className="container mx-auto px-4 lg:px-8">
          <div className="text-center mb-16">
            <Badge
              variant="outline"
              className="mb-4"
              style={{
                borderColor: CorporateColors.accent,
                color: CorporateColors.accent
              }}
            >
              Nuestro Equipo
            </Badge>
            <h2 className="text-3xl md:text-4xl font-bold mb-4" style={{ color: CorporateColors.textPrimary }}>
              Liderazgo Comprometido
            </h2>
            <p className="text-lg max-w-3xl mx-auto" style={{ color: CorporateColors.textSecondary }}>
              Equipo de profesionales que aporta experiencia en educación, tecnología y gestión.
            </p>
          </div>

          <div className="m-grid2 grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4">
            {team.map((member, index) => (
              <Card
                key={index}
                className="p-4 text-center hover:scale-105 transition-all flex flex-col"
                style={{
                  backgroundColor: 'white',
                  border: `1px solid ${CorporateColors.border}`,
                  boxShadow: CorporateShadow.md,
                  minHeight: '240px'
                }}
              >
                <div
                  className="w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-3 text-lg font-bold text-white"
                  style={{ backgroundColor: CorporateColors.primary }}
                >
                  {member.icon}
                </div>
                <h3 className="text-base font-semibold mb-2 min-h-[40px] flex items-center justify-center" style={{ color: CorporateColors.textPrimary }}>
                  {member.name}
                </h3>
                <p className="text-xs font-medium mb-3 min-h-[32px] flex items-center justify-center" style={{ color: CorporateColors.accent }}>
                  {member.role}
                </p>
                <div className="flex-1"></div>
                <Button
                  variant="ghost"
                  size="sm"
                  className="mt-auto"
                  style={{ color: CorporateColors.primary }}
                >
                  <Linkedin className="w-4 h-4 mr-2" />
                  LinkedIn
                </Button>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Certifications */}
      <section className="py-20">
        <div className="container mx-auto px-4 lg:px-8">
          <div className="text-center mb-16">
            <Badge
              variant="outline"
              className="mb-4"
              style={{
                borderColor: CorporateColors.secondary,
                color: CorporateColors.secondary
              }}
            >
              Certificaciones
            </Badge>
            <h2 className="text-3xl md:text-4xl font-bold mb-4" style={{ color: CorporateColors.textPrimary }}>
              Certificaciones y registros
            </h2>
            <p className="text-lg max-w-3xl mx-auto" style={{ color: CorporateColors.textSecondary }}>
              Información sobre nuestras certificaciones y registros vigentes.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-8 max-w-md mx-auto">
            {certifications.map((cert, index) => {
              const [firstLine, secondLine] = cert.name.split(' - ');
              return (
                <Card
                  key={index}
                  className="p-8 text-center"
                  style={{
                    backgroundColor: 'white',
                    border: `1px solid ${CorporateColors.border}`,
                    boxShadow: CorporateShadow.md
                  }}
                >
                  <div className="mb-4 flex justify-center">
                    {cert.logo ? (
                      <img src={cert.logo} alt={cert.name} className="h-16 object-contain" />
                    ) : (
                      <div
                        className="w-16 h-16 rounded-xl flex items-center justify-center"
                        style={{ backgroundColor: CorporateColors.primaryLight }}
                      >
                        {cert.icon && <cert.icon className="w-8 h-8" style={{ color: CorporateColors.primary }} />}
                      </div>
                    )}
                  </div>
                  <h3 className="mb-2" style={{ color: CorporateColors.textPrimary }}>
                    <div className="text-2xl font-bold">{firstLine}</div>
                    <div className="text-lg font-normal mt-1">{secondLine}</div>
                  </h3>
                  <p className="text-sm" style={{ color: CorporateColors.textSecondary }}>
                    {cert.description}
                  </p>
                  <div className="mt-5 flex flex-col gap-2">
                    {[
                      { href: '/certificados/certificado-nch2728.pdf', label: 'Certificado NCh 2728:2015' },
                      { href: '/certificados/certificado-vigencia-sence.pdf', label: 'Certificado de vigencia SENCE' },
                    ].map((doc) => (
                      <Button key={doc.href} asChild variant="outline">
                        <a href={doc.href} target="_blank" rel="noopener noreferrer">
                          <Award className="w-4 h-4 mr-2" />
                          {doc.label}
                        </a>
                      </Button>
                    ))}
                  </div>
                </Card>
              );
            })}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section
        className="py-20"
        style={{ backgroundColor: CorporateColors.primary }}
      >
        <div className="container mx-auto px-4 lg:px-8">
          <div className="max-w-3xl mx-auto text-center">
            <h2 className="text-3xl md:text-4xl font-bold mb-6 text-white">
              ¿Quiere conocer más sobre nosotros?
            </h2>
            <p className="text-xl mb-10 text-white opacity-90">
              Agende una reunión con nuestro equipo y conozca alternativas de capacitación para su organización.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button
                size="lg"
                className="text-lg px-8 py-6"
                onClick={() => router.push('/contacto')}
                style={{ backgroundColor: CorporateColors.accent, color: 'white' }}
              >
                <Mail className="mr-2 w-5 h-5" />
                Contáctanos
              </Button>
              <Button
                size="lg"
                variant="outline"
                className="text-lg px-8 py-6 hover:bg-white/10"
                onClick={() => router.push('/cursos')}
                style={{
                  borderColor: 'white',
                  color: 'white',
                  borderWidth: '2px',
                  backgroundColor: 'transparent'
                }}
              >
                Ver Catálogo de Cursos
              </Button>
            </div>
          </div>
        </div>
      </section>

    </div>
  );
}
