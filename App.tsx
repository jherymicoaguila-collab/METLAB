import React, { useState, useRef, useEffect } from 'react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell, LabelList
} from 'recharts';
import { askCareerAdvice, editImage, searchJobs } from './services/geminiService';
import { SalaryData, ChatMessage, Article } from './types';

const SALARY_DATA: SalaryData[] = [
  { career: 'Minas', min: 4000, avg: 6800, max: 17500 },
  { career: 'Metalurgia', min: 3500, avg: 6400, max: 15500 },
  { career: 'Sistemas', min: 3200, avg: 6100, max: 14000 },
  { career: 'Civil', min: 2800, avg: 5200, max: 10500 },
  { career: 'Industrial', min: 2500, avg: 4800, max: 9500 },
].sort((a, b) => b.avg - a.avg);

const SUGGESTIONS = [
  { text: "¿Cuál es el impacto del Puerto de Chancay en mi carrera?", icon: "fa-ship", color: "text-blue-500" },
  { text: "Minería verde y sostenibilidad en el Perú 2026", icon: "fa-leaf", color: "text-emerald-500" },
  { text: "Proyección salarial de un Metalurgista Senior", icon: "fa-sack-dollar", color: "text-amber-500" },
  { text: "Nuevas tecnologías 4.0 en plantas de beneficio", icon: "fa-microchip", color: "text-indigo-500" },
  { text: "Demanda de expertos en extracción de Litio", icon: "fa-bolt", color: "text-cyan-500" },
  { text: "Habilidades blandas clave para líderes mineros", icon: "fa-users-gear", color: "text-purple-500" }
];

// Base de Datos de Reportes Ficticios 2026
const REPORT_DATABASE: Record<string, { content: React.ReactNode }> = {
  '1': {
    content: (
      <div className="space-y-6">
        <section>
          <h3 className="text-xl font-bold text-slate-900 mb-3">1. Introducción y Contexto Operativo</h3>
          <p>La Celda OK-50 ha presentado variaciones en la recuperación de finos debido a la mineralogía compleja del tajo 'Norte 2026'. Este informe detalla el ajuste paramétrico realizado para maximizar la flotación de calcopirita. Se detectó que el tamaño de burbuja era excesivamente grande, lo que provocaba una baja colisión partícula-burbuja en la zona de mezclado inferior.</p>
        </section>
        <section>
          <h3 className="text-xl font-bold text-slate-900 mb-3">2. Metodología de Optimización</h3>
          <p>Se implementó un sistema de control predictivo basado en visión artificial para monitorear el rebose de espuma. Tras 72 horas de pruebas, se determinó que reducir la presión de aire en un 12% y aumentar la velocidad del agitador a 185 RPM estabilizaba la capa de espuma, permitiendo una mayor carga metálica por burbuja. La dosificación de colector se ajustó dinámicamente según la ley de cabeza reportada por el analizador en línea.</p>
        </section>
        <section>
          <h3 className="text-xl font-bold text-slate-900 mb-3">3. Resultados y Conclusiones Metalúrgicas</h3>
          <p>Los balances finales arrojaron una recuperación acumulada del 89.2%, superando el histórico de 86.8%. Este incremento del 2.4% representa una ganancia significativa en el flujo de caja operativo de la planta. Se concluye que la estabilización hidrodinámica de la celda es el factor crítico para tratar minerales con alto contenido de lamas. Se recomienda la automatización total de las válvulas de aire para el próximo trimestre.</p>
        </div>
    )
  },
  '2': {
    content: (
      <div className="space-y-6">
        <section>
          <h3 className="text-xl font-bold text-slate-900 mb-3">1. Análisis de Carga del Molino SAG</h3>
          <p>El tracker del turno B identificó un incremento en el consumo específico de energía (kWh/t) debido a un cambio en la dureza del mineral (Índice de Trabajo de Bond aumentó de 14.5 a 16.2). Se procedió a realizar un escaneo 3D de los revestimientos para verificar el estado de los levantadores y evitar impactos directos contra el casco.</p>
        </section>
        <section>
          <h3 className="text-xl font-bold text-slate-900 mb-3">2. Estrategia de Control de Potencia</h3>
          <p>Para compensar la dureza, se incrementó la velocidad crítica del molino al 78% y se redujo el porcentaje de llenado de bolas al 12%. El uso del sensor acústico permitió detectar que el 'toe' de la carga estaba golpeando fuera de la zona de impacto ideal, por lo que se ajustó el feed rate para mantener una cama de mineral adecuada. El sistema Expert 2026 tomó el control autónomo durante 4 horas.</p>
        </section>
        <section>
          <h3 className="text-xl font-bold text-slate-900 mb-3">3. Eficiencia Operativa Reportada</h3>
          <p>Se logró estabilizar el throughput en 3200 tph a pesar de la dureza del mineral. El monitoreo de temperatura de descansos se mantuvo dentro de los rangos seguros. Se recomienda una parada de inspección de 2 horas para el cambio preventivo de dos pernos en la zona de descarga. El balance de energía final muestra una eficiencia del 94% respecto al diseño nominal.</p>
        </div>
    )
  },
  '3': {
    content: (
      <div className="space-y-6">
        <section>
          <h3 className="text-xl font-bold text-slate-900 mb-3">1. Diagnóstico de Cinética de Lixiviación</h3>
          <p>El reporte semanal indica una disminución en la velocidad de disolución de oro en los pads de la zona sur. La causa probable identificada mediante análisis de permeabilidad es la excesiva compactación del mineral por un mal apilado. El pH se mantiene estable en 10.5, pero el potencial de oxidación (ORP) ha caído por debajo de los niveles óptimos.</p>
        </section>
        <section>
          <h3 className="text-xl font-bold text-slate-900 mb-3">2. Plan de Acción de Reactivos</h3>
          <p>Se aumentó la concentración de cianuro de sodio de 250ppm a 350ppm y se inició la inyección forzada de oxígeno en las líneas de riego secundarias. El inventario de reactivos en el almacén central es suficiente para 22 días de operación continua al ritmo actual. Se ha solicitado un despacho urgente de carbón activado de alta actividad para las columnas de adsorción.</p>
        </section>
        <section>
          <h3 className="text-xl font-bold text-slate-900 mb-3">3. Proyección de Producción Semanal</h3>
          <p>Se espera recuperar las onzas perdidas en los próximos 10 días mediante la lixiviación intensiva de las zonas reactivadas. El contenido de plata en el electrolito de la celda de electro-deposición es bajo, lo que facilita la obtención de un dore de alta pureza. Se mantendrá el monitoreo estricto de los pozos de control ambiental para asegurar cero filtraciones.</p>
        </div>
    )
  }
};

const INITIAL_ARTICLES: Article[] = [
  {
    id: '1',
    title: 'Optimización de Flotación - Celda OK-50',
    date: '12 Ene 2026',
    category: 'Flotación',
    author: 'Ing. Rojas',
    summary: 'Análisis de recuperación de cobre tras ajuste de dosificación de colectores.',
    status: 'Completado'
  },
  {
    id: '2',
    title: 'Tracker de Molienda SAG - Turno B',
    date: '14 Ene 2026',
    category: 'Tracker',
    author: 'Control Room AI',
    summary: 'Monitoreo en tiempo real de granulometría y consumo de energía.',
    status: 'En Proceso'
  },
  {
    id: '3',
    title: 'Reporte de Reactivos - Lixiviación',
    date: '10 Ene 2026',
    category: 'Concentración',
    author: 'Supervisor Met',
    summary: 'Balance metalúrgico semanal y proyección de inventarios.',
    status: 'Revisión'
  }
];

const CustomBar = (props: any) => {
  const { fill, x, y, width, height } = props;
  if (height < 0) return null;
  return (
    <g>
      <rect x={x} y={y} width={width} height={height} fill={fill} rx={8} ry={8} />
      <path d={`M ${x + width} ${y + 8} L ${x + width + 8} ${y} L ${x + width + 8} ${y + height - 8} L ${x + width} ${y + height} Z`} fill={fill} filter="brightness(0.7)" />
      <path d={`M ${x + 8} ${y - 8} L ${x + width + 8} ${y - 8} L ${x + width} ${y} L ${x} ${y} Z`} fill={fill} filter="brightness(1.2)" />
    </g>
  );
};

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'Dashboard' | 'Market' | 'Visual Lab' | 'Artículos'>('Dashboard');
  const [chatInput, setChatInput] = useState('');
  const [chatHistory, setChatHistory] = useState<ChatMessage[]>([]);
  const [isTyping, setIsTyping] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  const [jobQuery, setJobQuery] = useState('');
  const [jobResults, setJobResults] = useState<{ text: string; sources: any[] } | null>(null);
  const [isSearchingJobs, setIsSearchingJobs] = useState(false);

  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [editPrompt, setEditPrompt] = useState('');
  const [isEditing, setIsEditing] = useState(false);
  const [resultImage, setResultImage] = useState<string | null>(null);

  const [articles, setArticles] = useState<Article[]>(INITIAL_ARTICLES);
  const [newArtTitle, setNewArtTitle] = useState('');
  const [newArtCat, setNewArtCat] = useState<Article['category']>('Flotación');
  const [selectedArticleId, setSelectedArticleId] = useState<string | null>(null);
  
  // State for user report editing
  const [userReportContent, setUserReportContent] = useState('');

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
    }
  }, [chatHistory, isTyping]);

  /**
   * Cleans a job title string by removing emojis, special characters, and extra spaces.
   */
  const cleanJobTitle = (title: string) => {
    if (!title) return '';
    // Removes emojis and other pictographs
    const noEmojis = title.replace(/[\u{1F600}-\u{1F64F}\u{1F300}-\u{1F5FF}\u{1F680}-\u{1F6FF}\u{2600}-\u{26FF}\u{2700}-\u{27BF}\u{1F900}-\u{1F9FF}\u{1F1E6}-\u{1F1FF}]/gu, '');
    // Removes common decorative symbols (*, -, |, etc.)
    const cleaned = noEmojis.replace(/[*|\-\.\+🎯🏢📍🏢📍]/g, ' ').replace(/\s+/g, ' ').trim();
    return cleaned;
  };

  const handleSendMessage = async (text?: string) => {
    const messageToSend = text || chatInput;
    if (!messageToSend.trim()) return;

    const userMsg: ChatMessage = { role: 'user', text: messageToSend };
    setChatHistory(prev => [...prev, userMsg]);
    setChatInput('');
    setIsTyping(true);

    const result = await askCareerAdvice(messageToSend);
    setChatHistory(prev => [...prev, { role: 'model', text: result.text, sources: result.sources }]);
    setIsTyping(false);
  };

  const handleJobSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!jobQuery.trim()) return;
    setIsSearchingJobs(true);
    const results = await searchJobs(jobQuery);
    setJobResults(results);
    setIsSearchingJobs(false);
  };

  const generateExternalJobUrls = (title: string) => {
    const cleanedTitle = cleanJobTitle(title);
    const encodedTitle = encodeURIComponent(cleanedTitle);
    const slugTitle = cleanedTitle.replace(/\s+/g, '-').toLowerCase();
    
    return [
      { name: 'LinkedIn', url: `https://www.linkedin.com/jobs/search/?keywords=${encodedTitle}%20Peru`, icon: 'fa-linkedin', color: 'bg-[#0077b5]' },
      { name: 'Computrabajo', url: `https://www.computrabajo.com.pe/trabajo-de-${slugTitle}`, icon: 'fa-briefcase', color: 'bg-[#ff6600]' },
      { name: 'Indeed', url: `https://pe.indeed.com/jobs?q=${encodedTitle}`, icon: 'fa-info-circle', color: 'bg-[#2164f3]' },
      { name: 'Bumeran', url: `https://www.bumeran.com.pe/empleos-busqueda-${slugTitle}.html`, icon: 'fa-rocket', color: 'bg-[#e6007e]' },
    ];
  };

  const generateLinkedInUrl = (title: string) => {
    const cleaned = cleanJobTitle(title);
    return `https://www.linkedin.com/jobs/search/?keywords=${encodeURIComponent(cleaned)}%20Peru`;
  };

  const parseJobResults = (text: string) => {
    const lines = text.split('\n');
    const jobs: { title: string; company: string; location: string }[] = [];
    
    lines.forEach(line => {
      if (line.includes('|')) {
        const parts = line.split('|');
        if (parts.length >= 3) {
          jobs.push({
            company: parts[0].replace(/[\d\.\-\🏢\🎯\📍]/g, '').trim(),
            location: parts[1].trim(),
            title: parts[2].trim()
          });
        }
      }
    });
    return jobs;
  };

  const handleAddArticle = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newArtTitle.trim()) return;
    const newArt: Article = {
      id: Date.now().toString(),
      title: newArtTitle,
      date: 'Hoy',
      category: newArtCat,
      author: 'Usuario MetLab',
      summary: 'Reporte generado manualmente para tracker de planta.',
      status: 'Completado'
    };
    setArticles([newArt, ...articles]);
    setNewArtTitle('');
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => { setSelectedImage(reader.result as string); setResultImage(null); };
      reader.readAsDataURL(file);
    }
  };

  const handleEditImage = async () => {
    if (!selectedImage || !editPrompt) return;
    setIsEditing(true);
    try {
      const edited = await editImage(selectedImage, editPrompt);
      setResultImage(edited);
    } catch (error) { alert("Error al procesar la imagen."); }
    finally { setIsEditing(false); }
  };

  const selectedArticle = articles.find(a => a.id === selectedArticleId);
  const articleContent = selectedArticleId ? REPORT_DATABASE[selectedArticleId]?.content : null;

  return (
    <div className="min-h-screen flex flex-col p-4 md:p-8 lg:p-12 relative overflow-hidden bg-white text-slate-900">
      
      {/* Header */}
      <header className="container mx-auto mb-10 flex flex-col md:flex-row justify-between items-center gap-6">
        <div className="flex items-center gap-5">
          <div className="w-14 h-14 bg-indigo-600 rounded-2xl flex items-center justify-center text-white shadow-xl shadow-indigo-100 transform hover:rotate-6 transition-all cursor-pointer">
            <i className="fas fa-layer-group text-2xl"></i>
          </div>
          <div>
            <h1 className="text-4xl font-brand tracking-tighter uppercase italic leading-none text-slate-900">
              MET<span className="text-indigo-600">LAB</span>
            </h1>
            <p className="text-[10px] font-black text-slate-400 tracking-[0.5em] mt-1 uppercase">Engineering Ecosystem 2026</p>
          </div>
        </div>
        
        <nav className="flex bg-slate-100 p-1.5 rounded-2xl border border-slate-200 gap-1 overflow-x-auto max-w-full">
          {(['Dashboard', 'Market', 'Artículos', 'Visual Lab'] as const).map((tab) => (
            <button key={tab} onClick={() => { setActiveTab(tab); setSelectedArticleId(null); }}
              className={`px-5 py-2.5 rounded-xl text-[11px] font-black uppercase tracking-widest transition-all whitespace-nowrap ${activeTab === tab ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500 hover:text-slate-800'}`}>
              {tab}
            </button>
          ))}
        </nav>
      </header>

      <main className="container mx-auto grid grid-cols-1 xl:grid-cols-12 gap-10 flex-grow">
        
        {/* Left Column (Content) */}
        <div className="xl:col-span-7 space-y-8">
          
          {activeTab === 'Dashboard' && (
            <section className="neo-card p-10 lg:p-14 relative overflow-hidden">
              <div className="relative z-10">
                <span className="text-indigo-600 font-black text-[10px] tracking-widest uppercase mb-4 block">Knowledge Hub</span>
                <h2 className="text-5xl lg:text-6xl font-brand leading-[1.1] mb-8 tracking-tighter text-slate-900">
                  Domina la <br/>
                  <span className="bg-gradient-to-r from-indigo-600 to-amber-500 bg-clip-text text-transparent">Metalurgia 2026</span>
                </h2>
                <p className="text-slate-500 text-lg font-medium leading-relaxed max-w-lg mb-10">
                  El 2026 es el año de la consolidación. Con el Puerto de Chancay operando al 100%, las oportunidades en exportación minera no tienen precedentes.
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="bg-indigo-50/50 p-6 rounded-3xl border border-indigo-100">
                    <i className="fas fa-microchip text-indigo-600 mb-3 text-xl"></i>
                    <h4 className="font-bold text-slate-900 text-sm mb-1 italic">Procesos 2026</h4>
                    <p className="text-xs text-slate-500">Uso masivo de sensores IoT y análisis predictivo en planta.</p>
                  </div>
                  <div className="bg-amber-50/50 p-6 rounded-3xl border border-amber-100">
                    <i className="fas fa-leaf text-amber-600 mb-3 text-xl"></i>
                    <h4 className="font-bold text-slate-900 text-sm mb-1 italic">Impacto Verde</h4>
                    <p className="text-xs text-slate-500">Nuevas normativas de descarbonización para el sector.</p>
                  </div>
                </div>
              </div>
            </section>
          )}

          {activeTab === 'Market' && (
            <div className="space-y-8">
              <section className="neo-card p-10 space-y-8">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-indigo-50 rounded-xl flex items-center justify-center text-indigo-600"><i className="fas fa-search-dollar text-xl"></i></div>
                  <h3 className="text-2xl font-brand italic text-slate-900">Buscador Inteligente de Empleos</h3>
                </div>
                
                <form onSubmit={handleJobSearch} className="relative group">
                  <input type="text" value={jobQuery} onChange={(e) => setJobQuery(e.target.value)}
                    placeholder="Ej: 'Ingeniero Metalurgista' o 'Supervisor de Planta'"
                    className="w-full bg-slate-50 border-2 border-transparent focus:border-indigo-600 focus:bg-white rounded-2xl px-8 py-5 text-sm font-semibold transition-all outline-none" />
                  <button type="submit" disabled={isSearchingJobs || !jobQuery.trim()}
                    className="absolute right-2 top-2 bottom-2 bg-indigo-600 text-white px-8 rounded-xl font-black text-[10px] uppercase tracking-widest hover:bg-slate-900 transition-all disabled:opacity-30">
                    {isSearchingJobs ? "Generando..." : "Analizar Mercado"}
                  </button>
                </form>

                {jobResults && (
                  <div className="space-y-6 animate-in fade-in slide-in-from-top-4">
                    {/* Botones de Acceso Rápido a Portales Reales con Lógica Limpia */}
                    <div className="bg-slate-50 p-8 rounded-3xl border border-slate-100">
                      <p className="text-[10px] font-black uppercase text-slate-400 mb-5 tracking-[0.2em] text-center">Abrir Portales en Vivo (Perú)</p>
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        {generateExternalJobUrls(jobQuery).map((portal) => (
                          <a key={portal.name} href={portal.url} target="_blank" rel="noopener noreferrer" 
                            className={`${portal.color} text-white p-4 rounded-2xl flex flex-col items-center justify-center gap-2 hover:scale-105 transition-all shadow-md`}>
                            <i className={`fab ${portal.icon} text-lg`}></i>
                            <span className="text-[9px] font-black uppercase tracking-widest">{portal.name}</span>
                          </a>
                        ))}
                      </div>
                    </div>

                    <div className="bg-indigo-50 p-6 rounded-3xl border border-indigo-100">
                       <p className="text-xs font-bold text-indigo-600 mb-4 uppercase tracking-widest">Resultados de IA para {jobQuery} 2026</p>
                       <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          {parseJobResults(jobResults.text).length > 0 ? parseJobResults(jobResults.text).map((job, idx) => (
                            <div key={idx} className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition-all group">
                               <h5 className="font-brand italic text-slate-900 text-lg mb-1">{job.title}</h5>
                               <p className="text-[10px] font-black uppercase text-indigo-600 mb-3">{job.company} • {job.location}</p>
                               <div className="flex flex-wrap gap-2">
                                 <a href={generateLinkedInUrl(job.title)} target="_blank" rel="noopener noreferrer"
                                    className="inline-flex items-center gap-2 bg-slate-900 text-white px-4 py-2 rounded-lg text-[8px] font-black uppercase tracking-widest hover:bg-indigo-600 transition-all">
                                    LinkedIn <i className="fas fa-external-link-alt"></i>
                                 </a>
                                 <a href={`https://pe.indeed.com/jobs?q=${encodeURIComponent(cleanJobTitle(job.title))}`} target="_blank" rel="noopener noreferrer"
                                    className="inline-flex items-center gap-2 bg-slate-200 text-slate-700 px-4 py-2 rounded-lg text-[8px] font-black uppercase tracking-widest hover:bg-slate-300 transition-all">
                                    Indeed <i className="fas fa-external-link-alt"></i>
                                 </a>
                               </div>
                            </div>
                          )) : (
                            <div className="col-span-2 text-slate-500 text-sm italic py-4 text-center">Utiliza los botones superiores para ir directo a los portales reales.</div>
                          )}
                       </div>
                    </div>
                  </div>
                )}
              </section>
            </div>
          )}

          {activeTab === 'Artículos' && (
            <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4">
              {!selectedArticleId ? (
                <section className="neo-card p-10">
                  <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-10">
                    <div>
                      <h3 className="text-3xl font-brand italic text-slate-900 mb-1">Reportes & Trackers</h3>
                      <p className="text-slate-500 text-sm font-medium">Gestión de balances de flotación e indicadores de planta.</p>
                    </div>
                    <div className="bg-indigo-600 text-white px-6 py-3 rounded-2xl font-bold text-xs uppercase tracking-widest shadow-lg shadow-indigo-100 flex items-center gap-3 cursor-pointer hover:bg-slate-900 transition-all">
                      <i className="fas fa-plus"></i> Nuevo Reporte
                    </div>
                  </div>

                  <form onSubmit={handleAddArticle} className="grid grid-cols-1 md:grid-cols-12 gap-4 mb-10 bg-slate-50 p-6 rounded-3xl border border-slate-100">
                    <div className="md:col-span-7">
                      <input type="text" value={newArtTitle} onChange={(e) => setNewArtTitle(e.target.value)} placeholder="Título del informe..."
                        className="w-full bg-white rounded-xl px-5 py-4 text-sm font-bold border border-slate-200 outline-none focus:border-indigo-600" />
                    </div>
                    <div className="md:col-span-3">
                      <select value={newArtCat} onChange={(e) => setNewArtCat(e.target.value as any)}
                        className="w-full bg-white rounded-xl px-5 py-4 text-sm font-bold border border-slate-200 outline-none">
                        <option value="Flotación">Flotación</option><option value="Tracker">Tracker</option><option value="Concentración">Concentración</option>
                      </select>
                    </div>
                    <div className="md:col-span-2"><button type="submit" className="w-full h-full bg-slate-900 text-white rounded-xl font-black text-[10px] uppercase tracking-widest">Guardar</button></div>
                  </form>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {articles.map((art) => (
                      <div key={art.id} onClick={() => { setSelectedArticleId(art.id); setUserReportContent(''); }}
                        className="bg-white border border-slate-100 p-6 rounded-[2rem] hover:shadow-xl hover:border-indigo-100 transition-all group cursor-pointer relative overflow-hidden">
                        <div className="flex justify-between items-start mb-4">
                          <span className={`text-[9px] font-black uppercase tracking-widest px-3 py-1 rounded-full ${
                            art.category === 'Flotación' ? 'bg-blue-50 text-blue-600' :
                            art.category === 'Tracker' ? 'bg-amber-50 text-amber-600' : 'bg-indigo-50 text-indigo-600'
                          }`}>{art.category}</span>
                          <span className="text-[10px] font-bold text-slate-400">{art.date}</span>
                        </div>
                        <h4 className="text-lg font-brand text-slate-900 mb-2 italic leading-tight group-hover:text-indigo-600 transition-colors">{art.title}</h4>
                        <p className="text-xs text-slate-500 font-medium line-clamp-2 mb-4">{art.summary}</p>
                        <div className="flex items-center justify-between pt-4 border-t border-slate-50">
                          <span className="text-[10px] font-bold text-slate-400">Por: {art.author}</span>
                          <div className="flex items-center gap-1.5">
                             <div className={`w-2 h-2 rounded-full ${art.status === 'Completado' ? 'bg-emerald-500' : 'bg-amber-400'}`}></div>
                             <span className="text-[9px] font-black uppercase text-slate-500 tracking-tighter">{art.status}</span>
                          </div>
                        </div>
                        <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity"><i className="fas fa-chevron-right text-indigo-200"></i></div>
                      </div>
                    ))}
                  </div>
                </section>
              ) : (
                <div className="animate-in fade-in slide-in-from-right-4">
                  <section className="neo-card p-10 lg:p-14">
                    <button onClick={() => setSelectedArticleId(null)}
                      className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-slate-400 hover:text-indigo-600 transition-colors mb-10">
                      <i className="fas fa-arrow-left"></i> Volver a la lista
                    </button>
                    <div className="mb-12">
                      <div className="flex items-center gap-3 mb-6">
                        <span className="px-4 py-1.5 bg-indigo-50 text-indigo-600 rounded-full text-[10px] font-black uppercase tracking-widest">{selectedArticle?.category}</span>
                        <span className="text-slate-400 text-xs font-bold">{selectedArticle?.date}</span>
                      </div>
                      <h2 className="text-5xl font-brand italic text-slate-900 leading-[1.1] mb-6 tracking-tighter">{selectedArticle?.title}</h2>
                      <div className="flex items-center gap-3">
                         <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center text-slate-400"><i className="fas fa-user-tie"></i></div>
                         <div><p className="text-[10px] font-black uppercase tracking-widest text-slate-900">{selectedArticle?.author}</p>
                         <p className="text-xs text-slate-400 font-bold">Investigación Metalúrgica • Planta 2026</p></div>
                      </div>
                    </div>
                    <div className="prose prose-slate max-w-none text-slate-600 leading-relaxed markdown-content">
                      {articleContent ? articleContent : (
                        <div className="py-20 text-center">
                          <i className="fas fa-file-alt text-4xl text-slate-200 mb-4 block"></i>
                          <p className="italic text-slate-400">Este informe manual aún no tiene contenido detallado en la base de datos central.</p>
                        </div>
                      )}
                      
                      {/* Zona de Edición Funcional */}
                      <div className="mt-12 p-8 bg-slate-50 rounded-3xl border-2 border-dashed border-slate-200">
                         <p className="text-[10px] font-black uppercase text-slate-400 tracking-[0.2em] mb-4">Zona de Edición para Usuario</p>
                         <textarea
                            value={userReportContent}
                            onChange={(e) => setUserReportContent(e.target.value)}
                            placeholder="Pega aquí tu informe real de tesis o laboratorio... (El contenido se adapta automáticamente al formato METLAB)"
                            className="w-full h-96 p-6 bg-white border border-slate-200 rounded-2xl focus:ring-4 focus:ring-indigo-50/50 outline-none text-slate-700 font-medium transition-all shadow-inner placeholder:italic placeholder:text-slate-300"
                         />
                         <div className="mt-4 flex justify-end">
                           <button className="bg-slate-900 text-white px-6 py-2.5 rounded-xl text-[9px] font-black uppercase tracking-widest hover:bg-indigo-600 transition-all">
                             Guardar Borrador Local
                           </button>
                         </div>
                      </div>
                    </div>
                  </section>
                </div>
              )}
            </div>
          )}

          {activeTab === 'Visual Lab' && (
            <section className="neo-card p-10 space-y-8">
              <div className="flex items-center justify-between"><h3 className="text-3xl font-brand italic text-slate-900">Visual Lab Pro 2026</h3><i className="fas fa-wand-magic-sparkles text-indigo-600 text-2xl"></i></div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="aspect-video bg-slate-50 rounded-3xl border-2 border-dashed border-slate-200 flex flex-col items-center justify-center relative overflow-hidden group transition-all hover:border-indigo-400">
                  {selectedImage ? <img src={selectedImage} className="absolute inset-0 w-full h-full object-cover" alt="Original" /> : <><i className="fas fa-image text-4xl text-slate-200 mb-4"></i><p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Click para subir</p></>}
                  <input type="file" className="absolute inset-0 opacity-0 cursor-pointer" onChange={handleImageUpload} />
                </div>
                <div className="aspect-video bg-slate-50 rounded-3xl border border-slate-100 flex items-center justify-center relative overflow-hidden shadow-inner">
                  {isEditing ? <div className="flex flex-col items-center gap-3"><div className="w-10 h-10 border-4 border-indigo-100 border-t-indigo-600 rounded-full animate-spin"></div><p className="text-[10px] font-black text-indigo-600 uppercase tracking-widest">Generando...</p></div> : resultImage ? <img src={resultImage} className="absolute inset-0 w-full h-full object-cover" alt="Resultado" /> : <p className="text-[10px] text-slate-300 font-bold uppercase italic tracking-widest">Esperando instrucciones...</p>}
                </div>
              </div>
              <div className="relative">
                <input type="text" value={editPrompt} onChange={(e) => setEditPrompt(e.target.value)} placeholder="Instrucción (Ej: 'Visualización 3D')" className="w-full bg-slate-100 rounded-2xl px-8 py-5 text-sm font-semibold outline-none border-2 border-transparent focus:border-indigo-200 focus:bg-white transition-all" />
                <button onClick={handleEditImage} disabled={isEditing || !selectedImage || !editPrompt} className="absolute right-2 top-2 bottom-2 bg-indigo-600 text-white px-8 rounded-xl font-black text-[10px] uppercase tracking-widest hover:bg-slate-900 transition-all disabled:opacity-20">Ejecutar</button>
              </div>
            </section>
          )}
        </div>

        {/* Right Column (AI Advisor) */}
        <div className="xl:col-span-5 h-[85vh] flex flex-col">
          <div className="neo-card flex flex-col h-full overflow-hidden border-2 border-slate-100 bg-slate-50/30">
            <div className="p-8 bg-white border-b border-slate-100 flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-indigo-600 flex items-center justify-center text-white shadow-lg shadow-indigo-100"><i className="fas fa-robot text-xl"></i></div>
                <div><h4 className="font-brand tracking-tight text-xl leading-none text-slate-900 italic">IA ADVISOR 2026</h4><p className="text-[9px] font-black text-indigo-600 uppercase tracking-widest mt-1">Soporte Estratégico Activo</p></div>
              </div>
              <button onClick={() => setChatHistory([])} className="w-10 h-10 rounded-full hover:bg-slate-100 text-slate-300 hover:text-slate-600 transition-all"><i className="fas fa-rotate-left"></i></button>
            </div>

            <div ref={scrollRef} className="flex-grow overflow-y-auto p-8 space-y-8">
              {chatHistory.length === 0 ? (
                <div className="h-full flex flex-col items-center py-4">
                  <div className="w-16 h-16 bg-white rounded-2xl flex items-center justify-center mb-6 shadow-sm border border-slate-100"><i className="fas fa-sparkles text-2xl text-indigo-400"></i></div>
                  <h5 className="text-xl font-brand italic text-slate-900 mb-2">Consultoría Metalúrgica</h5>
                  <p className="text-sm font-medium text-slate-500 text-center mb-8 px-4">Explora el futuro de tu carrera. Selecciona una sugerencia o escribe tu propia consulta.</p>
                  <div className="grid grid-cols-1 gap-3 w-full">
                    {SUGGESTIONS.map((sug, idx) => (
                      <button key={idx} onClick={() => handleSendMessage(sug.text)} className="bg-white border border-slate-100 p-4 rounded-2xl text-left hover:border-indigo-600 hover:shadow-md transition-all group flex items-center gap-4">
                        <div className={`w-10 h-10 rounded-xl bg-slate-50 flex items-center justify-center ${sug.color} group-hover:scale-110 transition-transform`}><i className={`fas ${sug.icon} text-sm`}></i></div>
                        <span className="text-xs font-bold text-slate-700 leading-tight">{sug.text}</span>
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                chatHistory.map((msg, i) => (
                  <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                    <div className={`max-w-[90%] p-6 rounded-3xl ${msg.role === 'user' ? 'bg-indigo-600 text-white font-bold rounded-br-none shadow-xl shadow-indigo-100' : 'bg-white text-slate-800 rounded-tl-none border border-slate-100 shadow-sm'}`}>
                      <div className="text-[14px] leading-relaxed markdown-content space-y-4">
                        {msg.text.split('\n').map((line, index) => {
                          if (line.startsWith('###')) return <h3 key={index} className="text-slate-900 mb-2 font-brand italic">{line.replace(/###\s*/, '')}</h3>;
                          if (line.startsWith('•')) return <div key={index} className="flex gap-2 text-slate-700 font-medium pl-2"><span className="text-indigo-600">▸</span> {line.replace(/•\s*/, '')}</div>;
                          return <p key={index} className="mb-2 last:mb-0">{line}</p>;
                        })}
                        
                        {msg.sources && msg.sources.length > 0 && (
                          <div className="mt-4 pt-4 border-t border-slate-100">
                             <p className="text-[9px] font-black uppercase text-slate-400 mb-2 tracking-widest">Fuentes Consultadas:</p>
                             <div className="flex flex-wrap gap-2">
                               {msg.sources.map((source, idx) => (
                                 <a key={idx} href={source.uri} target="_blank" rel="noopener noreferrer" 
                                    className="text-[10px] bg-slate-50 hover:bg-indigo-50 text-slate-500 hover:text-indigo-600 px-3 py-1.5 rounded-lg border border-slate-100 transition-all flex items-center gap-1.5">
                                   <i className="fas fa-link text-[8px]"></i> {source.title}
                                 </a>
                               ))}
                             </div>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                ))
              )}
              {isTyping && <div className="flex justify-start"><div className="bg-white p-5 rounded-full flex gap-2 px-8 border border-slate-100 shadow-sm"><div className="w-1.5 h-1.5 bg-indigo-600 rounded-full animate-bounce"></div><div className="w-1.5 h-1.5 bg-indigo-600 rounded-full animate-bounce [animation-delay:0.2s]"></div><div className="w-1.5 h-1.5 bg-indigo-600 rounded-full animate-bounce [animation-delay:0.4s]"></div></div></div>}
            </div>

            <div className="p-8 bg-white border-t border-slate-100">
              <form onSubmit={(e) => { e.preventDefault(); handleSendMessage(); }} className="relative group">
                <input type="text" value={chatInput} onChange={(e) => setChatInput(e.target.value)} placeholder="Analizar mi futuro..." className="w-full bg-slate-50 border-none rounded-2xl pl-8 pr-32 py-5 font-bold text-slate-900 placeholder:text-slate-400 focus:ring-4 focus:ring-indigo-50/50 outline-none transition-all" />
                <button type="submit" disabled={isTyping || !chatInput.trim()} className="absolute right-2 top-2 bottom-2 px-8 bg-slate-900 text-white rounded-xl font-black text-[10px] uppercase tracking-widest hover:bg-indigo-600 transition-all disabled:opacity-20">Analizar</button>
              </form>
            </div>
          </div>
        </div>

      </main>

      <footer className="container mx-auto mt-20 py-12 border-t border-slate-100 text-center opacity-30">
        <p className="text-[10px] text-slate-500 font-black uppercase tracking-[1em]">&copy; 2026 METLAB PERÚ • THE NEW AGE OF ENGINEERING</p>
      </footer>
    </div>
  );
};

export default App;