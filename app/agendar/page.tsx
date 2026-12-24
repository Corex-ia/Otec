'use client';
import { useState } from 'react';
import { motion, type Variants } from 'motion/react';
import {
  Calendar, CheckCircle, Phone, Mail, Clock, Users,
  ArrowRight, Shield, Star, Zap, MessageSquare, AlertCircle
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';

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
  visible: { opacity: 1, transition: { staggerChildren: 0.12 } },
};

const beneficios = [
  {
    icon: Zap,
    title: 'Conocemos tu necesidad',
    desc: 'Conversamos sobre los objetivos y características de tu organización.',
  },
  {
    icon: Shield,
    title: 'Revisamos alternativas',
    desc: 'Exploramos opciones de capacitación acordes a tu requerimiento.',
  },
  {
    icon: Star,
    title: 'Orientación en procesos SENCE',
    desc: 'Entregamos información sobre requisitos y etapas aplicables, cuando corresponda.',
  },
  {
    icon: CheckCircle,
    title: 'Información clara',
    desc: 'Aclaramos tus consultas sobre modalidades, certificación y aspectos de la capacitación.',
  },
];

export default function AgendarPage() {
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [form, setForm] = useState({
    nombre: '',
    empresa: '',
    telefono: '',
    email: '',
    modalidad: '',
    mensaje: '',
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setSubmitError(null);
    try {
      const { ok } = await fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
        name: form.nombre,
        company: form.empresa,
        phone: form.telefono,
        email: form.email,
        message: [form.modalidad && `Modalidad: ${form.modalidad}`, form.mensaje].filter(Boolean).join('\n'),
        type: 'agendar',
        }),
      }).catch(() => ({ ok: false }));
      if (!ok) throw new Error('No pudimos enviar su solicitud. Intente nuevamente.');
      setSubmitted(true);
    } catch (err: any) {
      setSubmitError(err?.message || 'Ocurrió un error al enviar. Por favor intenta de nuevo.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen" style={{ backgroundColor: colors.bg }}>

      {/* Hero */}
      <motion.section
        className="relative overflow-hidden py-20 lg:py-28"
        style={{ background: 'linear-gradient(135deg, #FE6E02 0%, #1E2E8C 100%)' }}
        initial="hidden"
        animate="visible"
      >
        <div className="absolute inset-0 opacity-10">
          <motion.div
            className="absolute top-10 left-10 w-80 h-80 rounded-full blur-3xl"
            style={{ backgroundColor: '#FE6E02' }}
            animate={{ scale: [1, 1.4, 1], opacity: [0.3, 0.6, 0.3] }}
            transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut' }}
          />
        </div>
        <div className="container mx-auto px-4 lg:px-8 relative z-10 text-center">
          <motion.div variants={fadeInUp}>
            <Badge className="mb-6 text-sm font-semibold px-4 py-1.5 bg-white/20 text-white border-white/30">
              <Calendar className="h-4 w-4 mr-2" />
              Solicita una reunión
            </Badge>
            <h1 className="text-4xl lg:text-6xl font-extrabold text-white mb-5 leading-tight">
              Hablemos sobre tu<br />
              <span style={{ color: '#ffe0c2' }}>plan de capacitación</span>
            </h1>
            <p className="text-xl text-white max-w-2xl mx-auto leading-relaxed">
              Cuéntanos qué necesita tu organización y nuestro equipo se pondrá en contacto contigo para coordinar una conversación.
            </p>
          </motion.div>
        </div>
      </motion.section>

      {/* Main Content */}
      <section className="py-16">
        <div className="container mx-auto px-4 lg:px-8">
          <div className="grid lg:grid-cols-3 gap-10">

            {/* Formulario */}
            <motion.div
              className="lg:col-span-2"
              variants={fadeInUp}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
            >
              <Card
                className="p-8 rounded-2xl border shadow-sm"
                style={{ borderColor: colors.border, backgroundColor: '#fff' }}
              >
                {submitted ? (
                  <motion.div
                    className="text-center py-12"
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.5 }}
                  >
                    <div
                      className="rounded-full w-20 h-20 flex items-center justify-center mx-auto mb-6"
                      style={{ backgroundColor: '#D1FAE5' }}
                    >
                      <CheckCircle className="h-10 w-10" style={{ color: '#059669' }} />
                    </div>
                    <h3 className="text-2xl font-extrabold mb-3" style={{ color: colors.text }}>
                      ¡Mensaje enviado con éxito!
                    </h3>
                    <p className="text-base mb-2" style={{ color: colors.muted }}>
                      Nos pondremos en contacto contigo durante nuestro horario de atención.
                    </p>
                    <p className="text-sm" style={{ color: colors.muted }}>
                      Si tienes urgencia, puedes llamarnos directamente al{' '}
                      <a href="tel:+56955222430" className="font-semibold" style={{ color: colors.primary }}>
                        +56 9 5522 2430
                      </a>
                    </p>
                    <Button
                      className="mt-8 font-semibold bg-[#1E2E8C] hover:bg-[#162270] text-white border-0 px-8"
                      onClick={() => { setSubmitted(false); setSubmitError(null); setForm({ nombre: '', empresa: '', telefono: '', email: '', modalidad: '', mensaje: '' }); }}
                    >
                      Enviar otra consulta
                    </Button>
                  </motion.div>
                ) : (
                  <>
                    <div className="mb-8">
                      <h2 className="text-2xl font-extrabold mb-2" style={{ color: colors.text }}>
                        Completa el formulario
                      </h2>
                      <p className="text-sm" style={{ color: colors.muted }}>
                        Comparte algunos datos y cuéntanos cómo podemos ayudarte.
                      </p>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-5">
                      <div className="grid sm:grid-cols-2 gap-5">
                        <div>
                          <label className="block text-sm font-semibold mb-1.5" style={{ color: colors.text }}>
                            Nombre completo *
                          </label>
                          <Input
                            name="nombre"
                            value={form.nombre}
                            onChange={handleChange}
                            required
                            placeholder="Tu nombre y apellido"
                            className="border focus:ring-[#1E2E8C]"
                            style={{ borderColor: colors.border }}
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-semibold mb-1.5" style={{ color: colors.text }}>
                            Empresa / Organización (opcional)
                          </label>
                          <Input
                            name="empresa"
                            value={form.empresa}
                            onChange={handleChange}
                            placeholder="Nombre de tu empresa"
                            className="border"
                            style={{ borderColor: colors.border }}
                          />
                        </div>
                      </div>

                      <div className="grid sm:grid-cols-2 gap-5">
                        <div>
                          <label className="block text-sm font-semibold mb-1.5" style={{ color: colors.text }}>
                            Teléfono *
                          </label>
                          <Input
                            name="telefono"
                            value={form.telefono}
                            onChange={handleChange}
                            required
                            placeholder="+56 9 XXXX XXXX"
                            type="tel"
                            className="border"
                            style={{ borderColor: colors.border }}
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-semibold mb-1.5" style={{ color: colors.text }}>
                            Correo electrónico *
                          </label>
                          <Input
                            name="email"
                            value={form.email}
                            onChange={handleChange}
                            required
                            placeholder="correo@empresa.cl"
                            type="email"
                            className="border"
                            style={{ borderColor: colors.border }}
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-sm font-semibold mb-1.5" style={{ color: colors.text }}>
                          Modalidad preferida
                        </label>
                        <select
                          name="modalidad"
                          value={form.modalidad}
                          onChange={handleChange}
                          className="w-full h-10 rounded-md border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#1E2E8C]"
                          style={{ borderColor: colors.border, color: form.modalidad ? colors.text : colors.muted }}
                        >
                          <option value="" disabled>Selecciona una opción</option>
                          <option value="presencial">Presencial</option>
                          <option value="online">Online — Aula Virtual</option>
                          <option value="hibrido">Híbrido</option>
                          <option value="sin_definir">Aún no lo tengo claro</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-sm font-semibold mb-1.5" style={{ color: colors.text }}>
                          Cuéntanos qué necesitas
                        </label>
                        <Textarea
                          name="mensaje"
                          value={form.mensaje}
                          onChange={handleChange}
                          rows={4}
                          placeholder="Describe brevemente qué área quieres capacitar, cuántos participantes aproximadamente, y cualquier detalle relevante..."
                          className="border resize-none"
                          style={{ borderColor: colors.border }}
                        />
                      </div>

                      <Button
                        type="submit"
                        disabled={loading}
                        size="lg"
                        className="w-full font-bold bg-[#FE6E02] hover:bg-[#E5722A] text-white border-0 py-6 text-base"
                        style={{ boxShadow: '0 4px 16px rgba(255,140,66,0.35)' }}
                      >
                        {loading ? (
                          <span className="flex items-center gap-2">
                            <span className="h-4 w-4 rounded-full border-2 border-white border-t-transparent animate-spin" />
                            Enviando...
                          </span>
                        ) : (
                          <span className="flex items-center gap-2">
                            Enviar solicitud
                            <ArrowRight className="h-5 w-5" />
                          </span>
                        )}
                      </Button>

                      {submitError && (
                        <div className="flex items-start gap-2 p-3 rounded-lg text-sm" style={{ background: '#FEF2F2', color: '#DC2626', border: '1px solid #FECACA' }}>
                          <AlertCircle className="h-4 w-4 mt-0.5 shrink-0" />
                          <span>{submitError}</span>
                        </div>
                      )}

                      <p className="text-xs text-center" style={{ color: colors.muted }}>
                        Al enviar este formulario aceptas que nos comuniquemos contigo para preparar tu propuesta de capacitación.
                      </p>
                    </form>
                  </>
                )}
              </Card>
            </motion.div>

            {/* Sidebar */}
            <motion.div
              className="space-y-6"
              variants={stagger}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
            >
              {/* Contacto directo */}
              <motion.div variants={fadeInUp}>
                <Card
                  className="p-6 rounded-2xl border"
                  style={{ borderColor: colors.border, backgroundColor: '#fff' }}
                >
                  <h3 className="font-bold text-base mb-4" style={{ color: colors.text }}>
                    Contacto directo
                  </h3>
                  <div className="space-y-4">
                    <a
                      href="tel:+56955222430"
                      className="flex items-center gap-3 p-3 rounded-xl transition-colors hover:bg-[#EBF0FF]"
                    >
                      <div
                        className="rounded-full p-2.5 shrink-0"
                        style={{ backgroundColor: colors.lightBg }}
                      >
                        <Phone className="h-5 w-5" style={{ color: colors.primary }} />
                      </div>
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-wider" style={{ color: colors.muted }}>Contacto comercial — Israel</p>
                        <p className="text-sm font-bold" style={{ color: colors.text }}>+56 9 5522 2430</p>
                      </div>
                    </a>
                    <a
                      href="tel:+56933801355"
                      className="flex items-center gap-3 p-3 rounded-xl transition-colors hover:bg-[#EBF0FF]"
                    >
                      <div
                        className="rounded-full p-2.5 shrink-0"
                        style={{ backgroundColor: colors.lightBg }}
                      >
                        <Phone className="h-5 w-5" style={{ color: colors.primary }} />
                      </div>
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-wider" style={{ color: colors.muted }}>Contacto OTEC</p>
                        <p className="text-sm font-bold" style={{ color: colors.text }}>+56 9 3380 1355</p>
                      </div>
                    </a>
                    <a
                      href="mailto:contacto@elpoderdecrear.cl"
                      className="flex items-center gap-3 p-3 rounded-xl transition-colors hover:bg-[#EBF0FF]"
                    >
                      <div
                        className="rounded-full p-2.5 shrink-0"
                        style={{ backgroundColor: colors.lightBg }}
                      >
                        <Mail className="h-5 w-5" style={{ color: colors.primary }} />
                      </div>
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-wider" style={{ color: colors.muted }}>Email</p>
                        <p className="text-sm font-bold break-all" style={{ color: colors.text }}>contacto@elpoderdecrear.cl</p>
                      </div>
                    </a>
                    <div className="flex items-center gap-3 p-3 rounded-xl" style={{ backgroundColor: colors.bg }}>
                      <div
                        className="rounded-full p-2.5 shrink-0"
                        style={{ backgroundColor: colors.lightBg }}
                      >
                        <Clock className="h-5 w-5" style={{ color: colors.primary }} />
                      </div>
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-wider" style={{ color: colors.muted }}>Horario de atención</p>
                        <p className="text-sm font-bold" style={{ color: colors.text }}>Lun – Vie, 9:00 – 18:00</p>
                      </div>
                    </div>
                  </div>
                </Card>
              </motion.div>

              {/* Tiempo de respuesta */}
              <motion.div variants={fadeInUp}>
                <Card
                  className="p-5 rounded-2xl border"
                  style={{ borderColor: '#FE6E02', backgroundColor: '#FFF7F0' }}
                >
                  <div className="flex items-center gap-3 mb-2">
                    <MessageSquare className="h-5 w-5" style={{ color: '#FE6E02' }} />
                    <p className="text-sm font-bold" style={{ color: '#FE6E02' }}>Estamos para ayudarte</p>
                  </div>
                  <p className="text-sm" style={{ color: colors.text }}>
                    Revisaremos tu solicitud y nos pondremos en contacto contigo durante nuestro horario de atención.
                  </p>
                </Card>
              </motion.div>

              {/* Número de participantes */}
              <motion.div variants={fadeInUp}>
                <Card
                  className="p-5 rounded-2xl border"
                  style={{ borderColor: colors.border, backgroundColor: '#fff' }}
                >
                  <div className="flex items-center gap-3 mb-3">
                    <Users className="h-5 w-5" style={{ color: colors.primary }} />
                    <p className="text-sm font-bold" style={{ color: colors.text }}>Capacitación para tu equipo</p>
                  </div>
                  <p className="text-sm" style={{ color: colors.muted }}>
                    Conversemos sobre las necesidades de tu organización y la cantidad de personas que deseas capacitar.
                  </p>
                </Card>
              </motion.div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Por qué agendar */}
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
              ¿Por qué agendar una reunión?
            </h2>
            <p className="text-base" style={{ color: colors.muted }}>
              Una conversación para conocer tus necesidades y revisar alternativas de capacitación para tu organización.
            </p>
          </motion.div>

          <motion.div
            className="m-swipe grid sm:grid-cols-2 lg:grid-cols-4 gap-6"
            variants={stagger}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
          >
            {beneficios.map((b) => {
              const Icon = b.icon;
              return (
                <motion.div key={b.title} variants={fadeInUp}>
                  <Card
                    className="p-6 rounded-2xl border h-full hover:shadow-md transition-shadow"
                    style={{ borderColor: colors.border }}
                  >
                    <div
                      className="rounded-xl w-12 h-12 flex items-center justify-center mb-4"
                      style={{ backgroundColor: colors.lightBg }}
                    >
                      <Icon className="h-6 w-6" style={{ color: colors.primary }} />
                    </div>
                    <h4 className="font-bold text-base mb-2" style={{ color: colors.text }}>{b.title}</h4>
                    <p className="text-sm leading-relaxed" style={{ color: colors.muted }}>{b.desc}</p>
                  </Card>
                </motion.div>
              );
            })}
          </motion.div>
        </div>
      </section>

    </div>
  );
}
